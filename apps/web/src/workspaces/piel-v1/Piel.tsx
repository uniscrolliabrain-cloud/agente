// PANTALLAS_V1 - piezas comunes de las pantallas con la piel de la marca: ola, cabecera, foto y hoja inferior.
import { txt } from "../../i18n";
import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Feather, X } from "lucide-react";
import { useAppBridge } from "../../lib/app-bridge";
import { useHueco, useVuelve } from "../../lib/pulgar-sitio";
import { useSheet } from "../agenda-v1/useSheet";
import { PEOPLE } from "../agenda-v1/model";
import "./piel.css";

export type Saving = "guardado" | "guardando" | "sin_guardar";
const SAID: Record<Saving, string> = { guardado: txt("Guardado"), guardando: txt("Guardando"), sin_guardar: txt("Sin guardar") };

export function Pantalla({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`pz-root ${className}`}>
      <svg className="pz-wave" viewBox="0 0 390 230" preserveAspectRatio="none" aria-hidden="true">
        <path d="M90 0C150 74 214 30 268 82S346 176 390 160V0Z" /><path d="M190 0c22 58 78 52 116 104s56 122 84 118V0Z" />
      </svg>
      {children}
    </div>
  );
}
export function Cabecera({ title, eyebrow, star, saving, onBack, action }: { title: ReactNode; eyebrow?: string; star?: boolean; saving?: Saving; onBack: () => void; action: ReactNode }) {
  const bridge = useAppBridge(), abajo = useHueco("acciones");
  // PULGAR_V1 - en el móvil volver y los botones de la pantalla están abajo; la flecha sigue aquí, sin verse, para el «Atrás» del teléfono.
  useVuelve(onBack);
  const dot = saving && <span className="pz-dot" data-state={saving} role="status" aria-label={SAID[saving]} title={SAID[saving]} />;
  return (
    <header className="pz-head" data-pulgar={abajo ? "" : undefined} data-long={eyebrow || (star && typeof title === "string" && title.length > 9) ? true : undefined} data-tight={star && typeof title === "string" && title.split(" ").some((w) => w.length > 12) || undefined}>
      <button type="button" className="pz-round pz-back" onClick={onBack} aria-label={txt("Volver")}><ArrowLeft size={21} /></button>
      <div>
        <h1>{title}{star && <span className="pz-star" aria-hidden="true">✳</span>}{!eyebrow && dot}</h1>
        {eyebrow && <p>{eyebrow}{dot}</p>}
      </div>
      {star && bridge && !abajo && <button type="button" className="pz-round" onClick={() => bridge.go("elia")} aria-label={txt("Preguntar a Elia")} title={txt("Preguntar a Elia")}><Feather size={19} /></button>}
      {abajo ? action && createPortal(action, abajo) : action}
    </header>
  );
}
/** Foto de verdad si la hay; si no, la inicial sobre lila. */
export function Foto({ agent, name, size = 36 }: { agent?: string | undefined; name: string; size?: number }) {
  const photo = PEOPLE.find((p) => p.id === agent)?.photo;
  return <span className="pz-face" style={{ width: size, height: size, fontSize: size * .42 }} aria-hidden="true">{photo ? <img src={`/equipo/${photo}.webp`} alt="" /> : (name.trim()[0] ?? "·").toUpperCase()}</span>;
}
export function Hoja({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useSheet(panel, onClose);
  // Fuera de la pantalla: así queda por encima de la barra inferior.
  return createPortal(
    <div className="pz-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pz-sheet" ref={panel} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header><h2>{title}</h2><button type="button" className="pz-round" onClick={onClose} aria-label={txt("Cerrar")}><X size={20} /></button></header>
        {children}
      </div>
    </div>, document.body);
}
