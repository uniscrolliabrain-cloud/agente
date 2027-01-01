// CHAT_ERRORS_V1 - aviso único para el chat completo y el panel.
import { describeChatError } from "../lib/chat-errors";

import { txt } from "../i18n";
export default function ChatErrorNotice({ error, blocked, className, onRetry, onReopen }: { error: string; blocked: boolean; className: string; onRetry?: () => void; onReopen?: () => void }) {
  const { text, detail } = describeChatError(error, blocked);
  return (
    <div role="alert" className={className}>
      {text}
      {onRetry && <button type="button" className="chat-retry" onClick={onRetry}>{txt("Reintentar")}</button>}
      {onReopen && <button type="button" className="chat-retry" onClick={onReopen}>{txt("Volver a abrir")}</button>}
      {detail && <details className="chat-error-detail"><summary>{txt("Ver motivo")}</summary>{detail}</details>}
    </div>
  );
}
