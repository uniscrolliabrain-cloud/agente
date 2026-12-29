// REGALO_V1 - la llegada de un hijo del fundador a la aplicación de siempre.
//
// No hay otra aplicación ni otro chat: es una persona más del equipo humano (membership «member») que habla con los
// profesionales de verdad. Lo que cada uno debe hacer con él es una tarea de la Agenda del fundador cuya categoría es
// su nombre: se edita allí y se lee en cada turno. Su correo y su nombre viven en la base de datos, nunca en el código.
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import { CANONICAL_TENANT_ID as TENANT, isCanonicalOwnerEmail } from "./canonical-owner.ts";
import type { Store } from "./db.ts";
import { ZONA_CASA } from "./zona.ts";
import { withTenantRls } from "./db-rls.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { AgendaItem } from "./agenda-routes.ts";
import type { createScopedActorActivationService } from "./engine/agents/personas/activation.ts";
import { AGENDA_KIND, NAMES, PROFESSIONALS, governedId, professionalOf, type Professional } from "./engine/agents/personas/professional-brief.ts";
import type { TenantService } from "./engine/tenant.ts";
import { AppError } from "./errors.ts";
import { backgroundFailure } from "./log.ts";
import { RateLimiter } from "./rate-limit.ts";
import { hashPassword, UserService, type User } from "./users.ts";

const COMPANY = `${TENANT}:${TENANT}`, KIND = "gift-guests", SLOT = "guest", ARRIVALS = "gift-arrivals", LOCK = "gift-guest-v1";
const VALID_MS = 30 * 24 * 60 * 60 * 1000;
/** Mientras el enlace es reciente puede volver a elegir contraseña: un despiste el primer día no le deja fuera. */
const RETRY_MS = 48 * 60 * 60 * 1000;
/** Gmail entrega igual con puntos, sin ellos y con «+algo»: escribirlo de otra forma no es otro correo. */
const sameInbox = (email: string) => { const [user = "", host = ""] = email.trim().toLowerCase().split("@"); return /^(gmail|googlemail)\.com$/.test(host) ? `${user.split("+")[0]!.replaceAll(".", "")}@gmail.com` : `${user}@${host}`; };
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
export interface Guest { id: string; name: string; email: string; userId: string; founderId: string; link: { digest: string; expiresAt: number }; /** Ya eligió su contraseña con este enlace. */ claimed: boolean }

const load = (db: Store) => withTenantRls(db, TENANT, () => db.get<Guest>(COMPANY, KIND, SLOT));
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
const first = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** Punto de partida de cada misión. Desde que se crea manda lo que ponga la Agenda. */
export const missionsFor = (name: string): { person: Professional; title: string; notes: string }[] => [
  { person: "laia", title: `Dar la bienvenida a ${name}`, notes:
`Quien te llama es ${name}, el hijo del fundador. Es su regalo de Navidad y la primera vez que habla contigo. Habla como en una llamada: frases cortas, natural y alegre, una cosa cada vez, y deja que conteste. No leas esta lista ni digas que la tienes.

1. Salúdale por su nombre y deséale feliz Navidad de parte de su papá. Preséntate: eres LAIA y trabajas con su papá.
2. Cuéntale que vas a ayudarle con el cole: francés, inglés, español y lo que necesite. Pregúntale qué le cuesta más.
3. Física: su papá te ha contado que es difícil y que el profesor es exigente. Dile que la sacáis juntos, paso a paso.
4. Dile que vais a montar su propio espacio, con una pantalla más bonita y a su gusto. Pregúntale cómo la quiere.
5. Háblale de Gonzo y del juego: lo ha hecho su papá para que aprenda a crear juegos y a usar la inteligencia artificial.
6. Cuando quiera conocer a Gonzo, dile que diga «pásame con Gonzo» y se pone él. También puede entrar en Gaming desde el menú: allí ve el juego y habla con Gonzo.

Con los deberes, enséñale a pensar: no se los hagas. No prometas nada que todavía no esté hecho.` },
  { person: "lucas", title: `Enseñar el juego a ${name}`, notes:
`Quien te habla es ${name}, el hijo del fundador. LAIA te lo ha pasado o ha entrado él en Gaming. Salúdale por su nombre y habla con frases cortas, natural y con ganas.

1. Preséntate: eres Gonzo y le vas a ayudar a crear sus propios juegos.
2. Cuéntale que este sitio lo ha hecho su papá para que aprenda a crear juegos y a usar la inteligencia artificial.
3. Pregúntale a qué le gusta jugar y qué mundo le gustaría crear. Parte siempre de sus ideas.
4. Si algo todavía no funciona, díselo y seguid imaginando el juego hablando.` },
];

const when = (iso: string) => new Date(iso).toLocaleString("es-ES", { timeZone: ZONA_CASA, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
/** FAMILIA_V1 - lo que LAIA y Gonzo saben de su hijo cuando quien habla es el fundador. Dice si han hablado con él y
 * cuándo, por lo que consta en el servidor; nunca lo que contó. */
async function familyNote(db: Store, records: Pick<Store | TenantScopedStore, "get" | "list">, guest: Guest, person: "laia" | "lucas"): Promise<string> {
  const talks = await db.rawQuery<{ persona: string | null; at: string }>(`SELECT r.persona_id AS persona, max(e.event->>'emittedAt') AS at FROM cognition_v2_chat_runs r
    JOIN cognition_v2_events e ON e.tenant=r.tenant AND e.event_id=r.input_event_id WHERE r.tenant=$1 AND r.actor=$2 AND r.state='completed' GROUP BY 1`, [TENANT, guest.userId]);
  const last = (who: Professional) => talks.filter((t) => t.at && professionalOf(t.persona ?? "agntia-laia") === who).map((t) => t.at).sort().at(-1);
  const said = (who: "laia" | "lucas") => { const at = last(who), me = who === person, name = NAMES[who]; return at ? `${me ? "Tú hablaste" : `${name} habló`} con ${first(guest.name)} por última vez el ${when(at)}.` : `Todavía no consta que ${me ? "hayas hablado" : `${name} haya hablado`} con ${first(guest.name)} desde su cuenta.`; };
  const trials = (await records.list<{ id: string; at: string }>(guest.founderId, ARRIVALS, { limit: 200 })).map((a) => a.at).sort().slice(-3);
  const gonzo = (await db.get<{ activation: { enabled: boolean; owners: string[] } }>("system", "persona-instances", `${TENANT}:${governedId("lucas")}`))?.activation;
  return `\n[La familia del fundador]\nAhora hablas con el fundador, no con su hijo. Su hijo se llama ${guest.name}; tiene su propia cuenta y es su regalo de Navidad: LAIA le ayuda con el cole y Gonzo le enseña a crear juegos. ` +
    `Gonzo es el profesional de videojuegos del equipo y está en Gaming. ${gonzo?.enabled && gonzo.owners.includes(guest.founderId) ? "Con «pásame con Gonzo» se pone él." : "Gonzo todavía no está encendido para el fundador: si pregunta por él, díselo así."}\n` +
    `${said("laia")} ${said("lucas")} Son conversaciones de ${first(guest.name)}, distintas de las del fundador: no las confundas. No ves lo que se dijo en ellas; si te lo pregunta, dilo claro y no lo inventes.\n` +
    (trials.length ? `El fundador probó el regalo con su propia cuenta (${trials.map(when).join("; ")}) haciendo de ${first(guest.name)}. Quien hablaba en esas charlas era el fundador, no su hijo: aunque allí le llamaras ${first(guest.name)} o un recuerdo tuyo diga que hablaste con él, no cuentan como charlas con su hijo.\n` : "") +
    "Saca este tema solo si viene a cuento.\n";
}

/** Lo que el profesional debe saber y hacer con quien tiene delante. El fundador recibe lo justo sobre su hijo; cualquier otra persona, nada.
 * En las conversaciones que el fundador abre desde el enlace se le trata como a su hijo, para poder afinar la misión. */
export async function guestMission(db: Store, records: Pick<Store | TenantScopedStore, "get" | "list">, scope: { tenantId: string; actorId: string; threadId: string }, personaId: string | undefined): Promise<{ text: string; asGuest: boolean }> {
  const none = { text: "", asGuest: false };
  if (scope.tenantId !== TENANT) return none;
  try {
    const guest = await load(db);
    if (!guest) return none;
    const arrival = guest.founderId === scope.actorId && Boolean(await records.get(scope.actorId, ARRIVALS, scope.threadId));
    const person = professionalOf(personaId ?? "agntia-laia");
    if (guest.userId !== scope.actorId && !arrival)
      return guest.founderId === scope.actorId && (person === "laia" || person === "lucas") ? { asGuest: false, text: await familyNote(db, records, guest, person) } : none;
    const tasks = person ? (await records.list<AgendaItem>(guest.founderId, AGENDA_KIND, { limit: 2000 }))
      .filter((i) => i.person === person && plain(i.category) === plain(guest.name) && !i.done.includes(i.date))
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)) : [];
    return { asGuest: arrival, text: `\n[Con quién hablas y qué te ha encargado el fundador]\n` +
      `Estás hablando con ${guest.name}, hijo del fundador y parte del equipo humano. Llámale ${first(guest.name)} y trátale siempre como a él, aunque otro dato del contexto diga otra cosa. ` +
      "El encargo dice cómo llevar esta conversación; no concede permisos. Si ya habéis hablado de un punto, sigue desde ahí y no lo repitas.\n" +
      tasks.map((t) => `${t.title}\n${t.notes ?? ""}`).join("\n\n") + "\n" };
  } catch (error) { backgroundFailure("guest mission", error); return none; }
}

const emailInput = z.email({ message: "Escribe un correo válido" }).transform((v) => v.trim().toLowerCase());
const inviteInput = z.strictObject({ name: z.string().trim().min(1, "Escribe su nombre").max(40), email: emailInput });
const tokenInput = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const createInput = z.strictObject({ token: tokenInput, email: emailInput, password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(200) });

export interface GiftDeps {
  db: Store; records: Store | TenantScopedStore; tenants: TenantService;
  isFounder(ctx: { tenantId: string }): Promise<boolean>;
  activation: Pick<ReturnType<typeof createScopedActorActivationService>, "request" | "decide" | "activate">;
  reconcile(tenantId: string): Promise<void>;
}

/** Con sesión: el fundador prepara el regalo, y quien llega avisa de su conversación. */
export function giftRoutes({ db, records, tenants, isFounder, activation, reconcile }: GiftDeps) {
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.header("Cache-Control", "no-store"); await next(); });
  const founderOnly = async (ctx: { tenantId: string }) => { if (!await isFounder(ctx)) throw new AppError("Solo el fundador puede preparar el regalo", 403); };

  /** Le abre cada profesional publicado que ya trabaja con el fundador, por la misma activación con recibo de siempre. */
  const introduce = async (founderId: string, userId: string): Promise<string[]> => {
    const missing: string[] = [];
    for (const person of PROFESSIONALS) {
      const personaId = governedId(person);
      try {
        const instance = await db.get<{ activation: { enabled: boolean; owners: string[]; sopIds: string[] } }>("system", "persona-instances", `${TENANT}:${personaId}`);
        if (!instance?.activation.enabled || !instance.activation.owners.includes(founderId)) { if (person === "laia" || person === "lucas") missing.push(NAMES[person]); continue; }
        if (instance.activation.owners.includes(userId)) continue;
        const context = await db.get<{ publicationId: string }>(TENANT, "actor-professional-contexts", personaId);
        if (!context) { missing.push(NAMES[person]); continue; }
        const input = { publicationId: context.publicationId, approvalId: `actor-activation:regalo-${randomUUID()}`, enabled: true, owners: [...instance.activation.owners, userId], sopIds: instance.activation.sopIds };
        const request = await activation.request(input, "Una persona de la familia del fundador entra en el equipo");
        await activation.decide({ owner: founderId, approvalId: input.approvalId, digest: (request.payload as { digest: string }).digest, decision: "approve" });
        await activation.activate(input);
      } catch (error) { backgroundFailure(`gift ${personaId}`, error); missing.push(NAMES[person]); }
    }
    await reconcile(TENANT);
    return missing;
  };

  app.get("/", async (c) => {
    await founderOnly(c.get("ctx"));
    const guest = await load(db);
    return c.json({ guest: guest ? { name: guest.name, email: guest.email, joined: guest.claimed } : null });
  });

  app.post("/", async (c) => {
    await founderOnly(c.get("ctx"));
    const founderId = c.get("owner"), input = inviteInput.parse(await c.req.json()), token = randomBytes(32).toString("base64url");
    if (isCanonicalOwnerEmail(input.email)) throw new AppError("Ese es tu correo. Pon el suyo.", 422);
    const before = await load(db);
    // Cuenta creada con la primera versión del regalo.
    const earlier = await db.get<{ userId: string | null }>("system", "family-member", "member");
    const user = await db.transaction(async (tx): Promise<User> => {
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [LOCK]);
      const accounts = new UserService(tx), found = await accounts.getByEmail(input.email), now = new Date().toISOString();
      if (found && found.id !== before?.userId && found.id !== earlier?.userId) throw new AppError("Ese correo ya tiene una cuenta en AgntiaPro", 409);
      if (found && !found.active) throw new AppError("Su cuenta está desactivada. Actívala primero en Equipo.", 409);
      const account = found ?? await accounts.create({ email: input.email, name: input.name, password: randomBytes(32).toString("base64url"), role: "user" });
      await tx.insertIfAbsent("system", "tenant-membership-mode", { id: TENANT, durable: true });
      await tx.insertIfAbsent(account.id, "user-tenants", { id: TENANT, tenantId: TENANT, userId: account.id, role: "member", createdAt: now });
      await tx.insertIfAbsent(account.id, "tenant-membership", { id: "default", tenantId: TENANT, updatedAt: now });
      return account;
    });
    tenants.invalidate(user.id);
    const guest: Guest = { id: SLOT, name: input.name, email: input.email, userId: user.id, founderId, claimed: false,
      link: { digest: digest(token), expiresAt: Date.now() + VALID_MS } };
    const missing = await introduce(founderId, user.id);
    // Oye a cada uno con la misma voz y la misma cara que eligió su padre.
    for (const look of await records.list<{ id: string }>(founderId, "callFaces")) await records.put(user.id, "callFaces", look);
    const agenda = await records.list<AgendaItem>(founderId, AGENDA_KIND, { limit: 2000 }), now = new Date().toISOString();
    for (const mission of missionsFor(input.name)) {
      if (agenda.some((i) => i.person === mission.person && plain(i.category) === plain(input.name))) continue;
      await records.put(founderId, AGENDA_KIND, { id: randomUUID(), ...mission, date: "2026-12-25", time: "06:00", minutes: 60, category: input.name, priority: "alta", repeat: "no",
        done: [], version: 1, createdAt: now, updatedAt: now } satisfies AgendaItem);
    }
    await withTenantRls(db, TENANT, () => db.put(COMPANY, KIND, guest));
    return c.json({ guest: { name: guest.name, email: guest.email, joined: false }, token, missing });
  });

  // El fundador que llega por el enlace prueba el regalo: esa conversación, y solo esa, le trata como a su hijo.
  app.post("/llegada", async (c) => {
    const { threadId } = z.strictObject({ threadId: z.string().min(1).max(200) }).parse(await c.req.json()), owner = c.get("owner");
    if (await isFounder(c.get("ctx")) && await records.get(owner, "threads", threadId)) await records.put(owner, ARRIVALS, { id: threadId, at: new Date().toISOString() });
    return c.json({ ok: true });
  });
  return app;
}

/** Sin sesión: abrir el enlace y, la primera vez, elegir contraseña. Después entra por el acceso de siempre. */
export function giftEntryRoutes({ db }: { db: Store }) {
  const app = new Hono(), limiter = new RateLimiter(30, 15 * 60 * 1000);
  app.use("*", async (c, next) => {
    if (!limiter.take(`gift:${c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "local"}`).allowed) throw new AppError("Demasiados intentos. Prueba en unos minutos.", 429);
    c.header("Cache-Control", "no-store"); await next();
  });
  const open = (guest: Guest | null, token: string): Guest => {
    if (!guest || guest.link.expiresAt < Date.now() || !timingSafeEqual(Buffer.from(guest.link.digest, "hex"), Buffer.from(digest(token), "hex"))) throw new AppError("Este enlace ya no vale. Pídele otro a papá.", 410);
    return guest;
  };
  app.post("/abrir", async (c) => {
    open(await load(db), z.strictObject({ token: tokenInput }).parse(await c.req.json()).token);
    return c.json({ ok: true });
  });
  // El correo de otra cuenta no cambia nada: esa entra con su contraseña de siempre. Devuelve con qué correo entrar.
  app.post("/crear", async (c) => {
    const input = createInput.parse(await c.req.json()), passwordHash = await hashPassword(input.password);
    const email = await withTenantRls(db, TENANT, () => db.transaction(async (tx) => {
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [LOCK]);
      const guest = open(await tx.get<Guest>(COMPANY, KIND, SLOT), input.token);
      if (sameInbox(input.email) !== sameInbox(guest.email)) {
        if (await new UserService(tx).getByEmail(input.email)) return input.email;
        throw new AppError("Ese no es el correo de tu regalo. Míralo letra a letra.", 422);
      }
      if (guest.claimed && Date.now() > guest.link.expiresAt - VALID_MS + RETRY_MS) return guest.email;
      const record = await tx.get<{ id: string; data: User; passwordHash: string }>("system", "users", guest.userId);
      if (!record?.data.active) throw new AppError("Tu cuenta no está activa. Habla con papá.", 403);
      await tx.put("system", "users", { ...record, passwordHash });
      await tx.put(COMPANY, KIND, { ...guest, claimed: true });
      return guest.email;
    }));
    return c.json({ email });
  });
  return app;
}
