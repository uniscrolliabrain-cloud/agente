import assert from "node:assert/strict";
import test from "node:test";
import { dayGroup, grouped, initials, moments, peopleOf, shortTime, toneOf } from "../src/workspaces/comunicacion-v1/model.ts";

const now = new Date(2026, 11, 24, 12, 0);
const iso = (y: number, m: number, d: number, h = 9) => new Date(y, m, d, h).toISOString();

test("los correos se agrupan por día en la hora de aquí", () => {
  assert.equal(dayGroup(iso(2026, 11, 24, 0), now), "Hoy");
  assert.equal(dayGroup(iso(2026, 11, 23, 23), now), "Ayer");
  assert.equal(dayGroup(iso(2026, 11, 20), now), "Esta semana");
  assert.equal(dayGroup(iso(2026, 9, 2), now), "Octubre");
  assert.equal(dayGroup(iso(2025, 9, 2), now), "Octubre de 2025");
  assert.deepEqual(grouped([iso(2026, 11, 24), iso(2026, 11, 24, 8), iso(2026, 11, 23)], (x) => x, now).map((g) => [g.name, g.items.length]), [["Hoy", 2], ["Ayer", 1]]);
  assert.match(shortTime(iso(2026, 11, 23, 9), now), /09:00/);
});

test("posponer y programar nunca caen en el pasado", () => {
  for (let day = 20; day < 27; day++) for (const hour of [0, 8, 16, 17, 23]) {
    const at = new Date(2026, 11, day, hour, 30), all = moments(at);
    assert.ok(all.every((m) => m.at > at), `${day} ${hour}`);
    assert.equal(new Set(all.map((m) => m.at.getTime())).size, all.length);
    for (const m of all) if (m.label === "El lunes") assert.equal(m.at.getDay(), 1);
  }
});

test("nombres e iniciales", () => {
  assert.equal(initials("Clara Ruiz Gil"), "CR");
  assert.equal(initials(""), "?");
  assert.equal(initials("Marta · Hotel Marbella"), "MH");
  assert.equal(toneOf("a@x.es"), toneOf("A@x.es"));
  assert.equal(peopleOf({ people: [{ name: "", email: "eva@x.es" }, { name: "Leo", email: "l@x.es" }, { name: "Ana", email: "a@x.es" }] } as never), "eva y 2 más");
});
