import { txt, datosDe } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import { captureSession, ApiError } from "../../api/client";
import { inspectOverview } from "../../product/observation/evidence";
import { readOverview, type ObservationOverview } from "../../api/observation";
import { WORKSPACE_CATALOG as catalogo } from "./workspace-registry";
const WORKSPACE_CATALOG = datosDe(catalogo);

// OBSERVATION_OVERVIEW_V1 - informe de entrada: hallazgos con evidencia, estado de
// fuentes, conexiones y los 30 espacios. Solo lectura y sin autoridad.
const WINDOWS: { id: "24h" | "7d" | "30d"; label: string }[] = [
  { id: "24h", label: "24 horas" }, { id: "7d", label: txt("7 días") }, { id: "30d", label: txt("30 días") },
];
const STATE_LABEL = { ok: txt("Sin señales"), attention: txt("Requiere atención"), degraded: txt("Lectura parcial"), "no-data": txt("Sin actividad") } as const;
const SEVERITY_LABEL = { critical: txt("Crítico"), warning: txt("Aviso"), info: txt("Información") } as const;
const SOURCE_LABEL: Record<string, string> = { census: txt("Censo cognitivo"), alerts: txt("Alertas"), exporters: txt("Exportadores") };
const SOURCE_STATE = { ok: txt("Disponible"), "no-data": txt("Sin datos"), unavailable: txt("No disponible"), forbidden: txt("No autorizado") } as const;
const CONNECTION_LABEL = { configured: txt("Configurado"), disabled: txt("Desactivado"), invalid: txt("Configuración inválida"), degraded: txt("Con problemas"), unknown: txt("Sin verificar") } as const;
const WORKSPACE_STATE = { ready: txt("Listo"), partial: txt("Parcial"), "no-source": txt("Sin fuente"), error: txt("No disponible") } as const;
const WORKSPACE_GROUPS = ["ready", "partial", "no-source"] as const;

function errorText(e: unknown) {
  return e instanceof ApiError ? (e.status === 403 ? txt("Solo para administradores de la empresa") : txt("No se pudo consultar el informe")) : txt("Informe no verificable");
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
        <h2>{data ? data.headline : txt("Informe de observabilidad")}</h2>
        {data && <small>{new Date(data.period.from).toLocaleString()} → {new Date(data.period.until).toLocaleString()}</small>}
      </header>
      <div className="ob-overview-controls">
        <label>{txt("Periodo")}{" "}<select value={window} onChange={(e) => setWindow(e.target.value as "24h" | "7d" | "30d")}>
          {WINDOWS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
        </select></label>
        <button className="ob-btn" disabled={busy} onClick={() => void load()}>{txt("Actualizar")}</button>
        {busy && <span role="status">{txt("Leyendo fuentes…")}</span>}
      </div>
      {data && <>
        <p><b>{txt("Estado:")}</b> {STATE_LABEL[data.state]}{txt(". Generado")}{" "}{new Date(data.generatedAt).toLocaleString()}{txt(". Lectura sin autoridad operativa; no ejecuta acciones.")}</p>
        <p><small>{txt("Si una fuente no responde se muestra como no disponible. «Sin actividad» no significa que todo funcione.")}</small></p>
      </>}
    </section>

    {error && <p className="ob-alert" role="alert">{error}</p>}
    {!busy && !data && !error && <p>{txt("Sin datos todavía.")}</p>}

    {data && <>
      <div className="ob-grid">
        <section className="ob-panel">
          <header><h2>{txt("Hallazgos")}</h2><small>{data.findings.length}{" "}{txt("en el periodo")}</small></header>
          <div className="ob-panel-body">
            {data.findings.length === 0 ? <p>{txt("No hay hallazgos en esta consulta.")}</p> : <ul className="ob-finding-list">
              {data.findings.map((f) => <li key={f.id} data-severity={f.severity}>
                <header><span className="ob-sev">{SEVERITY_LABEL[f.severity]}</span><b>{f.title}</b></header>
                <p>{f.summary}</p>
                <small>{txt("Evidencia:")}{" "}{f.evidence.metric} = {f.evidence.value ?? "—"}{" "}{txt("· umbral")}{" "}{f.evidence.threshold ?? "—"} · {f.evidence.ref}</small>
                <div><button className="ob-btn" onClick={() => onNavigate(f.next.workspace)}>{txt("Ver")}{" "}{f.next.label} →</button></div>
              </li>)}
            </ul>}
          </div>
        </section>

        <section className="ob-panel">
          <header><h2>{txt("Conexiones y fuentes")}</h2><small>{txt("Estado real, sin secretos")}</small></header>
          <div className="ob-panel-body">
            <ul className="ob-conn-list">
              {data.connections.map((c) => <li key={c.id} data-state={c.state}>
                <div><b>{c.label}</b><small>{CONNECTION_LABEL[c.state]}</small></div>
                <p>{c.detail}</p>
                {c.url && <a className="ob-btn" href={c.url} target="_blank" rel="noreferrer">{txt("Abrir")}{" "}{c.label}</a>}
              </li>)}
            </ul>
            <h3>{txt("Fuentes")}</h3>
            <ul className="ob-source-list">
              {data.sources.map((s) => <li key={s.id} data-state={s.state}>
                <b>{SOURCE_LABEL[s.id] ?? s.id}</b>
                <span>{SOURCE_STATE[s.state]}</span>
                <small>{s.observedAt ? new Date(s.observedAt).toLocaleString() : txt("sin hora")}</small>
              </li>)}
            </ul>
          </div>
        </section>
      </div>

      <section className="ob-panel">
        <header><h2>{txt("Los 30 espacios")}</h2><small>{txt("Fuente declarada de cada uno")}</small></header>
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
