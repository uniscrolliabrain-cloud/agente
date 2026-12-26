// EXAMEN_MEMORIA_V1 - la empresa en la cabeza: la cifra de hoy sale de la ficha, con el permiso de quien pregunta.
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createStore } from "../../apps/server/src/db.ts";
import { Fichas, type QuienEs } from "../../apps/server/src/fichas.ts";
import { fichasDe, pintaFichas, todoDeToolset } from "../../apps/server/src/fichas-contexto.ts";
import { completedTurnPrompt } from "../../apps/server/src/engine/cognition/v2/slow-observation.ts";
import { mundo } from "./mundo.ts";

const jefa = { id: "alicia", nombre: "Alicia", dirige: true }, eva = { id: "eva", nombre: "Eva", dirige: false }, tom = { id: "tom", nombre: "Tom", dirige: false };
const quienEs: QuienEs = async (id) => [jefa, eva, tom].find((q) => q.id === id) ?? null;
async function empresa(t: TestContext, db?: Awaited<ReturnType<typeof createStore>>) {
  const own = db ?? await createStore(); if (!db) t.after(() => own.close());
  const fichas = new Fichas(own), sol = randomUUID(), luz = randomUUID();
  await fichas.crea("clientes", sol, { nombre: "Hotel Sol", estado: "Cliente", datos: { valor: 1480, contacto: "Marta Ríos" } }, jefa);
  await fichas.crea("clientes", luz, { nombre: "Panadería Luz", datos: { valor: 300 } }, jefa);
  await fichas.crea("facturas", randomUUID(), { nombre: "Web nueva", estado: "Pendiente", datos: { tipo: "Emitida", cliente: sol, base: 1000 } }, jefa);
  await fichas.crea("gastos", randomUUID(), { nombre: "Comida con Sol", datos: { importe: 42 } }, eva);
  await fichas.cambia("clientes", sol, 1, { datos: { valor: 1650 } }, jefa);
  return { fichas, sol };
}
const dice = async (fichas: Fichas, q: typeof jefa, texto: string) => pintaFichas(await fichasDe(fichas, q, texto))[0] ?? "";

test("la ficha da el dato de hoy y de dónde viene, con lo que cuelga de ella", async (t) => {
  const { fichas } = await empresa(t), todo = await dice(fichas, jefa, "¿Cómo va el presupuesto del Hotel Sol?");
  assert.match(todo, /"Hotel Sol"[^}]*1650/); assert.match(todo, /1480 → 1650/); assert.match(todo, /relacionadas[^\]]*Web nueva/); assert.doesNotMatch(todo, /Panadería/);
  assert.match(await dice(fichas, jefa, "llama a Marta"), /Hotel Sol/, "por la persona de contacto");
  assert.equal(await dice(fichas, jefa, "Hola, ¿qué tal estás?"), ""); assert.equal(await dice(fichas, jefa, "Escríbeme un poema sobre el mar"), "");
  const sitio = await dice(fichas, jefa, "¿Cuántos clientes tenemos?"); assert.match(sitio, /"hay":2/); assert.match(sitio, /total_euros":1950/);
  const versiones = pintaFichas(await fichasDe(fichas, jefa, "Hotel Sol")); assert.ok(versiones.length === 3 && versiones[2]!.length < versiones[0]!.length);
});

test("«ponme al día» trae lo de la semana y los avisos, de lo que cada uno puede ver", async (t) => {
  const { fichas } = await empresa(t); await fichas.crea("cobros", randomUUID(), { nombre: "Señal Luz", datos: {} }, jefa).catch(() => {});
  const todo = await dice(fichas, jefa, "Ponme al día"); assert.match(todo, /ultima_semana[\s\S]*Hotel Sol[\s\S]*Cambió/); assert.match(todo, /Web nueva/);
  assert.doesNotMatch(await dice(fichas, tom, "¿Qué ha pasado hoy?"), /Web nueva|Comida/); assert.doesNotMatch(await dice(fichas, jefa, "¿Cómo va el Hotel Sol?"), /ultima_semana/);
});

test("cada uno ve lo que puede: el dinero, quien dirige; los gastos, quien los apuntó", async (t) => {
  const { fichas } = await empresa(t);
  assert.doesNotMatch(await dice(fichas, tom, "¿Cómo va el Hotel Sol?"), /Web nueva|Comida/); assert.match(await dice(fichas, tom, "¿Cómo va el Hotel Sol?"), /1650/);
  assert.match(await dice(fichas, eva, "¿Qué comida apunté con Sol?"), /Comida con Sol/); assert.equal(await dice(fichas, tom, "¿Cuántas facturas hay pendientes?"), "");
});

test("«cuéntame todo de Sol» junta fichas, notas, documentos y chats, y sin permiso no hay herramienta", async (t) => {
  const { fichas } = await empresa(t), signal = new AbortController().signal, scope = { tenantId: "A", actorId: "alicia" };
  const fuentes = { notas: async () => [{ titulo: "Sol", dice: "Quiere abrir en marzo", cuando: "2026-12-01" }], documentos: async () => { throw Error("sin buscador"); }, chats: async () => ({ hay: 1 }) };
  const set = await todoDeToolset(fichas, quienEs, fuentes, scope, "alicia", signal), r = JSON.stringify(await set!.tools[0]!.execute({ de: "Hotel Sol" }));
  assert.match(r, /1480 → 1650/); assert.match(r, /abrir en marzo/); assert.match(r, /Web nueva/); assert.match(r, /"documentos":\[\]/, "si falta una fuente, lo demás llega");
  assert.equal(await todoDeToolset(fichas, quienEs, fuentes, scope, "eva", signal), null); assert.equal(await todoDeToolset(fichas, quienEs, fuentes, { tenantId: "A", actorId: "nadie" }, "nadie", signal), null);
});

test("llega al chat y a Slow sin que nadie lo busque", async (t) => {
  const m = await mundo();
  try {
    const { fichas } = await empresa(t, m.db), pedidas: string[] = [];
    m.runtime.companyFacts = async ({ actorId }, question) => { pedidas.push(question); const q = await quienEs(actorId, "A"), e = await fichasDe(fichas, q!, question); return { versions: pintaFichas(e), mentioned: "Hotel Sol, 1650" }; };
    assert.match((await m.pregunta("¿Cuánto vale el Hotel Sol?", "h1")).contexto, /1650/); assert.match((await m.pregunta("¿Y quién es el contacto?", "h1")).contexto, /Marta Ríos/, "la pregunta que sigue el hilo también");
    m.runtime.companyFacts = async () => { throw Error("sin fichas"); }; assert.ok((await m.pregunta("¿Cuánto vale el Hotel Sol?", "h2")).contexto, "si falla se contesta igual");
    assert.match(completedTurnPrompt({ professional: { name: "LAIA", role: "asistente" }, company: "Hotel Sol, 1650" }, 0, ""), /fichas de la empresa.*Hotel Sol, 1650/);
  } finally { await m.close(); }
});
