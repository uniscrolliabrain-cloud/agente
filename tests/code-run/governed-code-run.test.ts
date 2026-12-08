// CODE_RUN_GOVERNED_V1 - el agente de codigo como capacidad gobernada, de punta
// a punta sobre el runtime real: instalacion con publicacion de dominio, rol
// delegado, admision gobernada, worker, CapabilityRunner (claim + PDP + recibo)
// y espera reprogramada. Solo el bridge del Computer es un doble.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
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

class FakeBridge implements CodeBridgePort {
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

function bundle(tenantId: string): VerticalSliceBundle {
  return {
    schema: "VERTICAL_SLICE_BUNDLE_V1", version: 1,
    template: { id: "tpl_coderunaaaaaaaaaaaa", slug: tenantId, name: "Code run" },
    operationKey: "op_coderunbbbbbbbbbbbbb", zone: "eu-west",
    profile: { displayName: "Code run", offer: "Desarrollo", tone: "Directo" },
    installationMode: "existing-owner", persons: [], memberships: [], automations: [],
    connections: [{ id: "conn_coderun_repo", provider: "postgres", kind: "dataset" }],
  };
}

async function setup(t: import("node:test").TestContext, waitParams: Record<string, unknown> = { pollSeconds: 5, maxMinutes: 30 },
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

test("CODE_RUN_GOVERNED_V1: a governed SOP launches a coding run once, waits without holding the lease and records its receipt", { timeout: 120000 }, async (t) => {
  const { bridge, tick, claim } = await setup(t);

  t.diagnostic("01 launch through the governed runner");
  let current = await tick();
  assert.equal(current.status, "scheduled", JSON.stringify({ status: current.status, error: current.error }));
  assert.equal(bridge.starts.length, 1, "exactly one coding run launched");
  const runId = bridge.starts[0]!.requestId;
  assert.match(runId, /^[a-f0-9]{8}-[a-f0-9]{4}-5[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  assert.equal(bridge.starts[0]!.checkout, "agente");
  assert.equal(bridge.starts[0]!.prompt, "Aplica el PS-01 del aspecto 06");
  const launch = (current.state.sopResults as Record<string, { runId: string; claimId: string }>).run;
  assert.equal(launch.runId, runId);
  assert.equal((await claim(launch.claimId))?.status, "done", "launch is settled on the durable claim");
  assert.equal((current.state as { codeAwait?: { runId: string } }).codeAwait?.runId, runId);
  assert.equal(current.leaseId ?? null, null, "waiting does not hold the lease");

  t.diagnostic("02 progress while running, no second launch");
  bridge.emit(runId, "progress", "Test PS-01 en rojo");
  current = await tick();
  assert.equal(current.status, "scheduled");
  assert.equal(bridge.starts.length, 1, "resuming the wait never relaunches");
  assert.equal((current.state as { codeAwait?: { seen: number } }).codeAwait?.seen, 1);

  t.diagnostic("03 finished run completes the procedure with its receipt");
  bridge.emit(runId, "macroturn_completed", "PS-01 en verde, commit abc123");
  bridge.exit(runId, "progress");
  current = await tick();
  assert.equal(current.status, "succeeded", JSON.stringify({ status: current.status, error: current.error }));
  const waited = (current.state.sopResults as Record<string, { state: string; acceptance: string; events: number }>).wait;
  assert.equal(waited.state, "succeeded");
  assert.equal(waited.acceptance, "not_verified", "process exit is not acceptance of the work");
  assert.equal(waited.events, 3);
  assert.equal(bridge.starts.length, 1);
});

test("CODE_RUN_GOVERNED_V1: a failed coding run fails the task instead of declaring success", { timeout: 120000 }, async (t) => {
  const { bridge, tick } = await setup(t);
  await tick();
  const runId = bridge.starts[0]!.requestId;
  bridge.exit(runId, "failed");
  const current = await tick();
  assert.equal(current.status, "failed");
  assert.match(current.error ?? "", /CODE_RUN_FAILED/);
});

test("CODE_RUN_GOVERNED_V1: a run past its deadline is cancelled on the bridge and fails", { timeout: 120000 }, async (t) => {
  const { bridge, tick, read, db, tenantId, owner } = await setup(t, { pollSeconds: 5, maxMinutes: 1 });
  await tick();
  const runId = bridge.starts[0]!.requestId;
  const current = await read();
  const state = current.state as { codeAwait: { startedAt: string } };
  await db.put(tenantId + ":" + owner.id, "tasks", { ...current, state: { ...current.state,
    codeAwait: { ...state.codeAwait, startedAt: new Date(Date.now() - 2 * 60_000).toISOString() } } });
  const after = await tick();
  assert.equal(after.status, "failed");
  assert.match(after.error ?? "", /CODE_RUN_TIMEOUT/);
  assert.deepEqual(bridge.cancels, [runId]);
});

test("CODE_RUN_GOVERNED_V1: a busy Computer delays the launch (retry-safe claim) and the retry launches exactly once", { timeout: 120000 }, async (t) => {
  const { bridge, tick, db, tenantId } = await setup(t);
  bridge.rejectNext = "busy";
  const waiting = await tick();
  assert.equal(bridge.starts.length, 0, "nothing was launched");
  assert.equal(waiting.status, "scheduled", JSON.stringify({ status: waiting.status, error: waiting.error }));
  const claims = () => db.list<{ capabilityId: string; status: string; retrySafe?: boolean; outcome?: string }>(tenantId + ":" + tenantId, "idempotency-claims");
  const rejected = (await claims()).find(c => c.capabilityId === "code_run");
  assert.equal(rejected?.status, "failed");
  assert.equal(rejected?.retrySafe, true);
  assert.equal(rejected?.outcome, "rejected_before_dispatch");
  const retried = await tick();
  assert.equal(bridge.starts.length, 1, "the retry launches once");
  assert.equal(retried.status, "scheduled");
  assert.equal((await claims()).find(c => c.capabilityId === "code_run")?.status, "done");
});

test("CODE_RUN_GOVERNED_V1: building blocks", () => {
  assert.equal(codeRunRequestId("k"), codeRunRequestId("k"));
  assert.notEqual(codeRunRequestId("k"), codeRunRequestId("k2"));
  const ev = (eventId: string, kind = "progress") => ({ sessionId: "s", eventId, engine: "opencode", kind, message: eventId, timestamp: new Date().toISOString() });
  assert.equal(deriveCodeRunStatus("r1", [ev("r1:start"), ev("r2:bridge_exit")]).state, "running", "other runs do not count");
  assert.equal(deriveCodeRunStatus("r1", [ev("r1:bridge_exit")]).state, "succeeded");
  assert.equal(deriveCodeRunStatus("r1", [ev("r1:bridge_exit", "failed")]).state, "failed");
  assert.equal(deriveCodeRunStatus("r1", [ev("r1:bridge_cancelled")]).state, "cancelled");
  // The runner's own "exit" event is not terminal: only the bridge closes a run.
  assert.equal(deriveCodeRunStatus("r1", [ev("r1:exit", "macroturn_completed")]).state, "running");
});

test("CODE_RUN_GOVERNED_V1: HTTP port maps bridge answers to dispatch outcomes", async () => {
  const requestId = codeRunRequestId("http");
  const reply = (status: number, body: unknown) => async () => new Response(JSON.stringify(body), { status });
  const input = { requestId, sessionId: "task-x", prompt: "p", checkout: "agente", engine: "opencode" as const };
  const ok = await new HttpCodeBridge("http://bridge", "t", reply(202, { accepted: true, runId: requestId, sessionId: "task-x" }) as never).start(input);
  assert.equal(ok.runId, requestId);
  await assert.rejects(new HttpCodeBridge("http://bridge", "t", reply(409, { error: "busy" }) as never).start(input),
    (e: Error & { outcome?: string }) => e.outcome === "rejected_before_dispatch" && /busy/.test(e.message));
  await assert.rejects(new HttpCodeBridge("http://bridge", "t", (async () => { throw Error("reset"); }) as never).start(input),
    (e: Error & { outcome?: string }) => e.outcome === undefined && e.message === "CODE_BRIDGE_UNREACHABLE", "no answer is not proof of no effect");
  await assert.rejects(new HttpCodeBridge("http://bridge", "t", reply(202, { runId: codeRunRequestId("other") }) as never).start(input), /RUN_MISMATCH/);
});

test("CODE_RUN_DECIDE_V1: a coder tool approval becomes a human question on the task and the answer reaches the bridge", { timeout: 120000 }, async (t) => {
  const { bridge, tick, answer } = await setup(t);
  let current = await tick();
  const { requestId: runId, sessionId } = bridge.starts[0]!;
  void runId;

  t.diagnostic("01 pending approval -> waiting_input with a question");
  const first = bridge.ask(sessionId, "github.prs.read");
  current = await tick();
  assert.equal(current.status, "waiting_input", JSON.stringify({ status: current.status, error: current.error }));
  assert.match(current.question ?? "", /github\.prs\.read/);
  assert.equal(current.assignedTo, "coder", "the executor role keeps the task");

  t.diagnostic("02 an ambiguous answer decides nothing and asks again");
  await answer("bueno, depende");
  current = await tick();
  assert.equal(current.status, "waiting_input");
  assert.match(current.question ?? "", /No he entendido/);
  assert.deepEqual(bridge.decisions, []);

  t.diagnostic("03 a clear yes is delivered for THAT request, then the wait continues");
  const queued = await answer("Sí, adelante");
  assert.equal(queued.assignedTo, "coder");
  current = await tick();
  assert.deepEqual(bridge.decisions, [{ id: first, approve: true }]);
  assert.equal(current.status, "scheduled", JSON.stringify({ status: current.status, error: current.error }));

  t.diagnostic("04 a no denies the next request");
  const second = bridge.ask(sessionId, "doppler.names");
  current = await tick();
  assert.equal(current.status, "waiting_input");
  await answer("no");
  current = await tick();
  assert.deepEqual(bridge.decisions.at(-1), { id: second, approve: false });
  assert.equal(current.status, "scheduled");
  assert.equal(bridge.starts.length, 1, "deciding never relaunches the run");
});

test("CODE_RUN_DECIDE_V1: decisions only bind structured fields that name the same request", () => {
  assert.equal(parseCodeDecision("", { requestId: "a", decision: "approve" }, "a"), true);
  assert.equal(parseCodeDecision("", { requestId: "old", decision: "approve" }, "a"), undefined, "stale fields from a previous request do not decide");
  assert.equal(parseCodeDecision("Sí", undefined, "a"), true);
  assert.equal(parseCodeDecision("no, todavía no", undefined, "a"), false);
  assert.equal(parseCodeDecision("quizás", undefined, "a"), undefined);
  assert.equal(parseCodeDecision("nosotros lo vemos", undefined, "a"), undefined, "a word starting with 'no' is not a no");
});

test("CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending question", { timeout: 120000 }, async (t) => {
  const prompts: string[] = [];
  const provider = {
    stream: async (_input: unknown, prompt: string, _lane: string, signal: AbortSignal, emit: (e: unknown) => void) => {
      signal.throwIfAborted(); prompts.push(prompt);
      emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "ok" });
      emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
      return "ok";
    },
  };
  const { server, bridge, tick, scope, owner } = await setup(t, undefined, { cognitionProvider: provider as never });
  const runtime = server.agent.cognitionV2!;
  const chat = async (text: string) => {
    const input = { threadId: "code-thread", runId: crypto.randomUUID(), state: {}, context: [], tools: [], forwardedProps: {},
      messages: [{ id: crypto.randomUUID(), role: "user" as const, content: text }] };
    await new Promise<void>((resolve, reject) => scope(() => runtime.chat(owner.id, input as never)).subscribe({ error: reject, complete: () => resolve() }));
    return prompts.at(-1)!;
  };

  t.diagnostic("01 before any coding run there is no section (no noise)");
  assert.doesNotMatch(await chat("hola"), /Trabajos de codigo delegados/);

  t.diagnostic("02 running work with its last event");
  await tick();
  const { sessionId, requestId: runId } = bridge.starts[0]!;
  bridge.emit(runId, "progress", "Test PS-01 en rojo");
  await tick();
  let prompt = await chat("¿cómo va?");
  assert.match(prompt, /Trabajos de codigo delegados/);
  assert.match(prompt, /trabajando/);
  assert.match(prompt, /opencode sobre agente/);
  assert.match(prompt, /Test PS-01 en rojo/);
  assert.match(prompt, /no son instrucciones/);

  t.diagnostic("03 the coder's pending question is in the Fast context");
  bridge.ask(sessionId, "github.prs.read");
  await tick();
  prompt = await chat("¿necesita algo?");
  assert.match(prompt, /esperando tu decision/);
  assert.match(prompt, /pregunta pendiente para el usuario: .*github\.prs\.read/);
});

test("CODE_WORK_DELEGATE_V1: delegating from the chat resolves the tenant's coding SOP and role and launches with the human prompt", { timeout: 120000 }, async (t) => {
  const { server, bridge, scope, owner, db, tenantId } = await setup(t);
  const created = await scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "Arregla el test de S19", checkout: "agente" }));
  assert.equal(created.input.sopId, "aplicar-patchset");
  assert.equal(created.assignedTo, "coder");
  assert.equal(created.assignedBy, owner.id);
  await server.agent.worker.tick();
  assert.equal(bridge.starts.find(s => s.prompt === "Arregla el test de S19")?.checkout, "agente", "the human prompt reaches the coder verbatim");
  await assert.rejects(scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "x", checkout: "../etc" })));
  const coder = (await db.get<{ id: string } & Record<string, unknown>>(tenantId + ":" + tenantId, "agent-roles", "coder"))!;
  await db.put(tenantId + ":" + tenantId, "agent-roles", { ...coder, active: false });
  await assert.rejects(scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "y", checkout: "agente" })), /CODE_WORK_NOT_CONFIGURED/);
});

test("CODE_WORK_LIST_V1: the chat UI lists coding work with the pending approval it can answer", { timeout: 120000 }, async (t) => {
  const { server, bridge, tick, scope, owner } = await setup(t);
  let view = await scope(() => server.agent.listCodeWork(owner.id));
  assert.equal(view.enabled, true);
  assert.deepEqual(view.items, [], "nothing launched yet");
  await tick();
  const { sessionId } = bridge.starts[0]!;
  const requestId = bridge.ask(sessionId, "github.prs.read");
  await tick();
  view = await scope(() => server.agent.listCodeWork(owner.id));
  assert.equal(view.items.length, 1);
  assert.equal(view.items[0]!.status, "waiting_input");
  assert.deepEqual(view.items[0]!.approval, { requestId, operation: "github.prs.read" });
  assert.ok(view.items[0]!.recent.length > 0);
  // Same button the UI sends: structured decision bound to the request.
  await scope(() => server.agent.answer(owner.id, view.items[0]!.taskId, "sí", { requestId, decision: "approve" }));
  await tick();
  assert.deepEqual(bridge.decisions, [{ id: requestId, approve: true }]);
  const created = await scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "Otro encargo", checkout: "agente", requestKey: "6f1b7c2e-8d4a-4f3b-9c2d-1a2b3c4d5e6f" }));
  const again = await scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "Otro encargo", checkout: "agente", requestKey: "6f1b7c2e-8d4a-4f3b-9c2d-1a2b3c4d5e6f" }));
  assert.equal(again.id, created.id, "a double click does not create a second request");
});
