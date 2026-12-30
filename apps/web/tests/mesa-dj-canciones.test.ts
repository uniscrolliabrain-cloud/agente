// Comprueba que cada canción de la casa suena, no satura y se conoce su paso. Va aparte de mesa-dj.test.ts porque analizarlas todas gasta casi todo el minuto que tiene cada archivo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { analiza } from "../../../packages/domain/src/dj/analiza";
import { MAQUETAS, maqueta, sabida } from "../../../packages/domain/src/dj/prueba";
import { entradaDe } from "../src/dj/pincha";

test("las canciones de la casa suenan, no saturan y se conoce su paso", () => {
  for (const q of MAQUETAS) { const x = maqueta(q, 22050), a = sabida(q, analiza(x, 22050)); let alto = 0, s = 0, d = 0; for (const v of x) { alto = Math.max(alto, Math.abs(v)); s += v * v; d += v; } const rms = Math.sqrt(s / x.length); assert.ok(alto < 0.98 && rms > 0.03, `${q.nombre}: ${alto.toFixed(2)} y ${rms.toFixed(3)}`); assert.ok(Math.abs(d / x.length) < 0.01); assert.equal(a.bpm, q.bpm); assert.ok(a.partes.length > 2); const e = entradaDe(a, 32); assert.ok(e >= 0 && e < a.segundos / 2); }
});
