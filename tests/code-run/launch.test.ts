// CODE_RUN_GOVERNED_V1 - ver harness.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { HttpCodeBridge, codeRunRequestId, deriveCodeRunStatus } from "../../apps/server/src/engine/execution/code-run.ts";
import { setup } from "./harness.ts";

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

