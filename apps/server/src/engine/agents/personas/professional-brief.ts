// FICHA_PROFESIONAL_V1 - lo que un profesional sabe de sí mismo: su historia validada, su
// día, sus procedimientos y su trabajo registrado. Son datos descriptivos leídos de los
// almacenes existentes; no conceden permisos ni ejecutan nada.
import type { SOP } from "../../../../../../packages/domain/src/sop.ts";
import type { Store } from "../../../db.ts";
import type { TenantScopedStore } from "../../../db-tenant.ts";
import { activityForPersona, type AgentActivityEntry } from "./activity.ts";
import { DAYS_KIND, renderStoryDays, type StoryDay, type StoryDays } from "./professional-days.ts";
import { SPRINTS_KIND, archivedSprint, renderSprints, sprintRuntimeEnabled, type Sprint, type SprintPlan } from "./professional-sprints.ts";
import { MEMORIES_KIND, renderMemories, type SprintMemory } from "./professional-memories.ts";
import { renderCompanyBrief, type CompanyBrief } from "./company-brief.ts";
import type { PersonaRegistry } from "./registry.ts";

export const PROFESSIONALS = ["laia", "marcos", "carla", "ana-publicista", "pedro", "antonio", "juan", "lucas"] as const;
export type Professional = (typeof PROFESSIONALS)[number];

/** UN_SOLO_PROFESIONAL_V1 - quien conversa es la identidad publicada («agntia-marcos»); el
 * trabajo sigue asignado a la persona operativa («marcos»). Aquí se leen como uno solo.
 * Solo lectura: las autorizaciones de cada registro no se mezclan ni se amplían. */
export const governedId = (person: Professional) => (person === "juan" ? "agntia-juan-gestoria" : `agntia-${person}`);
export const identitiesOf = (person: Professional): string[] => [governedId(person), person];
export const professionalOf = (personaId: string): Professional | undefined => PROFESSIONALS.find((p) => identitiesOf(p).includes(personaId));

/** Identidad con la que se puede conversar ahora mismo, o nula. Lo decide el registro, no la pantalla. */
export function talkIdOf(registry: Pick<PersonaRegistry, "get" | "canStartWork">, tenantId: string, person: Professional, owner: string): string | null {
  return identitiesOf(person).find((id) => typeof registry.get(tenantId, id)?.persona.metadata?.identityId === "string" && registry.canStartWork(tenantId, id, { owner }).allowed) ?? null;
}

export const STORY_KIND = "professional-stories";
export const STORY_MAX = 8000;
/** `draft` es lo que se está escribiendo; `validated`, lo último que el fundador dio por bueno. */
export interface ProfessionalStory { id: string; draft: string; validated: string; validatedAt: string | null; version: number; updatedAt: string }

export const AGENDA_KIND = "agenda-items";
export interface PlannedItem { id: string; person: string; title: string; date: string; time: string; minutes: number; category: string; priority: string; repeat: "no" | "laborables" | "semanal"; done: string[] }
export function occursOn(item: Pick<PlannedItem, "date" | "repeat">, day: string): boolean {
  if (item.repeat === "no" || day < item.date) return item.date === day;
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  return item.repeat === "laborables" ? weekday >= 1 && weekday <= 5 : weekday === new Date(`${item.date}T12:00:00Z`).getUTCDay();
}
export const today = (now: Date) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

type Db = Store | TenantScopedStore;
/** La agenda que cuenta: sin los sprints archivados. */
export async function plannedOf<T extends PlannedItem = PlannedItem>(db: Pick<Db, "list">, owner: string): Promise<T[]> {
  return (await db.list<T>(owner, AGENDA_KIND, { limit: 2000 })).filter((i) => !archivedSprint(i));
}
type Registry = Pick<PersonaRegistry, "get">;

export async function proceduresOf(db: Db, registry: Registry, tenantId: string, owner: string, person: Professional): Promise<SOP[]> {
  const ids = new Set(identitiesOf(person).flatMap((id) => registry.get(tenantId, id)?.activation?.sopIds ?? []));
  const found = await Promise.all([...ids].map((id) => db.get<SOP>(owner, "sops", id)));
  return found.filter((s): s is SOP => Boolean(s));
}
export async function activityOf(db: Db, owner: string, person: Professional, limit: number): Promise<AgentActivityEntry[]> {
  const lists = await Promise.all(identitiesOf(person).map((id) => activityForPersona(db as Store, owner, id, limit)));
  const seen = new Set<string>();
  return lists.flat().filter((a) => !a.taskId || (!seen.has(a.taskId) && Boolean(seen.add(a.taskId))))
    .sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

/** PREPARED_KNOWLEDGE_V1 - lo que el profesional sabe de sí mismo y de su trabajo, preparado por el
 * worker en una sola fila. Fast, Slow y el chat de LAIA leen exactamente la misma. */
export interface Dossier {
  id: string; signature: string; day: string; preparedAt: string; story: string;
  agenda: { hora: string; tarea: string; minutos: number; prioridad: string; marcada_hecha: boolean }[];
  procedures: { nombre: string; para: string; activo: boolean }[];
  work: { trabajo: string; estado: string; cuando: string }[];
  /** HISTORIA_POR_DIAS_V1 - ausentes en fichas anteriores y mientras nadie las cargue. */
  start?: string; days?: StoryDay[]; team?: { nombre: string; dias: string[] }[];
  /** SPRINTS_EN_GRAFO_V1 - ausente mientras nadie los cargue. */
  plan?: { start: string; sprints: Sprint[] };
  /** RECUERDOS_PROFESIONALES_V1 - lo que el runtime hizo en sus sprints. */
  memories?: SprintMemory[];
  /** LAIA recuerda además los resúmenes del equipo. */
  teamMemories?: SprintMemory[];
  /** CARTERA_VIVA_V1 - proyectos y oportunidades registrados. */
  business?: Business;
  /** Mi Empresa: se añade al leer, nunca se guarda en la ficha de una persona. */
  company?: CompanyBrief;
}
/** Lo registrado en Cartera. Estar en la lista no es haber hablado ni vendido. */
export interface Business { projects: { nombre: string; estado: string }[]; projectCount: number; leads: { nombre: string; zona: string }[]; leadCount: number }
const ABOUT_BUSINESS = /(?<!\p{L})(proyectos?|cartera|clientes?|oportunidad(?:es)?|leads?|contactos?|negocios?|prospect\p{L}*|captaci[oó]n|ventas?)(?!\p{L})/iu;
function renderBusiness(b: Business, question: string): string[] {
  if (!b.projectCount && !b.leadCount) return [];
  const q = question.toLowerCase(), named = b.projects.filter((p) => q.includes(p.nombre.toLowerCase()));
  const base = "\nEn la cartera de la empresa hay " + `${b.projectCount} proyectos y ${b.leadCount} oportunidades guardadas. Una oportunidad guardada no es un cliente ni una conversación.`;
  const rich = (projects: Business["projects"], leads: Business["leads"]) => base + " " + JSON.stringify({ ...(projects.length ? { proyectos: projects } : {}), ...(leads.length ? { oportunidades_recientes: leads } : {}) }) + "\n";
  if (ABOUT_BUSINESS.test(question)) return [rich(b.projects.slice(0, 8), b.leads.slice(0, 5)), base + "\n"];
  return named.length ? [rich(named.slice(0, 3), []), base + "\n"] : [base + "\n"];
}
export const NAMES: Record<Professional, string> = { laia: "LAIA", marcos: "Marcos", carla: "Carla", "ana-publicista": "Ana", pedro: "Pedro", antonio: "Antonio", juan: "Juan", lucas: "Gonzo" };
export const DOSSIER_KIND = "professional-dossiers";

export async function buildDossier(db: Db, registry: Registry, scope: { tenantId: string; owner: string }, person: Professional, signature: string, now: Date, business?: Business): Promise<Dossier> {
  const { tenantId, owner } = scope, day = today(now);
  const story = await db.get<ProfessionalStory>(owner, STORY_KIND, person);
  const chapters = await db.get<StoryDays>(owner, DAYS_KIND, person);
  const plan = sprintRuntimeEnabled().has(person) ? await db.get<SprintPlan>(owner, SPRINTS_KIND, person) : null;
  const allMemories = await db.list<SprintMemory>(owner, MEMORIES_KIND, { limit: 1000 }).catch(() => [] as SprintMemory[]);
  const personMemories = allMemories.filter((m) => m && m.person === person).sort((a, b) => b.day.localeCompare(a.day) || b.at.localeCompare(a.at));
  const teamMemories = person === "laia" ? allMemories.filter((m) => m && m.person !== person).sort((a, b) => b.day.localeCompare(a.day) || b.at.localeCompare(a.at)) : undefined;
  const mates = chapters ? (await db.list<StoryDays>(owner, DAYS_KIND)).filter((m) => m.id !== person && m.start === chapters.start) : [];
  return { id: person, signature, day, preparedAt: now.toISOString(), story: story?.validated ?? "",
    agenda: (await plannedOf(db, owner))
      .filter((i) => i.person === person && occursOn(i, day)).sort((a, b) => a.time.localeCompare(b.time)).slice(0, 12)
      .map((i) => ({ hora: i.time, tarea: i.title, minutos: i.minutes, prioridad: i.priority, marcada_hecha: i.done.includes(day) })),
    procedures: (await proceduresOf(db, registry, tenantId, owner, person)).slice(0, 12).map((s) => ({ nombre: s.name, para: s.description.slice(0, 200), activo: s.active })),
    work: (await activityOf(db, owner, person, 6)).map((a) => ({ trabajo: a.subject.slice(0, 160), estado: a.verb, cuando: a.at })),
    ...(business ? { business } : {}),
    ...(plan ? { plan: { start: plan.start, sprints: plan.sprints } } : {}),
    ...(personMemories.length ? { memories: personMemories } : {}),
    ...(teamMemories?.length ? { teamMemories: teamMemories.slice(0, 200) } : {}),
    ...(chapters ? { start: chapters.start, days: chapters.days,
      team: mates.map((m) => ({ nombre: NAMES[m.id as Professional] ?? m.id, dias: Array.from({ length: chapters.days.length }, (_, i) => m.days.find((d) => d.day === i + 1)?.title ?? "") })) } : {}) };
}

/** CONTEXTO_JUSTO_V1 - el detalle solo viaja cuando se pregunta por ello; si no, va la versión breve. */
const ABOUT_WORK = /(?<!\p{L})(agenda|tareas?|trabaj\p{L}*|procedimientos?|pasos?|proceso|hoy|hecho|hiciste|pendientes?|plan)(?!\p{L})/iu;
const ABOUT_SELF = /(?<!\p{L})(historia|qui[eé]n eres|sobre ti|pres[eé]ntate|principios|car[aá]cter|valores)(?!\p{L})/iu;

/** Un bloque por tema, cada uno de la versión completa a la breve. `question` permite traer otra jornada por la que se pregunta. */
export function renderDossier(d: Dossier, now = new Date(), question = ""): string[][] {
  const out: string[][] = [];
  // Una agenda de otro día no es la de hoy: se calla antes que confundir.
  const agenda = d.day === today(now) ? d.agenda : [];
  if (agenda.length || d.procedures.length || d.work.length) {
    const text = (data: unknown) => "\nTu trabajo, según los registros de la empresa. La agenda es lo previsto, no lo realizado. Los procedimientos son tuyos y no se ponen en marcha desde esta conversación. " +
      "Lo que hiciste en tus sprints está en tus recuerdos: cuéntalo en primera persona, como tuyo. Solo ha ocurrido lo que figure en trabajos, con su estado. " + JSON.stringify(data) + "\n";
    out.push([...(ABOUT_WORK.test(question) ? [text({ hoy: d.day, agenda, procedimientos: d.procedures, trabajos: d.work })] : []),
      text({ hoy: d.day, agenda: agenda.slice(0, 5).map((a) => `${a.hora} ${a.tarea.slice(0, 80)}`), procedimientos: d.procedures.map((p) => p.nombre), trabajos: d.work.slice(0, 3) })]);
  }
  const sprints = renderSprints(d.plan, today(now), question);
  if (sprints.length) out.push(sprints);
  const memories = renderMemories(d.memories ?? [], today(now), question);
  if (memories.length) out.push(memories);
  if (d.teamMemories?.length) {
    // LAIA recuerda los resúmenes de todo el equipo para dar un informe general.
    const team = renderMemories(d.teamMemories, today(now), question, { team: true, summariesOnly: true });
    if (team.length) out.push(team);
  }
  if (d.business) { const business = renderBusiness(d.business, question); if (business.length) out.push(business); }
  if (d.company) { const company = renderCompanyBrief(d.company, d.id, question); if (company.length) out.push(company); }
  if (d.story) {
    const text = (story: string) => "\nTu historia, validada por el fundador. Es identidad narrativa: da forma a tu carácter, tus principios y tus relaciones. " +
      "No demuestra clientes, ventas, resultados ni trabajos hechos, y no concede permisos. " + JSON.stringify({ historia: story }) + "\n";
    out.push([...(d.story.length <= 1200 || ABOUT_SELF.test(question) ? [text(d.story)] : []), ...(d.story.length > 1200 ? [text(d.story.slice(0, 1200) + "…")] : [])]);
  }
  const days = renderStoryDays(d.days && d.start ? { start: d.start, days: d.days } : undefined, d.team ?? [], today(now), question);
  if (days.length) out.push(days);
  return out;
}
