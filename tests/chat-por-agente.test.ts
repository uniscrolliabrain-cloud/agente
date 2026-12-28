// Prueba que cada agente tiene su chat y que lo hablado antes se cose en trozos con título, fecha y dos líneas.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { agentChatRoutes } from "../apps/server/src/agent-chats.ts";
import { NAMES, PROFESSIONALS } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { AGENT_NAMES, CHAT_AGENTS, FULL_MESSAGES, piecesOf, type AgentThread, type Piece } from "../packages/domain/src/agent-timeline.ts";
import { searchChats } from "../apps/server/src/engine/cognition/v2/recall-tools.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

const day = Date.parse("2026-12-20T09:00:00Z"), HOUR = 3_600_000;
const said = (at: number, role: "user" | "assistant", content: string, author?: string) => ({ id: `${at}-x`, role, content, timestamp: "10:00", ...(author ? { author } : {}) });
const thread = (id: string, messageCount: number, more: Partial<AgentThread> = {}): AgentThread => ({ id, title: "Nuevo chat", createdAt: new Date(day).toISOString(), updatedAt: new Date(day).toISOString(), messageCount, ...more });

test("los nombres son los mismos en el servidor y en la web", () => { assert.deepEqual([CHAT_AGENTS, AGENT_NAMES], [PROFESSIONALS, NAMES]); });
test("una conversación mezclada se reparte entre sus agentes, con lo que se preguntó a cada uno", () => {
  const list = [said(day, "user", "Hola"), said(day + 1, "assistant", "Buenos días", "LAIA"), said(day + 2, "user", "Pásame con Marcos"), said(day + 3, "assistant", "Soy **Marcos**", "Marcos"),
    said(day + 4, "user", "¿Y Rizos?"), said(day + 5, "assistant", "Va bien", "Marcos"), said(day + 6, "user", "Gonzo, un juego"), said(day + 7, "assistant", "Vamos", "Lucas")];
  const pieces = piecesOf(thread("t", list.length, { title: "Hola" }), list);
  assert.deepEqual(pieces.map((p) => [p.agent, p.from, p.to, p.whole]), [["laia", 0, 2, false], ["marcos", 2, 6, false], ["lucas", 6, 8, false]]);
  assert.deepEqual([pieces[1]!.title, pieces[1]!.lines], ["Pásame con Marcos", ["Tú: Pásame con Marcos", "Marcos: Va bien"]]);
  assert.equal(pieces.reduce((n, p) => n + p.to - p.from, 0), list.length, "no se pierde ningún mensaje");
});
test("un silencio largo empieza otro trozo, con su día", () => {
  const list = [said(day, "user", "Uno"), said(day + 1, "assistant", "Sí"), said(day + 26 * HOUR, "user", "Dos"), said(day + 26 * HOUR + 1, "assistant", "También"), said(day + 27 * HOUR, "user", "¿Sigues?")];
  const pieces = piecesOf(thread("t", list.length, { agent: "juan" }), list);
  assert.deepEqual(pieces.map((p) => [p.agent, p.at.slice(0, 10), p.to - p.from]), [["juan", "2026-12-20", 2], ["juan", "2026-12-21", 3]]);
  assert.equal(piecesOf(thread("v", 0), []).length, 0);
});

async function app() {
  const store = await createStore(), db = new TenantScopedStore(store, async () => "A"), web = new Hono<{ Variables: { owner: string; threadTenantId: string; threadActorId: string } }>();
  web.use("*", async (c, next) => { c.set("owner", "yo"); c.set("threadTenantId", "A"); c.set("threadActorId", "yo"); await runInTenantScope({ tenantId: "A", actorId: "yo" }, next); });
  agentChatRoutes(web, db, { get: async (_s: unknown, id: string) => id === "auto" ? { automationId: "a" } : null } as never);
  const save = (t: AgentThread, messages: unknown[]) => runInTenantScope({ tenantId: "A", actorId: "yo" }, async () => { await db.put("yo", "threads", t as never); await db.put("yo", "conversations", { id: t.id, messages } as never); });
  const open = async (agent: string, more = "") => await (await web.request(`/agentes/${agent}/abrir${more}`, { method: "POST" })).json() as AgentThread;
  return { store, db, web, save, open };
}

test("abrir a un agente sigue su última conversación propia y nunca una mezclada", async (t) => {
  const { store, web, save, open } = await app(); t.after(() => store.close());
  await save(thread("mezclada", 4), [said(day, "user", "a"), said(day, "assistant", "b", "LAIA"), said(day, "user", "c"), said(day, "assistant", "d", "Marcos")]);
  await save(thread("vieja", 2), [said(day, "user", "e"), said(day, "assistant", "f", "Marcos")]);
  await save(thread("auto", 2, { updatedAt: new Date(day + HOUR).toISOString() }), [said(day, "user", "e"), said(day, "assistant", "f", "Marcos")]);
  assert.equal((await open("agntia-marcos")).id, "vieja");
  assert.equal((await open("marcos")).agent, "marcos");
  const laia = await open("laia");
  assert.notEqual(laia.id, "mezclada"); assert.equal((await open("laia")).id, laia.id, "no se crean dos vacíos");
  const line = await (await web.request("/agentes/marcos")).json() as { threadId: string; pieces: Piece[] };
  assert.deepEqual([line.threadId, line.pieces.length], ["vieja", 3]);
  const all = await (await web.request("/agentes")).json() as { agents: { agent: string; pieces: number; threadId: string | null }[] };
  assert.deepEqual(all.agents.find((a) => a.agent === "laia"), { ...all.agents.find((a) => a.agent === "laia")!, pieces: 1, threadId: laia.id });
  assert.equal((await web.request("/agentes/nadie")).status, 500, "un agente que no existe no abre nada");
});
test("empezar de nuevo o llenar el chat abre otra conversación y la anterior queda en su línea", async (t) => {
  const { store, web, save, open } = await app(); t.after(() => store.close());
  await save(thread("larga", FULL_MESSAGES, { agent: "ana-publicista" }), [said(day, "user", "a"), said(day, "assistant", "b")]);
  const next = await open("ana-publicista"); assert.notEqual(next.id, "larga");
  await save(thread("corta", 2, { agent: "pedro" }), [said(day, "user", "a"), said(day, "assistant", "b")]);
  const fresh = await open("pedro", "?nuevo=1"); assert.notEqual(fresh.id, "corta");
  assert.equal((await open("pedro", "?nuevo=1")).id, fresh.id, "uno vacío basta");
  assert.equal((await (await web.request("/agentes/pedro")).json() as { pieces: Piece[] }).pieces[0]!.threadId, "corta");
});
test("buscar en los chats por fechas encuentra los mensajes de la web, que solo enseñan la hora", async () => {
  const messages = [said(day, "user", "El presupuesto de Rizos"), said(day + 48 * HOUR, "user", "El presupuesto de Pérez"), { id: randomUUID(), role: "user", content: "El presupuesto sin fecha", timestamp: "10:00" }];
  const db = { list: async (_o: string, kind: string) => (kind === "threads" ? [{ id: "t", title: "T" }] : [{ id: "t", messages }]) } as never;
  const found = await searchChats(db, "yo", { texto: "presupuesto", desde: "2026-12-20", hasta: "2026-12-20" });
  assert.deepEqual(found.mensajes.map((m) => m.texto).sort(), ["El presupuesto de Rizos", "El presupuesto sin fecha"]);
});
