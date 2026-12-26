// NOTA_VACIA_V1 y TRATO_V1 - lo que no enseña nada no ocupa la memoria, y se contesta a lo que la persona dice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyOntologyProposal } from "../../apps/server/src/engine/cognition/chromatic/card-ontology.ts";
import { ANSWER_FIRST } from "../../apps/server/src/engine/spoken.ts";
import { mundo } from "./mundo.ts";

test("una nota vacía se archiva con su origen y no la lee nadie; una útil, aunque dudosa, sí", async () => {
  const m = await mundo((input) => {
    const vacia = (input.context ?? []).some((c) => /pescado/.test(c.body)), ontology = emptyOntologyProposal(input.evidence); ontology.contextDigest = input.contextDigest;
    Object.assign(ontology.dimensions, vacia ? { relevance: .3, novelty: .1 } : { relevance: .7, novelty: .1 });
    return vacia ? { title: "Pregunta sobre pescado", body: "La persona preguntó por pescado y el profesional se ofreció a ayudar.", epistemic: "unknown", ontology }
      : { title: "Entrega de Faro", body: "Quizá Faro se entregue el jueves.", epistemic: "unknown", ontology };
  });
  try {
    await m.di("Dime algo del pescado", "a", undefined, "Dime qué necesitas."); await m.reposo();
    await m.di("Puede que Faro se entregue el jueves", "b"); await m.reposo();
    const filas = await m.db.rawQuery<{ title: string; estado: string; origen: number }>("SELECT data->>'title' AS title,data->>'lifecycle' AS estado,jsonb_array_length(data->'evidence') AS origen FROM cognition_v2_objects WHERE id LIKE 'slow:%'");
    assert.deepEqual(filas.map((f) => [f.title, f.estado]).sort(), [["Entrega de Faro", "active"], ["Pregunta sobre pescado", "expired"]]);
    assert.ok(filas.every((f) => Number(f.origen) > 0), "archivada, no perdida: conserva de dónde sale");
    const { contexto } = await m.pregunta("¿Qué sabes del pescado y de Faro?");
    assert.doesNotMatch(contexto, /se ofreció a ayudar/); assert.match(contexto, /entregue el jueves/);
    assert.ok(contexto.endsWith(ANSWER_FIRST), "cómo contestar es lo último que lee"); assert.equal(contexto.split("[Cómo contestar]").length, 2);
  } finally { await m.close(); }
});
