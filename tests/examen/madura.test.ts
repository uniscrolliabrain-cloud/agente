// EXAMEN_MEMORIA_V1 - la memoria que madura: lo nuevo no pisa lo dicho, se pregunta una vez y queda la historia.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mundo } from "./mundo.ts";
import { recallToolset } from "../../apps/server/src/engine/cognition/v2/recall-tools.ts";
import { selectJournalSkill } from "../../apps/server/src/engine/cognition/v2/longitudinal/selector.ts";
import { urgencyOf } from "../../apps/server/src/engine/cognition/v2/slow.ts";
import { CognitiveGraphQuery } from "../../apps/server/src/engine/cognition/v2/graph.ts";

const precio = () => mundo((input) => {
  const said = input.context!.map((c) => c.body).join(" ");
  if (/1\.650/.test(said) && !/1\.480/.test(said)) return { title: "Presupuesto de Sol", body: "El presupuesto de Sol es ahora de 1.650 euros.",
    changes: (input.known ?? []).filter((k) => /1\.480/.test(k.body)).map((k) => ({ note: k.n, relation: "sustituye" })) };
  return /1\.480/.test(said) ? { title: "Presupuesto de Sol", body: "El presupuesto de Sol es de 1.480 euros.", family: "decision" } : null;
});
const dos = async () => {
  const m = await precio();
  await m.di("El presupuesto de Sol es de 1.480 euros", "lunes"); await m.reposo();
  await m.di("Al final el presupuesto de Sol lo dejamos en 1.650", "jueves"); await m.reposo();
  return m;
};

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
