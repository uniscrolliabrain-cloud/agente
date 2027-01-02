import React, { lazy } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { cargaIdioma } from "./i18n";
import { dismissBoot } from "./design-system/motion-boot";
import { registerInstallation } from "./lib/install-app";
import { keepFresh } from "./lib/fresh-version";

const App = lazy(() => import("./App"));
const LegalV1 = lazy(() => import("./components/legal/LegalV1"));
const Portal = lazy(() => import("./portal/Portal"));
const ObserverApp = lazy(() => import("./observer/ObserverApp"));

// PUBLIC_ROUTES_V1 - la página legal es pública y se sirve desde el mismo build
// del panel. Las rutas antiguas .html conservan su destino mediante un redirect
// en cliente; el servidor solo necesita devolver index.html para /legal.
const LEGACY_LEGAL: Record<string, string> = {
  "/aviso-legal.html": "aviso-legal",
  "/privacidad.html": "privacidad",
  "/terminos.html": "terminos",
  "/cookies.html": "cookies",
  "/transparencia-ia.html": "transparencia-ia",
  "/confianza.html": "confianza-seguridad",
};

const rawPath = window.location.pathname.replace(/\/+$/, "") || "/";
const legacy = LEGACY_LEGAL[rawPath];
if (legacy) {
  window.history.replaceState(null, "", `/legal#${legacy}`);
}
const isLegal = rawPath === "/legal" || Boolean(legacy);
const isPortal = rawPath === "/portal"; // la página de un cliente
const isObserver = rawPath === "/" && new URLSearchParams(window.location.search).get("observer")==="1";

// La apertura de marca es del espacio de trabajo; las páginas sueltas entran directas.
if (isLegal || isPortal || isObserver) dismissBoot({ immediate: true });

if (import.meta.env.PROD && !isLegal && !isPortal && !isObserver) {
  keepFresh();
  registerInstallation();
}

// Lo que lee un cliente (legal y portal) está en español.
void cargaIdioma(isLegal || isPortal ? "es" : undefined).then(() => ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <React.Suspense fallback={<div style={{ padding: 32 }}>Preparando la aplicación…</div>}>
      {isLegal ? <LegalV1 /> : isPortal ? <Portal /> : isObserver ? <ObserverApp /> : <App />}
    </React.Suspense>
  </React.StrictMode>
));
