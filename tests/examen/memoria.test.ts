// EXAMEN_MEMORIA_V1 - bloque «que no se pierda nada». Cada caso reproduce algo que se perdía.
import assert from "node:assert/strict";
import { test } from "node:test";
import { recallToolset } from "../../apps/server/src/engine/cognition/v2/recall-tools.ts";
import { renderMemories, type SprintMemory } from "../../apps/server/src/engine/agents/personas/professional-memories.ts";
import { mundo } from "./mundo.ts";

const decir = (body: string, family: "decision" | "observation" = "observation") => ({ title: body.slice(0, 40), body, family });
const texto = (input: { context?: { body: string }[] }) => input.context?.[0]?.body ?? "";

test("lo hablado se encuentra preguntando con otras palabras, sin tildes y en plural", async () => {
  const m = await mundo();
  try {
    await m.di("El presupuesto de la peluquería Sol es de 1.480 euros");
    await m.di("La reunión con el gestor será en Cádiz");
    for (const q of ["¿Qué presupuesto acordamos para Sol?", "que presupuestos tienen las peluquerias", "¿Cuánto cuesta lo de la PELUQUERÍA?"])
      assert.match((await m.pregunta(q)).contexto, /1\.480 euros/, q);
    assert.match((await m.pregunta("donde es la reunion")).contexto, /Cádiz/);
  } finally { await m.close(); }
});

test("una decisión antigua entra aunque haya 120 notas nuevas del mismo tema", { timeout: 90000 }, async () => {
  const m = await mundo((input) => decir(texto(input), /decidimos/i.test(texto(input)) ? "decision" : "observation"));
  try {
    await m.di("Decidimos cobrar la web de Sol en dos pagos"); await m.reposo();
    const [row] = await m.db.rawQuery<{ data: Record<string, unknown> }>("SELECT data FROM cognition_v2_objects WHERE tenant='A' AND id LIKE 'slow:%'");
    const identity = await m.identity();
    for (let i = 0; i < 120; i++) {
      const id = `nota:${i}`, at = new Date(Date.now() + i).toISOString();
      const { inferenceDependencies: _d, classification: _c, ontology: _o, ...base } = row!.data as Record<string, unknown>;
      await m.runtime.context.projections.apply({ ...base, id, title: `Web de Sol ${i}`, body: `Repaso ${i} de la web de Sol: todo sigue igual`, evidence: [{ tenantId: "A", kind: "event", id, revision: 1 }], sourceEventId: id, createdAt: at,
        visibility: { ...(base.visibility as object), policyRevision: identity.policyRevision } }, String(i));
    }
    assert.match((await m.pregunta("¿Qué decidimos de la web de Sol?")).contexto, /dos pagos/);
  } finally { await m.close(); }
});

test("republicar el perfil o cambiar el nombre no borra la conversación ni lo aprendido", async () => {
  const m = await mundo((input) => decir(texto(input)));
  try {
    m.profesional("marcos", "Marcos");
    await m.di("El presupuesto de Sol es de 1.480 euros", "chat-1", "marcos", "Apuntado, 1.480."); await m.reposo();
    m.profesional("marcos", "Marcos Vidal", "Director de ventas");
    const mismo = await m.pregunta("¿Seguimos?", "chat-1", "marcos");
    assert.match(mismo.historial, /1\.480 euros[\s\S]*Apuntado/, "la conversación continúa");
    const otro = await m.pregunta("¿Qué presupuesto tiene Sol?", "chat-2", "marcos");
    assert.match(otro.contexto, /1\.480 euros/, "lo aprendido sigue");
  } finally { await m.close(); }
});

test("retirar a un profesional sigue cortando lo hablado con él", async () => {
  const m = await mundo((input) => decir(texto(input)));
  try {
    m.profesional("marcos", "Marcos");
    await m.di("Dato privado con Marcos: 1.480 euros", "chat-1", "marcos"); await m.reposo();
    m.profesional("marcos", "Marcos", "Ventas", false);
    assert.doesNotMatch((await m.pregunta("¿Qué dato privado hay de 1.480 euros?")).contexto, /Dato privado con Marcos/);
    await assert.rejects(m.di("¿Sigues ahí?", "chat-1", "marcos"));
  } finally { await m.close(); }
});

test("cambiar el rol de una persona no oculta lo suyo; salir de la empresa sí", async () => {
  const m = await mundo((input) => decir(texto(input)));
  try {
    await m.di("El presupuesto de Sol es de 1.480 euros"); await m.reposo();
    const antes = await m.identity();
    const [pertenencia] = await m.db.rawQuery<{ data: { id: string } }>("SELECT data FROM records WHERE owner='alicia' AND kind='user-tenants'");
    await m.db.put("alicia", "user-tenants", { ...pertenencia!.data, role: "member" }); m.memberships.invalidate("alicia");
    assert.notEqual((await m.identity()).policyRevision, antes.policyRevision, "el cambio de rol se nota");
    await assert.rejects(m.runtime.context.assertAuthorized(antes), /DENIED/, "un permiso viejo ya no vale");
    const { contexto } = await m.pregunta("¿Qué presupuesto tiene Sol?");
    assert.match(contexto, /1\.480 euros[^\n]*longitudinal_excerpt/, "sus palabras");
    assert.match(contexto, new RegExp(`1\\.480 euros[^\\n]*longitudinal_excerpt[^\\n]*"said":"${new Date().toISOString().slice(0, 10)}"`), "con el día en que lo dijo");
    assert.match(contexto, /1\.480 euros[^\n]*"epistemic":"inference"/, "sus notas");
    await m.db.put("system", "users", { id: "alicia", data: { active: false } });
    await assert.rejects(m.pregunta("¿Qué presupuesto tiene Sol?"));
  } finally { await m.close(); }
});

test("una frase ocupa un sitio en el contexto, no tres", async () => {
  const m = await mundo((input) => decir(`Nota: ${texto(input)}`));
  try {
    await m.di("Corrige la tarifa: el presupuesto de Sol es de 1.480 euros"); await m.reposo();
    const { contexto } = await m.pregunta("¿Qué presupuesto tiene Sol?");
    assert.equal(contexto.split(/"content":"[^"]*Nota: |text\\":\\"[^"]*Nota: |body\\":\\"[^"]*Nota: /).length - 1, 1);
    assert.doesNotMatch(contexto, /Análisis guardado|análisis guardado/, "los avisos internos no ocupan sitio");
    assert.doesNotMatch(contexto, /¿Qué presupuesto tiene Sol\?/, "la pregunta no es un recuerdo de sí misma");
  } finally { await m.close(); }
});

test("lo que se pide recordar a uno lo saben los demás, una sola vez, y se olvida con su mensaje", async () => {
  const m = await mundo();
  try {
    m.profesional("marcos", "Marcos");
    await m.di("Recuerda que Sol paga siempre por transferencia", "chat-laia");
    const scope = { tenantId: "A", actorId: "alicia" };
    const usa = async (name: string, args: object) => (await recallToolset(m.runtime, m.db, scope, "alicia", "chat-laia", new AbortController().signal))!.tools.find((t) => t.name === name)!.execute(args);
    assert.deepEqual(await usa("remember_fact", { text: "Sol paga siempre por transferencia", about: "Sol" }), { guardado: true });
    assert.deepEqual(await usa("remember_fact", { text: "sol paga siempre por transferencia." }), { guardado: true, ya_lo_sabia: true });
    await m.reposo();
    const { contexto } = await m.pregunta("¿Cómo paga Sol?", "chat-marcos", "marcos");
    assert.match(contexto, /"content":"Sol paga siempre por transferencia"[^\n]*"title":"Sol"/);
    const [turno] = await m.db.rawQuery<{ event_id: string }>("SELECT event_id FROM cognition_v2_events WHERE event->'payload'->>'threadId'='chat-laia' AND event->>'type'='cognition.v2.turn.admitted'");
    await m.runtime.context.projections.revoke("A", turno!.event_id);
    assert.doesNotMatch((await m.pregunta("¿Cómo paga Sol?", "chat-3")).contexto, /transferencia/);
    assert.equal(await recallToolset(m.runtime, m.db, scope, "otra", "chat-laia", new AbortController().signal), null);
  } finally { await m.close(); }
});

test("se busca en todos los chats de la persona, y en ninguno ajeno", async () => {
  const m = await mundo();
  try {
    const guarda = (owner: string, id: string, content: string, timestamp: string) => m.db.put(owner, "conversations", { id, messages: [{ id: "1", role: "user", content, timestamp }] });
    await m.db.put("alicia", "threads", { id: "viejo", title: "Peluquerías" });
    await guarda("alicia", "viejo", "Al final la reunión con Sol se hará en Cádiz", "2026-09-01T10:00:00Z");
    await guarda("alicia", "otro", "¿Dónde es la reunión con Sol?", "2026-12-01T10:00:00Z");
    await guarda("berta", "ajeno", "La reunión secreta con Sol es en Sevilla", "2026-12-01T10:00:00Z");
    const set = await recallToolset(m.runtime, m.db, { tenantId: "A", actorId: "alicia" }, "alicia", "chat-1", new AbortController().signal);
    const busca = (args: object) => set!.tools.find((t) => t.name === "buscar_en_chats")!.execute(args) as Promise<{ hay: number; mensajes: { texto: string; conversacion: string }[] }>;
    const r = await busca({ texto: "donde es la reunion con sol" });
    assert.equal(r.hay, 2); assert.match(r.mensajes[0]!.texto, /Cádiz/, "la respuesta va antes que la pregunta"); assert.equal(r.mensajes[0]!.conversacion, "Peluquerías");
    assert.equal((await busca({ texto: "reunión Sol", desde: "2026-11-01" })).hay, 1);
  } finally { await m.close(); }
});

test("un sprint de hace días se recuerda si la pregunta va de él", () => {
  const sprint = (sprintId: string, day: string, title: string): SprintMemory => ({ id: sprintId, person: "marcos", sprintId, origin: "sprint", day, at: `${day}T10:00:00Z`, title, summary: `Resumen de ${title}`, proposals: [], missing: [], artifactId: "a", taskId: "t", reviewed: false });
  const todos = [sprint("M-9-1", "2026-12-25", "Llamadas"), sprint("M-2-1", "2026-12-18", "Lista de peluquerías")];
  assert.match(renderMemories(todos, "2026-12-25", "¿qué encontraste de las peluquerías?").join(""), /M-2-1/);
  assert.doesNotMatch(renderMemories(todos, "2026-12-25", "¿qué tal hoy?").join(""), /M-2-1/);
});
