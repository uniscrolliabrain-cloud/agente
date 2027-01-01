// MODO_EMPERADOR_V1 - Maya reconoce lo que le llega desde cada meme, y no saca valores cuando se habla de otra cosa.
import assert from "node:assert/strict";
import { test } from "node:test";
import { busca } from "../apps/server/src/juego-saber.ts";
import { VALORES } from "../packages/domain/src/muro/valores.ts";

const de = (t: string) => busca(t).find((m) => m.materia.id === "valores")?.tarjetas.map((x) => x.id);

test("la pregunta de cada meme le da a Maya sus apuntes", () => {
  const sin = VALORES.filter((p) => !de(p.pregunta!)?.length).map((p) => `${p.id}: ${p.pregunta}`);
  assert.deepEqual(sin, []);
});

test("los temas son nueve: uno sale y otro está guardado", () => {
  const temas = new Set(VALORES.map((p) => p.tema));
  assert.equal(temas.size, 9);
  for (const t of temas) assert.deepEqual(VALORES.filter((p) => p.tema === t).map((p) => Boolean(p.reserva)), [false, true], t);
});

test("sin hablar de esto, no sale", () => {
  for (const t of ["¿Cómo se conjuga être en presente?", "Ayúdame con las fracciones", "¿Muevo el caballo o la reina?", "Quiero un manga de un gato samurái", "¿Qué es la fuerza de la gravedad?"]) assert.equal(de(t), undefined, t);
});
