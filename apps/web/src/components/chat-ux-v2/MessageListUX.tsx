import type { ResponseRevisionSeries } from "../../api/threads";
import { txt } from "../../i18n";
import type { ResponseEdit } from "../chat/InlineResponseEditor";
// CHAT_UX_V2_MESSAGE_LIST - copia adaptada de MessageList.tsx (main d7260009).
// Conserva tope de 50 mensajes y ThinkingSpiral. Diferencia
// solicitada: el autoscroll solo pega al fondo si el usuario ya estaba abajo,
// para no perder la lectura del historial. El foco no se mueve.
import { ArrowDown } from "lucide-react";
import { Fragment, type ReactNode, type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CHAT_FLOW } from "../../chat-flow/config";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { ThinkingSpiral } from "../../components/chat/ThinkingSpiral";
import ToolCallsGroup from "../../components/ToolCallsGroup";
import type { ToolCall } from "../../lib/toolsReducer";
import type { ChatMessage } from "../../types/api";
import type { WaitingItem } from "../../api/chat-views";
import { WaitingCard } from "../../product/composition/WaitingCard";
import MessageBubbleUX from "./MessageBubbleUX";

interface Props {
  responseRevisions?: ResponseRevisionSeries[];
  onEdit?: (edit: ResponseEdit) => Promise<void>;
  messages: ChatMessage[];
  streaming: boolean;
  streamBuf: string;
  tools: ToolCall[];
  onQuickAction?: (kind: "responder" | "resumir" | "traducir", text: string) => void;
  /** Historial inicial: no reanima todas las filas al cargar. */
  seeded?: boolean;
  /** El panel aporta su propia zona de desplazamiento; sin ella, la lista es la suya. */
  scroller?: RefObject<HTMLDivElement | null>;
  beforeMessages?: ReactNode;
  /** `settled`: el texto de ese mensaje ya está quieto. */
  afterMessage?: (index: number, settled: boolean) => ReactNode;
  /** Pasa a cierto cuando lo que acompaña a los mensajes ya está puesto. */
  dressed?: boolean;
  /** Lo preparado para una espera larga, y con quién se habla. */
  meanwhile?: { cards: readonly WaitingItem[]; person: string };
  /** Lo que acompaña al final de la conversación: tarjetas para decidir. */
  afterMessages?: ReactNode;
}

const MAX_RENDERED_MESSAGES = 50;

export default function MessageListUX({ responseRevisions, onEdit, messages, streaming, streamBuf, tools, onQuickAction, seeded, scroller, beforeMessages, afterMessage, afterMessages, dressed, meanwhile }: Props) {
  const own = useRef<HTMLDivElement>(null);
  const ref = scroller ?? own;
  const pinned = useRef(true);
  const [away, setAway] = useState(false);
  const pin = useCallback((value: boolean) => { pinned.current = value; setAway(!value); }, []);
  const initialIds = useRef(new Set(messages.map((m) => m.id)));
  // CHAT_INK_V2 - la respuesta que llega y el mensaje definitivo son la misma pieza en
  // pantalla (misma clave): al terminar no se sustituye nada, solo aparecen sus acciones.
  const turn = useRef({ n: 0, writing: false });
  const liveKeys = useRef(new Map<string, string>());
  const writing = streaming && Boolean(streamBuf.trim());
  // Si el chat se abre con la respuesta a medias, lo recibido no se repite.
  const resumed = useRef(writing ? 1 : 0);
  if (writing && !turn.current.writing) turn.current = { n: turn.current.n + 1, writing: true };
  const last = messages.at(-1);
  if (last?.role === "assistant" && !initialIds.current.has(last.id) && !liveKeys.current.has(last.id)) {
    if (!turn.current.writing) turn.current.n += 1;
    liveKeys.current.set(last.id, `live-${turn.current.n}`);
    turn.current.writing = false;
  } else if (!streaming) turn.current.writing = false;
  // La pantalla acompaña mientras se escribe y hasta quedarse quieta; después no trabaja.
  const written = useRef<string | null>(null);
  const [resting, setResting] = useState<string | null>(null);
  const settled = useCallback((id: string) => { written.current = id; }, []);
  const closing = !streaming && last && liveKeys.current.has(last.id) ? last.id : null;
  const following = streaming || (closing !== null && resting !== closing);
  const [limit, setLimit] = useState(MAX_RENDERED_MESSAGES);
  const restore = useRef<{height:number;top:number}|null>(null);
  const visibleMessages = messages.slice(-limit);
  const rows: { key: string; message: ChatMessage; live?: "writing" | "closing" }[] = visibleMessages.map((message) => {
    const key = liveKeys.current.get(message.id);
    return key ? { key, message, live: "closing" } : { key: message.id, message };
  });
  if (writing && turn.current.writing) rows.push({ key: `live-${turn.current.n}`, message: { id: "live", role: "assistant", content: streamBuf, ...(tools.length ? { tools } : {}) } as ChatMessage, live: "writing" });
  // Una respuesta queda atrás cuando la persona ya ha enviado otro mensaje.
  const lastAsked = rows.map((row) => row.message.role).lastIndexOf("user");
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && restore.current) {
      el.scrollTop = restore.current.top + el.scrollHeight - restore.current.height;
      restore.current = null;
    }
  }, [limit, ref]);

  // CHAT_ROLL_V1 - la pantalla rueda con la lectura: un solo movimiento continuo, con
  // inercia, que acompaña a la última línea. Solo la persona lo suelta, al subir; se
  // vuelve a enganchar al llegar abajo o al enviar otro mensaje.
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (el && pinned.current && !following) el.scrollTop = el.scrollHeight;
  }, [messages, tools, following, ref]);
  // Al abrir una conversación con tarjetas se empieza también por el final. Después ya no se mueve.
  const dressedOnce = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!dressed || dressedOnce.current) return;
    dressedOnce.current = true;
    if (el && pinned.current && !following) el.scrollTop = el.scrollHeight;
  }, [dressed, following, ref]);
  const sent = last?.role === "user" && !initialIds.current.has(last.id) ? last.id : null;
  useEffect(() => {
    const el = ref.current;
    if (!sent || !el) return;
    pin(true);
    el.scrollTop = Math.max(el.scrollTop, el.scrollHeight - 2 * el.clientHeight);
  }, [sent, ref, pin]);

  const handled = useRef(-Infinity);
  useEffect(() => {
    if (!following) return;
    let raf = 0, speed = 0, at = -1, before = performance.now();
    const roll = (now: number) => {
      const el = ref.current;
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      if (el && pinned.current && now - handled.current > CHAT_FLOW.handsOff) {
        // scrollTop puede redondearse: la posición exacta se lleva aparte.
        if (Math.abs(el.scrollTop - at) > 2) { at = el.scrollTop; speed = 0; }
        const end = el.scrollHeight - el.clientHeight;
        if (reduced) at = end;
        else {
          const k = CHAT_FLOW.rollStiffness;
          speed = Math.max(0, speed + (k * k * (end - at) - 2 * k * speed) * dt);
          at = Math.min(end, at + speed * dt);
        }
        if (Math.abs(el.scrollTop - at) > 0.2) el.scrollTop = at;
        if (closing !== null && written.current === closing && end - el.scrollTop < 1) { setResting(closing); return; }
      } else {
        speed = 0;
        if (closing !== null && written.current === closing && !pinned.current) { setResting(closing); return; }
      }
      raf = requestAnimationFrame(roll);
    };
    raf = requestAnimationFrame(roll);
    return () => cancelAnimationFrame(raf);
  }, [following, closing, reduced, ref]);
  const seen = useRef({ top: 0, height: 0, client: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hold = () => { handled.current = performance.now(); };
    const moved = () => {
      // Que el texto crezca no suelta la pantalla: solo subir la suelta.
      if (el.scrollHeight - el.scrollTop - el.clientHeight < CHAT_FLOW.atEnd) pin(true);
      // Si lo que ha cambiado es el tamaño (el campo de escribir se recoge al enviar), tampoco ha sido la persona.
      else if (el.scrollTop < seen.current.top - 1 && (performance.now() - handled.current < CHAT_FLOW.handsOff
        || (el.scrollHeight === seen.current.height && el.clientHeight === seen.current.client))) pin(false);
      seen.current = { top: el.scrollTop, height: el.scrollHeight, client: el.clientHeight };
    };
    // Tocar el texto lo enseña entero: se sigue leyendo donde se estaba.
    const tap = (e: Event) => { if ((e.target as Element).closest('.cux-markdown[data-ink="live"]') && !(e.target as Element).closest("a")) pin(false); };
    const quiet = { passive: true } as const;
    el.addEventListener("wheel", hold, quiet);
    el.addEventListener("touchmove", hold, quiet);
    el.addEventListener("pointerdown", hold, quiet);
    el.addEventListener("scroll", moved, quiet);
    el.addEventListener("click", tap);
    return () => {
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
      el.removeEventListener("pointerdown", hold);
      el.removeEventListener("scroll", moved);
      el.removeEventListener("click", tap);
    };
  }, [ref, pin]);
  const toEnd = () => {
    const el = ref.current;
    if (!el) return;
    handled.current = performance.now();
    pin(true);
    el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  };
  // El lector de pantalla recibe la respuesta una vez, al completarse.
  const spoken = last?.role === "assistant" && !initialIds.current.has(last.id) ? last.content : "";

  return (
    <div className={scroller ? "v2-assistant-body cux-flow" : "v2-assistant-body cux-scroll-body"} ref={own} data-seeded={seeded ? "true" : "false"}>
      {beforeMessages}
      {messages.length > limit && <button type="button" className="v2-pill" onClick={() => {
        const el = ref.current;
        if (el) restore.current = {height:el.scrollHeight,top:el.scrollTop};
        pin(false);
        setLimit(n => n + MAX_RENDERED_MESSAGES);
      }}>{txt("Mostrar")}{" "}{Math.min(MAX_RENDERED_MESSAGES, messages.length - limit)} {" "}{txt("mensajes anteriores")}</button>}
      {rows.map(({ key, message: m, live }, index) => (
        <Fragment key={key}>
          <MessageBubbleUX message={m} live={live} resumed={resumed.current > 0 && key === `live-${resumed.current}`} past={index < lastAsked} revision={responseRevisions?.find(s => s.messageId === m.id && s.originalContent === m.content)} onEdit={m.partial ? undefined : onEdit} onQuickAction={onQuickAction} onSettled={settled} enter={!initialIds.current.has(m.id)} />
          {live !== "writing" && afterMessage?.(messages.length - visibleMessages.length + index, m.id !== closing || resting === m.id)}
        </Fragment>
      ))}

      {streaming && !writing && last?.role !== "assistant" && (
        <div className="cux-stream-row" role="status" aria-live="polite">
          <div className="v2-assistant-avatar cux-avatar" aria-hidden="true">
            {txt("IA")}
          </div>
          {tools.length > 0 && <ToolCallsGroup tools={tools} />}
          <ThinkingSpiral />
        </div>
      )}
      {afterMessages}
      {meanwhile && <WaitingCard scroller={ref} waiting={streaming && !writing && last?.role !== "assistant"} input={{ ...meanwhile, question: last?.role === "user" ? last.content : "" }} />}
      {away && (following || messages.length > 1) && (
        <div className="cux-to-end"><button type="button" onClick={toEnd} aria-label={txt("Ir al final")}><ArrowDown size={18} aria-hidden="true" /></button></div>
      )}
      <div className="cux-spoken" aria-live="polite">{spoken}</div>
    </div>
  );
}
