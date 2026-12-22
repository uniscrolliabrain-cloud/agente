// AGENDA_V1 - agenda del equipo: lo que cada profesional digital tiene previsto.
// Es planificación, no ejecución: guardar, mover o marcar una tarea aquí no lanza
// nada ni concede permisos. Las rutinas se leen de los procedimientos activos que el
// profesional tiene asignados, con el mismo calendario que usa el motor (UTC).
import { Hono } from "hono";
import { z } from "zod";
import type { SOP } from "../../../packages/domain/src/sop.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { PersonaRegistry } from "./engine/agents/personas/registry.ts";
import { parseCron } from "./engine/sop-triggers.ts";
import { AppError } from "./errors.ts";

export const AGENDA_PEOPLE = ["laia", "marcos", "carla", "ana-publicista", "pedro", "antonio", "juan"] as const;
/** Quien conversa es la identidad publicada («agntia-marcos»); los procedimientos pueden
 *  seguir asignados a la persona operativa de la empresa («marcos»). Son la misma cara. */
const governedId = (person: string) => (person === "juan" ? "agntia-juan-gestoria" : `agntia-${person}`);
const KIND = "agenda-items";
const MAX_ITEMS = 2000;
const DAY = 86_400_000;

const day = z.iso.date();
const fields = {
  person: z.enum(AGENDA_PEOPLE),
  title: z.string().trim().min(1, "Escribe qué hay que hacer").max(160),
  date: day,
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  minutes: z.number().int().min(5).max(720),
  category: z.string().trim().max(60),
  priority: z.enum(["baja", "media", "alta"]),
  repeat: z.enum(["no", "laborables", "semanal"]),
};
const createSchema = z.strictObject({ id: z.uuid(), ...fields });
const editSchema = z.strictObject({ version: z.number().int().positive(), ...z.object(fields).partial().shape });
const doneSchema = z.strictObject({ version: z.number().int().positive(), date: day, done: z.boolean() });

export type AgendaItem = z.infer<typeof createSchema> & { done: string[]; version: number; createdAt: string; updatedAt: string };
export interface AgendaRoutine { id: string; person: string; title: string; at: string }

const parse = <T>(schema: z.ZodType<T>, value: unknown): T => {
  const r = schema.safeParse(value);
  if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422);
  return r.data;
};

/** Entra en el rango si puede ocurrir en él, o si quedó pendiente de antes. */
function relevant(i: AgendaItem, from: string, to: string): boolean {
  if (i.date > to) return false;
  return i.repeat !== "no" || i.date >= from || !i.done.includes(i.date);
}

/** Ocurrencias previstas de los procedimientos con horario. Los continuos («cada N minutos») no son agenda. */
export function routinesBetween(person: string, sops: SOP[], fromMs: number, toMs: number): AgendaRoutine[] {
  const out: AgendaRoutine[] = [];
  for (const sop of sops) {
    if (!sop.active || sop.trigger.type !== "cron" || !/^(daily|weekly|monthly):/.test(sop.trigger.value)) continue;
    let matches: (now: Date) => boolean;
    try { matches = parseCron(sop.trigger.value); } catch { continue; }
    for (let ms = Math.ceil(fromMs / 60_000) * 60_000; ms < toMs; ms += 60_000) {
      const at = new Date(ms);
      if (matches(at)) out.push({ id: `${person}:${sop.id}:${at.toISOString()}`, person, title: sop.name, at: at.toISOString() });
    }
  }
  return out;
}

export function agendaRoutes(db: Store | TenantScopedStore, registry: Pick<PersonaRegistry, "get" | "canStartWork">) {
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();

  app.get("/", async (c) => {
    c.header("Cache-Control", "no-store");
    const owner = c.get("owner");
    const from = parse(day, c.req.query("desde")), to = parse(day, c.req.query("hasta"));
    const start = Date.parse(`${from}T00:00:00Z`), end = Date.parse(`${to}T00:00:00Z`) + DAY;
    if (end <= start || end - start > 42 * DAY) throw new AppError("El periodo no es válido", 422);
    const all = await db.list<AgendaItem>(owner, KIND, { limit: MAX_ITEMS });
    const tenantId = c.get("ctx")?.tenantId;
    const routines: AgendaRoutine[] = [];
    const available: Record<string, string> = {};
    for (const person of tenantId ? AGENDA_PEOPLE : []) {
      const sopIds = new Set<string>();
      for (const id of [governedId(person), person]) {
        const entry = registry.get(tenantId!, id);
        if (!entry) continue;
        for (const sopId of entry.activation?.sopIds ?? []) sopIds.add(sopId);
        if (!available[person] && typeof entry.persona.metadata?.identityId === "string" && registry.canStartWork(tenantId!, id, { owner }).allowed) available[person] = id;
      }
      const sops: SOP[] = [];
      for (const id of sopIds) {
        const sop = await db.get<SOP>(owner, "sops", id);
        if (sop) sops.push(sop);
      }
      // Un día de margen a cada lado: el navegador coloca cada hora en su día local.
      routines.push(...routinesBetween(person, sops, start - DAY, end + DAY));
    }
    return c.json({ items: all.filter((i) => relevant(i, from, to)), routines, available });
  });

  app.post("/", async (c) => {
    const owner = c.get("owner");
    const input = parse(createSchema, await c.req.json().catch(() => null));
    if ((await db.list<AgendaItem>(owner, KIND, { limit: MAX_ITEMS })).length >= MAX_ITEMS) throw new AppError("La agenda está llena", 409);
    const now = new Date().toISOString();
    const saved = await db.insertIfAbsent<AgendaItem>(owner, KIND, { ...input, done: [], version: 1, createdAt: now, updatedAt: now });
    // Repetir el mismo envío (doble toque, red lenta) devuelve la tarea ya guardada.
    return c.json(saved ?? await db.get<AgendaItem>(owner, KIND, input.id), saved ? 201 : 200);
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
    return c.json(await change(c.get("owner"), c.req.param("id"), version, () => patch));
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
