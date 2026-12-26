// GONZO_CHAT_V1 - Gaming es la casa de Gonzo: allí el chat es el suyo y fuera vuelve a ser el que había.
// Solo decide qué conversación toca; no guarda mensajes ni crea otro chat. Sin efectos: los aplica useStudioChat.
export const GONZO_ID = "agntia-lucas"; // Su identidad publicada no cambia; cambia el nombre con el que se le llama.
export const GONZO = "Gonzo";
export const isGonzo = (id?: string | null) => id === GONZO_ID || id === "lucas";

export interface Facts {
  /** Gaming en pantalla. */
  studio: boolean;
  /** La conversación completa en pantalla. */
  chatVisible: boolean;
  /** La lista de conversaciones se ha leído y no hay otro cambio en marcha. */
  settled: boolean;
  /** Hay una respuesta en curso o guardándose: cambiar de conversación la cortaría. */
  busy: boolean;
  /** La conversación activa está cargada y se sabe quién la atiende. */
  ready: boolean;
  activeId: string | null;
  threads: readonly { id: string; title: string; messageCount: number }[];
  /** Quien atenderá el próximo mensaje, contando lo elegido y aún sin enviar. */
  persona?: string;
  /** Quien consta que atiende ya. */
  confirmed?: string;
}
export interface Memory {
  own: string | null;
  home: string | null;
  /** La persona sale de Gaming hacia una conversación concreta: no se le cambia. */
  keep: boolean;
  leaving: boolean;
  asked: string | null;
  seen: { thread: string; gonzo: boolean } | null;
  was: { studio: boolean; chatVisible: boolean };
}
export type Act =
  | { do: "select"; id: string }
  | { do: "create"; own: boolean }
  | { do: "persona" }
  /** Le han pasado con Gonzo: se abre Gaming con esta conversación. */
  | { do: "open" }
  /** Gonzo le ha pasado con otra persona: sigue en el chat completo. */
  | { do: "close" };

export const remembering = (own: string | null): Memory =>
  ({ own, home: null, keep: false, leaving: true, asked: null, seen: null, was: { studio: false, chatVisible: false } });

export function step(before: Memory, f: Facts): { memory: Memory; act?: Act } {
  const m: Memory = { ...before, was: { studio: f.studio, chatVisible: f.chatVisible } };
  if (f.studio) m.leaving = false;
  else if (before.was.studio) { m.leaving = !before.keep; m.keep = false; m.asked = null; }
  else if (f.chatVisible) m.leaving = false;
  else if (before.was.chatVisible) m.leaving = true;

  if (!f.ready || !f.activeId) { m.asked = null; if (!f.activeId) m.seen = null; }
  else {
    const gonzo = isGonzo(f.confirmed), same = before.seen?.thread === f.activeId;
    m.seen = { thread: f.activeId, gonzo };
    if (same && gonzo && !before.seen!.gonzo) {
      m.own = f.activeId;
      if (m.home === f.activeId) m.home = null;
      if (!f.studio) return { memory: m, act: { do: "open" } };
    } else if (same && !gonzo && before.seen!.gonzo) {
      if (m.own === f.activeId) m.own = null;
      if (f.studio) { m.keep = true; return { memory: m, act: { do: "close" } }; }
    }
  }
  if (!f.settled || f.busy || m.keep) return { memory: m };

  const known = (id: string | null) => id !== null && f.threads.some((t) => t.id === id);
  // En otro dispositivo no consta cuál era: se reconoce por su título.
  const own = known(m.own) ? m.own : f.threads.find((t) => t.title === GONZO)?.id ?? null;
  if (f.studio) {
    m.own = own;
    if (!own) { m.home ??= f.activeId; return { memory: m, act: { do: "create", own: true } }; }
    if (f.activeId !== own) { m.home = f.activeId; return { memory: m, act: { do: "select", id: own } }; }
    if (f.ready && !isGonzo(f.persona) && m.asked !== own) { m.asked = own; return { memory: m, act: { do: "persona" } }; }
    return { memory: m };
  }
  if (!m.leaving) return { memory: m };
  m.leaving = false;
  if (f.activeId === null || f.activeId !== m.own) return { memory: m };
  const home = known(m.home) && m.home !== own ? m.home : f.threads.find((t) => t.id !== own && t.messageCount === 0 && t.title !== GONZO)?.id;
  return { memory: m, act: home ? { do: "select", id: home } : { do: "create", own: false } };
}
