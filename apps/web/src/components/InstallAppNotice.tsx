// Ofrece instalar AgntiaPro al abrir el espacio en un navegador compatible.
import { useState, useSyncExternalStore } from "react";
import { clearInstallOffer, installOffer, onInstallOfferChange } from "../lib/install-app";

// "Ahora no" se recuerda en este móvil: se puede instalar luego desde el menú del navegador.
const KEY = "agntia_instalar_no";
const said = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };

export default function InstallAppNotice() {
  const offer = useSyncExternalStore(onInstallOfferChange, installOffer);
  const [dismissed, dismiss] = useState(said);
  if (!offer || dismissed) return null;
  return (
    <div className="app-install-notice">
      <button type="button" onClick={() => {
        void offer.prompt().catch(() => undefined);
        clearInstallOffer();
      }}>Instalar aplicación</button>
      <button type="button" aria-label="Ocultar aviso de instalación" onClick={() => {
        try { localStorage.setItem(KEY, "1"); } catch { /* sin guardar, vale para esta visita */ }
        dismiss(true);
      }}>Ahora no</button>
    </div>
  );
}
