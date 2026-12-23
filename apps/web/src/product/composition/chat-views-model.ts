// VISTAS_CHAT_V1 - dónde va cada vista y cuánto se enseña de un vistazo. Sin efectos.
import type { ViewEnvelope } from "@agente/domain/view-envelope";

type Row = { id: string; role: string };
/** Una vista va al final del turno que la pidió: tras la última respuesta y antes del siguiente mensaje. */
export function viewsAfter<V extends { messageId: string }>(views: readonly V[], messages: readonly Row[], index: number): V[] {
  const here = messages[index], next = messages[index + 1];
  if (!here || here.role === "user" || (next && next.role !== "user")) return [];
  for (let i = index; i >= 0; i--) if (messages[i]!.role === "user") return views.filter((v) => v.messageId === messages[i]!.id);
  return [];
}

/** Filas que caben en la tarjeta y si queda algo por ver al abrirla. */
export function glance(spec: ViewEnvelope["spec"]): { limit: number; total: number; more: boolean } {
  if (spec.kind === "table") return { limit: 5, total: spec.rows.length, more: spec.rows.length > 5 };
  if (spec.kind === "queue") return { limit: 5, total: spec.items.length, more: spec.items.length > 5 };
  if (spec.kind === "board") return { limit: 2, total: spec.cards.length, more: spec.columns.length > 2 || spec.columns.some((c) => spec.cards.filter((x) => x.columnId === c.id).length > 2) };
  if (spec.kind === "detail") return { limit: 6, total: spec.properties.length, more: spec.relations.length > 0 || spec.properties.some((p) => p.value === null) || spec.properties.length > 6 };
  return { limit: 50, total: 0, more: false };
}

export interface Waiting { id: string; version: string; people: readonly string[]; lead: string; title: string; detail: string; yours?: boolean }
const words = (text: string) => new Set(text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\d]{4,}/gu) ?? []);
/** Primero la que trata de lo que se pregunta; luego lo que espera a la persona; luego lo de este profesional; si no, la primera del orden recibido. Nunca una ya vista igual. */
export function pickWaiting<W extends Waiting>(cards: readonly W[], seen: Readonly<Record<string, string>>, person: string, question: string): W | null {
  const asked = words(question);
  const score = (c: W) => (c.people.includes(person) ? 1 : 0) + (c.yours ? 2 : 0) + ([...words(`${c.lead} ${c.title} ${c.detail}`)].some((x) => asked.has(x)) ? 4 : 0);
  return cards.filter((c) => seen[c.id] !== c.version).reduce<{ card: W; points: number } | null>((best, card) => {
    const points = score(card);
    return !best || points > best.points ? { card, points } : best;
  }, null)?.card ?? null;
}
