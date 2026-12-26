// Browser-only fixture. All API calls must be intercepted by the test.
import { createRoot } from "react-dom/client";
import TopBarV2 from "../../src/components/TopBarV2";
import "../../src/index.css";
import "../../src/design-system/claro-v3.css";
import { setSession } from "../../src/api/client";
if (import.meta.env.DEV && location.hostname === "127.0.0.1") {
  setSession({ token: "camera-test-session", mode: "live", tenantId: "test-company" });
  document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") === "dark" ? "dark" : "light";
  createRoot(document.getElementById("root")!).render(
    <div className="shell__main">
      <TopBarV2 status="ok" statusLabel="Conectado" onNewChat={() => {}} onOpenPalette={() => {}} onOpenSettings={() => {}} onOpenMenu={() => {}} inChat={false}/>
      <div className="v2-content"><h1 style={{ padding: 24 }}>Conocimiento</h1></div>
    </div>,
  );
}
