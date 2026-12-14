import test from "node:test";
import assert from "node:assert/strict";
import { recordFastTurnTiming } from "../../apps/server/src/engine/observation/fast-timing.ts";
import { globalMetrics } from "../../apps/server/src/metrics/registry.ts";

test("tiempo de turno de Fast: histograma por empresa, persona y etapa; ignora valores no validos", () => {
  recordFastTurnTiming("empresa-t", "laia", { admitMs: 12, firstTokenMs: 640, totalMs: 1800, dispatchMs: Number.NaN });
  const out = globalMetrics.render();
  assert.match(out, /agente_fast_turn_ms_count\{tenant="empresa-t",persona="laia",stage="first_token"\} 1/);
  assert.match(out, /agente_fast_turn_ms_count\{tenant="empresa-t",persona="laia",stage="total"\} 1/);
  assert.doesNotMatch(out, /tenant="empresa-t",persona="laia",stage="dispatch"/);
});
