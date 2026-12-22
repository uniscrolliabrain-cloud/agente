// VISTA_VIVA_V1 - las oportunidades de la empresa: la misma vista que se abre en Apps y junto al chat.
import { useEffect, useState } from "react";
import type { ViewEnvelope } from "@agente/domain/view-envelope";
import { captureSession } from "../../api/client";
import { getWorkspaceView } from "../../api/workspaces";
import { ServedView } from "../../product/composition/ServedView";
import "./leads.css";

export default function LeadShelf({ query }: { query: string }) {
  const [session] = useState(captureSession);
  const [view, setView] = useState<ViewEnvelope | null>(null);
  const [failed, setFailed] = useState(false);
  const filter = query.trim().slice(0, 120);
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => {
      getWorkspaceView("cartera", "oportunidades", c.signal, filter).then(
        (v) => { if (!c.signal.aborted && session.isCurrent()) { setView(v); setFailed(false); } },
        () => { if (!c.signal.aborted) setFailed(true); });
    }, filter ? 250 : 0);
    return () => { clearTimeout(timer); c.abort(); };
  }, [session, filter]);
  return (
    <div className="cv-served">
      {failed ? <p role="alert">Ahora mismo no puedo leer tus oportunidades.</p>
        : view ? <ServedView view={view} /> : <p role="status">Buscando tus oportunidades…</p>}
    </div>
  );
}
