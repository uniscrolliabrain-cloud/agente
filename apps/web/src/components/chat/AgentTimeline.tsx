// Lo hablado antes con este agente, cosido en orden: cada trozo con su título, su fecha y dos líneas; al tocarlo se lee entero.
//
// CHAT_NUEVO_V1 - sale plegado: un chat nuevo está limpio y lo anterior se abre con un toque.
// UN_CHAT_POR_AGENTE_V1 - solo lee. Renombrar, mover o borrar actúa sobre la conversación entera, como siempre.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { txt, local } from "../../i18n";
import { ChevronDown, History } from "lucide-react";
import { piecesOf, type ChatAgent, type Piece } from "../../../../../packages/domain/src/agent-timeline";
import { captureSession } from "../../api/client";
import { getThread, readAgentLine, type Thread } from "../../api/threads";
import type { ChatMessage } from "../../types/api";
import MessageBubbleUX from "../chat-ux-v2/MessageBubbleUX";
import SidebarThreads, { type ThreadPatch } from "../SidebarThreads";
import "./agent-timeline.css";

export interface TimelineActions {
  threads: Thread[];
  rename: (id: string, title: string) => Promise<unknown> | void;
  patch: (id: string, patch: ThreadPatch) => Promise<unknown> | void;
  remove: (id: string) => Promise<unknown> | void;
}
const SHOWN = 3;
export function dayOf(iso: string, now = new Date()): string {
  const at = new Date(iso), start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), days = Math.round((start(now) - start(at)) / 86_400_000);
  const hour = at.toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" });
  if (days === 0) return txt("Hoy, {hora}", { hora: hour });
  if (days === 1) return txt("Ayer, {hora}", { hora: hour });
  return at.toLocaleDateString(local(), { day: "numeric", month: "long", ...(at.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
}

function Reading({ piece }: { piece: Piece }) {
  const own = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState<ChatMessage[] | null>(null), [failed, setFailed] = useState(false);
  useEffect(() => {
    const session = captureSession(); let gone = false;
    getThread(piece.threadId).then((t) => { if (!gone && session.isCurrent()) setSaid((t.messages ?? []).slice(piece.from, piece.to)); }, () => { if (!gone) setFailed(true); });
    return () => { gone = true; };
  }, [piece.threadId, piece.from, piece.to]);
  // Al abrirse queda a la vista desde su título, también cuando llega el texto.
  useLayoutEffect(() => { const el = own.current?.parentElement?.previousElementSibling ?? own.current; el?.scrollIntoView({ block: "start" }); }, [said]);
  return <div ref={own} className="at-said" role="region" aria-label={piece.title}>
    {failed ? <p role="alert">{txt("No se ha podido abrir. Toca otra vez para volver a probar.")}</p> : !said ? <p role="status">{txt("Abriendo…")}</p>
      : said.map((m) => <MessageBubbleUX key={m.id} message={m} />)}
  </div>;
}

export function AgentTimeline({ agent, threadId, actions }: { agent: ChatAgent | null; threadId: string | null; actions?: TimelineActions }) {
  const [line, setLine] = useState<{ agent: ChatAgent; pieces: Piece[] } | null>(null);
  const [open, setOpen] = useState<string | null>(null), [all, setAll] = useState(false), [vista, setVista] = useState(false);
  const version = actions?.threads.map((t) => t.id + t.title).join() ?? "";
  useEffect(() => { setOpen(null); setAll(false); setVista(false); }, [agent, threadId]);
  useEffect(() => {
    if (!agent) return;
    const session = captureSession(), stop = new AbortController();
    // Si no llega, el chat funciona igual: solo falta lo de antes, y se vuelve a pedir al abrirlo.
    readAgentLine(agent, stop.signal).then(({ pieces }) => { if (session.isCurrent()) setLine({ agent, pieces }); }, () => undefined);
    return () => stop.abort();
  }, [agent, threadId, version]);
  const before = useMemo(() => (line?.agent === agent ? line?.pieces ?? [] : []).filter((p) => p.threadId !== threadId), [line, agent, threadId]);
  const own = useRef<HTMLElement>(null), count = before.length;
  // En la portada tiene su propio hueco: se ve primero lo último que hablasteis.
  useLayoutEffect(() => { if (own.current && !all) own.current.scrollTop = own.current.scrollHeight; }, [count, all, vista]);
  if (!count) return null;
  const puerta = <button type="button" className="at-puerta" aria-expanded={vista} onClick={() => setVista(!vista)}><History size={16} aria-hidden="true" /> {" "}{txt("Lo que habéis hablado")}{" "}<ChevronDown size={16} aria-hidden="true" /></button>;
  if (!vista) return <div className="at-cerrada">{puerta}</div>;
  const shown = all ? before : before.slice(-SHOWN), find = (id: string) => before.find((p) => p.id === id)!, thread = (id: string) => actions?.threads.find((t) => t.id === find(id).threadId);
  const row = (p: Piece): Thread => ({ createdAt: p.at, messageCount: p.to - p.from, ...thread(p.id), id: p.id, title: p.title, updatedAt: p.until });
  return <section ref={own} className="agent-timeline" data-open={open ? "true" : undefined} aria-label={txt("Lo que habéis hablado antes")}>
    {puerta}
    {before.length > shown.length && <button type="button" className="v2-pill" onClick={() => setAll(true)}>{txt("Ver")}{" "}{before.length - shown.length} {" "}{txt("anteriores")}</button>}
    <SidebarThreads threads={shown.map(row)} activeThreadId={open} onSelect={(id) => setOpen((now) => (now === id ? null : id))}
      onRename={(id, title) => actions?.rename(find(id).threadId, title)} onPatch={(id, patch) => actions?.patch(find(id).threadId, patch)}
      {...(actions ? { onDelete: (id: string) => actions.remove(find(id).threadId) } : {})}
      part={(id) => !actions || !find(id).whole} when={(id) => dayOf(find(id).at)}
      detail={(id) => { const p = find(id); return <div className="at-piece">
        {open === id ? <Reading piece={p} /> : p.lines.filter(Boolean).map((text) => <p key={text}>{text}</p>)}
      </div>; }} />
  </section>;
}

/** Dentro del chat abierto, un silencio largo también separa: título y fecha del trozo que empieza. */
export function pieceStarts(agent: ChatAgent | null, messages: readonly ChatMessage[]): Map<number, string> {
  if (!agent || messages.length < 3) return new Map();
  const pieces = piecesOf({ id: "", title: "", createdAt: "", updatedAt: "", messageCount: messages.length, agent }, messages);
  return new Map(pieces.slice(1).map((p) => [p.from, `${p.title} · ${dayOf(p.at)}`]));
}
export const PieceBreak = ({ text }: { text?: string }) => text ? <div className="at-break" role="separator">{text}</div> : null;
