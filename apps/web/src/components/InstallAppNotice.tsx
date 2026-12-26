// Ofrece instalar AgntiaPro al abrir el espacio en un navegador compatible.
import { useState, useSyncExternalStore } from "react";
import { clearInstallOffer, installOffer, onInstallOfferChange } from "../lib/install-app";

export default function InstallAppNotice() {
  const offer = useSyncExternalStore(onInstallOfferChange, installOffer);
  const [dismissed, dismiss] = useState(false);
  if (!offer || dismissed) return null;
  return (
    <div className="app-install-notice">
      <button type="button" className="v2-pill" onClick={() => {
        void offer.prompt().catch(() => undefined);
        clearInstallOffer();
      }}>Instalar aplicación</button>
      <button type="button" className="v2-pill" aria-label="Ocultar aviso de instalación" onClick={() => dismiss(true)}>Ahora no</button>
    </div>
  );
}
