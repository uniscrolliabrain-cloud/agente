// LIMPIA_DJ_V1 - limpiar una canción: quita lo que sobra, iguala el volumen y no estropea la que ya venía bien.
import assert from "node:assert/strict";
import { test } from "node:test";
import { analiza } from "../../../packages/domain/src/dj/analiza";
import { ALTURA, limpia } from "../../../packages/domain/src/dj/limpia";
import { MAQUETAS, maqueta } from "../../../packages/domain/src/dj/prueba";
import { CLASES } from "../../../packages/domain/src/dj/curso";
import { hayReto } from "../src/dj/clases";
import { BASTAN, candidatas, estilosQueHay } from "../src/dj/estilos";
import { cuando } from "../src/dj/pincha";

const HZ = 22050, rms = (x: Float32Array, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i]! ** 2; return Math.sqrt(s / (b - a)); }, alto = (x: Float32Array) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
let semilla = 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647 * 2 - 1; };
const tema = () => maqueta(MAQUETAS[0]!, HZ).slice(HZ * 16, HZ * 56);

test("una floja y una fuerte acaban a la misma altura, y ninguna satura", () => {
  for (const k of [0.25, 0.6, 3]) { const x = tema().map((v) => v * k), y = limpia(x, x, HZ); assert.ok(alto(x) <= 0.98, `${alto(x)}`); assert.ok(Math.abs(rms(x) / ALTURA - 1) < 0.2, `${k}: ${rms(x)}`); assert.equal(y.soplido, false); assert.equal(y.chasquidos, 0, "no confunde un golpe con un chasquido"); }
});
test("a la que ya viene bien no le cambia ni el ritmo ni la forma", () => {
  const antes = tema(), x = antes.slice(); limpia(x, x, HZ); let xy = 0, xx = 0, yy = 0; for (let i = HZ; i < x.length - HZ; i++) { xy += x[i]! * antes[i]!; xx += x[i]! ** 2; yy += antes[i]! ** 2; }
  assert.ok(xy / Math.sqrt(xx * yy) > 0.9, `parecido ${xy / Math.sqrt(xx * yy)}`); assert.ok(Math.abs(analiza(x, HZ).bpm - analiza(antes, HZ).bpm) < 0.05);
});
test("quita los chasquidos y el zumbido de abajo", () => {
  const limpio = tema(), x = limpio.map((v, i) => v * 0.6 + 0.2 * Math.sin(2 * Math.PI * 8 * i / HZ)); for (let i = HZ; i < x.length - HZ; i += HZ * 4 + 77) x[i] = 1; const y = limpia(x, x, HZ); assert.ok(y.chasquidos >= 8, `${y.chasquidos}`);
  let re = 0, im = 0; for (let i = 0; i < x.length; i++) { re += x[i]! * Math.cos(2 * Math.PI * 8 * i / HZ); im += x[i]! * Math.sin(2 * Math.PI * 8 * i / HZ); } assert.ok(2 * Math.hypot(re, im) / x.length < 0.06, `zumbido ${2 * Math.hypot(re, im) / x.length}`);
});
test("baja el soplido cuando se oye en las pausas, y encuentra dónde empieza y acaba la música", () => {
  const t = tema(), x = new Float32Array(t.length + HZ * 5); x.set(t, HZ * 2); for (let i = 0; i < x.length; i++) x[i]! += azar() * 0.006; const antes = rms(x, HZ / 2, HZ) / rms(x, HZ * 10, HZ * 20), y = limpia(x, x, HZ), queda = rms(x, HZ / 2, HZ) / rms(x, HZ * 10, HZ * 20); assert.ok(y.soplido); assert.ok(queda < antes * 0.55, `${antes} -> ${queda}`);
  const z = new Float32Array(t.length + HZ * 5); z.set(t, HZ * 2); const w = limpia(z, z, HZ); assert.ok(Math.abs(w.desde / HZ - 2) < 0.1, `${w.desde / HZ}`); assert.ok(Math.abs(w.hasta / HZ - (2 + t.length / HZ)) < 0.6, `${w.hasta / HZ}`);
});
test("en estéreo mueve los dos lados igual, y el silencio se queda en silencio", () => {
  const l = tema(), r = l.map((v) => v * 0.5); limpia(l, r, HZ); assert.ok(Math.abs(rms(r) / rms(l) - 0.5) < 0.02); const nada = new Float32Array(HZ * 6); limpia(nada, nada, HZ); assert.equal(alto(nada), 0);
});
test("un tema de 40 segundos suena casi entero antes de mezclarse, y la mezcla cabe siempre", () => {
  for (const bpm of [84, 100, 124, 140, 174]) for (const g of [0, 8, 32]) { const total = 40 * bpm / 60, x = cuando({ g, total, final: null, suelto: false, prisa: false }); assert.ok(x.en + x.largo <= total, `${bpm} desde ${g}: ${JSON.stringify(x)}`); assert.ok(x.en >= total / 2 && x.en % 8 === 0, `${bpm} desde ${g}: ${JSON.stringify(x)}`); }
  assert.deepEqual(cuando({ g: 0, total: 256, final: 224, suelto: false, prisa: false }), { en: 192, largo: 32 }, "en una larga, al llegar a su final");
});
test("con unas cuantas canciones tuyas, las de la casa dejan de salir solas; y el estilo manda", () => {
  const casa = MAQUETAS.map((_, i) => ({ id: `casa-${i}`, casa: true, ficha: null })), mia = (id: string, estilo: string) => ({ id, casa: false, ficha: { estilo } }), pocas = [mia("1", "Flamenco")], muchas = Array.from({ length: BASTAN }, (_, i) => mia(`${i}`, i < 4 ? "house, Fiesta" : "Rumba"));
  assert.equal(candidatas([...pocas, ...casa], "").length, casa.length + 1); assert.ok(candidatas([...muchas, ...casa], "").every((t) => !t.casa)); assert.deepEqual(candidatas([...pocas, ...casa], "flamenco").map((t) => t.id), ["1"]); assert.equal(candidatas([...muchas, ...casa], "House").length, 4);
  assert.deepEqual(estilosQueHay([...muchas, ...casa]), ["Fiesta", "House", "Rumba"]); assert.ok(estilosQueHay(casa).includes("Pop")); assert.equal(candidatas(casa, "Ya no está").length, casa.length);
});
test("la música sale de lo que hay en el servidor: con dos ya no suena la de la casa, ni por un estilo guardado de antes", () => {
  const casa = MAQUETAS.map((_, i) => ({ id: `casa-${i}`, casa: true, ficha: null })), nube = (id: string, estilo: string) => ({ id: `nube-${id}`, casa: false, nube: true as const, estilo, ficha: null }), dos = [nube("1", "Trap"), nube("2", "")];
  assert.deepEqual(candidatas([...dos, ...casa], "").map((t) => t.id), ["nube-1", "nube-2"]); assert.deepEqual(candidatas([...dos, ...casa], "House").map((t) => t.id), ["nube-1", "nube-2"], "House solo lo tiene la casa");
  assert.deepEqual(candidatas([...dos, ...casa], "trap").map((t) => t.id), ["nube-1"], "el estilo se sabe antes de que suene"); assert.deepEqual(estilosQueHay([...dos, ...casa]), ["Trap"]); assert.equal(candidatas([dos[0]!, ...casa], "").length, casa.length + 1);
});
test("cada clase del curso tiene quien la mida", () => { for (const c of CLASES) assert.ok(hayReto(c.reto), c.reto); });
