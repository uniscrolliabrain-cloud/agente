import type { ResponseRevisionSeries } from "../../api/threads";
import type { ResponseEdit } from "../chat/InlineResponseEditor";
// CHAT_UX_V2_MESSAGE_LIST - copia adaptada de MessageList.tsx (main d7260009).
// Conserva tope de 50 mensajes y ThinkingSpiral. Diferencia
// solicitada: el autoscroll solo pega al fondo si el usuario ya estaba abajo,
// para no perder la lectura del historial. El foco no se mueve.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { ThinkingSpiral } from "../../components/chat/ThinkingSpiral";
import type { ToolCall } from "../../lib/toolsReducer";
import type { ChatMessage } from "../../types/api";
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
  /** Sube cuando la persona pide ver ya la respuesta entera. */
  finish?: number;
  onWriting?: (writing: boolean) => void;
}

const MAX_RENDERED_MESSAGES = 50;
/** Suavidad del rodaje y su tope en px/s: un bloque alto entra sin salir disparado. */
const ROLL = 3.2;
const ROLL_MAX = 260;

export default function MessageListUX({ responseRevisions, onEdit, messages, streaming, streamBuf, tools, onQuickAction, seeded, finish = 0, onWriting }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const initialIds = useRef(new Set(messages.map((m) => m.id)));
  // CHAT_INK_V2 - la respuesta que llega y el mensaje definitivo son la misma pieza en
  // pantalla (misma clave): al terminar no se sustituye nada, solo aparecen sus acciones.
  const turn = useRef({ n: 0, writing: false });
  const liveKeys = useRef(new Map<string, string>());
  const writing = streaming && Boolean(streamBuf.trim());
  if (writing && !turn.current.writing) turn.current = { n: turn.current.n + 1, writing: true };
  const last = messages.at(-1);
  if (last?.role === "assistant" && !initialIds.current.has(last.id) && !liveKeys.current.has(last.id)) {
    if (!turn.current.writing) turn.current.n += 1;
    liveKeys.current.set(last.id, `live-${turn.current.n}`);
    turn.current.writing = false;
  } else if (!streaming) turn.current.writing = false;
  const following = streaming || Boolean(last && liveKeys.current.has(last.id));
  const [limit, setLimit] = useState(MAX_RENDERED_MESSAGES);
  const restore = useRef<{height:number;top:number}|null>(null);
  const visibleMessages = messages.slice(-limit);
  const rows: { key: string; message: ChatMessage; live?: "writing" | "closing" }[] = visibleMessages.map((message) => {
    const key = liveKeys.current.get(message.id);
    return key ? { key, message, live: "closing" } : { key: message.id, message };
  });
  if (writing && turn.current.writing) rows.push({ key: `live-${turn.current.n}`, message: { id: "live", role: "assistant", content: streamBuf } as ChatMessage, live: "writing" });
  // Una respuesta queda atrás cuando la persona ya ha enviado otro mensaje.
  const lastAsked = rows.map((row) => row.message.role).lastIndexOf("user");
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && restore.current) {
      el.scrollTop = restore.current.top + el.scrollHeight - restore.current.height;
      restore.current = null;
    }
  }, [limit]);

  // CHAT_ROLL_V1 - la pantalla rueda con la lectura: un solo movimiento continuo, con
  // inercia, que acompaña a la última línea. Solo la persona lo suelta, al subir; se
  // vuelve a enganchar al llegar abajo o al enviar otro mensaje.
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (el && pinned.current && !following) el.scrollTop = el.scrollHeight;
  }, [messages, tools, following]);
  const sent = last?.role === "user" && !initialIds.current.has(last.id) ? last.id : null;
  useEffect(() => {
    const el = ref.current;
    if (!sent || !el) return;
    pinned.current = true;
    el.scrollTop = Math.max(el.scrollTop, el.scrollHeight - 2 * el.clientHeight);
  }, [sent]);

  const handled = useRef(-Infinity);
  useEffect(() => {
    if (!following) return;
    let raf = 0, speed = 0, at = -1, before = performance.now();
    const roll = (now: number) => {
      const el = ref.current;
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      if (el && pinned.current && now - handled.current > 600) {
        // scrollTop puede redondearse: la posición exacta se lleva aparte.
        if (Math.abs(el.scrollTop - at) > 2) { at = el.scrollTop; speed = 0; }
        const end = el.scrollHeight - el.clientHeight;
        if (reduced) at = end;
        else {
          speed = Math.max(0, Math.min(ROLL_MAX, speed + (ROLL * ROLL * (end - at) - 2 * ROLL * speed) * dt));
          at = Math.min(end, at + speed * dt);
        }
        if (Math.abs(el.scrollTop - at) > 0.2) el.scrollTop = at;
      } else speed = 0;
      raf = requestAnimationFrame(roll);
    };
    raf = requestAnimationFrame(roll);
    return () => cancelAnimationFrame(raf);
  }, [following, reduced]);
  const seenTop = useRef(0);
  // Mostrar la respuesta entera no mueve la lectura.
  useLayoutEffect(() => { if (finish) pinned.current = false; }, [finish]);
  const hold = () => { handled.current = performance.now(); };

  return (
    <div
      className="v2-assistant-body cux-scroll-body"
      ref={ref}
      data-seeded={seeded ? "true" : "false"}
      onWheel={hold}
      onTouchMove={hold}
      onPointerDown={hold}
      onClick={(e) => {
        // Tocar el texto lo enseña entero: se sigue leyendo donde se estaba.
        if ((e.target as Element).closest('.cux-markdown[data-ink="live"]')) pinned.current = false;
      }}
      onScroll={() => {
        const el = ref.current;
        if (!el) return;
        // Que el texto crezca no suelta la pantalla: solo subir la suelta.
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) pinned.current = true;
        else if (el.scrollTop < seenTop.current - 1) pinned.current = false;
        seenTop.current = el.scrollTop;
      }}
    >
      {messages.length > limit && <button type="button" className="v2-pill" onClick={() => {
        const el = ref.current;
        if (el) restore.current = {height:el.scrollHeight,top:el.scrollTop};
        pinned.current = false;
        setLimit(n => n + MAX_RENDERED_MESSAGES);
      }}>Mostrar {Math.min(MAX_RENDERED_MESSAGES, messages.length - limit)} mensajes anteriores</button>}
      {rows.map(({ key, message: m, live }, index) => (
        <MessageBubbleUX key={key} message={m} live={live} past={index < lastAsked} finish={finish} onWriting={live ? onWriting : undefined} revision={responseRevisions?.find(s => s.messageId === m.id && s.originalContent === m.content)} onEdit={onEdit} onQuickAction={onQuickAction} enter={!initialIds.current.has(m.id)} />
      ))}

      {streaming && !writing && last?.role !== "assistant" && (
        <div className="cux-stream-row" role="status" aria-live="polite">
          <div className="v2-assistant-avatar cux-avatar" aria-hidden="true">
            IA
          </div>
          <ThinkingSpiral />
        </div>
      )}
    </div>
  );
}
