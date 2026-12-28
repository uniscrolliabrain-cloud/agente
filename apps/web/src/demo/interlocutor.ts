// DEMO_TRASPASO_V1 - en la demo también se puede pedir «pásame con…». Imita los avisos del servidor, sin red.
import { INTERLOCUTOR_EVENT_NAME, type InterlocutorPresentation, type InterlocutorRef } from "../../../../packages/domain/src/transversal";
import type { AgUiEvent } from "../api/chat";
import type { ThreadInterlocutor } from "../api/threads";
import { PEOPLE, professionalOf, type Person } from "../workspaces/agenda-v1/model";

const lines = new Map<string, { person: Person | null; revision: number }>();
const refOf = (person: Person | null): InterlocutorRef => person ? { kind: "persona", personaId: `agntia-${person.id}` } : { kind: "home" };
const displayOf = (person: Person | null) => ({ displayName: person?.name ?? "LAIA", role: person?.area ?? "Coordinación", initials: (person?.name ?? "LAIA").slice(0, 1), avatarUrl: null });
/** UN_CHAT_POR_AGENTE_V1 - de quién es cada chat abierto en la demostración. */
const owners = new Set<string>();
export function demoOwner(threadId: string, agent: string) { owners.add(threadId); lines.set(threadId, { person: agent === "laia" ? null : PEOPLE.find((p) => p.id === agent) ?? null, revision: 0 }); }
const at = (threadId: string) => lines.get(threadId) ?? { person: null, revision: 0 };
export const demoPersonOf = (threadId: string) => at(threadId).person;
export function demoInterlocutor(threadId: string): ThreadInterlocutor {
  const { person, revision } = at(threadId);
  return { threadId, current: refOf(person), display: displayOf(person), revision };
}
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** `undefined`: no ha pedido cambiar. */
export function askedFor(text: string): Person | null | undefined {
  const found = /(?:pasame|ponme|conectame|quiero hablar|vuelve)\s+(?:\p{L}+\s+)?con\s+(\p{L}+)/u.exec(plain(text))?.[1];
  if (!found) return undefined;
  const name = found === "lucas" ? "gonzo" : found;
  return name === "laia" ? null : PEOPLE.find((p) => plain(p.name) === name);
}
/** Cambia de interlocutor si se ha pedido y avisa como lo hace el servidor. */
export function demoHandoff(threadId: string, text: string, choice: InterlocutorRef | undefined, onEvent: (event: AgUiEvent) => void): Person | null | undefined {
  const chosen = choice?.kind === "persona" ? professionalOf(choice.personaId) : undefined;
  const asked = askedFor(text);
  const target = asked !== undefined ? asked : chosen;
  const now = at(threadId);
  if (target === undefined || target?.id === now.person?.id) return undefined;
  const person = target?.id === "laia" ? null : target, proposalId = `demo-${threadId}-${now.revision + 1}`;
  const base = { schemaVersion: 1 as const, threadId, proposalId, to: refOf(person), display: displayOf(person), options: [], reason: null, authority: "none" as const };
  const emit = (value: InterlocutorPresentation) => onEvent({ type: "CUSTOM", name: INTERLOCUTOR_EVENT_NAME, value });
  if (owners.has(threadId)) {
    const draft = /con\s+\S+\s*[,.:]?\s*(?:para\s+)?(?:que\s+)?(.*)$/isu.exec(text)?.[1]?.trim();
    emit({ ...base, proposalId: null, phase: "opens", line: `Te paso con ${base.display.displayName}.`, revision: null, ...(draft ? { draft } : {}) });
    return person;
  }
  emit({ ...base, phase: "connecting", line: `Conectando con ${base.display.displayName}…`, revision: null });
  lines.set(threadId, { person, revision: now.revision + 1 });
  emit({ ...base, phase: "connected", line: `Hablas con ${base.display.displayName}`, revision: now.revision + 1 });
  return person;
}
