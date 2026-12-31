// Quién habla en cada momento y el montaje que sale de ahí, sin navegador.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cabeceraWav } from "../src/workspaces/podcast-v1/mezcla";
import { desfaseReal, montaje, PASO, turnos, volumen } from "../src/workspaces/podcast-v1/turnos";

const pinta = (tramos: [number, number][]) => tramos.flatMap(([seg, v]) => Array.from({ length: Math.round(seg / PASO) }, () => v));
/** Quién y cuándo, con tres décimas de margen. */
const son = (t: { quien: string; desde: number; hasta: number }[], quiere: [string, number][]) => { assert.deepEqual(t.map((x) => x.quien), quiere.map(([q]) => q)); for (const [i, [, hasta]] of quiere.entries()) assert.ok(Math.abs(t[i]!.hasta - hasta) <= .35, `${i}: ${t[i]!.hasta}`); };
const redondea = (t: { quien: string; desde: number; hasta: number }[]) => t.map((x) => `${x.quien} ${x.desde.toFixed(1)}-${x.hasta.toFixed(1)}`);

test("cambia de plano cuando cambia quien habla y no en los silencios", () => {
  const ella = pinta([[4, .2], [1, .001], [6, .001], [3, .2]]), tu = pinta([[4, .001], [1, .001], [6, .3], [3, .001]]);
  son(turnos(tu, ella), [["ella", 5], ["tu", 11], ["ella", 14]]);
});
test("un «ajá» no roba el plano y una voz que se cuela en el otro micro tampoco", () => {
  const ella = pinta([[3, .2], [.4, .2], [4, .2]]), tu = pinta([[3, .001], [.4, .35], [4, .001]]); assert.deepEqual(redondea(turnos(tu, ella)), ["ella 0.0-7.4"]);
  // Un ruido corto cada segundo en tu micro no parte lo que dice ella.
  const ruido = Array.from({ length: 8 }, () => pinta([[.1, .5], [.9, .001]])).flat(); son(turnos([...ruido, ...pinta([[4, .3]])], pinta([[8, .2], [4, .001]])), [["ella", 8], ["tu", 12]]);
  // Tu micro oye bajito a la otra voz: suena, pero ella suena mucho más en el suyo.
  assert.deepEqual(redondea(turnos(pinta([[4, .03], [4, .3]]), pinta([[4, .3], [4, .001]]))).map((x) => x.split(" ")[0]), ["ella", "tu"]);
});
test("los turnos cubren toda la toma sin huecos, aunque haya muchísimos", () => {
  const n = 4000, tu: number[] = [], ella: number[] = []; for (let i = 0; i < n; i++) { const suyo = i % 2 === 0; tu.push(...pinta([[1.6, suyo ? .001 : .3]])); ella.push(...pinta([[1.6, suyo ? .3 : .001]])); }
  const t = turnos(tu, ella); assert.ok(t.length <= 400 && t.length > 0); assert.equal(t[0]!.desde, 0); for (let i = 1; i < t.length; i++) assert.equal(t[i]!.desde, t[i - 1]!.hasta); assert.ok(Math.abs(t.at(-1)!.hasta - n * 1.6) < .01);
  assert.deepEqual(turnos([], []), []);
});
test("el montaje pone la imagen de quien habla con las voces en su sitio, y tapa lo que falte", () => {
  const t = [{ quien: "ella", desde: 0, hasta: 4 }, { quien: "tu", desde: 4, hasta: 9 }, { quien: "ella", desde: 9, hasta: 12 }] as const;
  const c = montaje(t, { tu: { id: "a", desfase: 0.3, dura: 12 }, ella: { id: "b", desfase: 0, dura: 8 } }, { id: "v", dura: 12 });
  assert.deepEqual(c.map((x) => [x.asset_id, x.audio_id, x.audio_start]), [["b", "v", 0], ["a", "v", 4], ["a", "v", 9]]); assert.ok(Math.abs(c[1]!.start - 3.7) < 1e-9 && Math.abs(c[1]!.end - 8.7) < 1e-9);
  assert.deepEqual(montaje([{ quien: "tu", desde: 0, hasta: 5 }], {}, { id: "v", dura: 5 }), [{ asset_id: "v", start: 0, end: 5 }]);
});
test("encuentra lo que tarda un vídeo por su propio sonido, y calla si no está segura", () => {
  let s = 7; const ruido = Float32Array.from({ length: 24000 }, (_, i) => { s = (s * 16807) % 2147483647; return i < 6000 ? 0 : (s / 2147483647 - .5) * .4; });
  assert.equal(desfaseReal(ruido, ruido.slice(840, 20000), 8000, 1500, 3200), 840); assert.equal(desfaseReal(ruido, new Float32Array(16000), 8000, 0, 100), null); assert.equal(desfaseReal(ruido, ruido.slice(5000, 20000).reverse(), 8000, 0, 800), null);
});
test("el principio que aún no tiene imagen se salta sin mover la voz", () => {
  const [c] = montaje([{ quien: "ella", desde: 0, hasta: 4 }], { ella: { id: "b", desfase: 0.1, dura: 9 } }, { id: "v", dura: 9 }); assert.equal(c!.start, 0); assert.equal(c!.audio_start, 0.1); assert.ok(Math.abs(c!.end - 3.9) < 1e-9);
});
test("mide el volumen y escribe un WAV que se entiende", () => {
  const v = volumen(new Int16Array(4800).fill(16384), 48000); assert.equal(v.length, 2); assert.ok(Math.abs(v[0]! - .5) < 1e-6);
  const w = new DataView(cabeceraWav(1000, 48000)); assert.equal(w.byteLength, 44); assert.equal(w.getUint32(4, true), 1036); assert.equal(w.getUint32(24, true), 48000); assert.equal(w.getUint32(40, true), 1000);
});
