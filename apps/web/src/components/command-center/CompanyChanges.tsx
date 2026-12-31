// EMPRESA_VIVA_V1 - lo último que se ha guardado en proyectos, documentos y oportunidades.
import { useEffect, useState } from "react";
import { local, txt } from "../../i18n";
import { Clock } from "lucide-react";
import { apiFetch, captureSession, isRealSession } from "../../api/client";
import { listLeads } from "../../api/leads";
import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { useAppBridge } from "../../lib/app-bridge";
import { validatePortfolioPage } from "../../workspaces/cartera-v1/live-portfolio-model";
import { validateDocumentPage } from "../../workspaces/documents-explorer/live-document-model";
import { SectionHeader } from "../../workspaces/command-center-editorial/components/EditorialStates";
import { latestChanges, type Change } from "./company-changes";

const when = (iso: string) => new Date(iso).toLocaleString(local(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function CompanyChanges() {
  const [session] = useState(captureSession);
  const [changes, setChanges] = useState<Change[]>([]);
  const bridge = useAppBridge();
  const tenant = session.session?.tenantId, live = Boolean(tenant) && isRealSession(session.session);
  const load = async (signal?: AbortSignal) => {
    if (!live || !tenant) return;
    const [projects, documents, leads] = await Promise.allSettled([
      apiFetch<unknown>("/api/portfolio/projects", { signal }).then((r) => validatePortfolioPage(r, tenant).items),
      apiFetch<unknown>("/api/documents", { signal }).then((r) => validateDocumentPage(r, tenant).items),
      listLeads(signal),
    ]);
    if (signal?.aborted || !session.isCurrent()) return;
    const read = <T,>(r: PromiseSettledResult<T[]>) => (r.status === "fulfilled" ? r.value : []);
    setChanges(latestChanges({ projects: read(projects), documents: read(documents), leads: read(leads) }));
  };
  useEffect(() => { const c = new AbortController(); void load(c.signal); return () => c.abort(); }, [session]); // eslint-disable-line react-hooks/exhaustive-deps
  useLiveRefresh(() => load());
  if (!changes.length || !bridge) return null;
  return (
    <section className="cce-section" aria-labelledby="cce-changes-title">
      <SectionHeader id="cce-changes-title" icon={<Clock size={17} aria-hidden="true" />} title={txt("Novedades de la empresa")} sub={txt("Proyectos, documentos y oportunidades")} />
      <ul className="cce-list">{changes.map((c) => (
        <li key={`${c.view}:${c.id}`}><button type="button" className="cce-row" onClick={() => bridge.go(c.view, c.target)}>
          <span className="cce-row-time">{when(c.at)}</span>
          <span className="cce-row-body"><span className="cce-row-title">{c.title}</span><span className="cce-row-meta">{c.kind}</span></span>
        </button></li>))}</ul>
    </section>
  );
}
