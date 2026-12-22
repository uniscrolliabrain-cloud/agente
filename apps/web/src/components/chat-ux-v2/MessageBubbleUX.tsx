import ResponseHistory from "../chat/ResponseHistory";
import type { ResponseRevisionSeries } from "../../api/threads";
import type { ResponseEdit } from "../chat/InlineResponseEditor";
import InlineResponseEditor from "../chat/InlineResponseEditor";
import ResponseActions from "../chat/ResponseActions";
// CHAT_UX_V2_MESSAGE_BUBBLE - copia adaptada de MessageBubble.tsx (main
// d7260009). Conserva copiar, quick actions, herramientas y adjunto. Unica
// diferencia visual: el texto del asistente se lee como markdown seguro.

import { Check, Copy } from "lucide-react";
import { memo, useEffect, useState } from "react";
import AttachmentPreview from "../../components/AttachmentPreview";
import ToolCallsGroup from "../../components/ToolCallsGroup";
import type { ToolCall } from "../../lib/toolsReducer";
import type { ChatMessage } from "../../types/api";
import LiveInk from "./LiveInk";
import Markdown from "./Markdown";

interface Props {
  revision?: ResponseRevisionSeries;
  onEdit?: (edit: ResponseEdit) => Promise<void>;
  message: ChatMessage;
  onQuickAction?: (kind: "responder" | "resumir" | "traducir", text: string) => void;
  /** Entrada animada solo para mensajes que llegan en esta sesion. */
  enter?: boolean;
  /** La respuesta nace a la vista: "writing" mientras llega, "closing" cuando ya está completa. */
  live?: "writing" | "closing";
  /** La conversación ya ha seguido: se completa sin terminar de escribirse. */
  past?: boolean;
  /** Ya se escribía al abrir el chat. */
  resumed?: boolean;
}

function MessageBubbleUX({ revision, onEdit, message, onQuickAction, enter, live, past, resumed }: Props) {
  const [settled, setSettled] = useState(!live);
  useEffect(() => { if (past) setSettled(true); }, [past]);
  const inking = !settled;
  const displayed = revision?.revisions.at(-1)?.content ?? message.content;
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [preview] = useState<{ url: string; name: string; mimeType?: string } | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(displayed);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard bloqueado */
    }
  };

  if (isUser) {
    return (
      <div className="v2-user-bubble cux-user" data-message-id={message.id} data-enter={enter ? "true" : undefined}>
        <div className="v2-user-bubble-inner cux-user-inner">{message.content}</div>
      </div>
    );
  }

  const toolList: ToolCall[] = (message.tools ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    status: t.status,
    startedAt: t.startedAt,
    endedAt: t.endedAt,
  }));

  return (
    <div
      className="v2-assistant-row cux-assistant"
      data-message-id={message.id}
      data-ink={inking ? "live" : live ? "done" : undefined}
      aria-busy={inking || undefined}
      data-enter={enter && !live ? "true" : undefined}
    >
      <div className="v2-assistant-avatar cux-avatar" aria-hidden="true">
        {message.author ? message.author.trim().slice(0, 1).toUpperCase() : "IA"}
      </div>
      <div className="v2-assistant-body cux-assistant-body">
        {message.author && <div style={{ fontSize: 12, fontWeight: 600, color: "var(--v2-text-3)", marginBottom: 2 }}>{message.author}</div>}
        {!inking && toolList.length > 0 && <ToolCallsGroup tools={toolList} />}
        <div className="v2-assistant-text cux-assistant-text">
          {inking ? <LiveInk text={displayed} done={live === "closing"} resumed={resumed} onSettled={() => setSettled(true)} /> : onEdit && message.role === "assistant" ? <InlineResponseEditor messageId={message.id} content={displayed} onCommit={onEdit} render={text => <Markdown text={text} />} /> : <Markdown text={displayed} />}
        </div>

        {!inking && message.partial && (
          <p className="cux-partial">{message.partial === "stopped" ? "Respuesta detenida. Esto es lo que había llegado; no queda guardado." : "La respuesta se cortó. Esto es lo que había llegado; no queda guardado."}</p>
        )}
        {!inking && revision && <ResponseHistory series={revision} onRestore={onEdit} />}
        {!inking && message.content && (
          <div className="cux-actions">
            <button
              type="button"
              onClick={copy}
              title={copied ? "Copiado" : "Copiar"}
              aria-label={copied ? "Copiado" : "Copiar mensaje"}
              className="cux-icon-action"
              data-copied={copied ? "true" : undefined}
            >
              {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            </button>
            <ResponseActions text={displayed} />
            {onQuickAction && (
              <>
                <button
                  type="button"
                  className="v2-tag cux-tag"
                  onClick={() => onQuickAction("responder", displayed)}
                >
                  Responder
                </button>
                <button
                  type="button"
                  className="v2-tag cux-tag"
                  onClick={() => onQuickAction("resumir", displayed)}
                >
                  Resumir
                </button>
                <button
                  type="button"
                  className="v2-tag cux-tag"
                  onClick={() => onQuickAction("traducir", displayed)}
                >
                  Traducir
                </button>
              </>
            )}
          </div>
        )}
        {preview && (
          <AttachmentPreview
            url={preview.url}
            name={preview.name}
            mimeType={preview.mimeType}
            onClose={() => {
              /* noop */
            }}
          />
        )}
      </div>
    </div>
  );
}

// Mientras una respuesta se escribe, las anteriores no se vuelven a pintar.
export default memo(MessageBubbleUX);
