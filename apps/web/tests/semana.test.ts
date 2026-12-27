// SEMANA_V1 - la vida escrita: se lee sin adivinar, el reloj dice qué toca y las citas que no cuadran salen a la luz.
import assert from "node:assert/strict";
import { test } from "node:test";
import { haciendo, hoy, leeSemana, minuto, noCuadra, type Semana } from "../src/workspaces/world-studio-v1/live/campus/semana";
import { FALLOS, SEMANA } from "../src/workspaces/world-studio-v1/live/campus/semanas";

// Ejemplo inventado para la prueba: no es la semana de nadie.
const uno = leeSemana("muse", "- LUNES 08:00 | casa-muse | prueba uno | con: nadie\nMiércoles 9:30 | muelle-muse | prueba dos | con: Bruma y Umbral\nLUNES 23:00 | dormir | prueba tres"), otro = leeSemana("claude", "LUNES 08:00 | casa-bruma | prueba cuatro");
const s: Semana = { desde: "2026-12-28", ratos: [...uno.ratos, ...otro.ratos] };

test("lee lo que escriben, con acentos, guiones y nombres del juego", () => {
  assert.deepEqual(uno.fallos, []); assert.equal(uno.ratos.length, 3); assert.deepEqual(uno.ratos.at(-1), { quien: "muse", desde: 2 * 1440 + 570, sitio: "muelle-muse", hace: "prueba dos", con: ["claude", "gpt"] });
});
test("lo que no entiende lo dice y no lo inventa", () => {
  const m = leeSemana("elia", "LUNES 25:00 | dormir | x\nLUNES 10:00 | luna | x\nLUNES 10:00 | plaza | x | con: Nadie Conocido\nLUNES 11:00 | plaza | x\nLUNES 11:00 | torre | y\nuna frase suelta"); assert.equal(m.fallos.length, 4); assert.equal(m.ratos.length, 2); assert.equal(leeSemana("otro", "").fallos.length, 1);
});
test("el reloj de verdad dice qué toca, y fuera de la semana no hay nada escrito", () => {
  assert.equal(minuto(s, new Date(2026, 11, 27, 23, 59)), null); assert.equal(minuto(s, new Date(2027, 0, 4, 0, 0)), null); assert.equal(minuto(s, new Date(2027, 0, 1, 1, 0)), 4 * 1440 + 60);
  const en = (d: number, h: number) => haciendo(s, "muse", minuto(s, new Date(2026, 11, d, h)))?.hace ?? null; assert.equal(en(28, 7), null); assert.equal(en(28, 12), "prueba uno"); assert.equal(en(29, 12), "prueba tres"); assert.equal(en(30, 10), "prueba dos"); assert.equal(haciendo(s, "gpt", 5000), null);
});
test("lo de hoy sale de más nuevo a más viejo, sin contar el sueño", () => { assert.deepEqual(hoy(s, 23 * 60 + 30).map((r) => r.hace), ["prueba uno", "prueba cuatro"]); assert.deepEqual(hoy(s, null), []); });
test("avisa de las citas que no cuadran", () => { const l = noCuadra(s); assert.equal(l.length, 1); assert.match(l[0]!, /muse cuenta con bruma en muelle-muse, pero bruma está en casa-bruma/); });
test("las semanas publicadas se leen enteras y cuadran entre sí", () => { assert.deepEqual(FALLOS, []); assert.deepEqual(noCuadra(SEMANA), []); });
