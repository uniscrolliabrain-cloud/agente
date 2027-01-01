// BUG05_APPROVAL_MODAL_V2 - usa ApprovalInbox para el flujo principal.
// WIRE_APPROVAL_INBOX_V1 - ApprovalModal delega a ApprovalInbox cuando aplica.
// C3_APPROVAL_MODAL_V2 - reemplazado por ApprovalInbox para el flujo principal.
import { useEffect, useState } from "react";
import { local, txt } from "../i18n";
import { captureSession, subscribeToSessionChanges } from "../api/client";
import { X } from "lucide-react";
import { decideAction, reconcileAction, getWorkspace } from "../api/actions";
import type { ActionProposal } from "../types/api";

interface Props {
  taskId: string;
  onClose: () => void;
  onChanged: () => void;
}

export default function ApprovalModal({ taskId, onClose, onChanged }: Props) {
  const [session] = useState(captureSession);
  const [active, setActive] = useState(session.isCurrent);
  useEffect(() => {
    const invalidate = () => { if (!session.isCurrent()) { setActive(false); setAction(null); setReconcileNote(""); } };
    const unsubscribe = subscribeToSessionChanges(invalidate);
    invalidate();
    return unsubscribe;
  }, [session]);
  const [action, setAction] = useState<ActionProposal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // RECONCILE_MODAL_V1 — estado del modal de reconciliación.
  // Ver: docs/audits/06-aprobaciones-acciones/roadmap.md §8.
  const [reconcileNote, setReconcileNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    setAction(null);
    setReconcileNote("");
    setError(null);
    if (!session.isCurrent()) return;
    void (async () => {
      try {
        const ws = await getWorkspace();
        if (cancelled || !session.isCurrent()) return;
        const pending = ws.actions.filter((a) => a.taskId === taskId && a.status === "awaiting_review");
        const uncertain = ws.actions.filter((a) => a.taskId === taskId && a.status === "outcome_unknown");
        if (uncertain.length === 1) {
          setAction(uncertain[0]!);
          return;
        }
        if (uncertain.length > 1) {
          setError(txt("Hay efectos inciertos en esta tarea. Verifica el resultado con el proveedor antes de aprobar otra operación."));
          setAction(null);
          return;
        }
        if (pending.length !== 1) setError(pending.length ? txt("Hay varias revisiones; selecciona una acción concreta en la bandeja.") : txt("No hay acción pendiente para esta tarea"));
        else setAction(pending[0]!);
      } catch (err) {
        if (!cancelled && session.isCurrent()) setError(err instanceof Error ? err.message : txt("Error cargando acción"));
      }
    })();
    return () => { cancelled = true; };
  }, [taskId, session]);

  const decide = async (decision: "approve" | "deny") => {
    if (!session.isCurrent() || !action || busy || action.taskId !== taskId || action.status !== "awaiting_review") return;
    if (action.expiresAt && Date.parse(action.expiresAt) <= Date.now()) {
      setError(txt("Revisión caducada. Solicita una propuesta nueva."));
      return;
    }
    setBusy(true);
    try {
      await decideAction(action.id, action.hash, decision);
      if (session.isCurrent()) { onChanged(); onClose(); }
    } catch (err) {
      setError(err instanceof Error ? err.message : txt("Error al decidir"));
    } finally {
      setBusy(false);
    }
  };

  // RECONCILE_MODAL_V1 — handler de reconciliación.
  const reconcile = async (outcome: "executed" | "not_executed") => {
    if (!session.isCurrent() || !action || busy || action.taskId !== taskId || action.status !== "outcome_unknown") return;
    setBusy(true);
    try {
      await reconcileAction(action.id, outcome, reconcileNote || undefined);
      if (session.isCurrent()) { onChanged(); onClose(); }
    } catch (err) {
      setError(err instanceof Error ? err.message : txt("Error al reconciliar"));
    } finally {
      setBusy(false);
    }
  };

  if (!active || !session.isCurrent()) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal small" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="modal-title">{txt("Revisión requerida")}</div>
            {action && <div className="modal-sub">{txt("Action")}{" "}{action.id.slice(0, 10)}</div>}
            {action && action.expiresAt && (
              <div className="modal-sub" style={{ color: "var(--v2-text-3)" }}>
                {txt("Expira:")}{" "}{new Date(action.expiresAt).toLocaleTimeString(local())}
              </div>
            )}
            {action && (
              <div className="modal-sub" style={{ color: "var(--v2-text-3)", fontFamily: "monospace", fontSize: 10 }}>
                #{action.hash.slice(0, 12)}
              </div>
            )}
            {/* APPROVAL_PROVIDER_V1 (campana 14) - proveedor y recibo visibles. */}
            {action?.provider && (
              <div className="modal-sub" style={{ color: "var(--v2-text-3)" }}>
                {txt("Proveedor:")}{" "}{action.provider}
                {action.providerResult
                  ? ` · ${action.providerResult}`
                  : ""}
              </div>
            )}
            {action?.provider === "resend" && action.account && (
              <div className="modal-sub">{txt("Remitente:")}{" "}{action.account}</div>
            )}
            {action && action.status === "expired" && (
              <div className="modal-sub" style={{ color: "var(--v2-warn-text)" }}>
                {txt("Revisión caducada: no se puede aprobar. Crea una propuesta nueva.")}</div>
            )}
            {action && action.status === "failed" && (
              <div className="modal-sub" style={{ color: "var(--v2-warn-text)" }}>
                {txt("Falló:")}{" "}{action.error ?? txt("sin detalle")}
              </div>
            )}
            {/* DUAL_SIGN_VISIBLE_V1 — firmas requeridas si es doble firma. */}
            {action && action.needed && action.needed > 1 && (
              <div className="modal-sub" style={{ color: "var(--v2-warn-text)" }}>
                {txt("Doble firma:")}{" "}{action.signers?.length ?? 0}/{action.needed}
              </div>
            )}
          </div>
          <button className="ghost-icon-button" onClick={onClose}><X size={17} /></button>
        </div>
        <div className="modal-body">
          {error && <div className="chat-error">{error}</div>}
          {!action && !error && <div className="muted">{txt("Cargando⬦")}</div>}
{action && action.status === "scheduled" && action.executeAt && (
            <>
              {/* UNDO_COUNTDOWN_V1 — cuenta atrás de la ventana de undo. */}
              <div className="v2-suggestion-card" style={{ cursor: "default", marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{txt("Acción programada")}</div>
                <div style={{ fontSize: 12, color: "var(--v2-text-2)", marginTop: 6 }}>
                  {txt("Se ejecutará en")}{" "}
                  <b>{Math.max(0, Math.ceil((Date.parse(action.executeAt) - Date.now()) / 1000))}{txt("s")}</b>
                  {action.needed && action.needed > 1
                    ? txt(" · firmas {n}", { n: `${action.signers?.length ?? 0}/${action.needed}` })
                    : ""}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button
                  className="v2-pill"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const { cancelAction } = await import("../api/actions");
                      if (!session.isCurrent() || action.taskId !== taskId) return;
                      await cancelAction(action.id);
                      if (!session.isCurrent()) return;
                      onChanged();
                      onClose();
                    } catch (err) {
                      setError(err instanceof Error ? err.message : txt("Error al cancelar"));
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {txt("Deshacer")}</button>
              </div>
            </>
          )}
          {action && action.taskId === taskId && action.status === "outcome_unknown" && (
            <>
              {/* RECONCILE_UI_V1 — UI de reconciliación. */}
              <div className="chat-error" style={{ marginBottom: 12 }}>
                <b>{txt("Outcome incierto.")}</b> {" "}{txt("La operación pudo haber salido al proveedor. Comprueba en Google (o el proveedor correspondiente) si se ejecutó e indica el resultado:")}{/* APPROVAL_NO_AUTO_RESEND_V1 - no hay reenvio automatico. */}
                <div style={{ fontSize: 11, marginTop: 6 }}>
                  {txt("No se reintenta automáticamente: primero se concilia.")}</div>
              </div>
              <textarea
                className="v2-pill"
                style={{ width: "100%", padding: "8px 12px", minHeight: 60, marginBottom: 12 }}
                placeholder={txt("Nota opcional para el registro")}
                value={reconcileNote}
                onChange={(e) => setReconcileNote(e.target.value)}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button className="v2-pill" disabled={busy} onClick={() => reconcile("not_executed")}>
                  {txt("No se ejecutó")}</button>
                <button className="v2-need-action-btn" disabled={busy} onClick={() => reconcile("executed")}>
                  {txt("Sí se ejecutó")}</button>
              </div>
            </>
          )}
          {/* APPROVAL_TERMINAL_STATES_V1 - caducada o fallida no se aprueba. */}
          {action && (action.status === "expired" || action.status === "failed") && (
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
              <button className="v2-pill" disabled={busy} onClick={onClose}>
                {txt("Cerrar")}</button>
            </div>
          )}
          {action && action.taskId === taskId && action.status === "awaiting_review" && (
            <>
              <div className="v2-suggestion-card" style={{ cursor: "default", marginBottom: 12 }}>
                <div className="v2-suggestion-icon">!</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{action.title}</div>
                  <div style={{ fontSize: 11, color: "var(--v2-text-3)", marginTop: 2 }}>{action.kind}</div>
                </div>
              </div>
              <pre
                style={{
                  margin: 0,
                  padding: 10,
                  background: "var(--v2-bg-soft)",
                  border: "1px solid var(--v2-border)",
                  borderRadius: 10,
                  fontSize: 11,
                  lineHeight: 1.5,
                  maxHeight: 200,
                  overflow: "auto",
                  color: "var(--v2-text-2)",
                  fontFamily: "SFMono-Regular, Consolas, monospace",
                }}
              >
                {JSON.stringify(action.data, null, 2)}
              </pre>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
                <button className="v2-pill" disabled={busy} onClick={() => decide("deny")}>{txt("Denegar")}</button>
                <button className="v2-need-action-btn" disabled={busy} onClick={() => decide("approve")}>{txt("Aprobar")}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}