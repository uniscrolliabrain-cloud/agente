// TOPE_DEL_DIA_V1 - llegado al tope no se llama a ningún modelo, se dice por qué, y cada empresa tiene el suyo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { enElTope, gastadoHoy, observeProviderCall, TopeDelDia } from "../apps/server/src/engine/observation/provider-usage.ts";

test("el tope del día corta antes de gastar", async (t) => {
  const db = await createStore(), before = process.env.TOPE_TOKENS_DIA; process.env.TOPE_TOKENS_DIA = "100";
  t.after(async () => { if (before === undefined) delete process.env.TOPE_TOKENS_DIA; else process.env.TOPE_TOKENS_DIA = before; await db.close(); });
  let calls = 0;
  const call = (tenantId: string) => observeProviderCall(db, { tenantId, lane: "fast", persona: null, correlation: null }, async (seen) => { calls++; seen({ inputTokens: 50, outputTokens: 10 } as never); return "ok"; });
  assert.equal(await call("a"), "ok"); assert.equal(await enElTope(db, "a", 0.5), true, "las alarmas paran antes"); assert.equal(await call("a"), "ok");
  await assert.rejects(call("a"), TopeDelDia); assert.equal(calls, 2, "no se llamó a nadie");
  assert.equal(await call("b"), "ok"); await new Promise((r) => setTimeout(r, 100));
  assert.equal(await gastadoHoy(db, "a", Date.now() + 21_000), 120, "está guardado, no solo en la memoria");
});
