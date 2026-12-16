import { useEffect, useState } from "react";
import { apiFetch } from "../../../api/client";

interface Campaign { id: string; name: string; objective: string; branch: string; state: string; baseline: string }
interface Macroturn { id: string; ordinal: number; objective: string; expectedHead: string; taskIds: string[] }

export function GovernedCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selected, setSelected] = useState("");
  const [turns, setTurns] = useState<Macroturn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<Campaign[]>("/api/agent/code-campaigns", { signal: controller.signal }).then(rows => {
      if (!controller.signal.aborted) { setCampaigns(rows); setLoading(false); }
    }).catch(() => { if (!controller.signal.aborted) { setError("No se pudieron consultar las campañas."); setLoading(false); } });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    setTurns([]);
    if (!selected) return;
    const controller = new AbortController();
    void apiFetch<Macroturn[]>(`/api/agent/code-campaigns/${encodeURIComponent(selected)}/macroturns`, { signal: controller.signal }).then(rows => {
      if (!controller.signal.aborted) setTurns(rows);
    }).catch(() => { if (!controller.signal.aborted) setError("No se pudieron consultar los macroturnos."); });
    return () => controller.abort();
  }, [selected]);
  return <section aria-label="Campañas de código" style={{padding:24, overflow:"auto"}}>
    <h2>Campañas y macroturnos</h2>
    {loading && <p role="status">Cargando campañas…</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && !campaigns.length && <p>No hay campañas registradas.</p>}
    {campaigns.map(c => <article key={c.id} className="agcode-card">
      <button type="button" aria-expanded={selected === c.id} onClick={() => {setError(""); setSelected(selected === c.id ? "" : c.id);}}>{c.name} · {c.state}</button>
      <p>{c.objective}</p><small>{c.branch} · {c.baseline.slice(0,8)}</small>
      {selected === c.id && <div>{turns.map(t => <article key={t.id}>
        <strong>MT{String(t.ordinal).padStart(2,"0")}</strong><p>{t.objective}</p>
        <small>{t.expectedHead.slice(0,8)} · {t.taskIds.length} tareas vinculadas</small>
      </article>)}</div>}
    </article>)}
  </section>;
}
