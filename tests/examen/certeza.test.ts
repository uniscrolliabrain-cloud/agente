// EXAMEN_MEMORIA_V1 - el agente sabe, en palabras, si algo lo dijo la persona o solo se entendió.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mundo } from "./mundo.ts";

test("cada nota llega con lo segura que es, en claro", async () => {
  const m = await mundo((input) => { const said = input.context!.map((c) => c.body).find((b) => /Luz/.test(b)); return said ? { title: "Interés de Luz", body: "A Luz le interesa la web", epistemic: /quizá/.test(said) ? "hypothesis" : "inference" } : null; });
  try {
    await m.di("Luz preguntó dos veces por la web", "uno"); await m.di("Luz quizá quiera también tienda", "dos"); await m.reposo();
    const yo = await m.identity(), [turno] = await m.db.rawQuery<{ id: string }>("SELECT event_id AS id FROM cognition_v2_events WHERE tenant='A' AND event->'payload'->>'text' LIKE '%dos veces%'");
    await m.runtime.memories.remember(yo, { text: "Luz abre los lunes", sourceEventId: turno!.id }); while (await m.runtime.projector.tick("A"));
    const filas = (await m.pregunta("¿Qué sabemos de Luz?", "tres")).contexto.split("\n"), de = (texto: string) => filas.find((l) => l.includes(texto) && l.includes('"certainty"')) ?? "";
    assert.match(de("abre los lunes"), /"certainty":"lo dijo o lo confirmó la persona"/);
    assert.ok(filas.some((l) => /le interesa la web.*la persona no lo ha confirmado|la persona no lo ha confirmado.*le interesa la web/.test(l)));
    assert.ok(filas.some((l) => l.includes("le interesa la web") && l.includes("es una suposición")));
  } finally { await m.close(); }
});
