// EXAMEN_MEMORIA_V1 - la memoria que madura: lo nuevo no pisa lo dicho, se pregunta una vez y queda la historia.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CognitiveGraphQuery } from "../../apps/server/src/engine/cognition/v2/graph.ts";
import { dos } from "./dos-precios.ts";

test("de 1.480 a 1.650 en dos chats: se pregunta una vez y el sí deja una sola nota con su historia", async () => {
  const m = await dos();
  try {
    assert.match(m.slow.at(-1)!.known!.map((k) => k.body).join(), /1\.480/, "Slow ve la nota de la otra conversación");
    const { contexto } = await m.pregunta("¿Qué presupuesto tiene Sol?", "viernes");
    assert.match(contexto, /Dudas de memoria[^\n]*1\.480[^\n]*1\.650/);
    assert.doesNotMatch(contexto, /ya_preguntada":true/);
    assert.match((await m.pregunta("¿Y el presupuesto de Sol?", "viernes")).contexto, /"ya_preguntada":true/, "no lo pregunta dos veces");
    const [duda] = await m.runtime.doubts.list(await m.identity());
    assert.deepEqual(await m.runtime.doubts.resolve(await m.identity(), duda!.id, "new"), { vale: duda!.now });
    await m.reposo();
    const despues = (await m.pregunta("¿Qué presupuesto tiene Sol?", "sábado")).contexto;
    assert.doesNotMatch(despues, /Dudas de memoria/);
    const notas = despues.split("\n").filter((l) => /"title":"Presupuesto de Sol"/.test(l));
    assert.equal(notas.length, 1); assert.match(notas[0]!, /1\.650.*Confirmado por la persona.*Antes, desde el .*1\.480/); assert.match(notas[0]!, /reported_fact/);
    const versiones = await m.db.rawQuery<{ revision: number }>("SELECT revision FROM cognition_v2_objects WHERE id=$1 ORDER BY revision", [duda!.target.id]);
    assert.deepEqual(versiones.map((v) => Number(v.revision)), [1, 2], "la anterior queda");
    const [edge] = await m.db.rawQuery<{ n: string }>("SELECT count(*)::text AS n FROM cognition_v2_edges WHERE data->>'relation'='supersedes'");
    assert.equal(Number(edge!.n), 2);
    assert.equal(await m.runtime.doubts.resolve(await m.identity(), duda!.id, "old"), null, "no se resuelve dos veces");
  } finally { await m.close(); }
});

test("si vale lo de antes, lo nuevo deja de contar y el grafo guarda que se contradijeron", async () => {
  const m = await dos();
  try {
    const [duda] = await m.runtime.doubts.list(await m.identity());
    const grafo = await new CognitiveGraphQuery(m.runtime.context).neighbors(await m.identity(), duda!.by.id);
    assert.ok(grafo!.edges.some((e) => (e as { relation: string }).relation === "contradicts"));
    await m.runtime.doubts.resolve(await m.identity(), duda!.id, "old"); await m.reposo();
    const notas = (await m.pregunta("¿Qué presupuesto tiene Sol?", "sábado")).contexto.split("\n").filter((l) => /"title":"Presupuesto de Sol"/.test(l));
    assert.equal(notas.length, 1); assert.match(notas[0]!, /1\.480/);
  } finally { await m.close(); }
});
