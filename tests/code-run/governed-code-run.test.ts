// CODE_RUN_GOVERNED_V1 - el agente de codigo como capacidad gobernada, de punta
// a punta sobre el runtime real. El arnes esta en ./harness.ts; las fases de
// decidir, Fast y UI estan en code-run-decide.test.ts (CODE_RUN_SPLIT_V1: un
// solo fichero superaba el tope de 30 s por fichero de la suite en CI).
import assert from "node:assert/strict";
import { test } from "node:test";
import { HttpCodeBridge, codeRunRequestId, parseCodeDecision, deriveCodeRunStatus } from "../../apps/server/src/engine/execution/code-run.ts";
import { setup } from "./harness.ts";
import { codeWorkBranch } from "../../apps/server/src/code/work-branch.ts";
test("CODE_RUN_GOVERNED_V1: a governed SOP launches a coding run once, waits without holding the lease and records its receipt", { timeout: 120000 }, async (t) => {
  const { bridge, tick, claim, task } = await setup(t);

  t.diagnostic("01 launch through the governed runner");
  let current = await tick();
  assert.equal(current.status, "scheduled", JSON.stringify({ status: current.status, error: current.error }));
  assert.equal(bridge.starts.length, 1, "exactly one coding run launched");
  const runId = bridge.starts[0]!.requestId;
  assert.match(runId, /^[a-f0-9]{8}-[a-f0-9]{4}-5[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  assert.equal(bridge.starts[0]!.checkout, "agente");
  // CODE_WORK_BRANCH_V1 - the request carries its own branch, derived from the task.
  assert.equal(bridge.starts[0]!.workBranch, codeWorkBranch(task.id));
  assert.match(bridge.starts[0]!.workBranch ?? "", /^code-pmv\/[a-z0-9]{12}$/);
  assert.equal(bridge.starts[0]!.prompt, "Aplica el PS-01 del aspecto 06");
  const launch = (current.state.sopResults as Record<string, { runId: string; claimId: string; workBranch: string }>).run;
  assert.equal(launch.runId, runId);
  assert.equal(launch.workBranch, codeWorkBranch(task.id), "the receipt names the branch the work lives on");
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
  // CODE_WORK_BRANCH_V1 - the branch travels to the bridge and its answer comes back;
  // a dirty checkout is a definite refusal before launching, with its cause.
  let sent: Record<string, unknown> = {};
  const capture = async (_url: string, init: { body: string }) => { sent = JSON.parse(init.body);
    return new Response(JSON.stringify({ runId: requestId, workBranch: { branch: "code-pmv/abc123456789", base: "f".repeat(40), resumed: false } }), { status: 202 }); };
  const branched = await new HttpCodeBridge("http://bridge", "t", capture as never).start({ ...input, workBranch: "code-pmv/abc123456789" });
  assert.equal(sent.workBranch, "code-pmv/abc123456789");
  assert.deepEqual(branched.workBranch, { branch: "code-pmv/abc123456789", base: "f".repeat(40), resumed: false });
  await assert.rejects(new HttpCodeBridge("http://bridge", "t", reply(409, { error: "checkout_dirty", files: ["a.ts"] }) as never).start(input),
    (e: Error & { outcome?: string }) => e.outcome === "rejected_before_dispatch" && /checkout_dirty/.test(e.message));
});
