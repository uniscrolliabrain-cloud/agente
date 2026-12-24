import { useEffect, useRef, useState } from "react";
import { captureSession, ApiError } from "../../api/client";
import { inspectOverview } from "../../product/observation/evidence";
import { readOverview, type ObservationOverview } from "../../api/observation";
import { WORKSPACE_CATALOG } from "./workspace-registry";

// OBSERVATION_OVERVIEW_V1 - informe de entrada: hallazgos con evidencia, estado de
// fuentes, conexiones y los 30 espacios. Solo lectura y sin autoridad.
const WINDOWS: { id: "24h" | "7d" | "30d"; label: string }[] = [
  { id: "24h", label: "24 horas" }, { id: "7d", label: "7 días" }, { id: "30d", label: "30 días" },
];
const STATE_LABEL = { ok: "Sin señales", attention: "Requiere atención", degraded: "Lectura parcial", "no-data": "Sin actividad" } as const;
const SEVERITY_LABEL = { critical: "Crítico", warning: "Aviso", info: "Información" } as const;
const SOURCE_LABEL: Record<string, string> = { census: "Censo cognitivo", alerts: "Alertas", exporters: "Exportadores" };
const SOURCE_STATE = { ok: "Disponible", "no-data": "Sin datos", unavailable: "No disponible", forbidden: "No autorizado" } as const;
const CONNECTION_LABEL = { configured: "Configurado", disabled: "Desactivado", invalid: "Configuración inválida", degraded: "Con problemas", unknown: "Sin verificar" } as const;
const WORKSPACE_STATE = { ready: "Listo", partial: "Parcial", "no-source": "Sin fuente", error: "No disponible" } as const;
const WORKSPACE_GROUPS = ["ready", "partial", "no-source"] as const;

function errorText(e: unknown) {
  return e instanceof ApiError ? (e.status === 403 ? "Solo para administradores de la empresa" : "No se pudo consultar el informe") : "Informe no verificable";
}

export default function OverviewPanel({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [window, setWindow] = useState<"24h" | "7d" | "30d">("7d");
  const [data, setData] = useState<ObservationOverview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);

  const load = async () => {
    pending.current?.abort();
    const s = captureSession(), c = new AbortController();
    pending.current = c; setBusy(true); setError(""); setData(null);
    try {
      const raw = await readOverview(window, c.signal);
      if (!c.signal.aborted && s.isCurrent() && s.session?.tenantId) setData(inspectOverview(raw, s.session.tenantId));
    } catch (e) {
      if (!c.signal.aborted && s.isCurrent()) setError(errorText(e));
    } finally {
      if (pending.current === c) { pending.current = null; setBusy(false); }
    }
  };
  useEffect(() => {
    void load();
    return () => { pending.current?.abort(); };
  }, [window]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div className="ob-overview">
    <section className="ob-panel ob-banner" data-state={data?.state ?? "loading"}>
      <header>
        <h2>{data ? data.headline : "Informe de observabilidad"}</h2>
        {data && <small>{new Date(data.period.from).toLocaleString()} → {new Date(data.period.until).toLocaleString()}</small>}
      </header>
      <div className="ob-overview-controls">
        <label>Periodo <select value={window} onChange={(e) => setWindow(e.target.value as "24h" | "7d" | "30d")}>
          {WINDOWS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
        </select></label>
        <button className="ob-btn" disabled={busy} onClick={() => void load()}>Actualizar</button>
        {busy && <span role="status">Leyendo fuentes…</span>}
      </div>
      {data && <>
        <p><b>Estado:</b> {STATE_LABEL[data.state]}. Generado {new Date(data.generatedAt).toLocaleString()}. Lectura sin autoridad operativa; no ejecuta acciones.</p>
        <p><small>Si una fuente no responde se muestra como no disponible. «Sin actividad» no significa que todo funcione.</small></p>
      </>}
    </section>

    {error && <p className="ob-alert" role="alert">{error}</p>}
    {!busy && !data && !error && <p>Sin datos todavía.</p>}

    {data && <>
      <div className="ob-grid">
        <section className="ob-panel">
          <header><h2>Hallazgos</h2><small>{data.findings.length} en el periodo</small></header>
          <div className="ob-panel-body">
            {data.findings.length === 0 ? <p>No hay hallazgos en esta consulta.</p> : <ul className="ob-finding-list">
              {data.findings.map((f) => <li key={f.id} data-severity={f.severity}>
                <header><span className="ob-sev">{SEVERITY_LABEL[f.severity]}</span><b>{f.title}</b></header>
                <p>{f.summary}</p>
                <small>Evidencia: {f.evidence.metric} = {f.evidence.value ?? "—"} · umbral {f.evidence.threshold ?? "—"} · {f.evidence.ref}</small>
                <div><button className="ob-btn" onClick={() => onNavigate(f.next.workspace)}>Ver {f.next.label} →</button></div>
              </li>)}
            </ul>}
          </div>
        </section>

        <section className="ob-panel">
          <header><h2>Conexiones y fuentes</h2><small>Estado real, sin secretos</small></header>
          <div className="ob-panel-body">
            <ul className="ob-conn-list">
              {data.connections.map((c) => <li key={c.id} data-state={c.state}>
                <div><b>{c.label}</b><small>{CONNECTION_LABEL[c.state]}</small></div>
                <p>{c.detail}</p>
                {c.url && <a className="ob-btn" href={c.url} target="_blank" rel="noreferrer">Abrir {c.label}</a>}
              </li>)}
            </ul>
            <h3>Fuentes</h3>
            <ul className="ob-source-list">
              {data.sources.map((s) => <li key={s.id} data-state={s.state}>
                <b>{SOURCE_LABEL[s.id] ?? s.id}</b>
                <span>{SOURCE_STATE[s.state]}</span>
                <small>{s.observedAt ? new Date(s.observedAt).toLocaleString() : "sin hora"}</small>
              </li>)}
            </ul>
          </div>
        </section>
      </div>

      <section className="ob-panel">
        <header><h2>Los 30 espacios</h2><small>Fuente declarada de cada uno</small></header>
        <div className="ob-panel-body">
          {WORKSPACE_GROUPS.map((group) => {
            const list = data.workspaces.filter((w) => w.state === group);
            if (!list.length) return null;
            return <div key={group} className="ob-ws-group">
              <h3>{WORKSPACE_STATE[group]} · {list.length}</h3>
              <div className="ob-ws-grid">
                {list.map((w) => <button key={w.id} className="ob-ws-btn" data-state={w.state} onClick={() => onNavigate(w.id)}>
                  <b>{WORKSPACE_CATALOG[w.id]?.label ?? w.label}</b>
                  <small>{WORKSPACE_STATE[w.state]}{w.source ? ` · ${w.source}` : ""}</small>
                </button>)}
              </div>
            </div>;
          })}
        </div>
      </section>
    </>}
  </div>;
}
