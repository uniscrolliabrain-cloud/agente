// Vista de laboratorio de Agntia World Studio (Lucas). ?tema=claro u oscuro; sin él, el del dispositivo.
import { useLayoutEffect } from "react";
import "../../../web/src/design-system/claro-v3.css";
import WorldStudioWorkspace from "../../../web/src/workspaces/world-studio-v1/WorldStudioWorkspace";

export default function WorldStudioPreview() {
  useLayoutEffect(() => {
    const asked = new URLSearchParams(location.search).get("tema"), root = document.documentElement, before = root.dataset.theme;
    root.dataset.theme = asked === "claro" ? "light" : asked === "oscuro" ? "dark" : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.dataset.agntiaVisual = "true";
    return () => { if (before) root.dataset.theme = before; else delete root.dataset.theme; delete root.dataset.agntiaVisual; };
  }, []);
  return <div style={{ position: "fixed", inset: 0, zIndex: 50 }}><WorldStudioWorkspace /></div>;
}
