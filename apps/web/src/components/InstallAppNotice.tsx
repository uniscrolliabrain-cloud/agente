// Ofrece instalar AgntiaPro al abrir el espacio desde el navegador del móvil.
import { X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { idioma, txt } from "../i18n";
import { askInstall, canDownloadApp, canOfferInstall, onInstallOfferChange, postponeInstall } from "../lib/install-app";

/** `descargar`: en El Mundo, barra de arriba que lleva a /descargar y se cierra con una X. */
export default function InstallAppNotice({ onSteps, descargar = false }: { onSteps?: () => void; descargar?: boolean }) {
  const offered = useSyncExternalStore(onInstallOfferChange, descargar ? canDownloadApp : canOfferInstall);
  const [closed, close] = useState(false);
  if (!offered || closed) return null;
  if (descargar)
    return (
      <div className="app-install-notice app-install-notice--bar" role="region" aria-label={txt("Descargar la app")}>
        <button type="button" onClick={() => { window.location.assign(idioma() === "fr" ? "/descargar?l=fr" : "/descargar"); }}>{txt("Descargar la app")}</button>
        <button type="button" className="app-install-notice-x" aria-label={txt("Cerrar aviso de descarga")} onClick={() => { postponeInstall(); close(true); }}><X size={18} aria-hidden="true" /></button>
      </div>
    );
  return (
    <div className="app-install-notice">
      <button type="button" onClick={() => { close(true); if (!askInstall()) onSteps?.(); }}>{txt("Instalar aplicación")}</button>
      <button type="button" aria-label={txt("Ocultar aviso de instalación")} onClick={() => { postponeInstall(); close(true); }}>{txt("Ahora no")}</button>
    </div>
  );
}
