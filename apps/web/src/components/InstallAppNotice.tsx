// Ofrece instalar AgntiaPro al abrir el espacio desde el navegador del móvil.
import { useState, useSyncExternalStore } from "react";
import { askInstall, canOfferInstall, onInstallOfferChange, postponeInstall } from "../lib/install-app";

export default function InstallAppNotice({ onSteps }: { onSteps: () => void }) {
  const offered = useSyncExternalStore(onInstallOfferChange, canOfferInstall);
  const [closed, close] = useState(false);
  if (!offered || closed) return null;
  return (
    <div className="app-install-notice">
      <button type="button" onClick={() => { close(true); if (!askInstall()) onSteps(); }}>Instalar aplicación</button>
      <button type="button" aria-label="Ocultar aviso de instalación" onClick={() => { postponeInstall(); close(true); }}>Ahora no</button>
    </div>
  );
}
