// C1_TASKDETAIL_V2 - usa TaskTimeline para el plan.
import { useEffect, useState } from "react";
import { captureSession, subscribeToSessionChanges } from "../api/client";
import { statusLabel } from "./command-center/labels";
import { X } from "lucide-react";
import { controlTask, getTaskDetail, answerTask } from "../api/tasks";
// WIRE_TASKDETAIL_TIMELINE_V1
import TaskTimeline from "./TaskTimeline";
import type { AgentTask, TaskDetail } from "../types/api";

interface Props {
  taskId: string;
  onClose: () => void;
  onChanged: () => void;
}

type Tab = "plan" | "events" | "artifacts";

export default function TaskDetailModal({ taskId, onClose, onChanged }: Props) {
  const [session] = useState(captureSession);
  const [active, setActive] = useState(session.isCurrent);
  const [detail, setDetail] = useState<TaskDetail | null>(null);
  const [tab, setTab] = useState<Tab>("plan");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let disposed = false;
    setDetail(null); setError(null); setAnswer("");
    const unsubscribe = subscribeToSessionChanges(() => {
      setActive(false); setDetail(null); setAnswer(""); setError(null);
    });
    void (async () => {
      try {
        const value = await getTaskDetail(taskId);
        if (disposed || !session.isCurrent()) return;
        if (value.task.id !== taskId) throw Error("Tarea distinta a la solicitada");
        setDetail(value);
      } catch (err) {
        if (!disposed && session.isCurrent()) setError(err instanceof Error ? err.message : "Error cargando detalle");
      }
    })();
    return () => { disposed = true; unsubscribe(); };
  }, [taskId, session]);

  const control = async (action: "pause" | "resume" | "cancel" | "retry") => {
    if (!session.isCurrent() || detail?.task.id !== taskId) return;
    if (action === "retry" && (String(detail.task.status) === "outcome_unknown" || detail.task.actionId || String(detail.task.kind) === "operation")) {
      setError("Reintento no disponible: consulta la evidencia y reconciliación de la operación."); return;
    }
    try {
      await controlTask(taskId, action);
      if (session.isCurrent()) { onChanged(); onClose(); }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error en control");
    }
  };

  const submitAnswer = async () => {
    if (!session.isCurrent() || detail?.task.id !== taskId || detail.task.status !== "waiting_input") return;
    try {
      await answerTask(taskId, answer);
      if (session.isCurrent()) { onChanged(); onClose(); }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al responder");
    }
  };

  const task: AgentTask | null = detail?.task ?? null;

  if (!active || !session.isCurrent()) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="modal-title">{task?.title ?? "Cargando⬦"}</div>
            <div className="modal-sub">{task?.id.slice(0, 12)} · {task ? statusLabel(task.status) : ""}</div>
          </div>
          <button className="ghost-icon-button" onClick={onClose}><X size={17} /></button>
        </div>

        <div className="tabs">
          <button className={tab === "plan" ? "active" : ""} onClick={() => setTab("plan")}>Plan</button>
          <button className={tab === "events" ? "active" : ""} onClick={() => setTab("events")}>Eventos</button>
          <button className={tab === "artifacts" ? "active" : ""} onClick={() => setTab("artifacts")}>Artifacts</button>
        </div>

        <div className="modal-body">
          {error && <div className="chat-error">{error}</div>}
          {!detail && !error && <div className="muted">Cargando⬦</div>}

          {detail && tab === "plan" && (
            <div className="plan-list">
              {/* TASK_ERROR_VISIBLE_V1 - mostrar el error cuando la tarea falla. */}
              {task!.status === "failed" && task!.error && (
                <div
                  className="chat-error"
                  style={{ marginBottom: 12, whiteSpace: "pre-wrap", lineHeight: 1.5 }}
                  role="alert"
                >
                  <b>Motivo del fallo</b>
                  <div style={{ marginTop: 6, fontSize: 13 }}>{task!.error}</div>
                </div>
              )}
              {task!.result && <p>Resultado registrado: {task!.result}</p>}
              <p>El estado de tarea y sus eventos no acreditan por sí solos un efecto externo ni un objetivo cumplido.</p>
              {String(task!.status) === "outcome_unknown" && <p role="alert">Resultado incierto: reconciliar antes de repetir.</p>}
              {/* WIRE_TASKDETAIL_TIMELINE_V1 */}
              <TaskTimeline plan={task!.plan} />
              <div className="control-row">
                <button className="ctrl-btn" onClick={() => control("pause")}>Pausar</button>
                <button className="ctrl-btn" onClick={() => control("resume")}>Reanudar</button>
                <button className="ctrl-btn danger" onClick={() => control("cancel")}>Cancelar</button>
                <button className="ctrl-btn" disabled={String(task!.status) === "outcome_unknown" || Boolean(task!.actionId) || String(task!.kind) === "operation"} onClick={() => control("retry")}>Reintentar</button>
              </div>
              {task!.status === "waiting_input" && (
                <div className="answer-box">
                  <label>Respuesta</label>
                  <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3} />
                  <button className="primary-btn" style={{ marginTop: 8 }} onClick={submitAnswer}>
                    Enviar respuesta
                  </button>
                </div>
              )}
            </div>
          )}

          {detail && tab === "events" && (
            <div className="plan-list">
              {detail.events.map((ev) => (
                <div key={ev.id} className="plan-item">
                  <span className="plan-num" style={{ fontSize: 8 }}>{new Date(ev.date).toLocaleTimeString().slice(0, 5)}</span>
                  <span><b>{ev.title}</b>{ev.detail ? ` — ${ev.detail}` : ""}</span>
                </div>
              ))}
              {detail.events.length === 0 && <div className="muted">Sin eventos</div>}
            </div>
          )}

          {detail && tab === "artifacts" && (
            <div className="plan-list">
              {detail.artifacts.map((a) => (
                <div key={a.id} className="plan-item">
                  <span className="plan-num" style={{ fontSize: 10 }}>📄</span>
                  <span>{a.title}</span>
                  <span className="plan-check">{a.kind}</span>
                </div>
              ))}
              {detail.artifacts.length === 0 && <div className="muted">Sin artifacts</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ESCALATE_UI_REVERTED
