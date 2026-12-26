// EXAMEN_MEMORIA_V1 - la memoria que madura: un agente no decide por la persona, y olvidar olvida.
import { test } from "node:test";
import assert from "node:assert/strict";
import { recallToolset } from "../../apps/server/src/engine/cognition/v2/recall-tools.ts";
import { selectJournalSkill } from "../../apps/server/src/engine/cognition/v2/longitudinal/selector.ts";
import { urgencyOf } from "../../apps/server/src/engine/cognition/v2/slow.ts";
import { mundo } from "./mundo.ts";
import { dos } from "./dos-precios.ts";

test("un agente no decide por la persona: primero pregunta y espera", async () => {
  const m = await dos();
  try {
    const usa = async (duda: string) => (await recallToolset(m.runtime, m.db, { tenantId: "A", actorId: "alicia" }, "alicia", "viernes", new AbortController().signal))!.tools.find((t) => t.name === "resolver_duda")!.execute({ duda, vale: "ahora" });
    const [duda] = await m.runtime.doubts.list(await m.identity());
    await m.di("Hola, una cosa", "viernes");
    assert.match(JSON.stringify(await usa(duda!.id)), /Pregúntaselo primero/);
    await m.pregunta("¿Qué presupuesto tiene Sol?", "viernes");
    assert.match(JSON.stringify(await usa(duda!.id)), /Pregúntaselo primero/, "el mismo turno en que pregunta no vale");
    await m.di("Sí, ahora son 1.650", "viernes");
    assert.match(JSON.stringify(await usa(duda!.id)), /guardado":true.*1\.650/);
  } finally { await m.close(); }
});

test("olvidar el mensaje de la corrección olvida también la versión nueva", async () => {
  const m = await dos();
  try {
    const [duda] = await m.runtime.doubts.list(await m.identity());
    await m.runtime.doubts.resolve(await m.identity(), duda!.id, "new"); await m.reposo();
    const [turno] = await m.db.rawQuery<{ event_id: string }>("SELECT event_id FROM cognition_v2_events WHERE event->'payload'->>'threadId'='jueves' AND event->>'type'='cognition.v2.turn.admitted'");
    await m.runtime.context.projections.revoke("A", turno!.event_id);
    assert.doesNotMatch((await m.pregunta("¿Qué presupuesto tiene Sol?", "domingo")).contexto, /1\.650/);
  } finally { await m.close(); }
});

test("un número de nota inventado pierde el enlace, no la nota", async () => {
  const m = await mundo(() => ({ title: "Sol", body: "Sol abre los lunes.", changes: [{ note: 99, relation: "sustituye" }] }));
  try {
    await m.di("Sol abre los lunes"); await m.reposo();
    assert.equal((await m.runtime.doubts.list(await m.identity())).length, 0);
    assert.match((await m.pregunta("¿Cuándo abre Sol?")).contexto, /"content":"Sol abre los lunes\."/);
  } finally { await m.close(); }
});

test("se corrige como se habla, sin decir «corrige»", () => {
  for (const frase of ["Al final lo dejamos en 1.650", "Ya no es Marta, es Lucía", "Ahora son 1.650", "Me equivoqué con la fecha", "No es el lunes sino el martes", "Corrige la tarifa"]) assert.equal(selectJournalSkill(frase)?.id, "feedback", frase);
  assert.equal(selectJournalSkill("¿Y si subimos el precio?")?.id, "counterfactual");
  for (const frase of ["Llama a Sol mañana", "Manda el presupuesto a Lucía"]) assert.equal(selectJournalSkill(frase), undefined, frase);
});

test("la urgencia sale de la fecha que da el texto", () => {
  const hoy = Date.parse("2026-12-26T10:00:00Z");
  assert.deepEqual([undefined, "2026-12-27T09:00:00Z", "2026-12-30T09:00:00Z", "2027-01-20T09:00:00Z", "2026-11-01T09:00:00Z"].map((d) => urgencyOf(d, hoy)), [0, 1, .7, .4, 0]);
});
