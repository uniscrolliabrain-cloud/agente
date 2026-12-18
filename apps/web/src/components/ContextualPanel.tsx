// CONTEXTUAL_PANEL_V3 - recibe un ViewEnvelope, no un spec suelto.
import type { ViewEnvelope } from "@agente/domain/view-envelope";
import { X } from "lucide-react";
import { ServedView } from "../product/composition/ServedView";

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

  return (
    <div className="panel-slide-in ctx-panel">
      <div className="ctx-panel__head">
        <div>
          <strong className="ctx-panel__title">{view?.permissions.canView ? view.spec.title : "Vista"}</strong>
          {view?.permissions.canView && <small className="ctx-panel__source">{view.freshness.stale ? "Datos sin actualización confirmada" : "Vista contextual"}</small>}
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
            No se pudo consultar la vista.
          </div>
        )}
        {view && !view.permissions.canView ? (
          <div className="ctx-panel__empty">No tienes permiso para ver esta vista.</div>
        ) : view && !loading && !error ? (
          <ServedView view={view} onAction={onAction} />
        ) : !loading && !error ? (
          <div className="ctx-panel__empty">Escribe en el chat para que el sistema sirva una vista.</div>
        ) : null}
      </div>
    </div>
  );
}
