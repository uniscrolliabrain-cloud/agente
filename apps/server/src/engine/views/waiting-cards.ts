// VISTAS_CHAT_V4 - lo que merece la pena enseñar mientras el profesional piensa.
// Lo prepara el worker cuando cambia algo, con los registros de la empresa y sin modelo. Cada
// candidata dice qué registro la justifica y su versión. Slow puede ordenarlas, nunca escribirlas.
import { createHash } from "node:crypto";
import { runInTenantScope } from "../../tenant-scope.ts";
import { AGENDA_KIND, NAMES, PROFESSIONALS, occursOn, professionalOf, today, type PlannedItem, type Professional } from "../agents/personas/professional-brief.ts";
import { SPRINTS_KIND, type SprintPlan } from "../agents/personas/professional-sprints.ts";
import { agendaIdOf } from "../agents/personas/sprint-proposals.ts";
import type { AuthorizeRead } from "./chat-views.ts";
import { agendaOf, columnOf, dayAfter, dayLabel, leadsOf, readView, tasksOf, type ViewDb, type ViewId, type ViewScope } from "./catalog.ts";

export const WAITING_KIND = "waiting-cards";
const LIST = "candidatas", ORDER = "orden";
const DAY = 86_400_000, KEPT = 16, OFFERED = 8;
/** Días sin tocar un cliente para darlo por parado, y vista hacia delante de la agenda. */
const STALE_DAYS = 14, AHEAD = 7;

export interface WaitingCard {
  id: string; version: string; kind: "aprobar" | "terminado" | "sprint" | "entrega" | "cliente";
  /** De quién trata; vacío si es de la empresa. */
  people: Professional[];
  lead: string; title: string; detail: string;
  /** El registro que la justifica. */
  source: { kind: string; id: string };
  /** Lo que se abre al tocarla: una vista del catálogo. */
  view: ViewId; filters: Record<string, unknown>;
}
interface List { id: string; cards: WaitingCard[]; at: string }
interface Order { id: string; ids: string[]; at: string }

const hash = (value: unknown, size: number) => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, size);
const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
const inScope = <T>(scope: ViewScope, work: () => Promise<T>) => runInTenantScope({ tenantId: scope.tenantId, actorId: scope.owner }, work);
const clock = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const capital = (text: string) => `${text[0]!.toUpperCase()}${text.slice(1)}`;

/** Las que hoy son ciertas, en el orden por código. Es también la comprobación de justo antes de enseñarla. */
export async function currentCards(db: ViewDb, scope: ViewScope, now = new Date()): Promise<WaitingCard[]> {
  const { tenantId, owner } = scope;
  const [agenda, tasks, leads, plans] = await Promise.all([agendaOf(db, owner), tasksOf(db, owner), leadsOf(db, tenantId), db.list<SprintPlan>(owner, SPRINTS_KIND)]);
  const card = (c: Omit<WaitingCard, "id" | "version">): WaitingCard => ({ ...c, title: cut(c.title, 90), detail: cut(c.detail, 120),
    id: hash([tenantId, owner, c.kind, c.source], 12), version: hash([c.lead, c.title, c.detail], 12) });
  const day = today(now), at = clock(now), out: WaitingCard[] = [];
  const named = (id?: string): Professional[] => { const p = id ? professionalOf(id) : undefined; return p ? [p] : []; };

  for (const t of tasks.filter((x) => columnOf(x.status)?.id === "te_esperan").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4)) {
    const people = named(t.assignedTo), who = people[0] ? `Lo lleva ${NAMES[people[0]]}` : "";
    out.push(card({ kind: "aprobar", people, lead: t.status === "waiting_input" ? "Falta un dato tuyo" : String(t.status) === "outcome_unknown" ? "Hay que comprobarlo" : "Espera tu visto bueno",
      title: t.title, detail: t.status === "waiting_input" && t.question ? t.question : who, source: { kind: "tasks", id: t.id }, view: "trabajos", filters: { estado: "te_esperan" } }));
  }
  const since = new Date(now.getTime() - DAY).toISOString();
  for (const t of tasks.filter((x) => x.status === "succeeded" && x.updatedAt >= since).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3)) {
    const people = named(t.assignedTo), ended = new Date(t.updatedAt);
    out.push(card({ kind: "terminado", people, lead: "Trabajo terminado", title: t.title,
      detail: capital(`${people[0] ? `${NAMES[people[0]]} · ` : ""}${today(ended) === day ? "hoy" : "ayer"} a las ${clock(ended)}`), source: { kind: "tasks", id: t.id }, view: "trabajos", filters: { estado: "terminados", ultimos_dias: 2 } }));
  }
  // Lo siguiente de cada uno. La agenda manda sobre las horas del plan.
  const pending = (i: PlannedItem, on: string) => occursOn(i, on) && !i.done.includes(on) && (on > day || i.time > at);
  const agendaDay = (person: Professional, on: string) => ({ view: "agenda" as const, filters: { profesional: person, dia: on } });
  const byId = new Map(agenda.map((i) => [i.id, i]));
  const next: { on: string; card: WaitingCard }[] = [], waits: { on: string; card: WaitingCard }[] = [];
  for (const person of PROFESSIONALS) {
    const mine = agenda.filter((i) => i.person === person);
    for (let n = 0; n <= AHEAD; n++) {
      const on = dayAfter(day, n), item = mine.filter((i) => pending(i, on)).sort((a, b) => a.time.localeCompare(b.time))[0];
      if (!item) continue;
      const when = `${dayLabel(on, now)} a las ${item.time}`;
      next.push({ on: `${on} ${item.time}`, card: card({ kind: "sprint", people: [person], lead: `Lo siguiente de ${NAMES[person]}`, title: item.title, detail: capital(when), source: { kind: AGENDA_KIND, id: item.id }, ...agendaDay(person, on) }) });
      // Quien espera una entrega: su próximo sprint cuenta con otro que en la agenda sigue sin hacer.
      const sprint = plans.find((p) => p.id === person)?.sprints.find((s) => agendaIdOf(tenantId, s.id) === item.id);
      for (const need of sprint?.needs ?? []) {
        const [name = "", ref = ""] = need.from.split(",").map((x) => x.trim());
        const giver = PROFESSIONALS.find((p) => NAMES[p] === name), source = ref ? byId.get(agendaIdOf(tenantId, ref)) : undefined;
        if (!giver || giver === person || !source || source.done.length) continue;
        waits.push({ on: `${on} ${item.time}`, card: card({ kind: "entrega", people: [person, giver], lead: `${NAMES[person]} cuenta con ${NAMES[giver]}`, title: need.what, detail: `Para «${cut(item.title, 60)}», ${when}`,
          source: { kind: AGENDA_KIND, id: source.id }, ...agendaDay(giver, source.date) }) });
        break;
      }
      break;
    }
  }
  const soon = (list: typeof next) => list.sort((a, b) => a.on.localeCompare(b.on)).map((x) => x.card);
  out.push(...soon(next), ...soon(waits));
  const limit = new Date(now.getTime() - STALE_DAYS * DAY).toISOString();
  for (const l of leads.filter((x) => x.updatedAt <= limit).sort((a, b) => a.updatedAt.localeCompare(b.updatedAt)).slice(0, 2))
    out.push(card({ kind: "cliente", people: ["marcos"], lead: "Cliente sin movimiento", title: l.name,
      detail: `Desde hace ${Math.floor((now.getTime() - Date.parse(l.updatedAt)) / DAY)} días`, source: { kind: "leads", id: l.ref }, view: "clientes", filters: { sin_movimiento_dias: STALE_DAYS } }));
  return out;
}

/** El worker la llama cuando cambia algo. Sin cambios no escribe. */
export async function prepareWaitingCards(db: ViewDb, scope: ViewScope, now = new Date()): Promise<void> {
  await inScope(scope, async () => {
    const cards = (await currentCards(db, scope, now)).slice(0, KEPT), saved = await db.get<List>(scope.owner, WAITING_KIND, LIST);
    if (saved && JSON.stringify(saved.cards.map(key)) === JSON.stringify(cards.map(key))) return;
    await db.put(scope.owner, WAITING_KIND, { id: LIST, cards, at: now.toISOString() } satisfies List);
  });
}
const key = (c: WaitingCard) => [c.id, c.version];

/** Las preparadas: primero las que eligió Slow, después el orden por código. Una lectura por clave. */
export const waitingCards = (db: ViewDb, scope: ViewScope): Promise<WaitingCard[]> => inScope(scope, async () => {
  const [list, order] = await Promise.all([db.get<List>(scope.owner, WAITING_KIND, LIST), db.get<Order>(scope.owner, WAITING_KIND, ORDER)]);
  const rank = (c: WaitingCard) => { const n = order?.ids.indexOf(c.id) ?? -1; return n < 0 ? Infinity : n; };
  return (list?.cards ?? []).map((card, n) => ({ card, n })).sort((a, b) => (rank(a.card) === rank(b.card) ? a.n - b.n : rank(a.card) - rank(b.card))).map((x) => x.card);
});

/** Lo que Slow ve para ordenar, y lo que se le acepta: identificadores de esa lista y nada más. */
export interface WaitingOrder { offer(scope: ViewScope): Promise<{ id: string; about: string }[]>; choose(scope: ViewScope, raw: unknown): Promise<void> }
export const waitingOrder = (db: ViewDb): WaitingOrder => ({
  offer: async (scope) => (await waitingCards(db, scope)).slice(0, OFFERED).map((c) => ({ id: c.id, about: cut(`${c.lead}: ${c.title}`, 110) })),
  choose: async (scope, raw) => {
    if (!Array.isArray(raw)) return;
    const known = new Set((await waitingCards(db, scope)).map((c) => c.id));
    const ids = [...new Set(raw.filter((x): x is string => typeof x === "string" && known.has(x)))].slice(0, OFFERED);
    if (ids.length) await inScope(scope, () => db.put(scope.owner, WAITING_KIND, { id: ORDER, ids, at: new Date().toISOString() } satisfies Order));
  },
});

/** Justo antes de enseñarla: con los permisos y los registros de ahora, ¿sigue siendo exactamente eso? */
export async function stillTrue(db: ViewDb, scope: ViewScope, authorize: AuthorizeRead, id: string, version: string, now = new Date()): Promise<WaitingCard | null> {
  return inScope(scope, async () => {
    if (!scope.tenantId || !scope.owner || await authorize(scope) !== true) return null;
    return (await currentCards(db, scope, now)).find((c) => c.id === id && c.version === version) ?? null;
  });
}
/** Lo que se abre al tocarla. */
export async function openWaiting(db: ViewDb, scope: ViewScope, authorize: AuthorizeRead, id: string, version: string) {
  const card = await stillTrue(db, scope, authorize, id, version);
  if (!card) return null;
  const { envelope, empty } = await readView(db, scope, authorize, card.view, card.filters, { id: `espera-${id}` });
  return { id: `espera-${id}`, messageId: "", person: card.people.at(-1) ?? "laia", envelope, empty };
}
