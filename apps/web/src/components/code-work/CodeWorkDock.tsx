// CODE_WORK_UI_V1 - trabajos de codigo encargados desde el chat: estado,
// ultimos eventos y, si el coder pide permiso, la pregunta con Si / No.
// Todo sale de registros del runtime; la tarjeta no inventa progreso.
import { txt } from "../../i18n";
import { Check, CodeXml, LoaderCircle, X } from "lucide-react";
import type { CodeWorkItem } from "../../api/codeWork";
import { isActive, needsDecision, ordered, statusLabel, tone } from "./model";
import "./code-work.css";

interface Props {
  items: CodeWorkItem[];
  busy: string | null;
  error: string | null;
  onDecide: (item: CodeWorkItem, approve: boolean) => void;
}

export default function CodeWorkDock({ items, busy, error, onDecide }: Props) {
  if (!items.length && !error) return null;
  return (
    <section className="code-work-dock" aria-label={txt("Trabajos de código")}>
      {ordered(items).slice(0, 3).map((item) => (
        <article key={item.taskId} className="code-work-card" data-tone={tone(item)}>
          <header>
            {isActive(item) && !needsDecision(item) ? (
              <LoaderCircle size={14} className="spin" aria-hidden="true" />
            ) : (
              <CodeXml size={14} aria-hidden="true" />
            )}
            <b title={item.title}>{item.title}</b>
            <span className="code-work-status">{statusLabel(item.status)}</span>
          </header>
          {item.engine && <p className="code-work-meta">{item.engine} · {item.checkout}{item.step ? ` · ${item.step}` : ""}</p>}
          {item.recent.length > 0 && <p className="code-work-last">{item.recent[item.recent.length - 1]}</p>}
          {item.outcome && <p className="code-work-last">{item.outcome}</p>}
          {needsDecision(item) && (
            <div className="code-work-decision" role="group" aria-label={txt("Decisión para el agente de código")}>
              <p>{item.question}</p>
              <div>
                <button type="button" disabled={busy === item.taskId} onClick={() => onDecide(item, true)}>
                  <Check size={14} aria-hidden="true" />{" "}{txt("Sí")}
                </button>
                <button type="button" disabled={busy === item.taskId} onClick={() => onDecide(item, false)}>
                  <X size={14} aria-hidden="true" />{" "}{txt("No")}
                </button>
              </div>
            </div>
          )}
        </article>
      ))}
      {error && <p className="code-work-error" role="status">{error}</p>}
    </section>
  );
}
