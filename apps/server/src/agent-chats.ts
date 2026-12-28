// Un chat por agente: rutas para abrir el de cada uno y leer su línea del tiempo.
//
// UN_CHAT_POR_AGENTE_V1 - no copia ni reescribe conversaciones: cada trozo señala una parte de una conversación guardada.
// Las antiguas que mezclaban agentes se leen repartidas; nunca se sigue hablando en ellas.
import { randomUUID } from "node:crypto";
import type { Hono } from "hono";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { AutomationThreads } from "./engine/automation-thread.ts";
import { NAMES, PROFESSIONALS, professionalOf, type Professional } from "./engine/agents/personas/professional-brief.ts";
import { FULL_MESSAGES, piecesOf, type AgentThread, type Piece } from "../../../packages/domain/src/agent-timeline.ts";
import { AppError } from "./errors.ts";
import { currentTenantScope } from "./tenant-scope.ts";

export function agentChatRoutes(app: Hono<{ Variables: { owner: string; threadTenantId: string; threadActorId: string } }>, db: TenantScopedStore, automation: Pick<AutomationThreads, "get">) {
  // Los trozos se calculan una vez por versión de cada conversación.
  const ready = new Map<string, { at: string; pieces: Piece[] }>();
  const read = async (owner: string) => {
    const [threads, conversations] = await Promise.all([db.list<AgentThread>(owner, "threads"), db.list<{ id: string; messages?: unknown[] }>(owner, "conversations")]);
    const said = new Map(conversations.map((c) => [c.id, c.messages ?? []])), tenant = currentTenantScope()?.tenantId ?? "";
    return threads.map((thread) => {
      const key = JSON.stringify([tenant, owner, thread.id]), kept = ready.get(key), at = `${thread.updatedAt}|${thread.title}|${thread.agent ?? ""}`;
      const pieces = kept?.at === at ? kept.pieces : piecesOf(thread, said.get(thread.id) ?? []);
      ready.delete(key); ready.set(key, { at, pieces });
      if (ready.size > 5000) ready.delete(ready.keys().next().value!);
      return { thread, pieces };
    });
  };
  /** La conversación en la que se sigue hablando con un agente. */
  const current = (all: Awaited<ReturnType<typeof read>>, agent: Professional) => all.map((x) => x.thread)
    .filter((t) => t.agent === agent).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const agentOf = (value: string): Professional => {
    const agent = PROFESSIONALS.find((p) => p === value) ?? professionalOf(value);
    if (!agent) throw new AppError("Ese agente no existe", 404);
    return agent;
  };

  app.get("/agentes", async (c) => {
    const all = await read(c.get("owner"));
    return c.json({ agents: PROFESSIONALS.map((agent) => {
      const pieces = all.flatMap((x) => x.pieces).filter((p) => p.agent === agent);
      return { agent, name: NAMES[agent], threadId: current(all, agent)?.id ?? null, pieces: pieces.length,
        updatedAt: pieces.reduce<string | null>((top, p) => !top || p.until > top ? p.until : top, null) };
    }) });
  });
  app.get("/agentes/:agente", async (c) => {
    const agent = agentOf(c.req.param("agente")), all = await read(c.get("owner"));
    return c.json({ agent, name: NAMES[agent], threadId: current(all, agent)?.id ?? null,
      pieces: all.flatMap((x) => x.pieces).filter((p) => p.agent === agent).sort((a, b) => a.at.localeCompare(b.at)) });
  });
  // Abre su chat: el que está en marcha, la última conversación antigua que fue solo suya o una nueva.
  app.post("/agentes/:agente/abrir", async (c) => {
    const owner = c.get("owner"), agent = agentOf(c.req.param("agente")), fresh = c.req.query("nuevo") === "1", all = await read(owner);
    const open = current(all, agent);
    if (open && (open.messageCount === 0 || (!fresh && open.messageCount < FULL_MESSAGES))) return c.json(open);
    if (!open && !fresh) {
      const old = all.filter(({ thread, pieces }) => !thread.agent && thread.messageCount < FULL_MESSAGES && pieces.length > 0 && pieces.every((p) => p.agent === agent))
        .sort((a, b) => b.thread.updatedAt.localeCompare(a.thread.updatedAt));
      for (const { thread } of old) {
        if (await automation.get({ tenantId: c.get("threadTenantId"), actorId: owner }, thread.id)) continue;
        const taken = await db.compareAndSwapExact<AgentThread>(owner, "threads", thread.id, { ...thread }, { agent });
        if (taken) return c.json(taken);
      }
    }
    const now = new Date().toISOString(), thread: AgentThread = { id: randomUUID(), title: "Nuevo chat", createdAt: now, updatedAt: now, messageCount: 0, agent };
    await db.transaction(async (tx) => {
      await tx.put(owner, "threads", thread);
      await tx.put(owner, "conversations", { id: thread.id, messages: [] });
    });
    return c.json(thread, 201);
  });
}
