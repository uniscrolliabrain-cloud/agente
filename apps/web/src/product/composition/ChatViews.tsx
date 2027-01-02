// VISTAS_CHAT_V1 - lo que enseña un profesional, dentro de la conversación y en grande.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { txt, local } from "../../i18n";
import { createPortal } from "react-dom";
import { ThumbsDown, ThumbsUp, X } from "lucide-react";
import { giveOpinion, readTurnSources, type Opinion, type TurnSource, type TurnSources } from "../../api/turn-sources";
import type { Recibo } from "../../../../../packages/domain/src/recibo";
import { useAppBridge } from "../../lib/app-bridge";
import { readChatViews, type ChatView, type Creacion, type WaitingItem } from "../../api/chat-views";
import { ChatCard, useTurnEnd } from "../../workspaces/agenda-v1/ChatCard";
import { Face } from "../../workspaces/agenda-v1/Task";
import { PEOPLE, personOf, professionalOf } from "../../workspaces/agenda-v1/model";
import { useSheet } from "../../workspaces/agenda-v1/useSheet";
import { ServedView } from "./ServedView";
import { diceHecho, recibosTras } from "../../lib/recibos";
import { glance, viewsAfter } from "./chat-views-model";
import { ReciboCard, SinRecibo } from "./Recibos";
import "../../templates/templates.css";

const noteOf = (v: ChatView) => ("note" in v.envelope.spec && v.envelope.spec.note) || "";
const at = (v: ChatView) => new Date(v.envelope.generatedAt).toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" });

export function ViewSheet({ view, onClose }: { view: ChatView; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null), person = personOf(view.person), { spec } = view.envelope;
  useSheet(panel, onClose);
  return createPortal(
    <div className="ag-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} className="ag-sheet ag-file vw-sheet" data-kind={spec.kind} role="dialog" aria-modal="true" aria-labelledby="vw-sheet-title" tabIndex={-1}>
        <header><div className="ag-file-who"><Face person={person} size={56} /><div><h2 id="vw-sheet-title">{spec.title}</h2><p>{[noteOf(view), txt("Datos de las {vista}", { vista: at(view) })].filter(Boolean).join(" · ")}</p></div></div>
          <button type="button" className="ag-x" aria-label={txt("Cerrar")} onClick={onClose}><X size={19} /></button></header>
        <ServedView view={view.envelope} bare />
      </div>
    </div>, document.body);
}

export function ViewCard({ view, enter }: { view: ChatView; enter?: boolean }) {
  const [open, setOpen] = useState(false);
  const person = personOf(view.person), { spec } = view.envelope, { limit, total, more } = glance(spec);
  return (
    <ChatCard className="vw-card" enter={enter} person={person} title={spec.title} note={noteOf(view) || txt("Lo enseña {nombre}", { nombre: person.name })} label={txt("{titulo}, lo enseña {nombre}", { titulo: spec.title, nombre: person.name })}>
      {view.empty ? <p>{view.empty}</p> : <ServedView view={view.envelope} bare limit={limit} />}
      {!view.empty && <footer><p className="vw-more">{txt("Datos de las")}{" "}{at(view)}</p>
        {more && <button type="button" className="ag-soft" onClick={() => setOpen(true)}>{total > limit && spec.kind !== "detail" ? txt("Ver todo ({total})", { total }) : txt("Ver en grande")}</button>}</footer>}
      {open && <ViewSheet view={view} onClose={() => setOpen(false)} />}
    </ChatCard>
  );
}

/** CREAR_EN_EL_CHAT_V1 - la imagen o el vídeo que se ha pedido: haciéndose, hecho o por qué no ha salido. */
function MadeCard({ made, enter }: { made: Creacion; enter?: boolean }) {
  const person = personOf(made.person), what = made.tipo === "video" ? txt("Vídeo") : "Imagen";
  return (
    <ChatCard className="vw-card vw-made" enter={enter} person={person} title={what} note={made.estado === "marcha" ? txt("Haciéndose…") : made.estado === "hecho" ? txt("Guardado en la mediateca") : txt("No ha salido")} label={txt("{que} de {nombre}", { que: what, nombre: person.name })}>
      {made.estado === "hecho" && made.url ? <>
        {made.tipo === "video" ? <video src={made.url} controls playsInline preload="metadata" /> : <img src={made.url} alt={made.que} />}
        <footer><a className="ag-soft" href={made.url} download={made.nombre}>{txt("Descargar")}</a></footer>
      </> : <p role="status">{made.estado === "marcha" ? made.tipo === "video" ? txt("Suele tardar uno o dos minutos. Puedes seguir hablando.") : txt("Tarda unos segundos.") : made.error}</p>}
    </ChatCard>
  );
}

/** Espera a que la respuesta quede quieta: la tarjeta aparece debajo y no mueve lo que se lee. */
function Settled({ now, children }: { now: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(now);
  useEffect(() => { if (shown) return; const id = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(id); }, [shown]);
  return shown ? children : null;
}

/** FUENTES_DE_LA_RESPUESTA_V1 - plegado: en qué se apoya la respuesta, y el archivo se abre al tocarlo. */
function Sources({ items }: { items: readonly TurnSource[] }) {
  const bridge = useAppBridge();
  return (
    <details className="vw-sources">
      <summary>{items.length === 1 ? txt("De dónde sale") : txt("De dónde sale ({total})", { total: items.length })}</summary>
      <ul>{items.map((s, i) => <li key={i}>{s.drive && bridge ? <button type="button" onClick={() => bridge.go("drive", s.drive)}>{s.title}</button> : <span>{s.title}</span>}
        <small>{s.kind === "nota" ? txt("Nota") : txt("Documento")} {" "}{txt("del")}{" "}{new Date(s.at).toLocaleDateString(local(), { day: "numeric", month: "long" })}</small></li>)}</ul>
    </details>
  );
}
/** PULGARES_QUE_ENSENAN_V1 - si sirvió o no. Lo que falló se escribe con sus palabras y lo recuerdan todos los agentes. */
function Thumbs({ messageId, given }: { messageId: string; given?: Opinion }) {
  const [own, setOwn] = useState<Opinion | undefined>(given), [asking, setAsking] = useState(false), [text, setText] = useState(given?.comment ?? ""), [says, setSays] = useState("");
  const send = async (opinion: Opinion) => {
    const before = own; setOwn(opinion); setSays("");
    try { await giveOpinion(messageId, opinion); setAsking(false); setSays(opinion.comment ? txt("Apuntado. Lo tendremos en cuenta.") : ""); }
    catch { setOwn(before); setSays(txt("No se ha podido guardar. Prueba otra vez.")); }
  };
  return (
    <div className="vw-thumbs">
      <button type="button" aria-label={txt("Me sirve")} aria-pressed={own?.good === true} onClick={() => { setAsking(false); void send({ good: true }); }}><ThumbsUp size={16} aria-hidden="true" /></button>
      <button type="button" aria-label={txt("No me sirve")} aria-pressed={own?.good === false} onClick={() => { setAsking(true); if (own?.good !== false) void giveOpinion(messageId, { good: false }).then(() => setOwn({ good: false }), () => setSays(txt("No se ha podido guardar. Prueba otra vez."))); }}><ThumbsDown size={16} aria-hidden="true" /></button>
      {asking && <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send({ good: false, comment: text.trim() }); }}>
        <input value={text} maxLength={600} onChange={(e) => setText(e.target.value)} aria-label={txt("Qué ha fallado")} placeholder={txt("¿Qué ha fallado?")} /><button type="submit" disabled={!text.trim()}>{txt("Enviar")}</button></form>}
      <span role="status">{says}</span>
    </div>
  );
}
const NONE: WaitingItem[] = [];
/** Con quién se habla, dicho como en la agenda. */
export const talkingTo = (personaId: string | undefined, name: string | null | undefined): string =>
  (personaId && professionalOf(personaId)?.id) || PEOPLE.find((p) => p.name.toLowerCase() === name?.toLowerCase())?.id || "laia";
const NO_TURNS: TurnSources[] = [], NO_MADE: Creacion[] = [], NO_RECIBOS: Recibo[] = [], MEDIA_HORA = 30 * 60_000;
/** Se lee al abrir la conversación y cada vez que el profesional termina de hablar. */
export function useChatViews(threadId: string | null, streaming: boolean, messages: readonly { id: string; role: string; content?: string }[], ajusta?: (texto: string) => void) {
  const [shown, setShown] = useState<{ thread: string; list: ChatView[]; waiting: WaitingItem[]; made: Creacion[]; recibos: Recibo[]; desde: number | null; /** La última petición que ya estaba cuando se leyó. */ hasta: string | undefined } | null>(null);
  const [from, setFrom] = useState<{ thread: string; turns: TurnSources[] } | null>(null);
  const opening = useRef(new Set<string>()), first = useRef<string | null>(null), said = useRef(messages); said.current = messages;
  useTurnEnd(streaming, useCallback((signal: AbortSignal) => {
    if (!threadId) return;
    // Sin respuesta no se estorba a la conversación: se conserva lo que había.
    const hasta = said.current.filter((m) => m.role === "user").at(-1)?.id, read = () => readChatViews(threadId, signal);
    void readTurnSources(threadId, signal).then(({ turns }) => { if (!signal.aborted) setFrom({ thread: threadId, turns }); }, () => undefined);
    void read().catch(async () => { await new Promise((go) => setTimeout(go, 1500)); signal.throwIfAborted(); return read(); }).then(({ views, waiting = [], creaciones = [], recibos = [], recibos_desde }) => {
      if (signal.aborted) return;
      if (first.current !== threadId) { first.current = threadId; opening.current = new Set([...views, ...creaciones, ...recibos].map((v) => v.id)); }
      setShown({ thread: threadId, list: views, waiting, made: creaciones, recibos, desde: recibos_desde ? Date.parse(recibos_desde) : null, hasta });
    }, () => undefined);
  }, [threadId]));
  const list = shown?.thread === threadId ? shown.list : null;
  const made = shown?.thread === threadId ? shown.made : NO_MADE, recibos = shown?.thread === threadId ? shown.recibos : NO_RECIBOS, desde = shown?.thread === threadId ? shown.desde : null, hasta = shown?.thread === threadId ? shown.hasta : undefined;
  const pending = made.some((m) => m.estado === "marcha") ? 4000 : recibos.some((x) => x.estado === "encargado" && Date.now() - Date.parse(x.at) < MEDIA_HORA) ? 15_000 : 0;
  // Mientras algo se hace, se mira de vez en cuando; al terminar, se deja de mirar.
  useEffect(() => {
    if (!pending || !threadId) return;
    const controller = new AbortController(), timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void readChatViews(threadId, controller.signal).then(({ creaciones = [], recibos: ahora = [] }) => setShown((now) => now?.thread === threadId ? { ...now, made: creaciones, recibos: ahora } : now), () => undefined);
    }, pending);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [pending, threadId]);
  const turns = from?.thread === threadId ? from.turns : NO_TURNS;
  const after = useCallback((index: number, settled: boolean): ReactNode => {
    if (!settled) return null;
    // RECIBOS_DEL_CHAT_V1 - lo que se ha hecho de verdad en esta respuesta. Si dice que ha hecho algo y no hay recibo, se avisa.
    const here = messages[index], dejados = recibosTras(recibos, messages, index), old = dejados.some((x) => opening.current.has(x.id));
    const ask = messages.slice(0, index + 1).map((m) => m.role).lastIndexOf("user"), asked = messages[ask], leida = hasta !== undefined && ask >= 0 && ask <= messages.findIndex((m) => m.id === hasta);
    const falta = !dejados.length && here?.role === "assistant" && messages[index + 1]?.role !== "assistant" && leida && desde !== null && Number(asked!.id.split("-")[0]) >= desde && diceHecho(here.content ?? "");
    const recibo = dejados.length > 0 ? <Settled key={dejados[0]!.id} now={old}><ReciboCard recibos={dejados} enter={!old} {...(ajusta ? { ajusta } : {})} /></Settled> : falta ? <SinRecibo /> : null;
    const views = viewsAfter(list ?? [], messages, index).map((v) => { const old = opening.current.has(v.id); return <Settled key={v.id} now={old}><ViewCard view={v} enter={!old} /></Settled>; });
    const creations = viewsAfter(made, messages, index).map((m) => { const old = opening.current.has(m.id); return <Settled key={m.id} now={old}><MadeCard made={m} enter={!old} /></Settled>; });
    const answered = viewsAfter(turns, messages, index), sources = answered.flatMap((t) => t.sources), last = answered.at(-1);
    return <>{recibo}{sources.length > 0 && <Sources items={sources} />}{last && <Thumbs key={last.messageId} messageId={last.messageId} given={last.opinion} />}{views}{creations}</>;
  }, [list, turns, made, recibos, desde, hasta, ajusta, messages]);
  /** Cuántas había al abrir: la conversación se coloca al final una vez, con ellas ya puestas. */
  return { after, ready: list !== null, waiting: shown?.thread === threadId ? shown.waiting : NONE };
}
