// VISTA_VIVA_V1 - la vista que se ha pedido en el chat, dentro de la propia conversación.
import { X } from "lucide-react";
import { ServedView } from "../../product/composition/ServedView";
import { useAppBridge } from "../../lib/app-bridge";
import "./chat-served-view.css";

export function ChatServedView() {
  const served = useAppBridge()?.served;
  if (!served || (!served.view && !served.loading && !served.error)) return null;
  return (
    <section className="cux-served" aria-label="Lo que has pedido ver" aria-busy={served.loading}>
      <button type="button" className="cux-served-close" onClick={served.close} aria-label="Cerrar lo que has pedido ver"><X size={18} aria-hidden="true" /></button>
      {served.view ? <ServedView view={served.view} />
        : served.error ? <p role="alert">Ahora mismo no puedo enseñártelo. Vuelve a pedirlo en un momento.</p>
        : <p role="status">Buscándolo…</p>}
    </section>
  );
}
