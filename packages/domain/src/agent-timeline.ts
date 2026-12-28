// Un chat por agente: reparte las conversaciones guardadas en trozos con título, fecha y dos líneas. Sin efectos.
//
// UN_CHAT_POR_AGENTE_V1 - lo usan el servidor y la demostración. No copia nada: un trozo señala una parte de una conversación.
export const CHAT_AGENTS = ["laia", "marcos", "carla", "ana-publicista", "pedro", "antonio", "juan", "lucas"] as const;
export type ChatAgent = (typeof CHAT_AGENTS)[number];
export const AGENT_NAMES: Record<ChatAgent, string> = { laia: "LAIA", marcos: "Marcos", carla: "Carla", "ana-publicista": "Ana", pedro: "Pedro", antonio: "Antonio", juan: "Juan", lucas: "Gonzo" };
/** Con tantos mensajes, el chat sigue en una conversación nueva; la anterior queda en la línea del tiempo. */
export const FULL_MESSAGES = 600;
export interface AgentLine { agent: ChatAgent; name: string; threadId: string | null; pieces: number; updatedAt: string | null }
export interface AgentThread { id: string; title: string; createdAt: string; updatedAt: string; messageCount: number; agent?: string }
interface Message { id?: unknown; timestamp?: unknown; role?: unknown; content?: unknown; author?: unknown }
/** Una parte seguida de una conversación con un solo agente. `from` y `to` son posiciones de sus mensajes; `to` no entra. */
export interface Piece { id: string; threadId: string; agent: ChatAgent; from: number; to: number; /** Es la conversación entera. */ whole: boolean; title: string; at: string; until: string; lines: [string, string] }

/** Un silencio así de largo empieza otro trozo. */
const GAP_MS = 6 * 60 * 60 * 1000;
const UNTITLED = new Set(["", "Nuevo chat", "Conversación nueva", "Gonzo"]);
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
const BY_NAME = new Map<string, ChatAgent>([...CHAT_AGENTS.map((a) => [plain(AGENT_NAMES[a]), a] as const), ["lucas", "lucas"]]);

const words = (value: unknown, max: number) => {
  const text = (typeof value === "string" ? value : "").replace(/```[\s\S]*?```/gu, " ").replace(/\[([^\]]*)\]\([^)]*\)/gu, "$1").replace(/[*_#>`|]+/gu, " ").replace(/\s+/gu, " ").trim();
  const all = Array.from(text);
  return all.length <= max ? text : `${all.slice(0, max - 1).join("").trimEnd()}…`;
};

export function piecesOf(thread: AgentThread, messages: readonly unknown[]): Piece[] {
  const list = messages.map((m) => (typeof m === "object" && m ? m : {}) as Message), out: Piece[] = [];
  const own = CHAT_AGENTS.find((p) => p === thread.agent), who: (ChatAgent | undefined)[] = [];
  const said = (m: Message) => (typeof m.author === "string" ? BY_NAME.get(plain(m.author)) : undefined) ?? "laia";
  // Lo que se pregunta es de quien lo contesta; una pregunta al final, de quien venía atendiendo.
  for (let i = list.length - 1; i >= 0; i--) who[i] = own ?? (list[i]!.role === "assistant" ? said(list[i]!) : who[i + 1]);
  for (let i = 0; i < list.length; i++) who[i] ??= who[i - 1] ?? "laia";
  const start = Date.parse(thread.createdAt) || 0, times: number[] = [];
  for (const [i, m] of list.entries()) times[i] = Math.max(sentAt(m) ?? times[i - 1] ?? start, times[i - 1] ?? 0);
  for (let from = 0; from < list.length;) {
    let to = from + 1;
    while (to < list.length && who[to] === who[from] && !(list[to]!.role === "user" && times[to]! - times[to - 1]! > GAP_MS)) to++;
    const part = list.slice(from, to), asked = part.find((m) => m.role === "user"), last = part.filter((m) => m.role === "assistant").at(-1), agent = who[from]!, whole = from === 0 && to === list.length;
    const title = whole && !UNTITLED.has(thread.title.trim()) ? thread.title : words(asked?.content ?? last?.content, 60) || thread.title;
    out.push({ id: `${thread.id}:${from}`, threadId: thread.id, agent, from, to, whole, title, at: new Date(times[from]!).toISOString(), until: new Date(times[to - 1]!).toISOString(),
      lines: [asked ? `Tú: ${words(asked.content, 110)}` : "", last ? `${AGENT_NAMES[agent]}: ${words(last.content, 110)}` : "Sin respuesta"] });
    from = to;
  }
  return out;
}

/** Los mensajes de la web llevan su momento en el identificador; la hora que muestran no dice el día. */
export function sentAt(message: { id?: unknown; timestamp?: unknown }): number | null {
  const dated = typeof message.timestamp === "string" && /^\d{4}-\d{2}-\d{2}T/u.test(message.timestamp) ? Date.parse(message.timestamp) : NaN;
  const ms = Number.isFinite(dated) ? dated : typeof message.id === "string" ? Number(/^(\d{13})-/.exec(message.id)?.[1]) : NaN;
  return Number.isFinite(ms) && ms > 1_500_000_000_000 && ms < 4_000_000_000_000 ? ms : null;
}
