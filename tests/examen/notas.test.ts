// EXAMEN_MEMORIA_V1 - la memoria en manos de la persona: ver, corregir, tener a mano y olvidar de verdad.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changeNote, forgetNote, listNotes } from "../../apps/server/src/engine/cognition/v2/notes.ts";
import { mundo } from "./mundo.ts";

test("lo que se corrige lo saben los agentes, y lo que se olvida no vuelve por ningún lado", async () => {
  const m = await mundo((input) => { const said = input.context!.map((c) => c.body).find((b) => /Luz|sábados/.test(b)); return said ? { title: /Luz/.test(said) ? "Panadería Luz" : "Horario", body: said } : null; });
  try {
    await m.di("La contraseña del portal de Panadería Luz la lleva Marta", "uno"); await m.di("No abrimos los sábados", "dos"); await m.di("A mí me pagan 2.900 euros", "tres", undefined, "Entendido.", "berta"); await m.reposo();
    const yo = await m.identity(), berta = await m.identity("berta"), lista = () => listNotes(m.runtime, yo), proyecta = async () => { while (await m.runtime.projector.tick("A")); };
    assert.deepEqual((await lista()).map((n) => n.title).sort(), ["Horario", "Panadería Luz"]); assert.equal((await listNotes(m.runtime, yo, "panaderías")).length, 1);
    const luz = (await listNotes(m.runtime, yo, "Luz"))[0]!, horario = (await listNotes(m.runtime, yo, "sábados"))[0]!;
    assert.equal(await changeNote(m.runtime, berta, luz.id, luz.revision, { text: "Lo que yo quiera" }), null, "nadie toca lo de otro"); assert.equal(await forgetNote(m.runtime, berta, luz.id), false);
    const nueva = await changeNote(m.runtime, yo, horario.id, horario.revision, { text: "Abrimos los sábados por la mañana" }); await proyecta();
    assert.equal(nueva!.sure, true); assert.equal(await changeNote(m.runtime, yo, horario.id, horario.revision, { text: "Tarde" }), null, "sobre una versión vieja no se escribe");
    const nota = (await m.pregunta("¿Abrimos los sábados?", "cuatro")).contexto.split("\n").find((l) => l.includes('"title":"Horario"')); assert.match(nota!, /por la mañana.*Corregido por la persona.*Antes, desde el .*No abrimos/);
    assert.equal((await changeNote(m.runtime, yo, luz.id, luz.revision, { pinned: true }))!.pinned, true); await proyecta(); assert.equal((await lista())[0]!.title, "Panadería Luz", "lo que está a mano va primero");
    assert.equal(await forgetNote(m.runtime, yo, luz.id), true); await proyecta(); assert.deepEqual((await lista()).map((n) => n.title), ["Horario"]);
    assert.doesNotMatch((await m.pregunta("¿Quién lleva la contraseña del portal de Luz?", "cinco")).contexto, /Marta/, "ni la nota, ni la frase literal, ni lo derivado");
    assert.doesNotMatch((await m.pregunta("¿Sigues ahí?", "uno")).historial, /Marta/, "ni la conversación donde se dijo");
  } finally { await m.close(); }
});

test("lo que la persona pidió recordar también se suelta, se corrige y se olvida", async () => {
  const m = await mundo();
  try {
    await m.di("Apunta que el logo de Tucán es verde", "uno");
    const yo = await m.identity(), [turno] = await m.db.rawQuery<{ id: string }>("SELECT event_id AS id FROM cognition_v2_events WHERE tenant='A' AND event->'payload'->>'text' LIKE '%Tucán%'");
    const proyecta = async () => { while (await m.runtime.projector.tick("A")); };
    await m.runtime.memories.remember(yo, { text: "El logo de Tucán es verde", about: "Tucán", sourceEventId: turno!.id }); await proyecta();
    const una = async () => (await listNotes(m.runtime, yo, "Tucán")).find((n) => n.title === "Tucán")!;
    let nota = await una(); assert.equal(nota.pinned, true);
    nota = (await changeNote(m.runtime, yo, nota.id, nota.revision, { pinned: false }))!; await proyecta(); assert.equal((await una()).pinned, false);
    await changeNote(m.runtime, yo, nota.id, nota.revision, { text: "El logo de Tucán es azul" }); await proyecta(); assert.match((await una()).text, /azul\nCorregido/);
    assert.match((await m.pregunta("¿De qué color es el logo de Tucán?", "dos")).contexto, /es azul/);
    assert.equal(await forgetNote(m.runtime, yo, nota.id), true); await proyecta();
    assert.doesNotMatch((await m.pregunta("¿De qué color es el logo de Tucán?", "tres")).contexto, /verde|azul/);
  } finally { await m.close(); }
});
