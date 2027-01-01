import { txt } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import { captureSession, ApiError } from "../../api/client";
import { inspectTrace } from "../../product/observation/evidence";
import { listTurns, readTurn, type TurnSummary, type TurnTrace } from "../../api/observation";

// OBSERVATION_CONTEXT_V1 - metadatos del contexto que vio el modelo: carriles,
// tokens, segmentos y contexto transversal del turno. Nunca texto de conversacion.
function kvSummary(record: Record<string, unknown>) {
  return Object.entries(record).map(([k, v]) => `${k}: ${typeof v === "object" && v !== null ? JSON.stringify(v) : String(v)}`).join(" · ");
}
const errorText = (e: unknown) => e instanceof ApiError
  ? (e.status === 403 ? txt("Solo para administradores de la empresa") : e.status === 404 ? txt("Turno no encontrado en esta empresa") : txt("No se pudo consultar el contexto"))
  : txt("Contexto no verificable");

export default function ContextPanel() {
  const [turns, setTurns] = useState<TurnSummary[]>([]);
  const [trace, setTrace] = useState<TurnTrace | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  const guard = async (label: string, fn: (signal: AbortSignal) => Promise<void>) => {
    pending.current?.abort();
    const s = captureSession(), c = new AbortController();
    pending.current = c; setBusy(label); setError("");
    try { await fn(c.signal); }
    catch (e) { if (!c.signal.aborted && s.isCurrent()) setError(errorText(e)); }
    finally { if (pending.current === c) { pending.current = null; setBusy(""); } }
  };
  const refresh = () => { setTrace(null); return guard(txt("Cargando turnos…"), async (signal) => {
    const s = captureSession(); const list = await listTurns(signal);
    if (!signal.aborted && s.isCurrent()) setTurns(list);
  }); };
  useEffect(() => { void refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel">
    <header><h2>{txt("Contexto y snapshots")}</h2><small>{txt("Metadatos, nunca texto del chat")}</small></header>
    <div className="ob-panel-body">
      <p>{txt("Lo que vio el modelo en cada turno: carril, bytes, mensajes, segmentos de contexto y contexto transversal (dónde estabas, método, fuentes y lo omitido).")}</p>
      <button className="ob-btn" disabled={!!busy} onClick={() => void refresh()}>{txt("Actualizar turnos")}</button>
      {busy && <p role="status">{busy}</p>}{error && <p role="alert">{error}</p>}
      {turns.length ? <table className="ob-table"><tbody>{turns.map((t) => <tr key={t.inputEventId}>
        <td>{new Date(t.at).toLocaleString()}<br/><small>{t.persona ?? txt("sin persona")} · {t.state ?? txt("sin run")}</small></td>
        <td><button className="ob-btn" disabled={!!busy} onClick={() => { setTrace(null); void guard(txt("Consultando contexto…"), async (signal) => {
          const s = captureSession(); const raw = await readTurn(t.inputEventId, signal);
          if (!signal.aborted && s.isCurrent() && s.session?.tenantId) setTrace(inspectTrace(raw, s.session.tenantId, t.inputEventId));
        }); }}>{txt("Ver contexto")}</button></td></tr>)}</tbody></table> : !busy && <p>{txt("Aún no hay turnos registrados en esta empresa.")}</p>}
      {trace && <article className="ob-report">
        <header><b>{txt("Turno")}{" "}{trace.inputEventId.slice(0, 16)}</b> · {trace.durationMs}{" "}{txt("ms")}{" "}<button className="ob-btn" onClick={() => setTrace(null)}>{txt("Cerrar")}</button></header>
        {(trace.prompts ?? []).length === 0 ? <p>{txt("Este turno no tiene sobres de contexto registrados.")}</p> : (trace.prompts ?? []).map((p, i) => <div key={i}>
          <h4>{p.lane} · {p.tokens}{" "}{txt("bytes de prompt +")}{" "}{p.messageTokens}{" "}{txt("de mensajes ·")}{" "}{p.messages}{" "}{txt("mensajes")}</h4>
          <small>{txt("Huella")}{" "}{p.digest}{p.snapshotId ? ` · snapshot ${p.snapshotId}` : ""}</small>
          {p.segments.length > 0 && <p><small>{txt("Contexto:")}{" "}{p.segments.map((x) => `${x.id} rev ${x.revision} (${x.tokens})`).join(" · ")}</small></p>}
          {p.turnContext && <table className="ob-table"><tbody>
            <tr><td>{txt("Dónde estabas")}</td><td>{p.turnContext.location ? kvSummary(p.turnContext.location) : "—"}</td></tr>
            <tr><td>{txt("Método aplicado")}</td><td>{p.turnContext.method ? `${String(p.turnContext.method.methodId)} rev ${String(p.turnContext.method.revision)} · doc ${String(p.turnContext.method.documentId)} rev ${String(p.turnContext.method.sourceRevision)}` : "ninguno"}</td></tr>
            <tr><td>{txt("Fuentes citadas")}</td><td>{p.turnContext.sources.map((x) => `${x.kind}:${x.documentId}${x.revision ? ` rev ${x.revision}` : ""}#${x.fragmentId}`).join(" · ") || "ninguna"}</td></tr>
            {p.turnContext.omitted.length > 0 && <tr><td>{txt("Omitido")}</td><td>{p.turnContext.omitted.join(", ")}</td></tr>}
          </tbody></table>}
        </div>)}
      </article>}
    </div>
  </section>;
}
