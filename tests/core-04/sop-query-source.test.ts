// Campaign core-20 aspect 04, PS-04 (C16): una fuente de datos invalida en un
// paso query_business del SOP falla; no se consulta otra fuente en silencio.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SOPExecutor } from "../../apps/server/src/engine/sop-executor.ts";

type Run = (owner: string, sop: unknown, step: unknown, task: unknown, ctx: unknown, results: Record<string, unknown>) => Promise<unknown>;

function executor(calls: unknown[]) {
  const service = { business: { query: async (_owner: string, request: unknown) => { calls.push(request); return { rows: [] }; } } };
  const sop = new SOPExecutor(service as never);
  return (sop as unknown as { runStep: Run }).runStep.bind(sop);
}
const task = { id: "t", prompt: "p", input: {}, state: {} };
const step = (params: Record<string, unknown>) => ({ id: "q", title: "Q", tool: "query_business", params });

test("C16: an unknown source is rejected instead of silently querying postgres", async () => {
  const calls: unknown[] = [];
  const run = executor(calls);
  await assert.rejects(run("o", {}, step({ source: "sheet", query: "ventas" }), task, {}, {}), /SOP_INVALID_PARAM/);
  assert.equal(calls.length, 0, "no query reached any backend");
});

test("C16: an omitted source keeps the documented postgres default; valid sources pass through", async () => {
  const calls: Array<{ source: string }> = [];
  const run = executor(calls as unknown[]);
  await run("o", {}, step({ query: "ventas" }), task, {}, {});
  await run("o", {}, step({ source: "sheets", query: "ventas" }), task, {}, {});
  assert.deepEqual(calls.map((c) => c.source), ["postgres", "sheets"]);
});
