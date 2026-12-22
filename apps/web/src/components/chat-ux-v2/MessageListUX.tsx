import type { ResponseRevisionSeries } from "../../api/threads";
import type { ResponseEdit } from "../chat/InlineResponseEditor";
// CHAT_UX_V2_MESSAGE_LIST - copia adaptada de MessageList.tsx (main d7260009).
// Conserva tope de 50 mensajes, useTypewriter y ThinkingSpiral. Diferencia
// solicitada: el autoscroll solo pega al fondo si el usuario ya estaba abajo,
// para no perder la lectura del historial. El foco no se mueve.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ThinkingSpiral } from "../../components/chat/ThinkingSpiral";
import { useTypewriter } from "../../hooks/useTypewriter";
import type { ToolCall } from "../../lib/toolsReducer";
import type { ChatMessage } from "../../types/api";
import MessageBubbleUX from "./MessageBubbleUX";
import InkText from "./InkText";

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

// CHAT_UX_V2_STREAM_PREVIEW - mientras llega el texto se muestra una lectura
// limpia sin marcadores markdown a medio escribir ("**Lo qu"); al finalizar,
// el mensaje se renderiza con markdown completo.
function plainPreview(text: string): string {
  return text
    .replace(/^\s*#{1,4}\s*/gm, "")
    .replace(/\*\*([^*]*)\*\*/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/(^|\s)\*([^*\n]+)\*/g, "$1$2")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/```/g, "")
    .replace(/\*/g, "")
    .replace(/`/g, "")
    .replace(/^\s*>\s?/gm, "");
}

export default function MessageListUX({ responseRevisions, onEdit, messages, streaming, streamBuf, tools, onQuickAction, seeded }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const initialIds = useRef(new Set(messages.map((m) => m.id)));
  const { text: typed, typing } = useTypewriter(streamBuf, !streaming);
  // MOTION_V1 - la respuesta que se ha visto escribirse entra sin volver a animarse.
  const streamedText = useRef(false);
  const settledIds = useRef(new Set<string>());
  if (streaming && typed) streamedText.current = true;
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  if (!streaming && streamedText.current && lastAssistant && !initialIds.current.has(lastAssistant.id)) {
    settledIds.current.add(lastAssistant.id);
    streamedText.current = false;
  }
  const [limit, setLimit] = useState(MAX_RENDERED_MESSAGES);
  const restore = useRef<{height:number;top:number}|null>(null);
  const visibleMessages = messages.slice(-limit);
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
  }, [messages, typed, tools, streaming]);

  return (
    <div
      className="v2-assistant-body cux-scroll-body"
      ref={ref}
      data-seeded={seeded ? "true" : "false"}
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
      {visibleMessages.map((m) => (
        <MessageBubbleUX key={m.id} message={m} revision={responseRevisions?.find(s => s.messageId === m.id && s.originalContent === m.content)} onEdit={onEdit} onQuickAction={onQuickAction} enter={settledIds.current.has(m.id) ? "settle" : !initialIds.current.has(m.id)} />
      ))}

      {streaming && !typed && (
        <div className="cux-stream-row" role="status" aria-live="polite">
          <div className="v2-assistant-avatar cux-avatar" aria-hidden="true">
            IA
          </div>
          <ThinkingSpiral />
        </div>
      )}
      {streaming && typed && (
        <div className="cux-stream-row cux-stream-row--text" role="status" aria-live="polite">
          <div className="v2-assistant-avatar cux-avatar" aria-hidden="true">
            IA
          </div>
          <div className="v2-assistant-text cux-assistant-text">
            <span className="cux-stream-text"><InkText text={plainPreview(typed)} /></span>
            {typing && <span className="stream-cursor cux-cursor" aria-hidden="true" />}
          </div>
        </div>
      )}
    </div>
  );
}
