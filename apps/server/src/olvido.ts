// BORRAR_Y_OLVIDAR_V1 - si la persona lo activa, borrar un chat borra también lo que los agentes recordaban de él. De verdad: no se esconde.
//
// Apagado de fábrica. El diario interno conserva el hueco (número, fecha y un «olvidado»), nunca lo que ponía, para que nada se vuelva a crear al releerlo.
// Las copias de seguridad de antes se borran solas a los siete días. Los trabajos, los correos y las fichas no son un chat: se borran en su sitio.
import { Hono } from "hono";
import { z } from "zod";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { digest, type CognitiveProjectionStore } from "./engine/cognition/v2/storage.ts";
import { AppError } from "./errors.ts";
import { currentTenantScope } from "./tenant-scope.ts";

const KIND = "settings", ID = "privacidad";
export interface Privacidad { id: string; olvidar: boolean; /** Si quiere recibir cada semana el enlace a sus chats. */ semanal: boolean; at: string }
const DEFECTO: Privacidad = { id: ID, olvidar: false, semanal: true, at: "" };
export const privacidadDe = async (db: Pick<TenantScopedStore, "get">, owner: string): Promise<Privacidad> => ({ ...DEFECTO, ...await db.get<Privacidad>(owner, KIND, ID) });
/** Lo que se apunta por conversación fuera de la propia conversación. */
const POR_CHAT = ["conversation-summaries", "cognition-cards", "chat-views", "chat-creaciones", "chat-recibos", "cognitive-turns", "cognitive-thoughts"];
/** Lo que se recuerda de una persona sin ser de un chat concreto. */
const DE_LA_PERSONA = [...POR_CHAT, "memories", "learning-facts", "learning-patterns", "failure-lessons"];

interface Puertos { projections: Pick<CognitiveProjectionStore, "revoke"> }
/** Borra lo dicho por esa persona (en un chat, o en todos) y todo lo que se dedujo de ello. */
export async function olvidaLoDicho(db: Store, memory: Puertos, tenant: string, actor: string, threadId?: string): Promise<{ mensajes: number; recuerdos: number }> {
  return db.transaction(async () => {
    // Los lectores del diario esperan: si uno apuntara ahora la huella de un aviso que se está vaciando, se quedaría parado.
    await db.rawQuery("SELECT consumer FROM cognition_v2_cursors WHERE tenant=$1 ORDER BY consumer FOR UPDATE", [tenant]);
    const said = (await db.rawQuery<{ id: string; run: string | null }>(`SELECT event_id AS id,event->'payload'->>'runId' AS run FROM cognition_v2_events
      WHERE tenant=$1 AND event->>'owner'=$2 AND event->>'type'='cognition.v2.turn.admitted' AND ($3::text IS NULL OR event->'payload'->>'threadId'=$3)`, [tenant, actor, threadId ?? null]));
    const sources = said.map((row) => row.id);
    // Todo lo que cuelga de esos mensajes, por la misma cadena de pruebas con la que se retira una nota. Sin chat concreto, también lo suyo sin mensaje.
    const derived = (await db.rawQuery<{ id: string }>(`WITH RECURSIVE gone(id) AS (
        SELECT unnest($2::text[]) UNION
        SELECT o.id FROM cognition_v2_objects o JOIN gone g ON (o.projection_event_id=g.id OR o.data->>'sourceEventId'=g.id OR
          EXISTS(SELECT 1 FROM jsonb_array_elements((o.data->'evidence') || COALESCE(o.data->'inferenceDependencies','[]'::jsonb)) e WHERE e->>'id'=g.id))
        WHERE o.tenant=$1 AND o.data->'visibility'->>'ownerActorId'=$3
      ) SELECT id FROM gone UNION SELECT id FROM cognition_v2_objects WHERE $4 AND tenant=$1 AND data->'visibility'->>'ownerActorId'=$3 AND id NOT LIKE 'rag:%'`,
      [tenant, sources, actor, threadId === undefined])).map((row) => row.id);
    // El análisis de fondo guarda un trozo del mensaje con su propio número.
    const jobs = (await db.rawQuery<{ id: string }>(`SELECT id FROM cognition_v2_slow_jobs WHERE tenant=$1 AND actor=$2 AND ($3::text IS NULL OR data->'origin'->>'threadId'=$3 OR data->'origin'->>'inputEventId'=ANY($4::text[]))`,
      [tenant, actor, threadId ?? null, sources])).map((row) => row.id);
    const all = [...new Set([...sources, ...derived])];
    for (const id of sources) await memory.projections.revoke(tenant, id);
    for (const id of all) await db.rawQuery("INSERT INTO cognition_v2_revocations(tenant,source) VALUES($1,$2) ON CONFLICT DO NOTHING", [tenant, id]);
    const objects = await db.rawQuery("DELETE FROM cognition_v2_objects WHERE tenant=$1 AND id=ANY($2::text[]) RETURNING id", [tenant, all]);
    await db.rawQuery("DELETE FROM cognition_v2_edges WHERE tenant=$1 AND (source_event_id=ANY($2::text[]) OR EXISTS(SELECT 1 FROM unnest($2::text[]) g(id) WHERE data->'from'->>'id'=g.id OR data->'to'->>'id'=g.id))", [tenant, all]);
    // La memoria larga solo tiene tabla donde está encendida.
    const [long] = await db.rawQuery<{ t: string | null }>("SELECT to_regclass('cognition_v2_longitudinal_segments')::text AS t");
    if (long?.t) await db.rawQuery("DELETE FROM cognition_v2_longitudinal_segments WHERE tenant=$1 AND actor=$2 AND source_event_id=ANY($3::text[])", [tenant, actor, all]);
    await db.rawQuery("DELETE FROM cognition_v2_slow_jobs WHERE tenant=$1 AND id=ANY($2::text[])", [tenant, jobs]);
    await db.rawQuery("DELETE FROM cognition_v2_deliveries WHERE tenant=$1 AND actor=$2 AND card_id=ANY($3::text[])", [tenant, actor, all]);
    await db.rawQuery("UPDATE cognition_v2_chat_runs SET response=NULL WHERE tenant=$1 AND actor=$2 AND input_event_id=ANY($3::text[])", [tenant, actor, sources]);
    // Son preparaciones de un minuto con texto dentro: se rehacen solas.
    await db.rawQuery("DELETE FROM cognition_v2_prompts WHERE tenant=$1 AND actor=$2", [tenant, actor]);
    await db.rawQuery("DELETE FROM cognition_v2_snapshots WHERE tenant=$1 AND actor=$2", [tenant, actor]);
    // El hueco del diario queda sin texto y sin tipo que nadie vuelva a leer.
    const emptied = await db.rawQuery<{ id: string; event: unknown }>(`UPDATE cognition_v2_events SET event=jsonb_build_object('id',event->'id','schemaVersion','1.0','tenantId',event->'tenantId','owner',event->'owner','type','cognition.v2.forgotten',
        'source',jsonb_build_object('kind','system','id','olvido'),'emittedAt',event->'emittedAt','payload','{}'::jsonb)
      WHERE tenant=$1 AND event->>'owner'=$2 AND (event_id=ANY($3::text[]) OR event->'payload'->'record'->>'id'=ANY($3::text[]) OR event->'payload'->>'jobId'=ANY($4::text[]) OR event->>'correlationId'=ANY($3::text[])
        OR ($5::text IS NOT NULL AND event->'payload'->>'threadId'=$5) OR ($5::text IS NULL AND (event->>'type'='agent.did' OR event->>'type' LIKE 'cognition.%' AND event->>'type' NOT LIKE '%revoked'))) RETURNING event_id AS id,event`, [tenant, actor, all, jobs, threadId ?? null]);
    // OLVIDAR_NO_PARA_LA_MEMORIA_V1 - cada lector guarda la huella de lo que leyó. Si no cambia con el hueco, la memoria de toda la empresa se para.
    await db.rawQuery("UPDATE cognition_v2_inbox i SET digest=x.digest FROM unnest($2::text[],$3::text[]) AS x(id,digest) WHERE i.tenant=$1 AND i.event_id=x.id AND i.digest IS NOT NULL",
      [tenant, emptied.map((row) => row.id), emptied.map((row) => digest(row.event))]);
    return { mensajes: sources.length, recuerdos: objects.length };
  });
}

export class Olvido {
  constructor(private readonly db: TenantScopedStore, private readonly root: Store, private readonly memory: Puertos | null) {}
  /** `null`: no lo tiene activado; el chat se borra como siempre y la memoria se queda. */
  async chat(tenant: string, owner: string, threadId: string): Promise<{ mensajes: number; recuerdos: number } | null> {
    return (await privacidadDe(this.db, owner)).olvidar ? this.borra(tenant, owner, threadId) : null;
  }
  async todo(tenant: string, owner: string): Promise<{ chats: number; mensajes: number; recuerdos: number }> {
    if (!(await privacidadDe(this.db, owner)).olvidar) throw new AppError("Activa antes «Borrar y olvidar»", 409);
    const threads = await this.db.list<{ id: string }>(owner, "threads", { limit: 10_000 }), done = await this.borra(tenant, owner);
    for (const { id } of threads) for (const kind of ["threads", "conversations", "response-revisions"]) await this.db.remove(owner, kind, id);
    return { chats: threads.length, ...done };
  }
  private async borra(tenant: string, owner: string, threadId?: string) {
    const done = this.memory ? await olvidaLoDicho(this.root, this.memory, tenant, owner, threadId) : { mensajes: 0, recuerdos: 0 };
    for (const kind of threadId ? POR_CHAT : DE_LA_PERSONA)
      for (const row of await this.db.list<{ id: string; threadId?: string }>(owner, kind, { limit: 10_000 }))
        if (!threadId || row.threadId === threadId || row.id === threadId) { await this.db.remove(owner, kind, row.id); done.recuerdos++; }
    for (const row of await this.db.list<{ id: string; type?: string; payload?: { threadId?: unknown } }>(owner, "system-events", { limit: 10_000 }))
      if (threadId ? row.payload?.threadId === threadId : row.payload?.threadId !== undefined || row.type === "agent.did") await this.db.remove(owner, "system-events", row.id);
    return done;
  }
}

export function privacidadRoutes(db: TenantScopedStore, olvido: Olvido) {
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use("*", async (c, next) => { c.header("Cache-Control", "no-store"); await next(); });
  const shown = ({ olvidar, semanal }: Privacidad) => ({ olvidar, semanal });
  app.get("/", async (c) => c.json(shown(await privacidadDe(db, c.get("owner")))));
  app.put("/", async (c) => {
    const change = z.strictObject({ olvidar: z.boolean().optional(), semanal: z.boolean().optional() }).safeParse(await c.req.json().catch(() => null));
    if (!change.success) throw new AppError("Datos no válidos", 422);
    const before = await privacidadDe(db, c.get("owner")), next = { ...before, at: new Date().toISOString(), ...(change.data.olvidar === undefined ? {} : { olvidar: change.data.olvidar }), ...(change.data.semanal === undefined ? {} : { semanal: change.data.semanal }) };
    await db.put(c.get("owner"), KIND, next); return c.json(shown(next));
  });
  app.post("/olvidar-todo", async (c) => {
    const scope = currentTenantScope(), sure = z.strictObject({ seguro: z.literal(true) }).safeParse(await c.req.json().catch(() => null));
    if (!scope) throw new AppError("Session required", 401);
    if (!sure.success) throw new AppError("Falta confirmarlo", 422);
    return c.json(await olvido.todo(scope.tenantId, c.get("owner")));
  });
  return app;
}
