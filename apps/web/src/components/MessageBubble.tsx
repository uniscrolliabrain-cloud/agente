import ResponseHistory from "./chat/ResponseHistory";
import { txt } from "../i18n";
import type { ResponseRevisionSeries } from "../api/threads";
import type { ResponseEdit } from "./chat/InlineResponseEditor";
import InlineResponseEditor from "./chat/InlineResponseEditor";
import ResponseActions from "./chat/ResponseActions";
// BUG03_MESSAGEBUBBLE_V2 - itera message.tools[] + preview.
import { memo, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { ChatMessage } from "../types/api";
import ToolCallsGroup from "./ToolCallsGroup";
import SentMessage from "./chat/SentMessage";
import type { ToolCall } from "../lib/toolsReducer";

interface Props {
  revision?: ResponseRevisionSeries;
  onEdit?: (edit: ResponseEdit) => Promise<void>;
  message: ChatMessage;
  onQuickAction?: (kind: "responder" | "resumir" | "traducir", text: string) => void;
}

// MEMO_BUBBLE_V1 - el typewriter repinta la lista mientras escribe; las burbujas
// anteriores no cambian y no hace falta reconstruirlas.
function MessageBubble({ revision, onEdit, message, onQuickAction }: Props) {
  const displayed = revision?.revisions.at(-1)?.content ?? message.content;
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(displayed);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard bloqueado */ }
  };

  if (isUser) {
    return (
      <div className="v2-user-bubble">
        <div className="v2-user-bubble-inner"><SentMessage message={message} /></div>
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
    <div className="v2-assistant-row">
      <div className="v2-assistant-avatar">{message.author ? message.author.trim().slice(0, 1).toUpperCase() : txt("IA")}</div>
      <div className="v2-assistant-body">
        {message.author && <div style={{ fontSize: 12, fontWeight: 600, color: "var(--v2-text-3)" }}>{message.author}</div>}
        {toolList.length > 0 && <ToolCallsGroup tools={toolList} />}
        <div className="v2-assistant-text" style={{ marginTop: 12 }}>{onEdit && message.role === "assistant" ? <InlineResponseEditor messageId={message.id} content={displayed} onCommit={onEdit} render={text => text} /> : displayed}</div>

        {revision && <ResponseHistory series={revision} onRestore={onEdit} />}
        {message.content && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
            <button
              onClick={copy}
              title={copied ? txt("Copiado") : txt("Copiar")}
              aria-label={txt("Copiar mensaje")}
              style={{
                width: 26, height: 26,
                border: "1px solid var(--v2-border)",
                borderRadius: 6,
                background: "transparent",
                color: copied ? "var(--v2-green)" : "var(--v2-text-3)",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
            </button>
            <ResponseActions text={displayed} />
            {onQuickAction && (
              <>
                <button className="v2-tag" onClick={() => onQuickAction("responder", displayed)}>{txt("Responder")}</button>
                <button className="v2-tag" onClick={() => onQuickAction("resumir", displayed)}>{txt("Resumir")}</button>
                <button className="v2-tag" onClick={() => onQuickAction("traducir", displayed)}>{txt("Traducir")}</button>
              </>
            )}
          </div>
        )}
              </div>
    </div>
  );
}

export default memo(MessageBubble);
