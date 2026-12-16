import { test } from "node:test";
import assert from "node:assert/strict";
import { createTransversalOrchestrator } from "../../../apps/server/src/engine/transversal/orchestrator/index.ts";
import type { TransversalPorts, TransversalOrchestrator } from "../../../apps/server/src/engine/transversal/ports.ts";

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
  "normal turn avoids authority and writes",
  "manual selector overrides classifier",
  "authorized transfer returns durable receipt and bridge",
  "ambiguous target requires clarification",
  "denied transfer preserves interlocutor",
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
