// SPRINTS_PROPUESTOS_V1 - el profesional propone cambios en el plan y la persona decide.
// La herramienta del chat solo deja una propuesta escrita: nada cambia hasta que la persona pulsa
// Guardar, que actualiza a la vez el plan y la agenda. Guardar no ejecuta el sprint.
import { createHash, randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import type { Store } from "../../../db.ts";
import type { TenantScopedStore } from "../../../db-tenant.ts";
import { AppError } from "../../../errors.ts";
import { runInTenantScope } from "../../../tenant-scope.ts";
import type { ChatTool, ChatToolset } from "../../chat-tool.ts";
import { AGENDA_KIND, NAMES, PROFESSIONALS, professionalOf, type PlannedItem, type Professional } from "./professional-brief.ts";
import { SPRINTS_KIND, SPRINT_PEOPLE, sprintRuntimeEnabled, type Sprint, type SprintPlan } from "./professional-sprints.ts";

export const SPRINT_PROPOSALS_KIND = "sprint-proposals";
type Db = Store | TenantScopedStore;
type AgendaRow = PlannedItem & Record<string, unknown> & { version: number };
export interface SprintChange { before: Sprint | null; after: Sprint | null; /** Quién contaba con este sprint. */ affects: string[] }
export interface SprintProposal {
  id: string; person: Professional; threadId: string; reason: string; start: string;
  status: "pending" | "saved" | "dismissed" | "replaced" | "undone";
  changes: SprintChange[]; warnings: string[]; createdAt: string; decidedAt: string | null;
  /** Lo que había en la agenda al guardar un sprint retirado, para poder deshacerlo. */
  removed?: Record<string, AgendaRow>;
}

/** La cita de la agenda de un sprint: siempre el mismo identificador para el mismo sprint. */
export function agendaIdOf(tenantId: string, ref: string): string {
  const h = createHash("sha256").update(`agenda-sprint-v1:${tenantId}:${ref}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-8${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
export const sprintDate = (start: string, day: number) => new Date(Date.parse(`${start}T12:00:00Z`) + (day - 1) * 86_400_000).toISOString().slice(0, 10);

const line = (max: number) => z.string().trim().min(1).max(max);
const lines = z.array(line(160)).max(8);
const fields = {
  dia: z.number().int().min(1).max(60).optional(), hora: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "usa el formato 09:30").optional(),
  minutos: z.number().int().min(5).max(720).optional(), titulo: line(160).optional(), objetivo: line(400).optional(),
  necesita: z.array(z.object({ que: line(160), de: line(80) })).max(8).optional(),
  entrega: lines.optional(), pasa_a: lines.optional(), falta: z.string().trim().max(220).optional(),
};
export const changeSchema = z.object({ accion: z.enum(["cambiar", "crear", "quitar"]), sprint: z.string().max(40).optional(), ...fields });
const proposeSchema = z.object({ profesional: z.enum(PROFESSIONALS).optional(), motivo: z.string().trim().max(300).default(""), cambios: z.array(changeSchema).min(1).max(12) });

const minute = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const order = (s: Sprint) => s.day * 1440 + minute(s.time);
const sorted = (sprints: Sprint[]) => [...sprints].sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));

function nextId(sprints: readonly Sprint[], day: number): string {
  const prefix = /^(.+)-\d{2}-\d+$/.exec(sprints[0]!.id)?.[1];
  if (!prefix) throw new AppError("El plan guardado no tiene un formato que se pueda ampliar", 409);
  const head = `${prefix}-${String(day).padStart(2, "0")}-`;
  return head + (Math.max(0, ...sprints.filter((s) => s.id.startsWith(head)).map((s) => Number(s.id.slice(head.length)))) + 1);
}

/** Aplica lo pedido sobre el plan, sin guardar nada. */
export function planChanges(sprints: readonly Sprint[], asked: readonly z.output<typeof changeSchema>[], others: readonly SprintPlan[]): { changes: SprintChange[]; warnings: string[] } {
  let next = [...sprints];
  const touched = new Set<string>(), changes: SprintChange[] = [];
  for (const c of asked) {
    const before = c.accion === "crear" ? null : next.find((s) => s.id === c.sprint) ?? null;
    if (c.accion !== "crear" && !before) throw new AppError(`No existe el sprint ${c.sprint ?? "(sin indicar)"} en este plan. Consulta los identificadores antes de proponer.`, 422);
    if (before && touched.has(before.id)) throw new AppError(`El sprint ${before.id} aparece dos veces`, 422);
    let after: Sprint | null = null;
    if (c.accion !== "quitar") {
      if (!before && (!c.dia || !c.hora || !c.minutos || !c.titulo || !c.objetivo)) throw new AppError("Un sprint nuevo necesita día, hora, minutos, título y objetivo", 422);
      const base: Sprint = before ?? { id: nextId([...sprints, ...next], c.dia!), day: c.dia!, time: c.hora!, minutes: c.minutos!, title: c.titulo!, objective: c.objetivo!, sops: [], needs: [], produces: [], handoffs: [], missing: "" };
      after = { ...base, day: c.dia ?? base.day, time: c.hora ?? base.time, minutes: c.minutos ?? base.minutes, title: c.titulo ?? base.title, objective: c.objetivo ?? base.objective,
        needs: c.necesita?.map((n) => ({ what: n.que, from: n.de })) ?? base.needs, produces: c.entrega ?? base.produces, handoffs: c.pasa_a ?? base.handoffs, missing: c.falta ?? base.missing };
    }
    if (before && after && isDeepStrictEqual(before, after)) continue;
    const id = (after ?? before)!.id;
    touched.add(id);
    next = [...next.filter((s) => s.id !== id), ...(after ? [after] : [])];
    // Las dependencias se guardan como «Nombre, id».
    const affects = before ? others.filter((p) => p.sprints.some((s) => s.needs.some((n) => n.from.endsWith(`, ${id}`)))).map((p) => NAMES[p.id as Professional] ?? p.id) : [];
    changes.push({ before, after, affects });
  }
  if (!changes.length) throw new AppError("Eso ya está así en el plan: no hay nada que cambiar", 422);
  if (!next.length) throw new AppError("El plan no puede quedarse sin ningún sprint", 422);
  const warnings: string[] = [], days = new Set(changes.flatMap((c) => c.after ? [c.after.day] : []));
  const ordered = sorted(next);
  ordered.forEach((s, i) => {
    const after = ordered[i + 1];
    if (after && days.has(s.day) && after.day === s.day && (touched.has(s.id) || touched.has(after.id)) && minute(s.time) + s.minutes > minute(after.time)) warnings.push(`«${s.title}» y «${after.title}» se pisan a las ${after.time}.`);
  });
  return { changes, warnings: warnings.slice(0, 6) };
}

/** Una propuesta por conversación y profesional: la nueva sustituye a la que estaba sin decidir. */
export async function proposeSprints(db: Db, owner: string, person: Professional, threadId: string, raw: Pick<z.output<typeof proposeSchema>, "motivo" | "cambios">): Promise<SprintProposal> {
  const plans = await db.list<SprintPlan>(owner, SPRINTS_KIND), plan = plans.find((p) => p.id === person);
  if (!plan?.sprints.length) throw new AppError(`${NAMES[person]} aún no tiene un plan de sprints cargado`, 404);
  const { changes, warnings } = planChanges(plan.sprints, raw.cambios, plans.filter((p) => p.id !== person));
  const now = new Date().toISOString();
  const proposal: SprintProposal = { id: randomUUID(), person, threadId, reason: raw.motivo, start: plan.start, status: "pending", changes, warnings, createdAt: now, decidedAt: null };
  for (const old of await db.list<SprintProposal>(owner, SPRINT_PROPOSALS_KIND, { limit: 200 }))
    if (old.threadId === threadId && old.person === person && old.status === "pending")
      await db.compareAndSwap(owner, SPRINT_PROPOSALS_KIND, old.id, { status: "pending" }, { status: "replaced", decidedAt: now });
  await db.put(owner, SPRINT_PROPOSALS_KIND, proposal);
  return proposal;
}

export async function proposalsOf(db: Db, owner: string, threadId: string): Promise<SprintProposal[]> {
  return (await db.list<SprintProposal>(owner, SPRINT_PROPOSALS_KIND, { limit: 200 }))
    .filter((p) => p.threadId === threadId && (p.status === "pending" || p.status === "saved"))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-6);
}

/** Quién tiene cambios guardados por la persona: recargar el plan no puede pisarlos. */
export async function editedPlans(db: Db, owner: string): Promise<Set<Professional>> {
  return new Set((await db.list<SprintProposal>(owner, SPRINT_PROPOSALS_KIND, { limit: 2000 })).filter((p) => p.status === "saved").map((p) => p.person));
}

type Decision = "guardar" | "descartar" | "deshacer";
/** Todo o nada: si el plan ya no es el que vio la persona, no se toca. */
export async function decideSprints(db: Db, scope: { tenantId: string; owner: string }, id: string, decision: Decision): Promise<SprintProposal> {
  const { owner, tenantId } = scope, now = new Date().toISOString();
  return db.transaction(async (tx: Db) => {
    const found = await tx.get<SprintProposal>(owner, SPRINT_PROPOSALS_KIND, id);
    if (!found) throw new AppError("Esa propuesta ya no está", 404);
    const [from, status] = decision === "guardar" ? ["pending", "saved"] : decision === "descartar" ? ["pending", "dismissed"] : ["saved", "undone"];
    if (found.status === status) return found;
    const taken = await tx.compareAndSwap<SprintProposal>(owner, SPRINT_PROPOSALS_KIND, id, { status: from }, { status, decidedAt: now });
    if (!taken) throw new AppError("Esta propuesta ya se decidió o hay otra más nueva", 409);
    if (decision === "descartar") return taken;
    const plan = await tx.get<SprintPlan>(owner, SPRINTS_KIND, taken.person);
    if (!plan) throw new AppError("El plan ya no está cargado", 409);
    let sprints = [...plan.sprints];
    const removed: Record<string, AgendaRow> = {};
    for (const change of taken.changes) {
      const [was, will] = decision === "guardar" ? [change.before, change.after] : [change.after, change.before];
      const ref = (was ?? will)!.id, current = sprints.find((s) => s.id === ref) ?? null;
      if (!isDeepStrictEqual(current, was)) throw new AppError("El plan ha cambiado desde que se propuso. Pídele que lo revise otra vez.", 409);
      sprints = [...sprints.filter((s) => s.id !== ref), ...(will ? [will] : [])];
      const agendaId = agendaIdOf(tenantId, ref), item = await tx.get<AgendaRow>(owner, AGENDA_KIND, agendaId);
      if (!will) {
        if (item) { removed[ref] = item; await tx.remove(owner, AGENDA_KIND, agendaId); }
        continue;
      }
      const place = { title: will.title, date: sprintDate(plan.start, will.day), time: will.time, minutes: will.minutes };
      if (item) await tx.put(owner, AGENDA_KIND, { ...item, ...place, version: item.version + 1, updatedAt: now });
      else await tx.put(owner, AGENDA_KIND, { id: agendaId, person: taken.person, category: "Sprint", priority: "media", repeat: "no", done: [], createdAt: now, ...taken.removed?.[ref], ...place, version: (taken.removed?.[ref]?.version ?? 0) + 1, updatedAt: now });
    }
    // `importedAt` es la versión del plan; la revisión sigue diciendo de dónde salió.
    if (!await tx.compareAndSwap(owner, SPRINTS_KIND, taken.person, { importedAt: plan.importedAt }, { importedAt: now, sprints: sorted(sprints) }))
      throw new AppError("El plan ha cambiado en otro sitio. Inténtalo otra vez.", 409);
    if (!Object.keys(removed).length) return taken;
    return (await tx.compareAndSwap<SprintProposal>(owner, SPRINT_PROPOSALS_KIND, id, { status }, { removed }))!;
  }) as Promise<SprintProposal>;
}

/** Cada profesional ve y propone lo suyo; LAIA coordina y puede hacerlo con cualquiera. */
export async function sprintToolset(db: Db, scope: { tenantId: string; actorId: string }, owner: string, threadId: string, signal: AbortSignal, personaId = "agntia-laia"): Promise<ChatToolset | null> {
  const self = professionalOf(personaId);
  if (!self) return null;
  const within = <T>(work: () => Promise<T>) => runInTenantScope(scope, work);
  // Un plan archivado no se lee ni se cambia: nadie lo ejecutaría.
  const live = sprintRuntimeEnabled();
  if (self === "laia" ? !live.size : !live.has(self)) return null;
  if (!(await within(() => db.list<SprintPlan>(owner, SPRINTS_KIND))).length) return null;
  const whose = (asked?: Professional): Professional => {
    if (asked && asked !== self && self !== "laia") throw new AppError("Solo puedes ver y proponer cambios en tu propio plan", 403);
    if (!live.has(asked ?? self)) throw new AppError(`Los sprints de ${SPRINT_PEOPLE[asked ?? self]} están archivados: ahora nadie los ejecuta`, 409);
    return asked ?? self;
  };
  const tool = <T extends z.ZodObject>(name: string, description: string, parameters: T, run: (args: z.output<T>) => Promise<unknown>): ChatTool => ({
    name, description, parameters,
    execute: async (raw) => {
      signal.throwIfAborted();
      const args = parameters.safeParse(raw);
      if (!args.success) return { error: `Datos no válidos: ${args.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}` };
      try { return await within(() => run(args.data)); }
      catch (error) { signal.throwIfAborted(); return { error: error instanceof AppError ? error.message : "No se pudo completar. No se ha cambiado nada." }; }
    },
  });
  return {
    tools: [
      tool("read_sprints", "Lee los sprints de una jornada del plan con todos sus datos e identificadores. Solo lectura.",
        z.object({ dia: z.number().int().min(1).max(60), profesional: z.enum(PROFESSIONALS).optional() }), async ({ dia, profesional }) => {
          const plan = await db.get<SprintPlan>(owner, SPRINTS_KIND, whose(profesional));
          return plan ? { dia, fecha: sprintDate(plan.start, dia), sprints: plan.sprints.filter((s) => s.day === dia) } : { error: "Ese plan no está cargado." };
        }),
      tool("propose_sprint_changes", "Deja escrita una propuesta de cambios en el plan de sprints para que la persona la vea en una tarjeta y decida. NO la guarda. Incluye en una sola llamada todos los cambios acordados; una propuesta nueva sustituye a la anterior. En «cambiar» manda solo los campos que cambian.",
        proposeSchema, async ({ profesional, ...input }) => {
          const p = await proposeSprints(db, owner, whose(profesional), threadId, input);
          return { estado: "propuesta sin guardar", cambios: p.changes.length, avisos: p.warnings, afecta_a: [...new Set(p.changes.flatMap((c) => c.affects))],
            di: "La persona ve ahora una tarjeta con los cambios y el botón Guardar. No digas que está guardado." };
        }),
    ],
    instructions: "\nPLAN DE SPRINTS: puedes leer una jornada (read_sprints) y proponer cambios en " + (self === "laia" ? "el plan de cualquiera del equipo" : "tu plan") + " (propose_sprint_changes). " +
      "Antes de proponer, léela y acuerda los cambios con la persona; propón cuando te diga que está cerrado o te pida guardarlo. La persona verá una tarjeta y solo ella guarda. " +
      "Nunca digas que has guardado o cambiado el plan. No inventes horas, dependencias ni resultados: pregunta. No nombres las herramientas ni los identificadores al hablar.\n",
  };
}
