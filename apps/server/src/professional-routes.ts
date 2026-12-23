// FICHA_PROFESIONAL_V1 - ficha de cada profesional: su historia y su trabajo real.
// La historia se escribe como borrador y solo llega a la conversación cuando la persona
// la valida. Vive en la base de datos de la empresa, nunca en el repositorio.
import { Hono } from "hono";
import { z } from "zod";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AGENDA_KIND, PROFESSIONALS, STORY_KIND, occursOn, type PlannedItem, STORY_MAX, activityOf, governedId, identitiesOf, proceduresOf, talkIdOf, today, type ProfessionalStory } from "./engine/agents/personas/professional-brief.ts";
import { DAYS_KIND, storyDayOn, type StoryDays } from "./engine/agents/personas/professional-days.ts";
import { companyExercise } from "../../../packages/domain/src/company-exercises.ts";
import { FOCUS, type CompanyBrief } from "./engine/agents/personas/company-brief.ts";
import type { PersonaRegistry } from "./engine/agents/personas/registry.ts";
import { decideSprints, proposalsOf } from "./engine/agents/personas/sprint-proposals.ts";
import { MEMORIES_KIND, type SprintMemory } from "./engine/agents/personas/professional-memories.ts";
import { AppError } from "./errors.ts";

const save = z.strictObject({ version: z.number().int().min(0), text: z.string().max(STORY_MAX, `La historia admite hasta ${STORY_MAX} caracteres`) });
const validate = z.strictObject({ version: z.number().int().positive() });
const read = <T>(schema: z.ZodType<T>, value: unknown): T => {
  const r = schema.safeParse(value);
  if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422);
  return r.data;
};
const endsAt = (i: PlannedItem) => Number(i.time.slice(0, 2)) * 60 + Number(i.time.slice(3, 5)) + i.minutes;
const empty = (id: string): ProfessionalStory => ({ id, draft: "", validated: "", validatedAt: null, version: 0, updatedAt: "" });

export function professionalRoutes(db: Store | TenantScopedStore, registry: Pick<PersonaRegistry, "get" | "canStartWork">,
  companyOf: (scope: { tenantId: string; owner: string }) => Promise<CompanyBrief | null> = async () => null) {
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  const personOf = (raw: string) => {
    const person = PROFESSIONALS.find((p) => p === raw);
    if (!person) throw new AppError("No encuentro a ese profesional", 404);
    return person;
  };
  const stale = () => new AppError("La historia ha cambiado en otro sitio. Vuelve a abrir la ficha.", 409);

  // EQUIPO_HOY_V1 - qué busca cada uno hoy y qué tiene previsto. Previsto no es realizado.
  app.get("/", async (c) => {
    c.header("Cache-Control", "no-store");
    const owner = c.get("owner"), tenantId = c.get("ctx")?.tenantId, now = new Date(), day = today(now), clock = now.getHours() * 60 + now.getMinutes();
    if (!tenantId) throw new AppError("Entra en tu empresa para ver a tu equipo", 403);
    const [journeys, agenda] = await Promise.all([db.list<StoryDays>(owner, DAYS_KIND), db.list<PlannedItem>(owner, AGENDA_KIND, { limit: 2000 })]);
    return c.json({ day, team: PROFESSIONALS.map((person) => {
      const own = journeys.find((j) => j.id === person), n = own ? storyDayOn(own.start, day) : 0;
      const plan = agenda.filter((i) => i.person === person && occursOn(i, day)).sort((a, b) => a.time.localeCompare(b.time));
      // Lo que toca a esta hora; si ya ha pasado todo, lo primero que quedó sin marcar.
      const open = plan.filter((i) => !i.done.includes(day)), next = open.find((i) => endsAt(i) > clock) ?? open[0];
      return { person, talk: talkIdOf(registry, tenantId, person, owner), procedures: [...new Set(identitiesOf(person).flatMap((id) => registry.get(tenantId, id)?.activation?.sopIds ?? []))], planned: plan.length, done: plan.filter((i) => i.done.includes(day)).length, next: next ? { time: next.time, title: next.title } : null,
        journey: own ? { start: own.start, day: n, of: own.days.length, title: own.days.find((d) => d.day === Math.max(1, n))?.title ?? null } : null };
    }) });
  });

  // SPRINTS_PROPUESTOS_V1 - lo que un profesional ha propuesto cambiar en su plan. Decide la persona.
  app.get("/propuestas", async (c) => {
    c.header("Cache-Control", "no-store");
    const thread = c.req.query("conversacion");
    if (!thread) throw new AppError("Falta la conversación", 422);
    return c.json({ proposals: (await proposalsOf(db, c.get("owner"), thread)).map(({ removed: _, ...p }) => p) });
  });
  app.post("/propuestas/:id/:decision{guardar|descartar|deshacer}", async (c) => {
    const tenantId = c.get("ctx")?.tenantId;
    if (!tenantId) throw new AppError("Entra en tu empresa para decidir", 403);
    const { removed: _, ...saved } = await decideSprints(db, { tenantId, owner: c.get("owner") }, c.req.param("id"), c.req.param("decision") as "guardar" | "descartar" | "deshacer");
    return c.json(saved);
  });

  app.get("/:person", async (c) => {
    c.header("Cache-Control", "no-store");
    const person = personOf(c.req.param("person")), owner = c.get("owner"), tenantId = c.get("ctx")?.tenantId;
    if (!tenantId) throw new AppError("Entra en tu empresa para ver la ficha", 403);
    const day = today(new Date());
    const [story, chapters, procedures, work, company, agenda, memories] = await Promise.all([
      db.get<ProfessionalStory>(owner, STORY_KIND, person), db.get<StoryDays>(owner, DAYS_KIND, person), proceduresOf(db, registry, tenantId, owner, person), activityOf(db, owner, person, 10), companyOf({ tenantId, owner }), db.list<PlannedItem>(owner, AGENDA_KIND, { limit: 2000 }), db.list<SprintMemory>(owner, MEMORIES_KIND, { limit: 1000 }).catch(() => [] as SprintMemory[])]);
    const mine = memories.filter((m) => m && m.person === person).sort((a, b) => b.day.localeCompare(a.day) || b.at.localeCompare(a.at));
    const todayMemories = mine.filter((m) => m.day === day);
    const reportDay = todayMemories.length ? day : mine[0]?.day ?? day;
    const reportItems = todayMemories.length ? todayMemories : mine.filter((m) => m.day === reportDay);
    return c.json({ person, role: (registry.get(tenantId, governedId(person)) ?? registry.get(tenantId, person))?.persona.role ?? null,
      talk: talkIdOf(registry, tenantId, person, owner),
      story: story ?? empty(person),
      plan: agenda.filter((i) => i.person === person && occursOn(i, day)).sort((a, b) => a.time.localeCompare(b.time)).map((i) => ({ id: i.id, time: i.time, title: i.title, done: i.done.includes(day) })),
      journey: chapters ? { start: chapters.start, day: storyDayOn(chapters.start, today(new Date())), days: chapters.days } : null,
      company: company ? FOCUS[person].map((id) => ({ id, title: companyExercise(id)?.title ?? id, known: (company.pages.find((p) => p.id === id)?.answers ?? []).map((a) => a.a.trim()).join("\n\n").slice(0, 1500) })) : null,
      procedures: procedures.map((s) => ({ id: s.id, name: s.name, description: s.description, active: s.active })),
      reports: { day: reportDay, today: reportDay === day, items: reportItems.map((m) => ({ id: m.id, day: m.day, title: m.title, summary: m.summary, proposals: m.proposals ?? [], missing: m.missing ?? [], reviewed: m.reviewed !== false })) },
      work: work.map((a) => ({ id: a.taskId ?? a.at, title: a.subject, state: a.kind, at: a.at })) });
  });

  // SPRINT_INFORMES_V1 - el texto completo de un informe se carga solo al abrirlo.
  app.get("/:person/informes/:id", async (c) => {
    c.header("Cache-Control", "no-store");
    const person = personOf(c.req.param("person")), owner = c.get("owner"), tenantId = c.get("ctx")?.tenantId;
    if (!tenantId) throw new AppError("Entra en tu empresa para ver el informe", 403);
    const memory = await db.get<SprintMemory>(owner, MEMORIES_KIND, c.req.param("id"));
    if (!memory || memory.person !== person) throw new AppError("No encuentro ese informe", 404);
    return c.json({ id: memory.id, day: memory.day, title: memory.title, summary: memory.summary, reviewed: memory.reviewed !== false,
      hallazgos: memory.hallazgos ?? [], entregables: memory.entregables ?? [], proposals: memory.proposals ?? [], missing: memory.missing ?? [], origin: memory.origin });
  });

  app.put("/:person/historia", async (c) => {
    const person = personOf(c.req.param("person")), owner = c.get("owner");
    const { version, text } = read(save, await c.req.json().catch(() => null));
    const patch = { draft: text.replace(/\r\n/g, "\n").trim(), version: version + 1, updatedAt: new Date().toISOString() };
    const saved = version === 0
      ? await db.insertIfAbsent<ProfessionalStory>(owner, STORY_KIND, { ...empty(person), ...patch })
      : await db.compareAndSwap<ProfessionalStory>(owner, STORY_KIND, person, { version }, patch);
    if (!saved) throw stale();
    return c.json(saved);
  });

  app.post("/:person/historia/validar", async (c) => {
    const person = personOf(c.req.param("person")), owner = c.get("owner");
    const { version } = read(validate, await c.req.json().catch(() => null));
    const story = await db.get<ProfessionalStory>(owner, STORY_KIND, person);
    const now = new Date().toISOString();
    const saved = story?.version === version && await db.compareAndSwap<ProfessionalStory>(owner, STORY_KIND, person, { version },
      { validated: story.draft, validatedAt: story.draft ? now : null, version: version + 1, updatedAt: now });
    if (!saved) throw stale();
    return c.json(saved);
  });
  return app;
}
