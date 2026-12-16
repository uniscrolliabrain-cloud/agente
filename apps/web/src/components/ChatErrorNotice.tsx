// CHAT_ERRORS_V1 - aviso único para el chat completo y el panel.
import { describeChatError } from "../lib/chat-errors";

export default function ChatErrorNotice({ error, blocked, className }: { error: string; blocked: boolean; className: string }) {
  const { text, detail } = describeChatError(error, blocked);
  return (
    <div role="alert" className={className}>
      {text}
      {detail && <details className="chat-error-detail"><summary>Ver motivo</summary>{detail}</details>}
    </div>
  );
}
