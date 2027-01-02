// Requiere tu atención. Una decisión se revisa con el flujo existente
// (`onReviewTask`, ApprovalInbox): aquí no se aprueba nada directamente. Un
// fallo solo se abre; no se ofrece "reintentar" porque la vista original no lo
// tiene y no se inventan acciones de negocio.
import { txt } from "../../../i18n";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { CompanyTask } from "../../../api/company";
import { relativeTime } from "../../../lib/format";
import { humanKind, isWaiting, statusLabel, statusTone } from "../../../components/command-center/labels";
import { SectionHeader } from "./EditorialStates";

const TONE_CLASS: Record<string, string> = {
  live: "cce-legacy-tag--live",
  waiting: "cce-legacy-tag--warn",
  failed: "cce-legacy-tag--danger",
  done: "cce-legacy-tag--ok",
  idle: "",
};

export function AttentionCard({
  task,
  who,
  onOpenTask,
  onReviewTask,
}: {
  task: CompanyTask;
  who: string;
  onOpenTask?: ((taskId: string) => void) | undefined;
  onReviewTask?: ((taskId: string) => void) | undefined;
}) {
  const failed = task.status === "failed";
  const canReview = task.status === "waiting_approval" && Boolean(onReviewTask);

  return (
    <article className={`cce-legacy-card ${failed ? "cce-legacy-card--alert" : ""}`}>
      <div className="cce-legacy-card-top">
        <span className={`cce-legacy-tag ${TONE_CLASS[statusTone(task.status)] ?? ""}`.trim()}>
          {statusLabel(task.status)}
        </span>
        <span className="cce-legacy-row-meta">{relativeTime(task.updatedAt) || txt("sin fecha")}</span>
      </div>
      <h3>{task.title}</h3>
      <p className="cce-legacy-card-context">
        {humanKind(task.kind)} · {who}
        {failed ? (" " + txt("· revisa el error antes de relanzar")) : isWaiting(task.status) ? " · trabajo preparado" : ""}
      </p>
      <div className="cce-legacy-card-actions">
        {canReview && (
          <button
            type="button"
            className="cce-legacy-btn cce-legacy-btn--primary cce-legacy-btn--small"
            onClick={() => onReviewTask?.(task.id)}
          >
            {txt("Revisar y aprobar")}
          </button>
        )}
        {onOpenTask && (
          <button
            type="button"
            className={`cce-legacy-btn cce-legacy-btn--small ${!canReview ? "cce-legacy-btn--primary" : ""}`}
            onClick={() => onOpenTask(task.id)}
          >
            {canReview ? txt("Abrir tarea") : txt("Ver contexto")}
          </button>
        )}
      </div>
    </article>
  );
}

export function EditorialAttention({
  tasks,
  whoFor,
  onOpenTask,
  onReviewTask,
}: {
  tasks: CompanyTask[];
  whoFor: (task: CompanyTask) => string;
  onOpenTask?: ((taskId: string) => void) | undefined;
  onReviewTask?: ((taskId: string) => void) | undefined;
}) {
  return (
    <section className="cce-legacy-section" aria-labelledby="cce-legacy-attention-title">
      <SectionHeader
        id="cce-legacy-attention-title"
        icon={<AlertTriangle size={17} aria-hidden="true" />}
        title={txt("Requiere tu atención")}
        sub={
          tasks.length === 0
            ? txt("Nada pendiente")
            : `${tasks.length} ${tasks.length === 1 ? "asunto abierto" : "asuntos abiertos"}`
        }
      />
      {tasks.length === 0 ? (
        <div className="cce-legacy-empty">
          <CheckCircle2 size={16} aria-hidden="true" />{" "}{txt("Nada esperando tu decisión ahora mismo.")}
        </div>
      ) : (
        <div className="cce-legacy-grid">
          {tasks.map((task) => (
            <AttentionCard
              key={task.id}
              task={task}
              who={whoFor(task)}
              onOpenTask={onOpenTask}
              onReviewTask={onReviewTask}
            />
          ))}
        </div>
      )}
    </section>
  );
}
