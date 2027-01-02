// SABER_MAYA_V1 - las tarjetas de ciencias de Maya: salen cuando se habla de eso, no salen cuando no, y caben.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CIENCIAS } from "../packages/domain/src/muro/ciencias.ts";
import { busca, MATERIAS, saberDe } from "../apps/server/src/juego-saber.ts";

const ids = (t: string, antes = "") => busca(t, antes).flatMap((x) => x.tarjetas.map((c) => c.id));

test("cada pregunta trae su tarjeta de ciencias", () => {
  for (const [t, id] of [
    ["He leído lo del autobús y la inercia. Ponme un caso raro", "ci-newton1"], ["no entiendo la aceleración", "ci-aceleracion"], ["cómo paso de km/h a m/s", "ci-unidades"],
    ["Ayúdame a no confundir masa y peso nunca más", "ci-peso"], ["Explícame F = m · a, la segunda ley de Newton", "ci-newton2"], ["Ponme ejemplos de acción y reacción de la tercera ley de Newton", "ci-newton3"],
    ["Pregúntame cosas de calor y temperatura", "ci-calor"], ["Explícame voltaje, intensidad y resistencia", "ci-circuitos"], ["Vamos a montar una célula como si fuera una ciudad", "ci-celula"],
    ["Ponme un problema de densidad", "ci-densidad"], ["qué es la fotosíntesis", "ci-fotosintesis"], ["¿Qué pasaría si desapareciera el rozamiento?", "ci-rozamiento"],
  ] as const) assert.ok(ids(t).includes(id), `${t}: ${ids(t).join()}`);
  assert.ok(ids("y si es negativa?", "no entiendo la aceleración").includes("ci-aceleracion"), "sigue el hilo");
});

test("lo que el muro le pregunta a Maya trae sus tarjetas", () => {
  for (const p of CIENCIAS) assert.ok(ids(p.pregunta ?? "").some((i) => i.startsWith("ci-")), p.id);
});

test("no se mete donde no toca", () => {
  for (const t of ["hola", "apaga la luz", "se ha ido la luz", "hoy tengo educación física", "me he peleado con un amigo", "me explicas las fracciones", "quiero ver una de ciencia ficción", "tengo examen de ciencias sociales", "corrige mi texto en francés: je suis allé au cinéma avec mon ami"]) assert.doesNotMatch(saberDe(t), /MAESTRA DE CIENCIAS/, t);
});

test("las tarjetas de ciencias se encuentran por su título y caben", () => {
  const m = MATERIAS.find((x) => x.id === "ciencias")!;
  assert.equal(new Set(MATERIAS.flatMap((x) => x.tarjetas.map((t) => t.id))).size, MATERIAS.flatMap((x) => x.tarjetas).length);
  for (const t of m.tarjetas) { assert.ok(t.texto.length >= 120 && t.texto.length <= 900, `${t.id}: ${t.texto.length}`); assert.ok(ids(`${m.nombre}: ${t.titulo}`).includes(t.id), t.id); }
  assert.ok(saberDe("un problema de física con fuerza, masa y aceleración").length < 9000);
});
