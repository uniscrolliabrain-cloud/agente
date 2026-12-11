// CONTEXTUAL_PANEL_V3 - recibe un ViewEnvelope, no un spec suelto.
import type { ViewEnvelope } from "@agente/domain/view-envelope";
import { X } from "lucide-react";
import ViewRenderer from "../view/ViewRenderer";
import { presentationSpec } from "../lib/view-presentation.ts";

interface Props {
  view: ViewEnvelope | null;
  loading?: boolean;
  error?: string | null;
  onClose?: () => void;
  onAction?: (itemId: string, actionId: string) => void;
}

export default function ContextualPanel({
  view,
  loading = false,
  error = null,
  onClose,
  onAction,
}: Props) {
  if (!view && !loading && !error) return null;

  const visibleSpec = view && presentationSpec(view, Boolean(onAction) && !loading && !error);
  return (
    <div className="panel-slide-in ctx-panel">
      <div className="ctx-panel__head">
        <div>
          <strong className="ctx-panel__title">{view?.permissions.canView ? view.spec.title : "Vista"}</strong>
          {view?.permissions.canView && <small className="ctx-panel__source">{view.source.provider}{view.freshness.stale ? " · Datos sin frescura verificada" : ""}</small>}
        </div>
        {onClose && (
          <button
            type="button"
            className="ctx-panel__close"
            onClick={onClose}
            aria-label="Cerrar panel"
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="ctx-panel__body" aria-busy={loading}>
        {loading && (
          <div className="ctx-panel__loading" role="status">
            Resolviendo vista...
          </div>
        )}
        {error && (
          <div className="ctx-panel__error" role="alert">
            {error}
          </div>
        )}
        {view && !view.permissions.canView ? (
          <div className="ctx-panel__empty">No tienes permiso para ver esta vista.</div>
        ) : visibleSpec && !loading && !error ? (
          <ViewRenderer key={view!.id + ":" + view!.generatedAt} spec={visibleSpec} onAction={(itemId, actionId) => {
            if (view?.permissions.canView && !view.freshness.stale && !loading && !error && view.permissions.canAct.includes(actionId)) onAction?.(itemId, actionId);
          }} />
        ) : !loading && !error ? (
          <div className="ctx-panel__empty">Escribe en el chat para que el sistema sirva una vista.</div>
        ) : null}
      </div>
    </div>
  );
}
