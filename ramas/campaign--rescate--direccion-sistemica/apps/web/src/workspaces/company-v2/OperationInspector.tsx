// INSPECCION_V1 - ensayo de una operación: qué pide, qué comprobaría el kernel y dónde se
// detiene. No crea tareas ni revisiones y no ejecuta nada.
import { useState } from "react";
import { apiFetch, captureSession } from "../../api/client";
import { getCompanyOverview } from "../../api/company";

type Capability = { id: string; name: string; version: string; contractDigest: string; installed: boolean; risk: string; requiresApproval: boolean };
type Inspection = { status: "denied" | "incomplete" | "review_required" | "prepared"; reason: string; checks: string[]; dispatched: boolean;
  contract?: { inputFields: { name: string; type: string; required: boolean }[]; effects: { kind: string; reversible: boolean }[] } | null };
const STATUS: Record<Inspection["status"], string> = { denied: "No se permitiría", incomplete: "Faltan datos para comprobarla", review_required: "Pediría tu aprobación", prepared: "Pasaría las comprobaciones previas" };
const CHECK: Record<string, string> = { membership: "Perteneces a la empresa", target_resolution: "La operación existe y está vigente", executor_role: "El rol puede ejecutarla", kernel_input_validation: "Los datos son válidos",
  authority_policy: "La política la contempla", runtime_state_shape: "El runtime podría prepararla", freshness_recheck: "Nada ha cambiado durante el ensayo" };

export default function OperationInspector() {
  const [list, setList] = useState<Capability[] | null>(null), [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [selected, setSelected] = useState(""), [role, setRole] = useState(""), [input, setInput] = useState("{}");
  const [result, setResult] = useState<Inspection | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    const session = captureSession(); setBusy(true); setError("");
    try { await work(); } catch (e) { if (session.isCurrent()) setError(e instanceof SyntaxError ? "Los datos no son un JSON válido." : e instanceof Error ? e.message : "No se pudo comprobar."); }
    finally { setBusy(false); }
  };
  const load = () => run(async () => {
    const [catalog, company] = await Promise.all([apiFetch<{ items: Capability[] }>("/api/chat-sop-catalog/capabilities"), getCompanyOverview()]);
    setList(catalog.items); setRoles(company.agents.filter(a => a.active).map(a => ({ id: a.id, name: a.name })));
  });
  const inspect = () => run(async () => {
    const capability = list?.find(c => c.id === selected);
    if (!capability) return;
    setResult(null);
    setResult(await apiFetch<Inspection>("/api/chat-sop-catalog/inspect", { method: "POST", body: {
      target: { kind: "capability", capabilityId: capability.id, contractDigest: capability.contractDigest }, input: JSON.parse(input) as unknown, ...(role ? { executorRoleId: role } : {}) } }));
  });
  return <section aria-label="Ensayar una operación">
    <h3>Ensayar una operación</h3>
    <p>Comprueba qué haría falta para ejecutarla. El ensayo se detiene antes de empezar.</p>
    {!list ? <button type="button" disabled={busy} onClick={() => void load()}>{busy ? "Consultando…" : "Ver operaciones"}</button> : !list.length ? <p>Esta empresa no tiene operaciones que puedas inspeccionar.</p> : <>
      <label>Operación <select value={selected} disabled={busy} onChange={e => { setSelected(e.target.value); setResult(null); }}><option value="">Elige una</option>{list.map(c => <option key={c.id} value={c.id}>{c.name}{c.installed ? "" : " (no instalada)"}</option>)}</select></label>
      <label>Rol que la ejecutaría <select value={role} disabled={busy} onChange={e => setRole(e.target.value)}><option value="">Sin elegir</option>{roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      <label>Datos (JSON) <textarea value={input} maxLength={60000} disabled={busy} onChange={e => setInput(e.target.value)} /></label>
      <button type="button" disabled={busy || !selected} onClick={() => void inspect()}>{busy ? "Comprobando…" : "Ensayar"}</button>
    </>}
    {error && <p role="alert">{error}</p>}
    {result && <div role="status"><p><b>{STATUS[result.status]}</b> <small>({result.reason})</small></p>
      <ul>{result.checks.map(c => <li key={c}>{CHECK[c] ?? c}</li>)}</ul>
      {result.contract && <p>Datos que pide: {result.contract.inputFields.map(f => f.name + (f.required ? " (obligatorio)" : "")).join(", ") || "ninguno descrito"}.</p>}
      <p>{result.dispatched ? "Atención: el servidor indica que se ha ejecutado." : "No se ha ejecutado nada."}</p></div>}
  </section>;
}
