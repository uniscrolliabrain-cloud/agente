// FICHA_PROFESIONAL_V1 - ficha de cada profesional: su historia y su trabajo real.
// La historia se escribe como borrador y solo llega a la conversación cuando la persona
// la valida. Vive en la base de datos de la empresa, nunca en el repositorio.
import { Hono } from "hono";
import { z } from "zod";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { PROFESSIONALS, STORY_KIND, STORY_MAX, activityOf, governedId, proceduresOf, today, type ProfessionalStory } from "./engine/agents/personas/professional-brief.ts";
import { DAYS_KIND, storyDayOn, type StoryDays } from "./engine/agents/personas/professional-days.ts";
import type { PersonaRegistry } from "./engine/agents/personas/registry.ts";
import { AppError } from "./errors.ts";

const save = z.strictObject({ version: z.number().int().min(0), text: z.string().max(STORY_MAX, `La historia admite hasta ${STORY_MAX} caracteres`) });
const validate = z.strictObject({ version: z.number().int().positive() });
const read = <T>(schema: z.ZodType<T>, value: unknown): T => {
  const r = schema.safeParse(value);
  if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422);
  return r.data;
};
const empty = (id: string): ProfessionalStory => ({ id, draft: "", validated: "", validatedAt: null, version: 0, updatedAt: "" });

export function professionalRoutes(db: Store | TenantScopedStore, registry: Pick<PersonaRegistry, "get">) {
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  const personOf = (raw: string) => {
    const person = PROFESSIONALS.find((p) => p === raw);
    if (!person) throw new AppError("No encuentro a ese profesional", 404);
    return person;
  };
  const stale = () => new AppError("La historia ha cambiado en otro sitio. Vuelve a abrir la ficha.", 409);

  app.get("/:person", async (c) => {
    c.header("Cache-Control", "no-store");
    const person = personOf(c.req.param("person")), owner = c.get("owner"), tenantId = c.get("ctx")?.tenantId;
    if (!tenantId) throw new AppError("Entra en tu empresa para ver la ficha", 403);
    const [story, chapters, procedures, work] = await Promise.all([
      db.get<ProfessionalStory>(owner, STORY_KIND, person), db.get<StoryDays>(owner, DAYS_KIND, person), proceduresOf(db, registry, tenantId, owner, person), activityOf(db, owner, person, 10)]);
    return c.json({ person, role: (registry.get(tenantId, governedId(person)) ?? registry.get(tenantId, person))?.persona.role ?? null,
      story: story ?? empty(person),
      journey: chapters ? { start: chapters.start, day: storyDayOn(chapters.start, today(new Date())), days: chapters.days } : null,
      procedures: procedures.map((s) => ({ id: s.id, name: s.name, description: s.description, active: s.active })),
      work: work.map((a) => ({ id: a.taskId ?? a.at, title: a.subject, state: a.kind, at: a.at })) });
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
