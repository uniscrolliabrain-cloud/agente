// COMUNICACION_V1 - piezas pequeñas: caras, hojas y avisos. Las caras del equipo son las de la Agenda.
import { useRef, type ReactNode } from "react";
import { txt } from "../../i18n";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { MailBox, MailHome } from "../../api/correo";
import { professionalOf, type Person } from "../agenda-v1/model";
import { Face } from "../agenda-v1/Task";
import { useSheet } from "../agenda-v1/useSheet";
import { initials as short, toneOf } from "./model";
import "../agenda-v1/agenda.css";

/** Quién hay detrás de una dirección de la empresa. */
export function teammate(home: MailHome | null, email: string): Person | undefined {
  const agent = home?.agents.find((a) => `${a.direccion}@${home.domain}` === email.toLowerCase());
  return agent ? professionalOf(agent.id) : undefined;
}
const Letters = ({ text, tone, size }: { text: string; tone: string; size: number }) => <span className="ag-face" aria-hidden="true" style={{ width: size, height: size, ["--tone" as string]: tone, fontSize: size * (text.length > 1 ? 0.33 : 0.4) }}>{text}</span>;
export function Avatar({ name, email, home, size = 48 }: { name: string; email: string; home: MailHome | null; size?: number }) {
  const mate = teammate(home, email);
  return mate ? <Face size={size} person={mate} /> : <Letters text={short(name || email)} tone={toneOf(email || name)} size={size} />;
}
export function BoxFace({ box, size = 48 }: { box: MailBox; size?: number }) {
  const mate = box.agent ? professionalOf(box.agent) : undefined;
  return mate ? <Face size={size} person={mate} /> : <Letters text={short(box.name)} tone={toneOf(box.id)} size={size} />;
}
export function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  useSheet(panel, onClose);
  return createPortal(
    <div className="ag-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} className="ag-sheet co-sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header><h2>{title}</h2><button type="button" className="ag-x" aria-label={txt("Cerrar")} onClick={onClose}><X size={19} /></button></header>
        {children}
      </div>
    </div>, document.body);
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) { return <div className="co-empty"><h2>{title}</h2>{children}</div>; }
export const message = (e: unknown) => (e instanceof Error && e.message ? e.message : txt("No se ha podido completar."));
