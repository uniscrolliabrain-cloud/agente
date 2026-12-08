// CODE_RUN_GOVERNED_V1 - harness compartido de los tests de code-run (runtime real,
// bridge doble). Separado en varios ficheros para que ninguno supere el
// --test-timeout por fichero del CI.
//
// Origen: el agente de codigo como capacidad gobernada, de punta
// a punta sobre el runtime real: instalacion con publicacion de dominio, rol
// delegado, admision gobernada, worker, CapabilityRunner (claim + PDP + recibo)
// y espera reprogramada. Solo el bridge del Computer es un doble.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventType } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { createApp } from "../../apps/server/src/app.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../../apps/server/src/engine/capabilities/bootstrap.ts";
import { compileTenantDomain } from "../../scripts/lib/viva-domain-plan.ts";
import { applyProvision } from "../../scripts/provision-vertical-slice.ts";
import type { VerticalSliceBundle } from "../../scripts/lib/vertical-slice-bundle.ts";
import { agentRoleSchema, type AgentTask } from "../../packages/domain/src/agent.ts";
import { sopSchema } from "../../packages/domain/src/sop.ts";
import { HttpCodeBridge, codeRunRequestId, parseCodeDecision, deriveCodeRunStatus, type CodeBridgePort, type CodeRunStatus } from "../../apps/server/src/engine/execution/code-run.ts";
import { testConfig } from "../helpers/config.ts";

export class FakeBridge implements CodeBridgePort {
  starts: Parameters<CodeBridgePort["start"]>[0][] = [];
  cancels: string[] = [];
  runs = new Map<string, CodeRunStatus>();
  rejectNext?: string;
  async start(input: Parameters<CodeBridgePort["start"]>[0]) {
    if (this.rejectNext) { const m = this.rejectNext; this.rejectNext = undefined;
      throw Object.assign(new Error("CODE_BRIDGE_REJECTED:" + m), { outcome: "rejected_before_dispatch" }); }
    this.starts.push(input);
    const replayed = this.runs.has(input.requestId);
    if (!replayed) this.runs.set(input.requestId, { state: "running", progress: [] });
    return { runId: input.requestId, sessionId: input.sessionId, replayed };
  }
  async status(_sessionId: string, runId: string) {
    const run = this.runs.get(runId);
    if (!run) throw Error("unknown run");
    // Same derivation as the HTTP port: the journal decides, not the double.
    return deriveCodeRunStatus(runId, run.progress.map(e => ({ ...e, sessionId: _sessionId, engine: "opencode" })));
  }
  async cancel(_sessionId: string, runId: string) { this.cancels.push(runId); }
  approvals: { id: string; operation: string; createdAt: string; sessionId: string; status: string }[] = [];
  decisions: { id: string; approve: boolean }[] = [];
  async pendingApprovals(sessionId: string) {
    return this.approvals.filter(a => a.sessionId === sessionId && a.status === "pending").map(({ id, operation, createdAt }) => ({ id, operation, createdAt }));
  }
  async decide(id: string, approve: boolean) {
    const request = this.approvals.find(a => a.id === id);
    if (!request || request.status !== "pending") return "not_pending" as const;
    request.status = approve ? "completed" : "denied";
    this.decisions.push({ id, approve });
    return "decided" as const;
  }
  ask(sessionId: string, operation: string) {
    const id = crypto.randomUUID();
    this.approvals.push({ id, operation, createdAt: new Date().toISOString(), sessionId, status: "pending" });
    return id;
  }
  exit(runId: string, kind: "progress" | "failed") {
    this.runs.get(runId)!.progress.push({ eventId: runId + ":bridge_exit", kind, message: "Coding CLI exited", timestamp: new Date().toISOString() });
  }
  emit(runId: string, kind: string, message: string) {
    const run = this.runs.get(runId)!;
    run.progress.push({ eventId: `${runId}:${run.progress.length}`, kind, message, timestamp: new Date().toISOString() });
  }
}

export function bundle(tenantId: string): VerticalSliceBundle {
  return {
    schema: "VERTICAL_SLICE_BUNDLE_V1", version: 1,
    template: { id: "tpl_coderunaaaaaaaaaaaa", slug: tenantId, name: "Code run" },
    operationKey: "op_coderunbbbbbbbbbbbbb", zone: "eu-west",
    profile: { displayName: "Code run", offer: "Desarrollo", tone: "Directo" },
    installationMode: "existing-owner", persons: [], memberships: [], automations: [],
    connections: [{ id: "conn_coderun_repo", provider: "postgres", kind: "dataset" }],
  };
}

export async function setup(t: import("node:test").TestContext, waitParams: Record<string, unknown> = { pollSeconds: 5, maxMinutes: 30 },
  appOptions: Parameters<typeof createApp>[2] = {}) {
  const directory = await mkdtemp(join(tmpdir(), "code-run-"));
  const old = { ...process.env };
  const tenantId = "estudio-code";
  Object.assign(process.env, { WORKSPACE_MODE: "sample", ALLOW_NETWORK: "0", TASK_WORKER_ENABLED: "false",
    VIVA_DOMAIN_PUBLICATION_REQUIRED: "true", CAPABILITY_RUNNER_PROFILE: "governed_v2", COGNITION_V2_TENANTS: tenantId,
    OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false" });
  const db = await createStore({ dataDir: join(directory, "db") });
  const config = testConfig({ dataDir: directory });
  let server: Awaited<ReturnType<typeof createApp>> | undefined;
  t.after(async () => {
    try { await server?.agent.stop(); } finally { await db.close(); }
    for (const key of Object.keys(process.env)) delete process.env[key];
    Object.assign(process.env, old);
    await rm(directory, { recursive: true, force: true });
  });
  const email = "owner-code@example.test";
  const owner = await new UserService(db).create({ email, password: randomBytes(24).toString("base64url"), name: "Owner", role: "admin", authProviderId: "synthetic:code" });
  const tenants = new TenantService(db, config);
  await tenants.setMembership(owner.id, tenantId);
  const registry = new CapabilityRegistry(); bootstrapCapabilities(registry);
  const registered = await registry.list();
  const capabilityIds = ["code_run", "code_await"];
  const domain = { tenantId, ontology: { version: 1, tenantScope: tenantId, entities: ["change"], relations: [], capabilities: capabilityIds, frozen: true },
    entities: [], relations: [], capabilityIds };
  const domainPlan = compileTenantDomain(domain, registered);
  const sopId = "aplicar-patchset";
  const sop = sopSchema.parse({ id: sopId, name: "Aplicar patchset", active: true, allowedTools: capabilityIds,
    steps: [
      { id: "run", title: "Lanzar el coder", tool: "code_run", prompt: "{{input.prompt}}",
        params: { checkout: "{{input.checkout}}", engine: "opencode" } },
      { id: "wait", title: "Esperar el resultado", tool: "code_await", params: waitParams },
    ],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  await applyProvision(db, config, bundle(tenantId), { owner: owner.id, existingOwnerEmail: email, sops: [sop],
    domainPublication: { input: domain, approvedDigest: domainPlan.digest,
      ports: { registered: async () => registered, authorize: async (tid: string, d: string) => {
        assert.equal(tid, tenantId); assert.equal(d, domainPlan.digest); } } } } as never);
  const role = agentRoleSchema.parse({ id: "coder", name: "Coder", active: true, sops: [sopId], allowedTools: capabilityIds,
    permissions: [{ resource: "action", actions: ["execute"] }] });
  await db.put(tenantId + ":" + tenantId, "agent-roles", role);
  server = await createApp(db, config, appOptions);
  const bridge = new FakeBridge();
  server.agent.codeBridge = bridge;
  const scope = <T,>(fn: () => T) => runInTenantScope({ tenantId, actorId: owner.id }, fn);
  const task = await scope(() => server!.agent.createTask(owner.id, { kind: "sop", prompt: "Aplica el PS-01", roleId: role.id,
    input: { sopId, prompt: "Aplica el PS-01 del aspecto 06", checkout: "agente" } }));
  const read = async () => (await db.get<AgentTask>(tenantId + ":" + owner.id, "tasks", task.id))!;
  /** Makes a scheduled task due now and runs one worker tick. */
  const tick = async () => {
    const current = await read();
    if (current.status === "scheduled")
      await db.put(tenantId + ":" + owner.id, "tasks", { ...current, nextRunAt: new Date(Date.now() - 1000).toISOString() });
    await server!.agent.worker.tick();
    return read();
  };
  const claim = (id: string) => db.get<{ status: string; outcome: string; retrySafe?: boolean }>(tenantId + ":" + tenantId, "idempotency-claims", id);
  const answer = (text: string, fields?: Record<string, string | boolean>) =>
    scope(() => server!.agent.answer(owner.id, task.id, text, fields));
  return { server, db, bridge, tick, read, claim, tenantId, owner, answer, scope, task };
}

