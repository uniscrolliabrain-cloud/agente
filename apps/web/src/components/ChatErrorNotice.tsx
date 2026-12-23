// CHAT_ERRORS_V1 - aviso único para el chat completo y el panel.
import { describeChatError } from "../lib/chat-errors";

export default function ChatErrorNotice({ error, blocked, className, onRetry, onReopen }: { error: string; blocked: boolean; className: string; onRetry?: () => void; onReopen?: () => void }) {
  const { text, detail } = describeChatError(error, blocked);
  return (
    <div role="alert" className={className}>
      {text}
      {onRetry && <button type="button" className="chat-retry" onClick={onRetry}>Reintentar</button>}
      {onReopen && <button type="button" className="chat-retry" onClick={onReopen}>Volver a abrir</button>}
      {detail && <details className="chat-error-detail"><summary>Ver motivo</summary>{detail}</details>}
    </div>
  );
}
