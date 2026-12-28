// KERNEL K3–K6: circuito con la app real (PGlite): propuesta humana por HTTP ->
// puerta -> tarea durable -> TaskWorker -> CapabilityRunner -> recibo. Sin
// proveedores externos. Se usa una capacidad interna existente (save_artifact).
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS, type Arnes } from "../capacidades/harness.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { pendingReviewPageSchema } from "../../packages/domain/src/operation-proposal.ts";
import { digest as contractDigest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { createGatePorts } from "../../apps/server/src/engine/authority/adapters.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";

const ROLE = "ejecutor";
// Modo de destino: bundle por empresa obligatorio y runner gobernado.
function modoGobernado(t: { after(fn: () => void): void }) {
  const keys = ["TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "CAPABILITY_RUNNER_PROFILE"] as const;
  const prev = keys.map((key) => process.env[key]);
  t.after(() => keys.forEach((key, i) => { if (prev[i] === undefined) delete process.env[key]; else process.env[key] = prev[i]; }));
  process.env.TENANT_CAPABILITY_BUNDLES = "required";
  process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED = "false";
  process.env.CAPABILITY_RUNNER_PROFILE = "governed_v2";
}
async function preparar(h: Arnes, allowedTools: string[]) {
  for (const tenantId of [EMPRESAS.a, EMPRESAS.b])
    await h.db.put(`${tenantId}:${tenantId}`, "capability-bundles", { id: "active", tenantId, version: 1, capabilityIds: ["save_artifact"] });
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "agent-roles", {
    id: ROLE, name: "Ejecutor", sops: [], active: true, allowedTools,
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  });
}
async function digestDe(h: Arnes, id: string) {
  const contract = await h.server.agent.capabilities.get(id);
  assert.ok(contract, `capacidad ${id} registrada`);
  return contractDigest(capabilityContractSchema.parse(contract));
}
const propuesta = (digest: string, over: Record<string, unknown> = {}) => ({
  schemaVersion: 2, id: "p-1", surface: "tareas", rationale: "Guardar el resumen del dia",
  target: { kind: "capability", capabilityId: "save_artifact", contractDigest: digest },
  input: { title: "Resumen", summary: "Todo en orden", data: { ok: true } },
  evidence: [], idempotencyKey: "kernel-circuito-0001", executorRoleId: ROLE, ...over,
});

test("circuito: un humano propone, la puerta acepta, el worker ejecuta con el runner y deja recibo", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  await preparar(h, ["save_artifact"]);
  const digest = await digestDe(h, "save_artifact");

  assert.equal((await h.pedir("a", "/api/operations", { method: "POST", body: { ...propuesta(digest), tenantId: "empresa-b" } })).status, 422,
    "el cuerpo no puede fijar la empresa");
  const decision = await h.json<{ status: string; taskId: string; receiptId: string }>("a", "/api/operations", { method: "POST", body: propuesta(digest) });
  assert.equal(decision.status, "accepted");
  const repetida = await h.json<{ taskId: string }>("a", "/api/operations", { method: "POST", body: propuesta(digest) });
  assert.equal(repetida.taskId, decision.taskId, "misma clave, misma tarea");

  const owner = `${EMPRESAS.a}:${h.ownerId}`;
  for (let i = 0; i < 5; i++) {
    await h.server.agent.worker.tick();
    const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
    if (task?.status === "succeeded" || task?.status === "failed") break;
  }
  const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
  assert.equal(task?.kind, "operation");
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  assert.equal(task?.evidence.length, 1, "un recibo por paso");
  const artefactos = await h.db.list<{ title: string }>(owner, "agent-artifacts");
  assert.deepEqual(artefactos.map((a) => a.title), ["Resumen"]);
});

test("una decisión directa fallida no deja trabajo visible al worker", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  await preparar(h, ["save_artifact"]);
  const agentDb = h.server.agent.db;
  const insert = agentDb.insertIfAbsent.bind(agentDb);
  let interrupted = false;
  t.mock.method(agentDb, "insertIfAbsent", async <T extends {id:string}>(owner:string, kind:string, record:T) => {
    if (!interrupted && kind === "operation-decisions") {
      interrupted = true;
      throw Error("synthetic interruption before decision commit");
    }
    return insert(owner, kind, record);
  });
  const body = propuesta(await digestDe(h, "save_artifact"));
  assert.equal((await h.pedir("a", "/api/operations", {method:"POST",body})).status,502);
  assert.deepEqual(await h.db.list(`${EMPRESAS.a}:${h.ownerId}`, "tasks"), []);
  const replay = await h.json<{status:string;taskId:string}>("a", "/api/operations", {method:"POST",body});
  assert.equal(replay.status,"accepted");
  assert.ok(await h.db.get(`${EMPRESAS.a}:${h.ownerId}`, "tasks", replay.taskId));
});

test("circuito: digest viejo, rol sin la capacidad y otra empresa se deniegan sin crear tareas", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  await preparar(h, []);
  const digest = await digestDe(h, "save_artifact");
  const pedir = async (body: Record<string, unknown>, empresa: "a" | "b" = "a") =>
    h.json<{ status: string; reason?: string }>(empresa, "/api/operations", { method: "POST", body });
  assert.deepEqual(await pedir(propuesta("0".repeat(64), { idempotencyKey: "kernel-digest-01" })), { status: "denied", proposalId: "p-1", reason: "TARGET_NOT_INSTALLED" });
  assert.equal((await pedir(propuesta(digest, { idempotencyKey: "kernel-rol-0001" }))).reason, "EXECUTOR_ROLE_DENIED");
  assert.equal((await pedir(propuesta(digest, { idempotencyKey: "kernel-otra-001" }), "b")).reason, "EXECUTOR_ROLE_DENIED",
    "el rol de la empresa A no existe en la B");
  assert.deepEqual(await h.db.list(`${EMPRESAS.a}:${h.ownerId}`, "tasks"), []);
  assert.equal((await h.pedir("a", "/api/operations/reviews/x/decide", { method: "POST", body: { revision: "0".repeat(64), decision: "approve" } })).status, 404);
});

test("la autoridad deja de reconocer una cuenta desactivada aunque conserve la membresía", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const tenants = new TenantService(h.db, testConfig());
  const ports = createGatePorts({ service: h.server.agent, tenants, users: h.server.users });
  assert.equal((await ports.member(EMPRESAS.a, h.ownerId))?.canApprove, true);
  await h.server.users.update(h.ownerId, { active: false });
  assert.equal((await tenants.findMembership(h.ownerId, EMPRESAS.a))?.role, "owner");
  assert.equal(await ports.member(EMPRESAS.a, h.ownerId), null);
});

// --- Paquete C8 con aprobacion: revision humana generica (A06) -----------------
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import type { CapabilityPackage } from "../../packages/domain/src/capability-package.ts";

test("circuito con revision: un paquete instalado con aprobacion queda pendiente, se aprueba con el hash y se ejecuta una vez", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  const calls: unknown[] = [];
  const id = "demo.nota.guardar";
  const pkg: CapabilityPackage = {
    manifest: { packageName: "@demo/notas", version: "1.0.0", contractVersion: 1, origin: "test",
      capabilities: [capabilityContractSchema.parse({ id, name: id, kind: "tool", risk: "low", requiresApproval: true,
        idempotency: "idempotent", sideEffects: [{ kind: "write", target: "notes", reversible: true }] })] },
    executors: { [id]: async (input, ctx) => { calls.push({ input, tenantId: ctx.tenantId }); return { output: { saved: true }, externalRef: "nota-1", outcome: "confirmed" as const }; } },
  };
  const installed = await installCapabilityPackages({ registry: h.server.agent.capabilities, executors: h.server.agent.toolExecutors },
    [{ packageName: "@demo/notas", version: "1.0.0", origin: "test", manifestDigest: contractDigest(pkg.manifest) }], [pkg]);
  assert.deepEqual(installed, [id]);
  for (const tenantId of [EMPRESAS.a, EMPRESAS.b])
    await h.db.put(`${tenantId}:${tenantId}`, "capability-bundles", { id: "active", tenantId, version: 1, capabilityIds: [id] });
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "agent-roles", { id: ROLE, name: "Ejecutor", sops: [], active: true, allowedTools: [id],
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  const digest = contractDigest(capabilityContractSchema.parse(pkg.manifest.capabilities[0]));
  const body = { schemaVersion: 2, id: "p-nota", surface: "notas", rationale: "Guardar nota del cliente",
    target: { kind: "capability", capabilityId: id, contractDigest: digest }, input: { texto: "hola" },
    evidence: [], idempotencyKey: "kernel-revision-0001", executorRoleId: ROLE };

  const pending = await h.json<{ status: string; reviewId: string; revision: string }>("a", "/api/operations", { method: "POST", body });
  assert.equal(pending.status, "pending_approval");
  const reviewPath = `/api/operations/reviews/${pending.reviewId}`;
  const visible = await h.json<{ decision: unknown; reviewStatus: string; capabilityId: string; operation: string; review: unknown }>("a", reviewPath);
  assert.deepEqual(visible.decision, pending);
  assert.equal(visible.reviewStatus, "awaiting_review");
  assert.equal(visible.capabilityId, id);
  assert.equal((await h.pedir("b", reviewPath)).status, 404);
  assert.equal((await h.pedir("a", "/api/operations/reviews/nonexistent")).status, 404);
  assert.equal(Object.hasOwn(visible, "data"), false);
  // Contrato real que consume la bandeja web (apps/web/src/api/operations.ts).
  const page = pendingReviewPageSchema.parse(await h.json("a", "/api/operations/reviews?limit=25"));
  assert.deepEqual(page.items.map((r) => [r.id, r.revision, r.content.capabilityId]), [[pending.reviewId, pending.revision, id]]);
  assert.deepEqual(visible.review, { ...page.items[0], content: { ...page.items[0]!.content, payloadAvailable: true } });
  assert.deepEqual((visible as unknown as { payload: { input: unknown } }).payload.input, { texto: "hola" }, "se aprueba viendo lo que se hará");
  assert.deepEqual(pendingReviewPageSchema.parse(await h.json("b", "/api/operations/reviews")).items, [], "otra empresa no ve la bandeja");
  assert.equal((await h.pedir("a", "/api/operations/reviews?limit=1&cursorId=" + pending.reviewId)).status, 422, "cursor incompleto");
  const owner = `${EMPRESAS.a}:${h.ownerId}`;
  assert.deepEqual(await h.db.list(owner, "tasks"), [], "nada se ejecuta antes de aprobar");
  const decide = (empresa: "a" | "b", revision: string) =>
    h.pedir(empresa, `/api/operations/reviews/${pending.reviewId}/decide`, { method: "POST", body: { revision, decision: "approve" } });
  assert.equal((await decide("b", pending.revision)).status, 404, "otra empresa no ve la revision");
  assert.equal((await decide("a", "0".repeat(64))).status, 409, "hash distinto");
  const agentDb = h.server.agent.db;
  const cas = agentDb.compareAndSwap.bind(agentDb);
  let altered = false;
  t.mock.method(agentDb, "compareAndSwap", async <T>(owner: string, kind: string, id: string, expected: Record<string, unknown>, patch: Record<string, unknown>) => {
    const result = await cas<T>(owner, kind, id, expected, patch);
    if (!altered && kind === "operation-decisions" && patch.status === "accepted" && result) {
      altered = true;
      await cas(h.ownerId, "actions", pending.reviewId, { status: "executing" }, { data: { texto: "alterado" } });
    }
    return result;
  });
  assert.ok((await decide("a", pending.revision)).status >= 400);
  assert.equal(altered, true);
  assert.deepEqual(calls, []);
  const held = await h.db.list<AgentTask>(owner, "tasks");
  assert.equal(held.length, 1);
  assert.equal(held[0]?.status, "paused");
  await cas(h.ownerId, "actions", pending.reviewId, { status: "executing" }, { data: { texto: "hola" } });
  const approved = await (await decide("a", pending.revision)).json() as { status: string; taskId: string };
  assert.equal(approved.status, "accepted");

  for (let i = 0; i < 5; i++) {
    await h.server.agent.worker.tick();
    const task = await h.db.get<AgentTask>(owner, "tasks", approved.taskId);
    if (task?.status === "succeeded" || task?.status === "failed") break;
  }
  const task = await h.db.get<AgentTask>(owner, "tasks", approved.taskId);
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  assert.deepEqual(calls, [{ input: { texto: "hola" }, tenantId: EMPRESAS.a }]);
  const review = await h.db.get<{ status: string }>(owner, "actions", pending.reviewId);
  assert.equal(review?.status, "succeeded", "la aprobacion se consume una vez");
});

test("proceso como datos: un procedimiento v2 guardado encadena dos capacidades de un paquete sin codigo nuevo", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  const saved: unknown[] = [];
  const up = "demo.texto.mayusculas", keep = "demo.nota.anotar";
  const contract = (id: string, effects: { kind: "read" | "write"; target: string; reversible: boolean }[]) =>
    capabilityContractSchema.parse({ id, name: id, kind: "tool", risk: "low", idempotency: "idempotent", sideEffects: effects });
  const pkg: CapabilityPackage = {
    manifest: { packageName: "@demo/texto", version: "1.0.0", contractVersion: 1, origin: "test",
      capabilities: [contract(up, []), contract(keep, [{ kind: "write", target: "notes", reversible: true }])] },
    executors: {
      [up]: async (input) => ({ output: { texto: String((input as { texto: string }).texto).toUpperCase() } }),
      [keep]: async (input) => { saved.push(input); return { output: { ok: true }, outcome: "confirmed" as const }; },
    },
  };
  await installCapabilityPackages({ registry: h.server.agent.capabilities, executors: h.server.agent.toolExecutors },
    [{ packageName: "@demo/texto", version: "1.0.0", origin: "test", manifestDigest: contractDigest(pkg.manifest) }], [pkg]);
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "capability-bundles", { id: "active", tenantId: EMPRESAS.a, version: 1, capabilityIds: [up, keep] });
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "agent-roles", { id: ROLE, name: "Ejecutor", sops: ["saludo"], active: true, allowedTools: [up, keep],
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  await h.db.put(`${EMPRESAS.a}:kernel`, "procedures", { schemaVersion: 2, id: "saludo", version: 1, name: "Saludo",
    steps: [
      { id: "mayus", capabilityId: up, input: { texto: "{{input.nombre}}" }, required: true },
      { id: "nota", capabilityId: keep, input: { texto: "Hola {{steps.mayus.value.texto}}" }, required: true },
    ] });
  const decision = await h.json<{ status: string; taskId: string }>("a", "/api/operations", { method: "POST", body: {
    schemaVersion: 2, id: "p-saludo", surface: "procesos", rationale: "Saludar", target: { kind: "sop", sopId: "saludo", version: 1 },
    input: { nombre: "ana" }, evidence: [], idempotencyKey: "kernel-proceso-0001", executorRoleId: ROLE } });
  assert.equal(decision.status, "accepted");
  const owner = `${EMPRESAS.a}:${h.ownerId}`;
  for (let i = 0; i < 6; i++) {
    await h.server.agent.worker.tick();
    const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
    if (task?.status === "succeeded" || task?.status === "failed") break;
  }
  const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  assert.deepEqual(saved, [{ texto: "Hola ANA" }]);
  assert.equal(task?.evidence.length, 2);
});

test("adaptador: valida entrada solo contra el contrato instalado y fijado", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  await preparar(h, ["save_artifact"]);
  const ports = createGatePorts({ service: h.server.agent, tenants: new TenantService(h.db, testConfig()), users: h.server.users });
  const digest = await digestDe(h, "save_artifact");
  // Los puertos solo resuelven dentro del ambito de empresa que fija la sesion.
  await runInTenantScope({ tenantId: EMPRESAS.a, actorId: h.ownerId }, async () => {
  const target = await ports.resolveTarget(EMPRESAS.a, h.ownerId, { kind: "capability", capabilityId: "save_artifact", contractDigest: digest });
  assert.ok(target);
  const input = { title: "Resumen", summary: "Todo en orden", data: { ok: true } };
  assert.equal(await ports.validateInput(EMPRESAS.a, target, input), true);
  assert.equal(await ports.validateInput(EMPRESAS.a, { ...target, digest: "0".repeat(64) }, input), false);
  assert.equal(await ports.validateInput(EMPRESAS.a, { ...target, id: "missing-capability" }, input), false);
  });
});
