// EXAMEN_MEMORIA_V1 - visto en la antesala con el modelo real: Slow lee tarde y la clasificación cita de más.
import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyOntologyProposal } from "../../apps/server/src/engine/cognition/chromatic/card-ontology.ts";
import { precio } from "./dos-precios.ts";
import { mundo } from "./mundo.ts";

test("si 1.480 se lee cuando ya se había anotado 1.650, no pasa por lo nuevo: hay una duda y va en su orden", async () => {
  const m = await precio();
  try {
    await m.di("El presupuesto de Sol es de 1.480 euros", "lunes"); await m.di("Al final el presupuesto de Sol lo dejamos en 1.650", "jueves");
    const yo = await m.identity(), [turno] = await m.db.rawQuery<{ id: string }>("SELECT event_id AS id FROM cognition_v2_events WHERE tenant='A' AND event->'payload'->>'text' LIKE '%1.650%'");
    await m.runtime.memories.remember(yo, { text: "El presupuesto de Sol es de 1.650 euros", sourceEventId: turno!.id }); while (await m.runtime.projector.tick("A"));
    // Como el proceso de fondo: una frase, su nota, y a la siguiente.
    while (await m.runtime.observeCompletedTurn("A")) { while (await m.runtime.slow.tick("A")); while (await m.runtime.projector.tick("A")); }
    const visto = (texto: RegExp) => m.slow.find((s) => texto.test(s.context![0]!.body))!.known?.map((k) => k.body).join() ?? "";
    assert.doesNotMatch(visto(/1\.480/), /1\.650/, "lo dicho después no se le enseña como anterior"); assert.match(visto(/1\.650/), /1\.480/);
    const dudas = await m.runtime.doubts.list(yo);
    assert.equal(dudas.length, 1); assert.match(dudas[0]!.before, /1\.480/); assert.match(dudas[0]!.now, /1\.650/);
  } finally { await m.close(); }
});

test("lo que el agente ya apuntó de esa misma frase no abre una duda consigo mismo", async () => {
  const m = await mundo((input) => ({ title: "Tarifa Mar", body: "La tarifa de Mar es de 90 euros.", changes: (input.known ?? []).map((k) => ({ note: k.n, relation: "sustituye" })) }));
  try {
    await m.di("La tarifa de Mar es de 90 euros", "uno");
    const yo = await m.identity(), [turno] = await m.db.rawQuery<{ id: string }>("SELECT event_id AS id FROM cognition_v2_events WHERE tenant='A' AND event->'payload'->>'text' LIKE '%Mar%'");
    await m.runtime.memories.remember(yo, { text: "Tarifa de Mar: 90 euros", sourceEventId: turno!.id }); while (await m.runtime.projector.tick("A"));
    await m.reposo(); assert.equal(m.slow[0]!.known?.length, 1, "la ve"); assert.deepEqual(await m.runtime.doubts.list(yo), []);
  } finally { await m.close(); }
});

test("una clasificación que cita otra frase de la conversación no tira la nota; una inventada sí", async () => {
  const m = await mundo((input) => ({ title: "Nota", body: input.context![0]!.body }));
  try {
    await m.di("El plazo es el martes", "uno"); await m.di("La sala es la azul", "uno"); await m.di("Paga Ana", "uno"); await m.reposo();
    assert.ok(m.slow.some((s) => s.evidence.length > 1), "se le dan varias frases y la nota se apoya en una");
    const estados = await m.db.rawQuery<{ state: string }>("SELECT state FROM cognition_v2_slow_jobs"); assert.deepEqual(estados.map((e) => e.state), ["completed", "completed", "completed"]);
  } finally { await m.close(); }
  const falsa = await mundo((input) => ({ title: "Nota", body: "Algo", ontology: { ...emptyOntologyProposal([{ tenantId: "A", kind: "event", id: "human:inventada", revision: 1 }]), ...(input.contextDigest ? { contextDigest: input.contextDigest } : {}) } }));
  try {
    await falsa.di("El plazo es el martes", "uno"); while (await falsa.runtime.observeCompletedTurn("A")); await falsa.runtime.slow.tick("A");
    const [job] = await falsa.db.rawQuery<{ state: string; failure_code: string }>("SELECT state,failure_code FROM cognition_v2_slow_jobs"); assert.notEqual(job!.state, "completed"); assert.equal(job!.failure_code, "UNANCHORED_ONTOLOGY_EVIDENCE");
  } finally { await falsa.close(); }
});
