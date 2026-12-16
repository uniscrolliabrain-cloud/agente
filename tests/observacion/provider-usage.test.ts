// OBSERVATION_USAGE_NON_BLOCKING_V1: el consumo declarado por el proveedor nunca bloquea el turno.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { observeProviderCall, PROVIDER_USAGE_KIND } from "../../apps/server/src/engine/observation/provider-usage.ts";

const settle = () => new Promise((r) => setTimeout(r, 200));
test("consumo del proveedor: no bloquea dentro de una transaccion y se registra tras el commit", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const A = EMPRESAS.a;
  const scope = { tenantId: A, lane: "fast" as const, persona: "laia", correlation: "run-1" };
  const inTx = await Promise.race([
    h.db.transaction(() => observeProviderCall(h.db, scope, async (on) => { on({ provider: "p", model: "m", inputTokens: 10, outputTokens: 3 }); return "ok"; })),
    new Promise((_, reject) => setTimeout(() => reject(Error("BLOQUEADO")), 5000)),
  ]);
  assert.equal(inTx, "ok");
  await assert.rejects(observeProviderCall(h.db, { ...scope, correlation: "run-2" }, async () => { throw Error("PROVIDER_DOWN"); }), /PROVIDER_DOWN/);
  await settle();
  const rows = await h.db.list<{ correlation: string; outcome: string; inputTokens: number | null }>(`${A}:observation`, PROVIDER_USAGE_KIND);
  assert.deepEqual(rows.map((r) => [r.correlation, r.outcome, r.inputTokens]).sort(), [["run-1", "returned", 10], ["run-2", "failed", null]]);
});
