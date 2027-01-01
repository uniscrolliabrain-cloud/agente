// Piezas compartidas del Centro de Mando editorial.
// Solo presentación: reciben datos y callbacks ya resueltos por la vista.
import { txt } from "../../../i18n";
import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, Sparkles, X } from "lucide-react";

export function SectionHeader({
  id,
  icon,
  title,
  sub,
  aside,
}: {
  id: string;
  icon?: ReactNode;
  title: string;
  sub?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="cce-legacy-section-head">
      <h2 className="cce-legacy-section-title" id={id}>
        {icon}
        {title}
      </h2>
      {aside ?? (sub ? <p className="cce-legacy-section-sub">{sub}</p> : null)}
    </div>
  );
}

export function Notice({ text, onClose }: { text: string; onClose: () => void }) {
  return (
    <div className="cce-legacy-notice" role="status">
      <CheckCircle2 size={16} aria-hidden="true" />
      <span>{text}</span>
      <button type="button" className="cce-legacy-icon-btn" onClick={onClose} aria-label={txt("Cerrar aviso")}>
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

export function SampleBanner({
  tenantName,
  demoSession,
  showingSample,
  onToggle,
}: {
  tenantName: string;
  demoSession: boolean;
  showingSample: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="cce-legacy-sample" role="status">
      <Sparkles size={15} aria-hidden="true" />
      <p>
        <b>{txt("Datos de ejemplo.")}</b>{" "}
        {demoSession
          ? txt("Tenant demo · Interfaz.")
          : txt("Todavía no hay actividad en {tenantname}.", { tenantname: tenantName })}{" "}
        {txt("Así se verá el centro de mando cuando los agentes empiecen a trabajar.")}
      </p>
      <button type="button" className="cce-legacy-btn cce-legacy-btn--small" onClick={onToggle}>
        {showingSample ? txt("Ver datos reales") : txt("Ver ejemplo")}
      </button>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="cce-legacy-error" role="alert">
      <p style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <AlertTriangle size={16} aria-hidden="true" />
        {message}
      </p>
      <button type="button" className="cce-legacy-btn cce-legacy-btn--primary" onClick={onRetry}>
        <RefreshCw size={14} aria-hidden="true" />{" "}{txt("Reintentar")}
      </button>
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="cce-legacy-skeleton" aria-busy="true" aria-live="polite">
      <span className="cce-legacy-visually-hidden">
        <Loader2 size={12} aria-hidden="true" />{" "}{txt("Cargando la empresa…")}
      </span>
      <div className="cce-legacy-skeleton-bar cce-legacy-skeleton-title" />
      <div className="cce-legacy-skeleton-bar cce-legacy-skeleton-line" />
      <div className="cce-legacy-skeleton-bar cce-legacy-skeleton-block" />
      <div className="cce-legacy-skeleton-grid">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="cce-legacy-skeleton-bar cce-legacy-skeleton-block" style={{ height: 78 }} />
        ))}
      </div>
      <div className="cce-legacy-skeleton-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        {[0, 1, 2].map((index) => (
          <div key={index} className="cce-legacy-skeleton-bar cce-legacy-skeleton-block" style={{ height: 132 }} />
        ))}
      </div>
      <div className="cce-legacy-skeleton-bar cce-legacy-skeleton-block" style={{ height: 190 }} />
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <div className="cce-legacy-empty">{children}</div>;
}
