// MESA_DJ_V1 - las canciones de la casa, enteras: suenan, no saturan y se conoce su paso. Es la prueba más larga de la mesa y el tope de tiempo es por archivo: se reparte en tres tandas, y entre las tres van todas.
import assert from "node:assert/strict";
import { analiza } from "../../../packages/domain/src/dj/analiza";
import { MAQUETAS, maqueta, sabida } from "../../../packages/domain/src/dj/prueba";
import { entradaDe } from "../src/dj/pincha";

export function pruebaCanciones(tanda: 0 | 1 | 2): void {
  for (const q of MAQUETAS.filter((_, i) => i % 3 === tanda)) { const x = maqueta(q, 22050), a = sabida(q, analiza(x, 22050)); let alto = 0, s = 0, d = 0; for (const v of x) { alto = Math.max(alto, Math.abs(v)); s += v * v; d += v; } const rms = Math.sqrt(s / x.length); assert.ok(alto < 0.98 && rms > 0.03, `${q.nombre}: ${alto.toFixed(2)} y ${rms.toFixed(3)}`); assert.ok(Math.abs(d / x.length) < 0.01); assert.equal(a.bpm, q.bpm); assert.ok(a.partes.length > 2); const e = entradaDe(a, 32); assert.ok(e >= 0 && e < a.segundos / 2); }
}
