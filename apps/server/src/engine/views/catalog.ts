// VISTAS_CHAT_V1 - catálogo cerrado de lo que un profesional puede enseñar en la conversación.
// El agente elige una vista y sus filtros; aquí se leen los datos reales de la persona y su empresa.
// Nada de esto ejecuta, cambia ni concede permisos.
import { z } from "zod";
import type { AgentTask } from "../../../../../packages/domain/src/agent.ts";
import type { RuntimeViewSpec } from "../../../../../packages/domain/src/views.ts";
import { viewEnvelopeSchema, type ViewEnvelope } from "../../../../../packages/domain/src/view-envelope.ts";
import type { Store } from "../../db.ts";
import { TenantScopedStore } from "../../db-tenant.ts";
import { AppError } from "../../errors.ts";
import { runInTenantScope } from "../../tenant-scope.ts";
import { AGENDA_KIND, NAMES, PROFESSIONALS, occursOn, professionalOf, today, type PlannedItem } from "../agents/personas/professional-brief.ts";
import { LeadsService, type LeadFicha } from "../leads.ts";

export type ViewDb = Store | TenantScopedStore;
export interface ViewScope { tenantId: string; owner: string }
/** `empty` es la frase para la persona cuando no hay nada que enseñar. */
export interface ViewReading { spec: RuntimeViewSpec; empty: string | null; source: string; label: string; summary: string[] }
interface Context extends ViewScope { db: ViewDb; now: Date }

const DAY = 86_400_000;
const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const dayAfter = (day: string, days: number) => new Date(Date.parse(`${day}T12:00:00Z`) + days * DAY).toISOString().slice(0, 10);
export const dayLabel = (day: string, now: Date) => day === today(now) ? "hoy" : day === dayAfter(today(now), 1) ? "mañana"
  : new Date(`${day}T12:00:00Z`).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Una tarea en la columna que le toca. Lo que no se reconoce no se da por terminado. */
export const WORK_COLUMNS = [
  { id: "te_esperan", label: "Te esperan", status: "waiting", of: ["waiting_approval", "waiting_input", "outcome_unknown"] },
  { id: "en_marcha", label: "En marcha", status: "running", of: ["running"] },
  { id: "pendientes", label: "Pendientes", status: "queued", of: ["queued", "scheduled", "paused"] },
  { id: "terminados", label: "Terminados", status: "done", of: ["succeeded"] },
  { id: "no_salieron", label: "No salieron", status: "failed", of: ["failed", "cancelled"] },
] as const;
type Column = (typeof WORK_COLUMNS)[number];
export const columnOf = (status: string): Column | undefined => WORK_COLUMNS.find((c) => (c.of as readonly string[]).includes(status));

export const tasksOf = (db: ViewDb, owner: string) => db.list<AgentTask>(owner, "tasks", { limit: 500 });
export const agendaOf = (db: ViewDb, owner: string) => db.list<PlannedItem>(owner, AGENDA_KIND, { limit: 2000 });
export const leadsOf = async (db: ViewDb, tenantId: string): Promise<LeadFicha[]> => (db instanceof TenantScopedStore ? new LeadsService(db).list(tenantId) : []);
const nameOf = (personaId?: string) => { const p = personaId ? professionalOf(personaId) : undefined; return p ? NAMES[p] : ""; };

/** Quien dirige la empresa también tiene agenda, y no es un profesional. */
const whoIs = (person: string) => person === "yo" ? "Tú" : NAMES[person as keyof typeof NAMES] ?? person;

const text = z.string().trim().min(1).max(120);
const filters = {
  clientes: z.strictObject({ texto: text.optional(), sin_movimiento_dias: z.number().int().min(1).max(365).optional() }),
  cliente: z.strictObject({ nombre: text }),
  trabajos: z.strictObject({ estado: z.enum(WORK_COLUMNS.map((c) => c.id) as [Column["id"], ...Column["id"][]]).optional(), ultimos_dias: z.number().int().min(1).max(90).optional() }),
  agenda: z.strictObject({ profesional: z.enum(PROFESSIONALS).optional(), dia: z.iso.date().optional(), dias: z.number().int().min(1).max(7).optional() }),
  dia_en_cifras: z.strictObject({}),
};
export type ViewId = keyof typeof filters;
export const VIEW_IDS = Object.keys(filters) as ViewId[];

interface Definition<K extends ViewId> { hint: string; available: (c: Context) => Promise<boolean>; read: (c: Context, f: z.output<(typeof filters)[K]>) => Promise<ViewReading> }
const always = async () => true;
const hasLeads = async (c: Context) => (await leadsOf(c.db, c.tenantId)).length > 0;

const catalog: { [K in ViewId]: Definition<K> } = {
  clientes: {
    hint: "tabla de clientes y oportunidades. Filtros: texto (nombre o zona), sin_movimiento_dias (parados desde hace tantos días)",
    available: hasLeads,
    async read(c, f) {
      const limit = f.sin_movimiento_dias ? new Date(c.now.getTime() - f.sin_movimiento_dias * DAY).toISOString() : null;
      const wanted = f.texto ? plain(f.texto) : "";
      const found = (await leadsOf(c.db, c.tenantId))
        .filter((l) => (!wanted || plain(`${l.name} ${l.address}`).includes(wanted)) && (!limit || l.updatedAt <= limit))
        .sort((a, b) => limit ? a.updatedAt.localeCompare(b.updatedAt) : b.updatedAt.localeCompare(a.updatedAt));
      const shown = found.slice(0, 50);
      return {
        source: "leads", label: "Cartera de la empresa",
        empty: found.length ? null : limit ? `Ningún cliente lleva ${plural(f.sin_movimiento_dias!, "día", "días")} sin movimiento.` : wanted ? `No hay ningún cliente que coincida con «${f.texto}».` : "Todavía no hay clientes guardados.",
        summary: [plural(found.length, "cliente", "clientes"), ...shown.slice(0, 6).map((l) => l.name)],
        spec: { kind: "table", title: limit ? "Clientes sin movimiento" : "Clientes y oportunidades",
          ...(found.length > shown.length ? { note: `Se ven ${shown.length} de ${found.length}.` } : {}),
          columns: [{ key: "nombre", label: "Nombre", type: "text", align: "left" }, { key: "zona", label: "Zona", type: "text", align: "left" },
            { key: "telefono", label: "Teléfono", type: "text", align: "left" }, { key: "movimiento", label: "Último movimiento", type: "date", align: "right" }],
          rows: shown.map((l) => ({ id: l.ref, nombre: cut(l.name, 120), zona: cut(l.address, 120) || null, telefono: l.phone ?? null, movimiento: l.updatedAt })) },
      };
    },
  },
  cliente: {
    hint: "ficha de un cliente. Filtro obligatorio: nombre",
    available: hasLeads,
    async read(c, f) {
      const all = await leadsOf(c.db, c.tenantId), wanted = plain(f.nombre);
      const exact = all.filter((l) => plain(l.name) === wanted), near = exact.length ? exact : all.filter((l) => plain(l.name).includes(wanted));
      if (near.length > 1) throw new AppError(`Hay ${near.length} clientes parecidos: ${near.slice(0, 5).map((l) => l.name).join(", ")}. Pregunta cuál es.`, 422);
      const l = near[0];
      if (!l) return { source: "leads", label: "Cartera de la empresa", empty: `No encuentro a «${f.nombre}» entre los clientes guardados.`, summary: [],
        spec: { kind: "detail", title: cut(f.nombre, 120), properties: [], relations: [] } };
      const line = (key: string, label: string, value: string | number | undefined) => ({ key, label, value: value === undefined || value === "" ? null : value, provenance: "auto" as const });
      const properties = [line("zona", "Dirección", l.address), line("telefono", "Teléfono", l.phone), line("web", "Web", l.domain),
        line("valoracion", "Valoración", l.rating === undefined ? undefined : `${l.rating.toLocaleString("es-ES")}${l.reviews ? ` · ${plural(l.reviews, "reseña", "reseñas")}` : ""}`),
        line("notas", "Notas", l.notes ? cut(l.notes, 600) : undefined), line("movimiento", "Último movimiento", new Date(l.updatedAt).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }))];
      return { source: "leads", label: "Cartera de la empresa", empty: null, summary: [l.name, ...properties.filter((p) => p.value !== null).map((p) => `${p.label}: ${p.value}`)],
        spec: { kind: "detail", title: cut(l.name, 200), properties, relations: [] } };
    },
  },
  trabajos: {
    hint: "trabajos encargados, por estado. Filtros: estado, ultimos_dias",
    available: async (c) => (await c.db.list(c.owner, "tasks", { limit: 1 })).length > 0,
    async read(c, f) {
      const since = f.ultimos_dias ? new Date(c.now.getTime() - f.ultimos_dias * DAY).toISOString() : "";
      const columns = WORK_COLUMNS.filter((x) => !f.estado || x.id === f.estado);
      const tasks = (await tasksOf(c.db, c.owner)).filter((t) => t.updatedAt >= since && columns.some((x) => x === columnOf(t.status)))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      const of = (id: string) => tasks.filter((t) => columnOf(t.status)?.id === id);
      const shown = columns.flatMap((x) => of(x.id).slice(0, 20));
      const counts = columns.map((x) => `${x.label}: ${of(x.id).length}`);
      return {
        source: "tasks", label: "Trabajos de la empresa", summary: [...counts, ...shown.slice(0, 6).map((t) => `${t.title} (${columnOf(t.status)!.label.toLowerCase()})`)],
        empty: tasks.length ? null : f.estado || since ? "No hay trabajos así ahora mismo." : "Todavía no hay trabajos encargados.",
        spec: { kind: "board", title: "Trabajos", ...(tasks.length > shown.length ? { note: `Se ven ${shown.length} de ${tasks.length}.` } : {}),
          // Una columna vacía no dice nada en una pantalla pequeña.
          columns: columns.filter((x) => of(x.id).length).map(({ id, label, status }) => ({ id, label, status })),
          cards: shown.map((t) => ({ id: t.id, columnId: columnOf(t.status)!.id, title: cut(t.title, 200), updatedAt: t.updatedAt,
            ...(nameOf(t.assignedTo) || t.question ? { subtitle: cut(t.status === "waiting_input" && t.question ? t.question : nameOf(t.assignedTo) || t.question!, 160) } : {}) })) },
      };
    },
  },
  agenda: {
    hint: "lo previsto en la agenda de un profesional o del equipo. Filtros: profesional (sin él, todo el equipo), dia (AAAA-MM-DD; sin él, hoy), dias (de 1 a 7)",
    available: async (c) => (await c.db.list(c.owner, AGENDA_KIND, { limit: 1 })).length > 0,
    async read(c, f) {
      const all = (await agendaOf(c.db, c.owner)).filter((i) => !f.profesional || i.person === f.profesional);
      const start = f.dia ?? today(c.now), count = f.dias ?? 1;
      const on = (day: string) => all.filter((i) => occursOn(i, day)).sort((a, b) => a.time.localeCompare(b.time) || a.person.localeCompare(b.person)).map((item) => ({ item, day }));
      const found = Array.from({ length: count }, (_, n) => on(dayAfter(start, n))).flat(), shown = found.slice(0, 50);
      const who = f.profesional ? NAMES[f.profesional] : "el equipo", when = count === 1 ? dayLabel(start, c.now) : `${plural(count, "día", "días")} desde ${dayLabel(start, c.now)}`;
      const next = found.length ? undefined : all.map((i) => i.date).filter((d) => d > start).sort()[0];
      return {
        source: AGENDA_KIND, label: "Agenda del equipo", summary: [plural(found.length, "cita prevista", "citas previstas"), `${found.filter(({ item, day }) => item.done.includes(day)).length} marcadas como hechas`,
          ...shown.slice(0, 8).map(({ item, day }) => `${count > 1 ? `${day} ` : ""}${item.time} ${item.title}${f.profesional ? "" : ` (${whoIs(item.person)})`}`)],
        empty: found.length ? null : `No hay nada previsto para ${who} ${count === 1 ? (/^(hoy|mañana)$/.test(when) ? when : `el ${when}`) : `en ${when}`}.${next ? ` Lo siguiente es ${/^(hoy|mañana)$/.test(dayLabel(next, c.now)) ? "" : "el "}${dayLabel(next, c.now)}.` : ""}`,
        spec: { kind: "queue", title: cut(`Agenda de ${f.profesional ? NAMES[f.profesional] : "todo el equipo"}`, 200), note: `${when[0]!.toUpperCase()}${when.slice(1)}${found.length > shown.length ? ` · se ven ${shown.length} de ${found.length}` : ""}`,
          items: shown.map(({ item, day }) => ({ id: `${item.id}:${day}`, title: cut(item.title, 200), status: item.done.includes(day) ? "done" as const : "pending" as const, actions: [],
            subtitle: [count > 1 ? dayLabel(day, c.now) : "", item.time, f.profesional ? "" : whoIs(item.person)].filter(Boolean).join(" · ") })) },
      };
    },
  },
  dia_en_cifras: {
    hint: "resumen de hoy en cifras: agenda, trabajos y clientes. Sin filtros",
    available: always,
    async read(c) {
      const day = today(c.now), [agenda, tasks, leads] = await Promise.all([agendaOf(c.db, c.owner), tasksOf(c.db, c.owner), leadsOf(c.db, c.tenantId)]);
      const planned = agenda.filter((i) => occursOn(i, day)), count = (id: string) => tasks.filter((t) => columnOf(t.status)?.id === id).length;
      const kpis = [
        { label: "Previsto hoy", value: planned.length }, { label: "Marcado como hecho", value: planned.filter((i) => i.done.includes(day)).length },
        { label: "Te esperan", value: count("te_esperan") }, { label: "Trabajos en marcha", value: count("en_marcha") },
        { label: "Terminados hoy", value: tasks.filter((t) => t.status === "succeeded" && today(new Date(t.updatedAt)) === day).length },
        ...(leads.length ? [{ label: "Clientes guardados", value: leads.length }] : []),
      ];
      return { source: "company-day", label: "Agenda, trabajos y cartera", empty: kpis.some((k) => k.value) ? null : "Hoy no hay nada previsto ni trabajos en marcha.",
        summary: kpis.map((k) => `${k.label}: ${k.value}`), spec: { kind: "dashboard", title: "Tu día en cifras", kpis } };
    },
  },
};

const known = (id: string): id is ViewId => Object.hasOwn(catalog, id);
/** Los modelos rellenan con vacíos lo que no quieren decir: eso no es un filtro. */
const said = (raw: unknown) => raw && typeof raw === "object" && !Array.isArray(raw) ? Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== null && v !== "" && v !== undefined)) : raw ?? {};

export function parseFilters(view: string, raw: unknown): { view: ViewId; filters: Record<string, unknown> } {
  if (!known(view)) throw new AppError("Esa vista no existe", 422);
  const parsed = filters[view].safeParse(said(raw));
  if (!parsed.success) throw new AppError(`Filtro no válido: ${parsed.error.issues.map((i) => [i.path.join("."), i.message].filter(Boolean).join(": ")).join("; ")}`, 422);
  return { view, filters: parsed.data };
}

/** Las que tienen datos que enseñar a esta persona ahora. */
export async function availableViews(db: ViewDb, scope: ViewScope, now = new Date()): Promise<{ id: ViewId; hint: string }[]> {
  return runInTenantScope({ tenantId: scope.tenantId, actorId: scope.owner }, async () => {
    const open = await Promise.all(VIEW_IDS.map((id) => catalog[id].available({ ...scope, db, now })));
    return VIEW_IDS.filter((_, i) => open[i]).map((id) => ({ id, hint: catalog[id].hint }));
  });
}

/** Lee la vista con los permisos de este momento. Sin permiso no hay ni sobre ni pista de que exista. */
export async function readView(db: ViewDb, scope: ViewScope, authorize: (scope: ViewScope) => Promise<boolean>, view: string, raw: unknown, options: { id?: string; now?: Date } = {}):
Promise<{ envelope: ViewEnvelope; empty: string | null; summary: string[]; filters: Record<string, unknown> }> {
  const asked = parseFilters(view, raw), now = options.now ?? new Date();
  return runInTenantScope({ tenantId: scope.tenantId, actorId: scope.owner }, async () => {
    if (!scope.tenantId || !scope.owner || await authorize(scope) !== true) throw new AppError("No tienes acceso a esta información", 403);
    const read = catalog[asked.view].read as (c: Context, f: unknown) => Promise<ViewReading>;
    const { spec, empty, source, label, summary } = await read({ ...scope, db, now }, asked.filters), at = now.toISOString();
    const envelope = viewEnvelopeSchema.parse({ id: `chat-view:${options.id ?? asked.view}`, tenantId: scope.tenantId, spec, generatedAt: at,
      provenance: [{ source, label, asOf: at }], freshness: { generatedAt: at, sourceAsOf: at, stale: false },
      permissions: { canView: true, canAct: [] }, source: { provider: "agntia", entityType: source } });
    return { envelope, empty, summary, filters: asked.filters };
  });
}
