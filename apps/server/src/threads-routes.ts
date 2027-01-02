// Conversaciones y revisiones de presentación.
import { projectResponseEdit, responseDigest } from "./engine/response-edit-patch.ts";
import { appendResponseRevision, type ResponseRevisionSeries } from "./engine/response-revisions.ts";
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import type { RateLimiter } from "./rate-limit.ts";
import { globalPresence } from "./engine/presence.ts";
import { globalEditLock } from "./engine/edit-lock.ts"; // TYPE_FIX_EDIT_LOCK_IMPORT_V1
import type { AuthzDeps } from "./engine/authz/pdp.ts";
import type { AutomationThreads } from "./engine/automation-thread.ts";
import { agentChatRoutes } from "./agent-chats.ts";
import { PROFESSIONALS } from "./engine/agents/personas/professional-brief.ts";
import { currentTenantScope } from "./tenant-scope.ts";
// THREADS_EDIT_LOCK_FIX_V1

interface Thread {
  id: string;
  title: string;
  version?: number;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  /** UN_CHAT_POR_AGENTE_V1 - de quién es. Ausente en las conversaciones de antes, que podían mezclar agentes. */
  agent?: string;
  // THREAD_ORGANIZE_V1 - proyecto y responsable, opcionales y persistidos en el
  // mismo registro JSONB (sin migracion).
  projectId?: string | null;
  assignedTo?: string | null;
  assignedKind?: "human" | "agent" | null;
}

export function threadRoutes(
  db: TenantScopedStore,
  limiter: RateLimiter,
  automationThreads: AutomationThreads,
  authz?: AuthzDeps,
  /** TRANSVERSAL_V3 - quien atiende el hilo segun el servidor; null con la funcion apagada. */
  interlocutor?: (threadId: string, agent?: string) => Promise<unknown>,
  /** BORRAR_Y_OLVIDAR_V1 - si la persona lo tiene activado; nulo si la memoria se queda. */
  olvida?: (tenantId: string, owner: string, threadId: string) => Promise<unknown>,
) {
  const app = new Hono<{ Variables: { owner: string; threadTenantId: string; threadActorId: string } }>();
  // THREAD_TENANT_SCOPE_V1 (A19 PS1): the selected session also partitions
  // rate limits, automation links, presence and edit locks.
  app.use("*", async (c, next) => {
    const scope = currentTenantScope();
    if (!scope) throw new AppError("Session required", 401);
    c.set("threadTenantId", scope.tenantId);
    c.set("threadActorId", scope.actorId);
    await next();
  });
  const resourceKey = (tenantId: string, owner: string, id: string) => JSON.stringify([tenantId, owner, id]);

  // Read a stable thread revision around the history read. READ COMMITTED alone
  // does not guarantee that two separate SELECTs observe the same commit.
  async function readThreadSnapshot(owner: string, id: string) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const before = await db.get<Thread>(owner, "threads", id);
      if (!before) throw new AppError("Thread not found", 404);
      const conversation = await db.get<{ messages: unknown[] }>(owner, "conversations", id);
      const after = await db.get<Thread>(owner, "threads", id);
      if (!after) throw new AppError("Thread not found", 404);
      if (before.updatedAt !== after.updatedAt) continue;
      if (!conversation || !Array.isArray(conversation.messages) ||
          conversation.messages.length !== after.messageCount)
        throw new AppError("Conversation unavailable; reload required", 409);
      return { thread: after, messages: conversation.messages };
    }
    throw new AppError("Conversación modificada. Recarga y vuelve a intentarlo.", 409);
  }

  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/", async (c) => {
    const owner = c.get("owner");
    const threads = await db.list<Thread>(owner, "threads");
    return c.json(threads.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
  });

  // TAKE_FOR_TENANT_THREADS_V1 - un intento por tenant+owner antes de crear el thread.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/", async (c) => {
    const owner = c.get("owner");
    // TAKE_FOR_TENANT_TENANTID_V1 â€” tenantId real, no owner.
    const verdict = limiter.takeForTenant(c.get("threadTenantId"), owner, "threads.create");
    if (!verdict.allowed) {
      const retrySec = Math.max(1, Math.ceil(verdict.retryAfterMs / 1000));
      c.header("Retry-After", String(retrySec));
      throw new AppError("Limite de conversaciones alcanzado. Prueba en " + retrySec + "s.", 429);
    }
    const body = z
      .object({ title: z.string().trim().max(200).optional(), agent: z.enum(PROFESSIONALS).optional() })
      .parse(await c.req.json().catch(() => ({})));
    const id = randomUUID();
    const now = new Date().toISOString();
    const thread: Thread = {
      id,
      title: body.title || "Nuevo chat",
      createdAt: now,
      updatedAt: now,
      messageCount: 0,
      ...(body.agent ? { agent: body.agent } : {}),
    };
    await db.transaction(async (tx) => {
      await tx.put(owner, "threads", thread);
      await tx.put(owner, "conversations", { id, messages: [] });
    });
    return c.json(thread, 201);
  });

  // UN_CHAT_POR_AGENTE_V1 - antes de «/:id»: quién tiene chat, sus trozos en orden y abrir el que toca.
  agentChatRoutes(app, db, automationThreads);

  // PRESENCE_TOUCH_V1 ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â el cliente marca su presencia al editar un thread.
  // Devuelve quiÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©n mÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡s estÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ editando. Ver miniaudit 04.
  app.post("/:id/presence", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const thread = await db.get(owner, "threads", id);
    if (!thread) throw new AppError("Thread not found", 404);
    // THREADS_USER_HEADER_VALIDATE_V1
    const userId = c.get("threadActorId");
    const result = globalPresence.touch(userId, "thread", resourceKey(c.get("threadTenantId"), owner, id));
    return c.json(result);
  });

  // PRESENCE_LEAVE_THREAD_V1 - desconexiÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â³n explÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â­cita.
  // Read presence without renewing the caller's lease.
  app.get("/:id/presence", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    if (!await db.get(owner, "threads", id)) throw new AppError("Thread not found", 404);
    const others = globalPresence.query("thread", resourceKey(c.get("threadTenantId"), owner, id))
      .filter(entry => entry.userId !== c.get("threadActorId"));
    return c.json({ others });
  });

  app.post("/:id/presence/leave", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const userId = c.get("threadActorId");
    if (!await db.get(owner, "threads", id)) throw new AppError("Thread not found", 404);
    globalPresence.leave(userId, "thread", resourceKey(c.get("threadTenantId"), owner, id));
    return c.json({ ok: true });
  });

  // RECONCILE_THREAD_V1 ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â el cliente pide el estado mÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡s reciente tras un 409.
  // Devuelve updatedAt + messages para comparar con lo que tenÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â­a.
  // Ver: docs/audits/04-multi-usuario-concurrente/miniaudit.md.
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  // THREAD_CONFLICT_VERSION_V1 - GET /:id/conflict: version actual del otro.
  app.get("/:id/conflict", async (c) => {
    const owner = c.get("owner");
    const thread = await db.get<Thread>(owner, "threads", c.req.param("id"));
    if (!thread) throw new AppError("Thread not found", 404);
    return c.json({ current: thread.version ?? null, updatedAt: thread.updatedAt });
  });

  app.get("/:id/state", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const { thread, messages } = await readThreadSnapshot(owner, id);
    return c.json({ id, updatedAt: thread.updatedAt, messages });
  });

  // CHAT_EXPORT_V1 - una conversación entera o un trozo en un archivo de texto (Markdown, JSON o HTML) que se puede guardar o enviar.
  app.get("/:id/export", async (c) => {
    const owner = c.get("owner"), id = c.req.param("id");
    const { thread, messages } = await readThreadSnapshot(owner, id);
    const filas = messages.flatMap((m, i) => {
      if (!m || typeof m !== "object") return [];
      const x = m as { id?: unknown; role?: unknown; content?: unknown; timestamp?: unknown };
      if (x.role !== "user" && x.role !== "assistant") return [];
      const texto = typeof x.content === "string" ? x.content : Array.isArray(x.content) ? x.content.map((p) => p && typeof p === "object" && "text" in p && typeof (p as { text?: unknown }).text === "string" ? (p as { text: string }).text : "").join("\n") : "";
      if (!texto.trim()) return [];
      return [{ id: typeof x.id === "string" && x.id ? x.id : `n${i}`, quien: x.role === "user" ? "Tú" : "Agente", texto: texto.trim(), at: typeof x.timestamp === "string" ? x.timestamp : "" }];
    });
    // Se puede exportar solo un trozo: los identificadores de los mensajes elegidos, separados por comas.
    const quiere = (c.req.query("mensajes") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    let elegidas = filas;
    if (quiere.length) {
      const hay = new Set(filas.map((f) => f.id)), falta = quiere.filter((m) => !hay.has(m));
      if (falta.length) throw new AppError(falta.length === 1 ? "Uno de los mensajes ya no está en la conversación." : "Alguno de los mensajes ya no está en la conversación.", 422);
      const pide = new Set(quiere); elegidas = filas.filter((f) => pide.has(f.id));
      if (!elegidas.length) throw new AppError("Esa conversación no tiene mensajes que se puedan exportar", 422);
    }
    const base = (thread.title || "conversacion").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 80) || "conversacion", formato = c.req.query("formato");
    if (formato === "json") return c.json({ nombre: `${base}.json`, texto: JSON.stringify({ titulo: thread.title, actualizado: thread.updatedAt, mensajes: elegidas }, null, 2), mensajes: elegidas.length });
    if (formato === "html") {
      const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), cuerpo = [`<h1>${esc(thread.title)}</h1>`, `<p><small>Conversación de Agntia · ${elegidas.length} ${elegidas.length === 1 ? "mensaje" : "mensajes"}</small></p>`, ...elegidas.flatMap((f) => [`<p><strong>${esc(f.quien)}</strong>${f.at ? ` <small>· ${esc(f.at.slice(0, 16).replace("T", " "))}</small>` : ""}</p>`, esc(f.texto).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("\n")])].join("\n");
      const html = `<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(thread.title)}</title>\n<style>body{font-family:system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#1b1b1f}h1{line-height:1.2}small{color:#666}</style>\n</head>\n<body>\n${cuerpo}\n</body>\n</html>\n`;
      return c.json({ nombre: `${base}.html`, texto: html, mensajes: elegidas.length });
    }
    const lineas = [`# ${thread.title}`, "", `Conversación de Agntia · ${elegidas.length} ${elegidas.length === 1 ? "mensaje" : "mensajes"}`, ""];
    for (const f of elegidas) lineas.push(`**${f.quien}**${f.at ? ` · ${f.at.slice(0, 16).replace("T", " ")}` : ""}`, "", f.texto, "");
    return c.json({ nombre: `${base}.md`, texto: `${lineas.join("\n").trim()}\n`, mensajes: elegidas.length });
  });

  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const { thread, messages } = await readThreadSnapshot(owner, id);
    // AUTOMATION_THREAD_EXPOSE_V1 (campana 13) - el panel ve a que automatizacion
    // y ejecucion esta vinculado el hilo, para enlazar la evidencia.
    const automation = await automationThreads.get({ tenantId: c.get("threadTenantId"), actorId: owner }, id);
    const transversalInterlocutor = await interlocutor?.(id, thread.agent) ?? null;
    return c.json({ ...thread, messages, automation, ...(transversalInterlocutor ? { transversalInterlocutor } : {}) });
  });

  // CHAT_EDITABLE: presentation-only revisions, stored alongside but not in transcript.
  app.get("/:id/response-revisions", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const { messages } = await readThreadSnapshot(owner, id);
    const record = await db.get<{ id: string; series: ResponseRevisionSeries[] }>(owner, "response-revisions", id);
    return c.json({ series: (record?.series ?? []).filter(s => messages.some(m =>
      typeof m === "object" && m !== null && "id" in m && m.id === s.messageId &&
      "role" in m && m.role === "assistant" && "content" in m && m.content === s.originalContent)) });
  });

  app.post("/:id/response-revisions", async (c) => {
    const owner = c.get("owner");
    const actorId = c.get("threadActorId");
    const id = c.req.param("id");
    // Restrict initial implementation to the authenticated owner.
    if (!actorId || actorId !== owner) throw new AppError("Response edit forbidden", 403);
    const verdict = limiter.takeForTenant(c.get("threadTenantId"), owner, "threads.response-edit");
    if (!verdict.allowed) throw new AppError("Response edit rate limit", 429);
    const body = z.object({
      messageId: z.string().min(1).max(200),
      revisionId: z.uuid(),
      expectedContent: z.string().max(32000),
      content: z.string().max(32000).refine(v => !!v.trim()),
      selection: z.strictObject({ start: z.number().int().nonnegative(), end: z.number().int().positive(), replacement: z.string().max(32000) }).optional(),
    }).strict().parse(await c.req.json());
    if (body.selection && process.env.AGNTIA_RESPONSE_SELECTION !== "true") throw new AppError("Edición parcial desactivada", 404);
    const series = await db.transaction(async tx => {
      const thread = await tx.get<Thread>(owner, "threads", id);
      if (!thread) throw new AppError("Thread not found", 404);
      const claimed = await tx.compareAndSwapExact<Thread>(owner, "threads", id, { ...thread }, {});
      if (!claimed) throw new AppError("Thread conflict", 409);
      const conversation = await tx.get<{ id: string; messages: unknown[] }>(owner, "conversations", id);
      if (!conversation || !Array.isArray(conversation.messages) || conversation.messages.length !== thread.messageCount)
        throw new AppError("Conversation unavailable", 409);
      const matches = conversation.messages.filter(m => typeof m === "object" && m !== null && "id" in m && m.id === body.messageId);
      const original = z.object({ id: z.string(), role: z.literal("assistant"), content: z.string().max(32000) }).safeParse(matches[0]);
      if (matches.length !== 1 || !original.success) throw new AppError("Assistant response not found", 404);
      const record = await tx.get<{ id: string; series: ResponseRevisionSeries[] }>(owner, "response-revisions", id);
      const all = record?.series ?? [];
      let next: ResponseRevisionSeries;
      try {
        const previous = all.find(s => s.messageId === body.messageId);
        if (body.selection) {
          const { start, end, replacement } = body.selection;
          const index = previous?.revisions.findIndex(r => r.id === body.revisionId) ?? -1;
          const base = index < 0 ? previous?.revisions.at(-1) : previous?.revisions[index - 1];
          const content = base?.content ?? original.data.content;
          if (end <= start || body.expectedContent !== content) throw Error("Selección obsoleta");
          const snapshot = { threadId: id, messageId: body.messageId, revisionId: base?.id ?? null, content };
          const patched = projectResponseEdit(snapshot, {
            threadId: id, messageId: body.messageId, baseRevisionId: snapshot.revisionId,
            baseDigest: responseDigest(content), authority: "none",
            patches: [{ start, end, replacement, expected: content.slice(start, end) }],
          });
          if (patched !== body.content) throw Error("Cambios fuera de la selección");
        }
        next = appendResponseRevision(previous, original.data, body.expectedContent,
          { id: body.revisionId, actorId, createdAt: new Date().toISOString(), content: body.content });
      } catch {
        throw new AppError("Response revision conflict or limit exceeded", 409);
      }
      const updated = [...all.filter(s => s.messageId !== body.messageId), next];
      if (Buffer.byteLength(JSON.stringify(updated), "utf8") > 2000000) throw new AppError("Revision storage limit exceeded", 413);
      if (record) {
        if (!await tx.compareAndSwapExact(owner, "response-revisions", id, { ...record }, { series: updated }))
          throw new AppError("Response revision conflict", 409);
      } else if (!await tx.insertIfAbsent(owner, "response-revisions", { id, series: updated })) {
        throw new AppError("Response revision conflict", 409);
      }
      return next;
    });
    return c.json({ series });
  });

  // C04: append presentation messages without replacing the existing transcript.
  // Client roles are display data, never verified cognitive authorship or authority.
  app.post("/:id/messages", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const messageSchema = z.object({
      id: z.string().min(1).max(200),
      role: z.enum(["user", "assistant"]),
      content: z.string().max(32000),
      timestamp: z.string().max(100).optional(),
      responseReceipt: z.strictObject({ threadId: z.string().min(1).max(200), runId: z.string().min(1).max(200), inputEventId: z.string().regex(/^human:[a-f0-9]{64}$/), receiptId: z.uuid(), responseDigest: z.string().regex(/^[a-f0-9]{64}$/) }).optional(),
      attachment: z.object({ id: z.string().max(200), name: z.string().max(500), size: z.number().nonnegative().optional() }).optional(),
    });
    const incoming = z.object({ messages: z.array(messageSchema).min(1).max(1000) }).parse(await c.req.json()).messages;
    if (Buffer.byteLength(JSON.stringify(incoming), "utf8") > 256000)
      throw new AppError("Message batch exceeds budget", 413);
    const updated = await db.transaction(async (tx) => {
      const thread = await tx.get<Thread>(owner, "threads", id);
      if (!thread) throw new AppError("Thread not found", 404);
      // Claim the revision first, in the same lock order as replacement.
      const claimed = await tx.compareAndSwapExact<Thread>(owner, "threads", id, { ...thread }, {});
      if (!claimed) throw new AppError("Conversación modificada. Recarga y vuelve a intentarlo.", 409);
      const conversation = await tx.get<{ id: string; messages: unknown[] }>(owner, "conversations", id);
      if (!conversation || !Array.isArray(conversation.messages) || conversation.messages.length !== thread.messageCount)
        throw new AppError("Conversation unavailable; reload required", 409);
      const messages = [...conversation.messages];
      const byId = new Map<string, unknown>();
      for (const value of messages) {
        if (typeof value !== "object" || value === null || !("id" in value) || typeof value.id !== "string" || byId.has(value.id))
          throw new AppError("Existing message identity unavailable", 409);
        byId.set(value.id, value);
      }
      for (const message of incoming) {
        if (byId.has(message.id)) {
          const prior = messageSchema.safeParse(byId.get(message.id));
          if (!prior.success || JSON.stringify(prior.data) !== JSON.stringify(message))
            throw new AppError("Message identity conflict", 409);
          continue;
        }
        messages.push(message);
        byId.set(message.id, message);
      }
      if (messages.length > 1000) throw new AppError("Message limit exceeded", 413);
      if (messages.length === conversation.messages.length) return thread;
      const title = thread.title === "Nuevo chat"
        ? incoming.find(m => m.role === "user")?.content.slice(0, 60).trim() || thread.title
        : thread.title;
      const next = await tx.compareAndSwapExact<Thread>(owner, "threads", id, { ...claimed }, {
        title, messageCount: messages.length,
        updatedAt: new Date(Math.max(Date.now(), Date.parse(thread.updatedAt) + 1)).toISOString(),
      });
      if (!next) throw new AppError("Conversación modificada. Recarga y vuelve a intentarlo.", 409);
      if (!await tx.compareAndSwapExact(owner, "conversations", id, { ...conversation }, { messages }))
        throw new AppError("Conversación modificada. Recarga y vuelve a intentarlo.", 409);
      return next;
    });
    return c.json(updated);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.put("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    // THREAD_EDIT_LOCK_V1 - evita doble-tab del mismo usuario.
    const lockUser: string = c.get("threadActorId");
    const lockResource = resourceKey(c.get("threadTenantId"), owner, id);
    const lock = globalEditLock.acquire(lockUser, "thread", lockResource);
    if (!lock) throw new AppError("Ya estas editando este thread en otro tab.", 409);
    try {
      const body = await c.req.json();
      const messages = z.array(z.unknown()).max(1000).parse(body.messages);
      const { expectedUpdatedAt } = z
        .object({ expectedUpdatedAt: z.iso.datetime({ offset: true }).optional() })
        .parse(body);
      const updated = await db.transaction(async (tx) => {
        const thread = await tx.get<Thread>(owner, "threads", id);
        if (!thread) throw new AppError("Thread not found", 404);
        if (expectedUpdatedAt !== undefined && thread.updatedAt !== expectedUpdatedAt) {
          throw new AppError("Otro usuario ha modificado esta conversación. Recarga y vuelve a intentarlo.", 409,
            { current: thread.updatedAt, expected: expectedUpdatedAt });
        }
        let title = thread.title;
        if (title === "Nuevo chat") {
          const first = messages.find((m): m is { role: string; content: string } =>
            typeof m === "object" && m !== null &&
            (m as { role?: unknown }).role === "user" &&
            typeof (m as { content?: unknown }).content === "string");
          if (first) title = first.content.slice(0, 60).trim() || title;
        }
        // Claim the exact thread snapshot before changing its conversation.
        // Advance the timestamp even when two writes occur in the same millisecond.
        const next = {
          title,
          updatedAt: new Date(Math.max(Date.now(), Date.parse(thread.updatedAt) + 1)).toISOString(),
          messageCount: messages.length,
        };
        const claimed = await tx.compareAndSwapExact<Thread>(owner, "threads", id, { ...thread }, next);
        if (!claimed) throw new AppError("Conversación modificada. Recarga y vuelve a intentarlo.", 409);
        const conversation = await tx.get<{ id: string; messages: unknown[] }>(owner, "conversations", id);
        if (!conversation) throw new AppError("Conversation unavailable", 409);
        const saved = await tx.compareAndSwapExact(owner, "conversations", id, { ...conversation }, { messages });
        if (!saved) throw new AppError("Conversación modificada. Recarga y vuelve a intentarlo.", 409);
        return claimed;
      });
      return c.json(updated);
    } finally {
      // THREAD_EDIT_UNLOCK_V1 - libera el lock siempre.
      globalEditLock.release(lockUser, "thread", lockResource);
    }
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  // THREAD_ORGANIZE_V1 - el PATCH ya no exige titulo: tambien mueve el hilo a
  // un proyecto y le pone responsable (persona o agente). Un campo ausente no
  // se toca; `null` lo borra.
  app.patch("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const thread = await db.get<Thread>(owner, "threads", id);
    if (!thread) throw new AppError("Thread not found", 404);
    const body = z
      .object({
        title: z.string().trim().min(1).max(200).optional(),
        projectId: z.string().trim().max(200).nullable().optional(),
        assignedTo: z.string().trim().max(200).nullable().optional(),
        assignedKind: z.enum(["human", "agent"]).nullable().optional(),
      })
      .refine(
        (value) =>
          value.title !== undefined ||
          value.projectId !== undefined ||
          value.assignedTo !== undefined ||
          value.assignedKind !== undefined,
        { message: "Nada que actualizar" },
      )
      .parse(await c.req.json());
    const patch = {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.projectId !== undefined ? { projectId: body.projectId } : {}),
      ...(body.assignedTo !== undefined ? { assignedTo: body.assignedTo } : {}),
      ...(body.assignedKind !== undefined ? { assignedKind: body.assignedKind } : {}),
      ...(body.title !== undefined
        ? { updatedAt: new Date(Math.max(Date.now(), Date.parse(thread.updatedAt) + 1)).toISOString() }
        : {}),
    };
    const updated = await db.compareAndSwapExact<Thread>(owner, "threads", id, { ...thread }, patch);
    if (!updated) throw new AppError("Conversación modificada. Recarga y vuelve a intentarlo.", 409);
    return c.json(updated);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.delete("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    // Primero la memoria: si algo falla, el chat sigue ahí y se puede volver a intentar.
    const olvidado = Boolean(await olvida?.(c.get("threadTenantId"), owner, id));
    await db.transaction(async (tx) => {
      await tx.remove(owner, "threads", id);
      await tx.remove(owner, "conversations", id);
      await tx.remove(owner, "response-revisions", id);
    });
    // AUTOMATION_FORGET_V1 - un hilo borrado no deja vinculo reanudable.
    await automationThreads.forget({ tenantId: c.get("threadTenantId"), actorId: owner }, id);
    return c.json({ ok: true, olvidado });
  });

  return app;
}
