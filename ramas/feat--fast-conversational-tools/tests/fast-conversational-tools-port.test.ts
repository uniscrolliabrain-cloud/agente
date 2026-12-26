// FAST_CONVERSATIONAL_TOOLS_PORT_V1 - catalogo y ejecucion de lecturas con el
// CapabilityRunner real, PDP/roles existentes y Google nativo (autorizacion y
// cliente simulados en el borde; sin credenciales externas reales).
import assert from "node:assert/strict";
import { test } from "node:test";
import { bootstrapCapabilities } from "../apps/server/src/engine/capabilities/bootstrap.ts";
import { CapabilityRegistry, TenantScopedCapabilityRegistry } from "../apps/server/src/engine/capabilities/registry.ts";
import { createGoogleReadPackage, type GoogleReadAuthorization } from "../apps/server/src/engine/capabilities/google-read-package.ts";
import { installGoogleReadPackage } from "../apps/server/src/engine/capabilities/google-read-install.ts";
import { CapabilityRunner } from "../apps/server/src/engine/execution/capability-runner.ts";
import type { ToolExecutor } from "../apps/server/src/engine/execution/tool-executors.ts";
import { createConversationalToolsPort, validateToolArguments, type ConversationalToolsPort } from "../apps/server/src/engine/cognition/v2/conversational-tools.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentRole } from "../packages/domain/src/agent.ts";
import type { CognitiveIdentity } from "../packages/domain/src/cognition-v2.ts";

const identity: CognitiveIdentity = { tenantId: "tenant-a", actorId: "user-a", owner: "user-a", purpose: "chat", policyRevision: "rev-1" };

function role(id: string, allowedTools: string[], active = true): AgentRole {
  return {
    id, name: "Profesional", tone: "warm", avatar: "sky", objetivo: "Leer datos", sops: [], active, allowedTools,
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [],
  };
}

function fakeGovernance() {
  return {
    canExecuteTool: async (_actor: unknown, _owner: string, current: AgentRole, tool: string) => ({
      allowed: Boolean(current.active && current.allowedTools?.includes(tool)),
      reason: "role allowlist",
    }),
    canExecuteAction: async (_actor: unknown, _owner: string, current: AgentRole, action: string) => ({
      allowed: Boolean(current.active && current.allowedTools?.includes(action)),
      reason: "role allowlist",
    }),
  };
}

function runnerFor(registry: CapabilityRegistry, executors: Map<string, ToolExecutor>, roles: Map<string, AgentRole>,
  tenantRegistry?: TenantScopedCapabilityRegistry) {
  return new CapabilityRunner(registry, executors, fakeGovernance(), async (_tenantId, roleId) => roles.get(roleId) ?? null,
    undefined, "governed_v2", undefined, tenantRegistry);
}

test("el catalogo solo ofrece lecturas tipadas autorizadas por rol y ejecuta con turnId sin tarea ficticia", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const calls: { id: string; ctx: unknown; inputs: Record<string, unknown> }[] = [];
  const executors = new Map<string, ToolExecutor>([
    ["read_workspace", { run: async (ctx, id, inputs) => { calls.push({ id, ctx, inputs }); return { outcome: "confirmed", value: { marker: "WS-REAL" } }; } }],
    ["read_mail_thread", { run: async (ctx, id, inputs) => { calls.push({ id, ctx, inputs }); return { outcome: "confirmed", value: { subject: "Hilo real" } }; } }],
    ["save_artifact", { run: async () => { throw Error("no debe ejecutarse una escritura"); } }],
    ["ask_user", { run: async () => { throw Error("ask_user no es una lectura"); } }],
  ]);
  const roles = new Map<string, AgentRole>([["agntia-laia", role("agntia-laia", ["read_workspace", "read_mail_thread", "save_artifact", "ask_user"])]]);
  const runner = runnerFor(registry, executors, roles);
  let beforeDispatchCalls = 0;
  const port = createConversationalToolsPort({
    listCapabilities: async () => registry.list(), executors, governance: fakeGovernance(),
    getAgentRole: async (_tenantId, roleId) => roles.get(roleId) ?? null, runner,
  });
  const toolset = await port.toolsetFor({
    identity, roleId: "agntia-laia", turnId: "turn-anchor-1", threadId: "thread-1",
    signal: new AbortController().signal, beforeDispatch: async () => { beforeDispatchCalls++; },
  });
  assert.ok(toolset);
  assert.deepEqual(toolset.tools.map((tool) => tool.name).sort(), ["read_mail_thread", "read_workspace"]);
  for (const tool of toolset.tools) {
    assert.equal(tool.parameters.type, "object");
    assert.equal(tool.parameters.additionalProperties, false);
    assert.ok(tool.description !== tool.name, "la definicion incluye descripcion para el modelo");
  }

  const ok = await toolset.execute({ id: "call-1", name: "read_workspace", arguments: {} }, new AbortController().signal);
  assert.equal(ok.isError, false);
  assert.deepEqual(JSON.parse(ok.content), { ok: true, value: { marker: "WS-REAL" } });
  assert.equal(calls.length, 1);
  const captured = calls[0]!.ctx as { turnId?: string; taskId?: string; roleId?: string; actorId?: string; requestId?: string };
  assert.equal(captured.turnId, "turn-anchor-1");
  assert.equal(captured.taskId, undefined, "no se crea una tarea ficticia");
  assert.equal(captured.roleId, "agntia-laia");
  assert.equal(captured.actorId, "user-a");
  assert.ok(beforeDispatchCalls >= 1, "la vigencia del turno se revalida antes de despachar");

  const invalidMissing = await toolset.execute({ id: "call-bad-1", name: "read_mail_thread", arguments: {} }, new AbortController().signal);
  assert.equal(invalidMissing.isError, true);
  assert.equal(invalidMissing.error, "TOOL_ARGUMENTS_INVALID");
  const invalidExtra = await toolset.execute({ id: "call-bad-2", name: "read_mail_thread", arguments: { threadId: "t", extra: 1 } }, new AbortController().signal);
  assert.equal(invalidExtra.error, "TOOL_ARGUMENTS_INVALID");
  assert.equal(calls.length, 1, "los argumentos invalidos se rechazan antes de ejecutar");
  assert.match(validateToolArguments(toolset.tools[0]!.parameters, { unknown: true }) ?? "", /not allowed|required/);

  const valid = await toolset.execute({ id: "call-2", name: "read_mail_thread", arguments: { threadId: "t-1" } }, new AbortController().signal);
  assert.equal(valid.isError, false);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1]!.inputs, { threadId: "t-1" });

  const notOffered = await toolset.execute({ id: "call-3", name: "save_artifact", arguments: {} }, new AbortController().signal);
  assert.equal(notOffered.isError, true);
  assert.equal(notOffered.error, "TOOL_NOT_AUTHORIZED");
  assert.equal(calls.length, 2);

  // El contrato de lectura sin taskId sigue exigiendo turnId o taskId.
  const direct = runnerFor(registry, executors, roles);
  const contract = (await registry.get("read_workspace"))!;
  const step = { id: "step-1", title: "Leer", capabilityId: "read_workspace", inputs: {}, dependsOn: [], status: "pending" as const };
  await assert.rejects(direct.readWithResult({
    tenantId: "tenant-a", owner: "user-a", actorId: "user-a", role: "agent", roleId: "agntia-laia", requestId: "req-1",
  }, step, { expectedContractDigest: digest(contract) }), /CAPABILITY_RESULT_BINDING_CHANGED/);
});

test("rol inactivo, sin allowedTools o con PDP denegado no recibe herramientas", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const executors = new Map<string, ToolExecutor>([["read_workspace", { run: async () => ({ outcome: "confirmed", value: {} }) }]]);
  const cases: AgentRole[] = [role("inactivo", ["read_workspace"], false), { ...role("sin-allowlist", []), allowedTools: undefined }];
  for (const current of cases) {
    const roles = new Map([[current.id, current]]);
    const port = createConversationalToolsPort({
      listCapabilities: async () => registry.list(), executors, governance: fakeGovernance(),
      getAgentRole: async () => current, runner: runnerFor(registry, executors, roles),
    });
    assert.equal(await port.toolsetFor({ identity, roleId: current.id, turnId: "t", threadId: "th", signal: new AbortController().signal, beforeDispatch: async () => {} }), null);
  }
  const deniedRole = role("denegado", ["read_workspace"]);
  const deniedPort: ConversationalToolsPort = createConversationalToolsPort({
    listCapabilities: async () => registry.list(), executors,
    governance: {
      canExecuteTool: async () => ({ allowed: false, reason: "PDP denied" }),
      canExecuteAction: async () => ({ allowed: false, reason: "PDP denied" }),
    } as unknown as ReturnType<typeof fakeGovernance>,
    getAgentRole: async () => deniedRole, runner: runnerFor(registry, executors, new Map([[deniedRole.id, deniedRole]])),
  });
  assert.equal(await deniedPort.toolsetFor({ identity, roleId: deniedRole.id, turnId: "t", threadId: "th", signal: new AbortController().signal, beforeDispatch: async () => {} }), null);
});

test("los siete profesionales reciben el mismo mecanismo de herramientas por su rol", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const executors = new Map<string, ToolExecutor>([["read_workspace", { run: async () => ({ outcome: "confirmed", value: { ok: true } }) }]]);
  const professionals = ["agntia-laia", "agntia-marcos", "agntia-pedro", "agntia-ana-publicista", "agntia-carla", "agntia-antonio", "agntia-juan"];
  const roles = new Map(professionals.map((id) => [id, role(id, ["read_workspace"])]));
  const port = createConversationalToolsPort({
    listCapabilities: async () => registry.list(), executors, governance: fakeGovernance(),
    getAgentRole: async (_tenantId, roleId) => roles.get(roleId) ?? null, runner: runnerFor(registry, executors, roles),
  });
  for (const roleId of professionals) {
    const toolset = await port.toolsetFor({
      identity, roleId, turnId: `turn-${roleId}`, threadId: `thread-${roleId}`,
      signal: new AbortController().signal, beforeDispatch: async () => {},
    });
    assert.deepEqual(toolset?.tools.map((tool) => tool.name), ["read_workspace"], roleId);
    const result = await toolset!.execute({ id: "call", name: "read_workspace", arguments: {} }, new AbortController().signal);
    assert.equal(result.isError, false, roleId);
  }
});

test("Google Drive nativo: search_drive_files y read_drive_file pasan por el runner y respetan autorizacion y revocacion", async () => {
  let calls = 0, resolveCalls = 0, currentChecks = 0, allowed = true, revokedDuringRead = false;
  const auth: GoogleReadAuthorization = {
    async resolve(ctx) {
      resolveCalls++;
      return {
        tenantId: ctx.tenantId, actorId: ctx.actorId, connectionId: "drive-a", revision: "gen-1",
        client: {
          async listDriveFiles(query, pageSize) {
            calls++;
            assert.equal(query, "presupuestos");
            assert.equal(pageSize, 20);
            return [{ id: "file-1", name: "Presupuesto 2027", mimeType: "text/plain" }];
          },
          async readDriveFile(fileId) {
            calls++;
            if (revokedDuringRead) allowed = false;
            return { file: { id: fileId, name: "Presupuesto 2027", mimeType: "text/plain" }, text: "contenido protegido" };
          },
        },
      };
    },
    async current() { currentChecks++; return allowed; },
  };
  const registry = new CapabilityRegistry();
  const executors = new Map<string, ToolExecutor>();
  const target = { registry, executors };
  const manifestDigest = digest(createGoogleReadPackage(auth).manifest);
  assert.deepEqual(await installGoogleReadPackage(target, auth, { mode: "live", capabilityMode: "tenant" }), []);
  await installGoogleReadPackage(target, auth, { mode: "live", capabilityMode: "tenant", manifestDigest });
  const contracts = await registry.list();
  const tenantRegistry = new TenantScopedCapabilityRegistry({
    async resolve(tenantId) { return { version: 1, capabilities: tenantId === "tenant-a" ? contracts : [] }; },
  }, 0);
  const reader = role("agntia-laia", ["search_drive_files", "read_drive_file"]);
  const roles = new Map([[reader.id, reader]]);
  const runner = runnerFor(registry, executors, roles, tenantRegistry);
  const port = createConversationalToolsPort({
    listCapabilities: async (tenantId) => (await tenantRegistry.resolveBundle(tenantId, true)).capabilities,
    executors, governance: fakeGovernance(), getAgentRole: async (_tenantId, roleId) => roles.get(roleId) ?? null, runner,
  });
  const toolset = await port.toolsetFor({
    identity, roleId: reader.id, turnId: "turn-google", threadId: "thread-google",
    signal: new AbortController().signal, beforeDispatch: async () => {},
  });
  assert.ok(toolset);
  assert.deepEqual(toolset.tools.map((tool) => tool.name).sort(), ["read_drive_file", "search_drive_files"]);
  assert.equal((toolset.tools.find((tool) => tool.name === "search_drive_files")!.parameters.required as string[] | undefined)?.includes("query"), true);
  const signal = new AbortController().signal;

  const search = await toolset.execute({ id: "g1", name: "search_drive_files", arguments: { query: "presupuestos" } }, signal);
  assert.equal(search.isError, false, search.content);
  const parsed = JSON.parse(search.content) as { ok: boolean; value: { source: { provider: string; connectionId: string }; files: { id: string; name: string }[] } };
  assert.equal(parsed.ok, true);
  assert.equal(parsed.value.source.provider, "google-drive");
  assert.equal(parsed.value.source.connectionId, "drive-a");
  assert.equal(parsed.value.files[0]!.id, "file-1");
  assert.equal(calls, 1);
  assert.ok(currentChecks >= 2, "autorizacion comprobada antes y despues de leer");

  const before = resolveCalls;
  const invalid = await toolset.execute({ id: "g2", name: "search_drive_files", arguments: { query: "x", extra: "no" } }, signal);
  assert.equal(invalid.error, "TOOL_ARGUMENTS_INVALID");
  assert.equal(resolveCalls, before, "no se resuelve conexion con argumentos invalidos");

  const read = await toolset.execute({ id: "g3", name: "read_drive_file", arguments: { fileId: "file-1" } }, signal);
  assert.equal(read.isError, false);
  assert.equal(JSON.parse(read.content).value.file.id, "file-1");

  // Revocacion durante la lectura: el paquete no publica el contenido.
  revokedDuringRead = true;
  const revoked = await toolset.execute({ id: "g4", name: "read_drive_file", arguments: { fileId: "file-1" } }, signal);
  assert.equal(revoked.isError, true);
  assert.equal(revoked.error, "GOOGLE_READ_REVOKED");
  assert.ok(!revoked.content.includes("contenido protegido"));

  // Revocacion previa: se deniega antes de llamar al proveedor.
  revokedDuringRead = false;
  allowed = false;
  const denied = await toolset.execute({ id: "g5", name: "search_drive_files", arguments: { query: "presupuestos" } }, signal);
  assert.equal(denied.isError, true);
  assert.equal(denied.error, "GOOGLE_READ_DENIED");
  assert.equal(calls, 3);

  // Un rol sin read_drive_file no recibe esa herramienta.
  const limited = role("limitado", ["search_drive_files"]);
  const limitedRoles = new Map([[limited.id, limited]]);
  const limitedPort = createConversationalToolsPort({
    listCapabilities: async (tenantId) => (await tenantRegistry.resolveBundle(tenantId, true)).capabilities,
    executors, governance: fakeGovernance(), getAgentRole: async () => limited, runner: runnerFor(registry, executors, limitedRoles, tenantRegistry),
  });
  allowed = true;
  const limitedSet = await limitedPort.toolsetFor({
    identity, roleId: limited.id, turnId: "turn-limited", threadId: "thread-limited",
    signal, beforeDispatch: async () => {},
  });
  assert.deepEqual(limitedSet?.tools.map((tool) => tool.name), ["search_drive_files"]);
});
