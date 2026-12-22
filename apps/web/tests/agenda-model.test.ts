import assert from "node:assert/strict";
import { test } from "node:test";
import type { AgendaItem } from "../src/api/agenda.ts";
import { addDays, entriesFor, mondayOf, occursOn, progress, rotaFor, PEOPLE, weekFrom, weekLabel } from "../src/workspaces/agenda-v1/model.ts";

const item = (o: Partial<AgendaItem>): AgendaItem => ({ id: "a", person: "laia", title: "T", date: "2026-12-21", time: "09:00", minutes: 30, category: "", priority: "media", repeat: "no", done: [], version: 1, createdAt: "", updatedAt: "", ...o });

test("semana de lunes a domingo, con cambio de año y de hora", () => {
  assert.equal(mondayOf("2026-12-27"), "2026-12-21");
  assert.equal(mondayOf("2026-12-21"), "2026-12-21");
  assert.equal(weekFrom("2026-12-28").at(-1), "2027-01-03");
  assert.equal(addDays("2026-10-24", 2), "2026-10-26");
  assert.equal(weekLabel("2026-12-28"), "Del 28 de diciembre al 3 de enero");
});
test("repeticiones: nunca antes de empezar; laborables sin fin de semana", () => {
  const r = { date: "2026-12-22", repeat: "laborables" as const };
  assert.deepEqual(weekFrom("2026-12-21").filter((d) => occursOn(r, d)), ["2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"]);
  assert.equal(occursOn({ date: "2026-12-22", repeat: "semanal" }, "2026-12-29"), true);
});
test("lo atrasado se ve pero no cuenta en la semana", () => {
  const list = entriesFor([item({ date: "2026-12-18" }), item({ id: "b", done: ["2026-12-21"] })], [], weekFrom("2026-12-21"), null);
  assert.deepEqual(list.map((e) => [e.late, e.done]), [[true, false], [false, true]]);
  assert.deepEqual(progress(list), { total: 1, done: 1, minutes: 30 });
});
test("cada profesional tiene semana de partida y cae en laborable", () => {
  for (const p of PEOPLE) { const r = rotaFor(p.id, "2026-12-21"); assert.ok(r.length); assert.ok(r.every((d) => d.date <= "2026-12-25" && d.person === p.id)); }
});
