// AGENDA_V1 - agenda del equipo: lo que cada profesional digital tiene previsto.
// Es planificación, no ejecución: guardar, mover o marcar una tarea aquí no lanza
// nada ni concede permisos, salvo que la persona le ponga alarma (despertador.ts). Las rutinas se leen de los procedimientos activos que el
// profesional tiene asignados, con el mismo calendario que usa el motor (UTC).
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Hono } from "hono";
import { z } from "zod";
import type { SOP } from "../../../packages/domain/src/sop.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { PersonaRegistry } from "./engine/agents/personas/registry.ts";
import { AGENDA_KIND as KIND, PROFESSIONALS as AGENDA_PEOPLE, plannedOf, identitiesOf, talkIdOf } from "./engine/agents/personas/professional-brief.ts";
import { parseCron } from "./engine/sop-triggers.ts";
import { zonaDe } from "./zona.ts";
import { ALARMA, type Alarma, DESPERTAR_KIND, type Despertador, type Despertar, vistos, zonaValida } from "./despertador.ts";
import { AppError } from "./errors.ts";

export const MAX_ITEMS = 2000;
export const DAY = 86_400_000;

/** La agenda de quien dirige la empresa. No es un profesional: nadie ejecuta sus tareas. */
export const ME = "yo";
const day = z.iso.date();
const maybeDay = z.union([day, z.literal("")]);
const fields = {
  person: z.enum([...AGENDA_PEOPLE, ME]),
  title: z.string().trim().min(1, "Escribe qué hay que hacer").max(160),
  notes: z.string().trim().max(2000).optional(),
  /** Vacío = una idea sin día. Solo en la agenda propia. */
  date: maybeDay,
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  minutes: z.number().int().min(5).max(720),
  category: z.string().trim().max(60),
  priority: z.enum(["baja", "media", "alta"]),
  repeat: z.enum(["no", "laborables", "semanal"]),
  /** DESPERTADOR_V1 - a esa hora se despierta al agente; `minutes` es el máximo que puede estar despierto. */
  despierta: z.boolean().optional(),
  /** El reloj de quien pone la alarma, «Atlantic/Canary». */
  zona: z.string().max(60).refine(zonaValida, "Zona horaria no válida").optional(),
};
export const createSchema = z.strictObject({ id: z.uuid(), ...fields });
const editSchema = z.strictObject({ version: z.number().int().positive(), ...z.object(fields).partial().shape });
const doneSchema = z.strictObject({ version: z.number().int().positive(), date: maybeDay, done: z.boolean() });

export type AgendaItem = z.infer<typeof createSchema> & { done: string[]; version: number; createdAt: string; updatedAt: string };
export interface AgendaRoutine { id: string; person: string; title: string; at: string }

const parse = <T>(schema: z.ZodType<T>, value: unknown): T => {
  const r = schema.safeParse(value);
  if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422);
  return r.data;
};

function needsDay(i: Pick<AgendaItem, "person" | "date" | "repeat">): void {
  if (!i.date && (i.person !== ME || i.repeat !== "no")) throw new AppError("Elige el día", 422);
}

const MAX_DESPIERTO = 240;
/** Una alarma sin agente, sin reloj o sin un tope razonable no se guarda. */
function alarmaBien(i: Pick<AgendaItem, "person" | "minutes" | "despierta" | "zona">): { status: string } {
  if (!i.despierta) return { status: "agenda" };
  if (i.person === ME) throw new AppError("La alarma es para despertar a un agente", 422);
  if (!i.zona) throw new AppError("Falta la zona horaria de la alarma", 422);
  if (i.minutes > MAX_DESPIERTO) throw new AppError("Como mucho puede estar despierto cuatro horas", 422);
  return { status: ALARMA };
}

const boardSchema = z.strictObject({ photo: z.string().regex(/^[a-z0-9-]+$/).optional(), ideas: z.array(z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/), title: fields.title, notes: z.string().trim().min(1).max(2000), priority: fields.priority, category: fields.category,
  /** Tanda en la que se añadió: las nuevas se ofrecen aunque el tablero ya tenga las de antes. */
  batch: z.number().int().positive().default(1) })) });
export type FounderBoard = z.infer<typeof boardSchema>;
/** Las ideas preparadas para quien dirige una empresa: clientes/<empresa>/fundador.json. */
export function founderBoard(tenantId: string, roots: readonly string[]): FounderBoard | null {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(tenantId)) return null;
  const file = roots.map((r) => join(r, tenantId, "fundador.json")).find((f) => existsSync(f));
  return file ? boardSchema.parse(JSON.parse(readFileSync(file, "utf8"))) : null;
}
/** Siempre el mismo identificador para la misma idea: cargarlas dos veces no duplica. */
export function ideaId(tenantId: string, owner: string, id: string): string {
  const h = createHash("sha256").update(`agenda-idea-v1:${tenantId}:${owner}:${id}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Las que aún no se han puesto. Si de una tanda, o de otra posterior, ya hay alguna, lo que falte se borró a propósito y no vuelve. */
function newIdeas(board: FounderBoard, tenantId: string, owner: string, items: readonly { id: string }[]): FounderBoard["ideas"] {
  const have = new Set(items.map((i) => i.id));
  const placed = Math.max(0, ...board.ideas.filter((i) => have.has(ideaId(tenantId, owner, i.id))).map((i) => i.batch));
  return board.ideas.filter((i) => i.batch > placed);
}

/** Entra en el rango si puede ocurrir en él, o si quedó pendiente de antes. */
function relevant(i: AgendaItem, from: string, to: string): boolean {
  if (i.person === ME) return true; // su tablero se ve entero, con día o sin él
  if (i.date > to) return false;
  return i.repeat !== "no" || i.date >= from || !i.done.includes(i.date);
}

/** Ocurrencias previstas de los procedimientos con horario. Los continuos («cada N minutos») no son agenda. */
export function routinesBetween(person: string, sops: SOP[], fromMs: number, toMs: number, zone = "UTC"): AgendaRoutine[] {
  const out: AgendaRoutine[] = [];
  for (const sop of sops) {
    if (!sop.active || sop.trigger.type !== "cron" || !/^(daily|weekly|monthly):/.test(sop.trigger.value)) continue;
    let matches: (now: Date) => boolean;
    try { matches = parseCron(sop.trigger.value, zone); } catch { continue; }
    for (let ms = Math.ceil(fromMs / 60_000) * 60_000; ms < toMs; ms += 60_000) {
      const at = new Date(ms);
      if (matches(at)) out.push({ id: `${person}:${sop.id}:${at.toISOString()}`, person, title: sop.name, at: at.toISOString() });
    }
  }
  return out;
}

export function agendaRoutes(db: Store | TenantScopedStore, registry: Pick<PersonaRegistry, "get" | "canStartWork">,
  boardOf: (scope: { tenantId: string; owner: string }) => Promise<FounderBoard | null> = async () => null, despertador?: Pick<Despertador, "yaMismo">) {
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();

  app.get("/", async (c) => {
    c.header("Cache-Control", "no-store");
    const owner = c.get("owner");
    const from = parse(day, c.req.query("desde")), to = parse(day, c.req.query("hasta"));
    const start = Date.parse(`${from}T00:00:00Z`), end = Date.parse(`${to}T00:00:00Z`) + DAY;
    if (end <= start || end - start > 42 * DAY) throw new AppError("El periodo no es válido", 422);
    const all = await plannedOf<AgendaItem>(db, owner);
    const tenantId = c.get("ctx")?.tenantId;
    const routines: AgendaRoutine[] = [], zone = await zonaDe(db, owner);
    const available: Record<string, string> = {};
    for (const person of tenantId ? AGENDA_PEOPLE : []) {
      const sopIds = new Set<string>(), talk = talkIdOf(registry, tenantId!, person, owner);
      if (talk) available[person] = talk;
      for (const id of identitiesOf(person)) {
        const entry = registry.get(tenantId!, id);
        if (!entry) continue;
        for (const sopId of entry.activation?.sopIds ?? []) sopIds.add(sopId);
      }
      const sops: SOP[] = [];
      for (const id of sopIds) {
        const sop = await db.get<SOP>(owner, "sops", id);
        if (sop) sops.push(sop);
      }
      // Un día de margen a cada lado: el navegador coloca cada hora en su día local.
      routines.push(...routinesBetween(person, sops, start - DAY, end + DAY, zone));
    }
    const board = tenantId ? await boardOf({ tenantId, owner }) : null;
    return c.json({
      items: all.filter((i) => relevant(i, from, to)), routines, available,
      ...(despertador ? { despertares: vistos(await db.list<Despertar>(owner, DESPERTAR_KIND, { limit: 200 })) } : {}),
      ...(board ? { me: { photo: board.photo, ideas: newIdeas(board, tenantId!, owner, all).length } } : {}),
    });
  });

  app.post("/", async (c) => {
    const owner = c.get("owner");
    const input = parse(createSchema, await c.req.json().catch(() => null));
    needsDay(input); const alarma = alarmaBien(input);
    if ((await db.list<AgendaItem>(owner, KIND, { limit: MAX_ITEMS })).length >= MAX_ITEMS) throw new AppError("La agenda está llena", 409);
    const now = new Date().toISOString();
    const saved = await db.insertIfAbsent<AgendaItem>(owner, KIND, { ...input, ...alarma, done: [], version: 1, createdAt: now, updatedAt: now });
    // Repetir el mismo envío (doble toque, red lenta) devuelve la tarea ya guardada.
    return c.json(saved ?? await db.get<AgendaItem>(owner, KIND, input.id), saved ? 201 : 200);
  });

  // Pone de una vez las ideas preparadas. Repetirlo respeta lo ya cambiado y lo ya borrado.
  app.post("/ideas", async (c) => {
    const owner = c.get("owner"), tenantId = c.get("ctx")?.tenantId;
    const board = tenantId ? await boardOf({ tenantId, owner }) : null;
    if (!board) throw new AppError("No hay ideas preparadas", 404);
    const items = await db.list<AgendaItem>(owner, KIND, { limit: MAX_ITEMS }), ideas = newIdeas(board, tenantId!, owner, items);
    if (items.length + ideas.length > MAX_ITEMS) throw new AppError("La agenda está llena", 409);
    const start = Date.now();
    let created = 0;
    for (const [n, { id, batch: _batch, ...idea }] of ideas.entries()) {
      const now = new Date(start + n).toISOString(); // conserva el orden en que están escritas
      if (await db.insertIfAbsent<AgendaItem>(owner, KIND, { ...idea, id: ideaId(tenantId!, owner, id), person: ME, date: "", time: "10:00", minutes: 60, repeat: "no", done: [], version: 1, createdAt: now, updatedAt: now })) created++;
    }
    return c.json({ created }, 201);
  });

  const change = async (owner: string, id: string, version: number, patch: (i: AgendaItem) => Partial<AgendaItem>) => {
    const item = await db.get<AgendaItem>(owner, KIND, id);
    if (!item) throw new AppError("Esa tarea ya no está en la agenda", 404);
    const saved = item.version === version
      ? await db.compareAndSwap<AgendaItem>(owner, KIND, id, { version }, { ...patch(item), version: version + 1, updatedAt: new Date().toISOString() })
      : null;
    if (!saved) throw new AppError("La tarea ha cambiado en otro sitio", 409);
    return saved;
  };

  app.patch("/:id", async (c) => {
    const { version, ...patch } = parse(editSchema, await c.req.json().catch(() => null));
    return c.json(await change(c.get("owner"), c.req.param("id"), version, (i) => { const next = { ...i, ...patch }; needsDay(next); return { ...patch, ...alarmaBien(next) }; }));
  });

  // Con la persona delante: sirve para probar una tarea sin esperar a su hora.
  app.post("/:id/despertar", async (c) => {
    const owner = c.get("owner"), tenantId = c.get("ctx")?.tenantId, item = await db.get<AgendaItem>(owner, KIND, c.req.param("id"));
    if (!item) throw new AppError("Esa tarea ya no está en la agenda", 404);
    if (!despertador || !tenantId) throw new AppError("Aquí no se puede despertar a nadie", 503);
    alarmaBien({ ...item, despierta: true, zona: item.zona ?? "UTC" });
    const { date } = parse(z.strictObject({ date: day }), await c.req.json().catch(() => null));
    return c.json(await despertador.yaMismo(tenantId, owner, item as Alarma, date), 202);
  });

  app.put("/:id/hecha", async (c) => {
    const { version, date, done } = parse(doneSchema, await c.req.json().catch(() => null));
    return c.json(await change(c.get("owner"), c.req.param("id"), version, (i) => {
      const rest = i.done.filter((d) => d !== date);
      return { done: (done ? [...rest, date] : rest).sort().slice(-400) };
    }));
  });

  app.delete("/:id", async (c) => {
    await db.remove(c.get("owner"), KIND, c.req.param("id"));
    return c.json({ ok: true });
  });
  return app;
}
