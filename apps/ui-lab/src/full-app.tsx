import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { demoUser } from "../../web/src/demo/fixtures";
import { DEMO_TOKEN } from "../../web/src/demo/tenant";
import "../../web/src/index.css";

// The independent demo origin alone seeds the synthetic session. Production
// exposes the same composition via its existing explicit demo login.
const RealApp = lazy(() => import("../../web/src/App"));
const LegalV1 = lazy(() => import("./legal/LegalV1"));
localStorage.setItem("agente_auth", JSON.stringify({ token: DEMO_TOKEN, mode: "sample" }));
localStorage.setItem("agente_user", JSON.stringify(demoUser));
const isLegal = /\/legal\/?$/.test(window.location.pathname);
createRoot(document.getElementById("root")!).render(
  <StrictMode><Suspense fallback={<div style={{ padding: 32 }}>Preparando la aplicación en modo demo…</div>}>
    {isLegal ? <LegalV1 /> : <RealApp />}
  </Suspense></StrictMode>,
);
