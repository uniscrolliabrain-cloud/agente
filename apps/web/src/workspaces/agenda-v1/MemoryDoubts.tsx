// MEMORIA_QUE_MADURA_V1 - la pregunta de memoria con botones: qué vale, lo nuevo o lo de antes.
import { useCallback, useState } from "react";
import { readMemoryDoubts, settleMemoryDoubt, type MemoryDoubt } from "../../api/memory-doubts";
import type { PersonId } from "../../api/agenda";
import { txt } from "../../i18n";
import { ChatCard, useTurnEnd } from "./ChatCard";
import { label, personOf, type Person } from "./model";

const day = (iso: string) => label(iso.slice(0, 10), { day: "numeric", month: "long" });

function Card({ doubt, person, onSettle }: { doubt: MemoryDoubt; person: Person; onSettle: (keeps: "new" | "old") => Promise<void> }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const settle = async (keeps: "new" | "old") => {
    if (busy) return;
    setBusy(true); setError("");
    try { await onSettle(keeps); } catch (e) { setError(e instanceof Error && e.message ? e.message : txt("No se ha podido guardar. Inténtalo otra vez.")); setBusy(false); }
  };
  return (
    <ChatCard person={person} label={txt("Duda de memoria")} title={txt("¿Qué vale ahora?")} note={txt("Tengo dos notas que no dicen lo mismo")}>
      <p><b>{txt("Ahora, el {fecha}:", { fecha: day(doubt.at) })}</b> {doubt.now}</p>
      <p><b>{txt("Antes, el {fecha}:", { fecha: day(doubt.since) })}</b> {doubt.before}</p>
      {error && <p className="ag-notice" role="alert">{error}</p>}
      <footer>
        <button type="button" className="ag-main" disabled={busy} onClick={() => void settle("new")}>{txt("Vale lo de ahora")}</button>
        <button type="button" className="ag-soft" disabled={busy} onClick={() => void settle("old")}>{txt("Vale lo de antes")}</button>
      </footer>
    </ChatCard>
  );
}

/** Solo lo que el agente ya ha preguntado en esta conversación. */
export function MemoryDoubts({ threadId, streaming, person }: { threadId: string | null; streaming: boolean; person: string }) {
  const [shown, setShown] = useState<{ thread: string; list: MemoryDoubt[] } | null>(null);
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!threadId) return;
    const list = await readMemoryDoubts(threadId, signal).then((r) => r.doubts, () => null);
    if (list && !signal?.aborted) setShown({ thread: threadId, list });
  }, [threadId]);
  useTurnEnd(streaming, load);
  const list = shown?.thread === threadId ? shown.list : [];
  if (!list.length || streaming) return null;
  return <div className="ag-cards">{list.map((d) => <Card key={d.id} doubt={d} person={personOf(person as PersonId)} onSettle={async (keeps) => {
    try { await settleMemoryDoubt(d.id, keeps); } finally { await load(); }
  }} />)}</div>;
}
