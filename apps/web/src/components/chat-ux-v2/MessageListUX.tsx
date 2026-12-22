import type { ResponseRevisionSeries } from "../../api/threads";
import type { ResponseEdit } from "../chat/InlineResponseEditor";
// CHAT_UX_V2_MESSAGE_LIST - copia adaptada de MessageList.tsx (main d7260009).
// Conserva tope de 50 mensajes y ThinkingSpiral. Diferencia
// solicitada: el autoscroll solo pega al fondo si el usuario ya estaba abajo,
// para no perder la lectura del historial. El foco no se mueve.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
}

const MAX_RENDERED_MESSAGES = 50;

export default function MessageListUX({ responseRevisions, onEdit, messages, streaming, streamBuf, tools, onQuickAction, seeded }: Props) {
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
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && restore.current) {
      el.scrollTop = restore.current.top + el.scrollHeight - restore.current.height;
      restore.current = null;
    }
  }, [limit]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
    if (pinned.current || nearBottom) el.scrollTop = el.scrollHeight;
  }, [messages, tools, streaming]);

  // El texto que crece se acompaña deslizando, no a saltos de línea. Si la persona
  // mueve la conversación, se le deja leer donde esté.
  const handled = useRef(-Infinity);
  useEffect(() => {
    if (!following) return;
    let raf = 0;
    const glide = () => {
      const el = ref.current;
      if (el && pinned.current && performance.now() - handled.current > 600) {
        const gap = el.scrollHeight - el.clientHeight - el.scrollTop;
        if (gap > 0.5) el.scrollTop += Math.max(1, gap * 0.14);
      }
      raf = requestAnimationFrame(glide);
    };
    raf = requestAnimationFrame(glide);
    return () => cancelAnimationFrame(raf);
  }, [following]);
  const hold = () => { handled.current = performance.now(); };

  return (
    <div
      className="v2-assistant-body cux-scroll-body"
      ref={ref}
      data-seeded={seeded ? "true" : "false"}
      onWheel={hold}
      onTouchMove={hold}
      onPointerDown={hold}
      onScroll={() => {
        const el = ref.current;
        if (!el) return;
        pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
      }}
    >
      {messages.length > limit && <button type="button" className="v2-pill" onClick={() => {
        const el = ref.current;
        if (el) restore.current = {height:el.scrollHeight,top:el.scrollTop};
        pinned.current = false;
        setLimit(n => n + MAX_RENDERED_MESSAGES);
      }}>Mostrar {Math.min(MAX_RENDERED_MESSAGES, messages.length - limit)} mensajes anteriores</button>}
      {rows.map(({ key, message: m, live }) => (
        <MessageBubbleUX key={key} message={m} live={live} revision={responseRevisions?.find(s => s.messageId === m.id && s.originalContent === m.content)} onEdit={onEdit} onQuickAction={onQuickAction} enter={!initialIds.current.has(m.id)} />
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
