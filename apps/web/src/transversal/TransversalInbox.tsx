// TRANSVERSAL_V3 - lo que llega aunque hables con otro: encargos terminados y mensajes del equipo.
import { useCallback, useEffect, useState } from "react";
import { apiFetch, captureSession } from "../api/client";
import type { HumanMessage, TransversalDelivery } from "../../../../packages/domain/src/transversal";
import "../components/code-work/code-work.css";

interface Inbox { deliveries: (TransversalDelivery & { sourceName: string | null })[]; messages: (HumanMessage & { fromName: string | null })[] }
const EMPTY: Inbox = { deliveries: [], messages: [] };
const REFRESH_MS = 10_000;

export default function TransversalInbox() {
  const [inbox, setInbox] = useState<Inbox>(EMPTY);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(async () => {
    const session = captureSession();
    try { const next = await apiFetch<Inbox>("/api/transversal/inbox"); if (session.isCurrent()) { setInbox(next); setFailed(false); } }
    catch { if (session.isCurrent()) setFailed(true); }
  }, []);
  useEffect(() => {
    void refresh();
    const timer = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);
  const read = async (path: string) => { try { await apiFetch(path, { method: "POST" }); await refresh(); } catch { setFailed(true); } };
  const cards = [
    ...inbox.deliveries.map(d => ({ key: d.deliveryId, title: d.effectState === "failed" ? `${d.sourceName ?? "Un profesional"} no ha podido terminar` : `${d.sourceName ?? "Un profesional"} ha terminado tu encargo`, text: d.summary, path: `/api/transversal/deliveries/${encodeURIComponent(d.deliveryId)}/read` })),
    ...inbox.messages.map(m => ({ key: m.messageId, title: `Mensaje de ${m.fromName ?? "tu equipo"}`, text: m.text, path: `/api/transversal/messages/${encodeURIComponent(m.messageId)}/read` })),
  ];
  if (!cards.length && !failed) return null;
  return <section className="code-work-dock" aria-label="Entregas y mensajes" aria-live="polite">
    {cards.slice(0, 3).map(card => <article key={card.key} className="code-work-card">
      <header><b>{card.title}</b></header>
      <p className="code-work-last" style={{ whiteSpace: "pre-wrap", maxHeight: 180, overflow: "auto" }}>{card.text}</p>
      <div className="code-work-decision"><div><button type="button" onClick={() => void read(card.path)}>Visto</button></div></div>
    </article>)}
    {cards.length > 3 && <p className="code-work-meta">Y {cards.length - 3} más.</p>}
    {failed && <p className="code-work-error" role="status">No se han podido consultar las entregas pendientes.</p>}
  </section>;
}
