// CONNECTED_SPACES_V1 - estado honesto de un espacio sin capa de datos real en
// una sesion real: no se muestran datos de ejemplo mezclados con la empresa.
import InkTitle from "./InkTitle";
import { txt } from "../i18n";
import { X } from "lucide-react";
import { BrandMark } from "./BrandMark";

export function SpaceNotConnected({
  name,
  tenantLabel,
  onClose,
  overlay = false,
}: {
  name: string;
  tenantLabel?: string | null;
  onClose?: () => void;
  overlay?: boolean;
}) {
  return (
    <section className={overlay ? "snc snc--overlay" : "snc"} role="region" aria-label={name}>
      {onClose && (
        <button type="button" className="snc-close" onClick={onClose} aria-label={txt("Cerrar")}>
          <X size={18} aria-hidden="true" />
        </button>
      )}
      <div className="snc-body">
        <BrandMark size={56} />
        <h1><InkTitle>{name}</InkTitle></h1>
        <p className="snc-state">{txt("Todavía no conectado")}</p>
        <p className="snc-copy">
          {tenantLabel ? txt("Este espacio aún no lee los datos reales de {empresa}. No mostramos datos de ejemplo en una empresa real; lo verás aquí en cuanto esté conectado.", { empresa: tenantLabel }) : txt("Este espacio aún no lee los datos reales de tu empresa. No mostramos datos de ejemplo en una empresa real; lo verás aquí en cuanto esté conectado.")}</p>
      </div>
    </section>
  );
}
