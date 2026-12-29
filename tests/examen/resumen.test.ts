// EXAMEN_MEMORIA_V1 - una conversación larga no pierde su principio, y olvidar un mensaje deshace el resumen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConversationSummaries } from "../../apps/server/src/engine/cognition/v2/conversation-summary.ts";
import { mundo } from "./mundo.ts";

test("sin nadie conectado Slow solo trabaja si hay cupo del día y algo que hacer", async () => {
  const m = await mundo();
  try {
    assert.equal(await m.runtime.aloneBudget("A", 2), false, "nada pendiente"); await m.di("El plazo es el martes");
    assert.equal(await m.runtime.aloneBudget("A"), true, "sin cupo propio, Slow acaba lo pendiente"); assert.equal(await m.runtime.aloneBudget("A", 0), false, "con 0 espera a la persona");
    assert.deepEqual([await m.runtime.aloneBudget("A", 2), await m.runtime.aloneBudget("A", 2), await m.runtime.aloneBudget("A", 2)], [true, true, false]);
  } finally { await m.close(); }
});

test("lo que ya no cabe llega resumido; en otro chat, lo último con ese profesional; y lo olvidado no vuelve", async () => {
  const m = await mundo(), vistos: string[] = [];
  let ahora = Date.now(), falla = false;
  const resumen = new ConversationSummaries(m.db, m.runtime.humanTurns, () => m.identity(), async (_who, _prompt, said) => { if (falla) throw Error("sin modelo"); vistos.push(said); return `RESUMEN ${vistos.length}: ${/clave (\w+)/.exec(said)?.[1] ?? "sin clave"}`; }, () => ahora);
  (m.runtime as { summaries: ConversationSummaries }).summaries = resumen;
  const pasa = async () => { ahora += 60_000; let n = 0; while (await resumen.tick("A")) assert.ok(++n < 10); return n; };
  try {
    m.profesional("carla", "Carla", "Marketing");
    await m.di("La palabra es clave Ámbar", "largo", "carla"); assert.equal(await pasa(), 0, "una conversación corta no gasta");
    for (let i = 1; i < 11; i++) await m.di(`Seguimos con el punto ${i}`, "largo", "carla");
    falla = true; await assert.rejects(pasa()); falla = false;
    assert.equal(await pasa(), 1); assert.match(vistos[0]!, /clave Ámbar[\s\S]*Entendido/); assert.doesNotMatch(vistos[0]!, /punto 10/, "lo reciente ya va entero");
    assert.equal(await pasa(), 0, "no lo repite");
    const largo = await m.pregunta("¿Por dónde íbamos?", "largo", "carla"); assert.match(largo.contexto, /Resumen de lo anterior[^\n]*RESUMEN 1/); assert.doesNotMatch(largo.historial, /Ámbar/);
    assert.match((await m.pregunta("Hola", "nuevo", "carla")).contexto, /otras conversaciones[^\n]*RESUMEN 1/); assert.doesNotMatch((await m.pregunta("Hola", "con-laia")).contexto, /RESUMEN/, "cada profesional, lo suyo");
    for (let i = 11; i < 17; i++) await m.di(`Seguimos con el punto ${i}`, "largo", "carla");
    assert.equal(await pasa(), 1); assert.match(vistos.at(-1)!, /Resumen anterior:\nRESUMEN 1/); assert.doesNotMatch(vistos.at(-1)!, /punto 3\b/, "solo lo nuevo");
    const [ambar] = await m.db.rawQuery<{ event_id: string }>("SELECT event_id FROM cognition_v2_events WHERE event->'payload'->>'text' LIKE '%Ámbar'");
    await m.db.rawQuery("INSERT INTO cognition_v2_revocations(tenant,source) VALUES('A',$1)", [ambar!.event_id]);
    assert.doesNotMatch((await m.pregunta("¿Sigues ahí?", "largo", "carla")).contexto, /RESUMEN/);
    await pasa(); assert.doesNotMatch(vistos.at(-1)!, /Ámbar/, "se rehace sin lo olvidado");
  } finally { await m.close(); }
});
