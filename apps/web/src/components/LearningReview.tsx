// Muestra las recetas observadas y permite revisar un borrador de forma explícita.
import { useEffect, useState } from "react";
import { txt } from "../i18n";
import { apiFetch, captureSession } from "../api/client";

type Candidate = { id: string; signature: string; successes: number; failures: number; draftId?: string };
export default function LearningReview() {
  const [rows, setRows] = useState<Candidate[] | null>(null);
  const [selected, select] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ id: string; text: string } | null>(null);
  const [specification, setSpecification] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const base = "/api/sops/learning";
  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<{ candidates: Candidate[] }>(base, { signal: controller.signal }).then(value => {
      if (!controller.signal.aborted) setRows(value.candidates);
    }).catch(() => { if (!controller.signal.aborted) setError(txt("Las recetas propuestas no están disponibles.")); });
    return () => controller.abort();
  }, []);
  const decide = async (id: string, decision: "approve" | "reject") => {
    const session = captureSession();
    setBusy(true);
    setStatus("");
    setError("");
    try {
      const body = decision === "approve" ? { decision, specification: JSON.parse(specification) } : { decision };
      const review = await apiFetch<{ draftId?: string; sopId?: string }>(
        `${base}/${encodeURIComponent(id)}/decision`, { method: "POST", body });
      if (!session.isCurrent()) return;
      setRows(rows => (rows ?? []).flatMap(row => row.id !== id ? [row] : review.draftId ? [{ ...row, draftId: review.draftId }] : []));
      select(null);
      setSpecification("");
      setStatus(review.draftId ? txt("Borrador {sop} guardado. Pendiente de publicación.", { sop: review.sopId ?? "" }) : txt("Propuesta descartada."));
    } catch (failure) {
      if (session.isCurrent()) setError(failure instanceof SyntaxError ? txt("La especificación debe ser JSON válido.") :
        failure instanceof Error ? failure.message : txt("No se pudo guardar la decisión."));
    } finally { if (session.isCurrent()) setBusy(false); }
  };
  const openDraft = async (id: string) => {
    if (draft?.id === id) { setDraft(null); return; }
    const session = captureSession();
    setError("");
    try {
      const result = await apiFetch<{ sop: unknown }>(`${base}/${encodeURIComponent(id)}/draft`);
      if (session.isCurrent()) setDraft({ id, text: JSON.stringify(result.sop, null, 2) });
    } catch { if (session.isCurrent()) setError(txt("No se pudo leer el borrador.")); }
  };
  return <div className="aj-body">
    {status && <p role="status">{status}</p>}
    {error && <p role="alert">{error}</p>}
    {!rows && !error && <p role="status">{txt("Cargando propuestas…")}</p>}
    {rows?.length === 0 && <p>{txt("No hay recetas por revisar.")}</p>}
    {rows?.map(row => <section key={row.id}>
      <h3>{row.signature}</h3>
      <p>{row.successes} {" "}{txt("resultados confirmados ·")}{" "}{row.failures} {" "}{txt("fallos")}</p>
      {row.draftId ? <>
        <button type="button" onClick={() => void openDraft(row.id)}>{draft?.id === row.id ? txt("Cerrar borrador") : txt("Ver borrador inactivo")}</button>
        {draft?.id === row.id && <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{draft.text}</pre>}
      </> : <>
        {selected === row.id ? <>
          <label>{txt("Especificación revisada de la receta")}<textarea maxLength={120000} value={specification} onChange={event => setSpecification(event.currentTarget.value)} />
          </label>
          <button type="button" disabled={busy || !specification.trim()} onClick={() => void decide(row.id, "approve")}>{txt("Aceptar como borrador")}</button>
          <button type="button" disabled={busy} onClick={() => select(null)}>{txt("Volver")}</button>
        </> : <button type="button" disabled={busy} onClick={() => { select(row.id); setSpecification(""); }}>{txt("Revisar receta")}</button>}
        <button type="button" disabled={busy} onClick={() => void decide(row.id, "reject")}>{txt("Descartar propuesta")}</button>
      </>}
    </section>)}
  </div>;
}
