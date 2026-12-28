// El motor que cambia la voz: que afine de verdad, que no baje el volumen y que no meta retraso.
import assert from "node:assert/strict";
import { test } from "node:test";
import { completa, limpia, resume, SIN_FX, VOCES_HECHAS, vocesMundoSchema, vozFxSchema } from "../../../packages/domain/src/voz-fx";
import { crearAfinador, type Afinado } from "../src/voz-fx/afinador";

const RATE = 48000, base: Afinado = { tono: 0, cuerpo: 0, afinar: 0, robot: 0, nota: 0, escala: "todas" };
/** Una garganta de mentira: pulsos a `hz(t)` por dos resonancias. */
function garganta(hz: (t: number) => number, seg = 1.2): Float32Array {
  const n = Math.floor(RATE * seg), x = new Float32Array(n); let fase = 0;
  for (let i = 0; i < n; i++) { fase += hz(i / RATE) / RATE; if (fase >= 1) { fase -= 1; x[i] = 1; } }
  for (const [f, bw, g] of [[720, 90, 1], [1240, 120, 1]] as const) { const r = Math.exp(-Math.PI * bw / RATE), a1 = 2 * r * Math.cos(2 * Math.PI * f / RATE), a2 = -r * r; let y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const y = x[i]! * g * 0.12 + a1 * y1 + a2 * y2; y2 = y1; y1 = y; x[i] = y; } }
  let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return x.map((v) => v / p * 0.5);
}
const pasa = (x: Float32Array, a: Partial<Afinado>) => { const m = crearAfinador(RATE), out = new Float32Array(x.length), s = new Float32Array(128); m.poner({ ...base, ...a }); for (let i = 0; i + 128 <= x.length; i += 128) { m.pasar(x.subarray(i, i + 128), s); out.set(s, i); } return out; };
const rms = (x: Float32Array, a = 0.3, b = 1.1) => { let s = 0; const i0 = Math.floor(a * RATE), i1 = Math.floor(b * RATE); for (let i = i0; i < i1; i++) s += x[i]! ** 2; return Math.sqrt(s / (i1 - i0)); };
/** La nota que se oye alrededor de un momento. */
function nota(x: Float32Array, t: number): number { const n = 2400, at = Math.floor(t * RATE) - n / 2, c = (lag: number) => { let s = 0, e = 0, f = 0; for (let i = at; i < at + n; i++) { s += x[i]! * x[i + lag]!; e += x[i]! ** 2; f += x[i + lag]! ** 2; } return s / Math.sqrt(e * f + 1e-12); }; const l: number[] = []; for (let k = 90; k <= 700; k++) l.push(c(k)); const top = Math.max(...l); const i = l.findIndex((v, k) => v > top * 0.93 && v >= (l[k - 1] ?? 0) && v >= (l[k + 1] ?? 0)); return RATE / (i + 90); }
const cents = (a: number, b: number) => Math.abs(1200 * Math.log2(a / b));

test("sube y baja la nota lo que se le pide, sin quedarse sin volumen", () => {
  const x = garganta(() => 150), de = rms(x);
  for (const tono of [-12, -7, -3, 0, 4, 7, 12]) { const y = pasa(x, { tono }), quiere = 150 * 2 ** (tono / 12); assert.ok(cents(nota(y, 0.8), quiere) < 35, `tono ${tono}: ${nota(y, 0.8)}`); const db = 20 * Math.log10(rms(y) / de); assert.ok(Math.abs(db) < 6, `tono ${tono}: ${db.toFixed(1)} dB`); }
  for (const cuerpo of [-80, 80]) { const y = pasa(x, { cuerpo }); assert.ok(cents(nota(y, 0.8), 150) < 35); const db = 20 * Math.log10(rms(y) / de); assert.ok(Math.abs(db) < 6, `cuerpo ${cuerpo}: ${db.toFixed(1)} dB`); }
});
test("el autotune lleva una voz que resbala a notas de verdad", () => {
  const y = pasa(garganta((t) => 150 + 60 * t + 3 * Math.sin(t * 34)), { afinar: 100 }); let lejos = 0, n = 0;
  for (let t = 0.3; t < 1.1; t += 0.02) { const midi = 69 + 12 * Math.log2(nota(y, t) / 440); n++; if (Math.abs(midi - Math.round(midi)) > 0.3) lejos++; }
  assert.ok(lejos / n < 0.25, `fuera de nota ${lejos} de ${n}`);
  const r = pasa(garganta((t) => 140 + 40 * t), { robot: 100, nota: 0 }); for (const t of [0.4, 0.6, 0.9]) assert.ok(cents(nota(r, t), 130.81) < 40, String(nota(r, t)));
});
test("el retraso es corto y el silencio sigue siendo silencio", () => {
  assert.ok(crearAfinador(RATE).retraso / RATE < 0.04); const y = pasa(new Float32Array(RATE), { tono: 5 }); assert.ok(y.every((v) => v === 0)); for (const v of pasa(garganta(() => 200), { tono: 12, cuerpo: 100, afinar: 100 })) assert.ok(Number.isFinite(v) && Math.abs(v) < 2);
});
test("corre solo, sin nada de fuera: así viaja al hilo de sonido", () => { const m = (0, eval)(`const __name = (f) => f; (${crearAfinador.toString()})`)(RATE); const s = new Float32Array(128); m.poner(base); m.pasar(new Float32Array(128), s); assert.ok(m.retraso > 0); });
test("las recetas hechas valen y solo se guarda lo que se ha tocado", () => {
  for (const r of VOCES_HECHAS) vozFxSchema.parse(r.fx); assert.ok(limpia(completa({}))); assert.deepEqual(resume({ ...SIN_FX, eco: 30 }), { eco: 30 }); assert.ok(!limpia(completa({ eco: 1 })));
  vocesMundoSchema.parse({ de: {}, mias: [{ nombre: "Mía", fx: { tono: 2 } }] }); assert.throws(() => vozFxSchema.parse({ eco: 101 }));
});
