import { test } from "node:test";
import assert from "node:assert/strict";
import { createTransversalOrchestrator } from "../../../apps/server/src/engine/transversal/orchestrator/index.ts";
import type { TransversalPorts, TransversalOrchestrator } from "../../../apps/server/src/engine/transversal/ports.ts";

import { identity, makePorts } from "./fakes.ts";

type Identity = Parameters<TransversalOrchestrator["orchestrateTurn"]>[0];

test("exports an orchestrator conforming to the frozen port", () => {
  const orchestrator = createTransversalOrchestrator({} as TransversalPorts);
  assert.equal(typeof orchestrator.orchestrateTurn, "function");
});

test("cancelled turn does not read thread state", async () => {
  let reads = 0;
  const controller = new AbortController();
  controller.abort();
  const ports = { threads: { read: async () => { reads++; throw new Error("unexpected read"); } } } as unknown as TransversalPorts;
  await assert.rejects(createTransversalOrchestrator(ports).orchestrateTurn({} as Identity, {
    threadId: "thread", runId: "run", text: "hola", signal: controller.signal,
  }));
  assert.equal(reads, 0);
});

for (const scenario of [
  "manual selector overrides classifier",
  "ambiguous target requires clarification",
  "stale revision reconciles durable state",
  "return to LAIA",
  "errand reports only confirmed state",
  "human contact preserves Fast interlocutor",
  "status exposes only authorized data",
  "cancellation between ports",
  "dependency failures never fabricate connection",
  "duplicate run does not repeat durable effects",
]) {
  test(scenario, { todo: "MT2/MT3: implement scenario with typed port doubles" }, () => {
    assert.fail("scenario not implemented");
  });
}

const turn = { threadId: "thread", runId: "run", text: "Pásame con Marcos" };

test("normal turn avoids authority and writes", async () => {
  const f = makePorts("none");
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.deepEqual(f.calls, ["read", "list", "classify"]);
  assert.deepEqual(result.nextInterlocutor, { kind: "persona", personaId: "laia" });
  assert.equal(result.continueWithFast, true);
});

test("authorized transfer returns durable receipt and bridge", async () => {
  const f = makePorts();
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.deepEqual(f.calls, ["read", "list", "classify", "resolve", "decide", "connecting", "apply", "read", "bridge", "connected"]);
  assert.deepEqual(result.nextInterlocutor, { kind: "persona", personaId: "marcos" });
  assert.equal(result.revision, 1);
  assert.equal(result.bridge?.transferReceiptId, "receipt");
  assert.equal(result.continueWithFast, true);
});

test("denied transfer preserves interlocutor", async () => {
  const f = makePorts("transfer", { denied: true });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.equal(result.presentations[0]?.phase, "denied");
  assert.equal(f.calls.includes("apply"), false);
  assert.equal(result.revision, 0);
});

test("bridge failure reconciles durable state and blocks Fast", async () => {
  const f = makePorts("transfer", { bridgeFails: true });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.equal(result.revision, 1);
  assert.deepEqual(result.nextInterlocutor, f.state().current);
  assert.equal(result.continueWithFast, false);
  assert.equal(result.bridge, null);
  assert.equal(result.presentations.some(p => p.phase === "connected"), false);
});

test("duplicate run preserves durable revision", async () => {
  const f = makePorts();
  const orchestrator = createTransversalOrchestrator(f.ports);
  await orchestrator.orchestrateTurn(identity, turn);
  await orchestrator.orchestrateTurn(identity, turn);
  assert.equal(f.state().revision, 1);
});
