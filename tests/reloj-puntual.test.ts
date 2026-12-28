// CRON_PUNTUAL_V1 - lo programado suena a la hora de la persona, una vez, y un reinicio no se salta el día.
import assert from "node:assert/strict";
import test from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { lastDue, parseCron, SOPTriggerEvaluator } from "../apps/server/src/engine/sop-triggers.ts";
import { recuerdaZona, zonaDe } from "../apps/server/src/zona.ts";
import type { SOP } from "../packages/domain/src/sop.ts";

const at = (iso: string) => new Date(iso);
test("las 9 son las 9 de quien lo pide, en invierno y en verano", () => {
  const madrid = parseCron("daily:09:00", "Europe/Madrid");
  assert.equal(madrid(at("2026-12-28T08:00:30Z")), true); assert.equal(madrid(at("2026-07-01T07:00:00Z")), true);
  assert.equal(madrid(at("2026-12-28T09:00:00Z")), false);
  // El día también es el suyo: lunes a las 00:30 en Tokio es domingo en Londres.
  assert.equal(parseCron("weekly:mon:00:30", "Asia/Tokyo")(at("2026-12-27T15:30:00Z")), true);
});
test("con margen de una hora, no más", () => {
  assert.equal(lastDue("daily:09:00", at("2026-12-28T09:20:10Z")), "2026-12-28T09:00");
  assert.equal(lastDue("daily:09:00", at("2026-12-28T10:00:00Z")), null);
  assert.equal(lastDue("daily:09:00", at("2026-12-28T08:59:59Z")), null);
  assert.equal(lastDue("every:5m", at("2026-12-28T09:13:00Z")), "2026-12-28T09:10");
});
test("tarde suena una vez; lo anterior a guardarlo no; la hora repetida de otoño tampoco", async (t) => {
  const db = await createStore(); t.after(() => db.close());
  const made: string[] = [], evaluator = new SOPTriggerEvaluator({ db, createTask: async (_o: string, _d: unknown, key: string) => { made.push(key); } } as never);
  const sop = (id: string, value: string, updatedAt: string) => ({ id, name: id, active: true, trigger: { type: "cron", value }, steps: [], updatedAt }) as unknown as SOP;
  const run = async (now: string, s: SOP) => { t.mock.timers.setTime(at(now).getTime()); return evaluator.evaluate("ana", s, { sweep: false }); };
  t.mock.timers.enable({ apis: ["Date"], now: at("2026-12-28T00:00:00Z").getTime() });
  await recuerdaZona(db, "ana", "Europe/Madrid"); await recuerdaZona(db, "ana", "No/Existe"); assert.equal(await zonaDe(db, "ana"), "Europe/Madrid");
  assert.equal(await zonaDe(db, "otra"), "Atlantic/Canary");
  const diario = sop("diario", "daily:09:00", "2026-12-01T00:00:00.000Z");
  assert.equal(await run("2026-12-28T07:59:00Z", diario), 0);
  assert.equal(await run("2026-12-28T08:17:00Z", diario), 1, "el servidor volvió 17 minutos tarde");
  assert.equal(await run("2026-12-28T08:18:00Z", diario), 0);
  assert.equal(await run("2026-12-28T08:17:00Z", sop("nuevo", "daily:09:00", "2026-12-28T08:10:00.000Z")), 0, "guardado a las 9:10, empieza mañana");
  const otoño = sop("otoño", "daily:02:30", "2026-10-01T00:00:00.000Z");
  assert.equal(await run("2026-10-25T00:30:00Z", otoño), 1); assert.equal(await run("2026-10-25T01:30:00Z", otoño), 0);
  assert.deepEqual(made, ["sop-cron:diario:2026-12-28T08:00", "sop-cron:otoño:2026-10-25T00:30"]);
});
