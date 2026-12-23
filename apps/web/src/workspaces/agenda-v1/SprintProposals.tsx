// SPRINTS_PROPUESTOS_V1 - los cambios que propone un profesional, dentro de la conversación.
// La tarea es la misma pieza de la agenda: lo que se ve aquí es lo que quedará allí.
import { useCallback, useEffect, useRef, useState } from "react";
import { decideSprintProposal, readSprintProposals, type PlannedSprint, type SprintDecision, type SprintProposal } from "../../api/sprint-proposals";
import type { PersonId } from "../../api/agenda";
import { addDays, label, personOf, span, type Entry } from "./model";
import { Face, Task } from "./Task";
import "./agenda.css";

const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : "No se ha podido completar. Inténtalo otra vez.");
const entryOf = (person: PersonId, start: string, s: PlannedSprint): Entry =>
  ({ key: s.id, person, title: s.title, date: addDays(start, s.day - 1), time: s.time, minutes: s.minutes, category: "Sprint", priority: "media", done: false, late: false });
const placeOf = (s: PlannedSprint) => `Día ${s.day} · ${s.time} · ${span(s.minutes)}`;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Solo lo que cambia; en un sprint nuevo, todo lo que trae. */
function details(before: PlannedSprint | null, after: PlannedSprint): [string, string][] {
  const out: [string, string][] = [];
  const add = (name: string, now: unknown, was: unknown, text: string) => { if (before ? !same(now, was) : text) out.push([name, text || "Nada"]); };
  add("Al terminar", after.objective, before?.objective, after.objective);
  add("Necesita", after.needs, before?.needs, after.needs.map((n) => `${n.what}, de ${n.from}`).join(" · "));
  add("Entrega", after.produces, before?.produces, after.produces.join(" · "));
  add("Se lo pasa a", after.handoffs, before?.handoffs, after.handoffs.join(", "));
  add("Falta", after.missing, before?.missing, after.missing);
  return out;
}

function Change({ person, start, change: { before, after, affects } }: { person: PersonId; start: string; change: SprintProposal["changes"][number] }) {
  const kind = !before ? "Nuevo" : !after ? "Se quita" : "Cambia";
  const was = before && after ? [before.title !== after.title ? `«${before.title}»` : "", placeOf(before) !== placeOf(after) ? placeOf(before) : ""].filter(Boolean).join(" · ") : "";
  return (
    <li className="ag-change" data-kind={kind}>
      <span className="ag-change-kind">{kind}</span>
      <Task entry={entryOf(person, start, (after ?? before)!)} showFace={false} showDay busy onOpen={() => {}} onToggle={() => {}} />
      {was && <p>Antes: {was}</p>}
      {after && details(before, after).map(([name, text]) => <p key={name}><b>{name}:</b> {text}</p>)}
      {affects.length > 0 && <p className="ag-change-note">{affects.join(" y ")} {affects.length > 1 ? "contaban" : "contaba"} con esto.</p>}
    </li>
  );
}

function Card({ proposal, onDecide }: { proposal: SprintProposal; onDecide: (decision: SprintDecision) => Promise<void> }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const person = personOf(proposal.person), saved = proposal.status === "saved";
  const days = [...new Set(proposal.changes.map((c) => (c.after ?? c.before)!.day))].sort((a, b) => a - b);
  const decide = async (decision: SprintDecision) => {
    if (busy) return;
    setBusy(true); setError("");
    try { await onDecide(decision); } catch (e) { setError(messageOf(e)); } finally { setBusy(false); }
  };
  return (
    <section className="ag-card" aria-label={`Cambios que propone ${person.name}`}>
      <header><Face person={person} size={40} /><div>
        <h3>{saved ? "Guardado en tu agenda" : `${person.name} propone`}</h3>
        <p>{days.length === 1 ? `Día ${days[0]}, ${label(addDays(proposal.start, days[0]! - 1), { weekday: "long", day: "numeric", month: "long" })}` : `Días ${days.join(", ")}`}</p>
      </div></header>
      {proposal.reason && !saved && <p>{proposal.reason}</p>}
      <ul>{proposal.changes.map((c) => <Change key={(c.after ?? c.before)!.id} person={proposal.person} start={proposal.start} change={c} />)}</ul>
      {!saved && proposal.warnings.map((w) => <p key={w} className="ag-change-note">{w}</p>)}
      {error && <p className="ag-notice" role="alert">{error}</p>}
      <footer>{saved
        ? <button type="button" className="ag-soft" disabled={busy} onClick={() => void decide("deshacer")}>Deshacer</button>
        : <><button type="button" className="ag-main" disabled={busy} onClick={() => void decide("guardar")}>Guardar</button>
          <button type="button" className="ag-soft" disabled={busy} onClick={() => void decide("descartar")}>No cambiar</button></>}</footer>
    </section>
  );
}

/** Se lee al abrir la conversación y cada vez que el profesional termina de hablar. */
export function SprintProposals({ threadId, streaming }: { threadId: string | null; streaming: boolean }) {
  const [shown, setShown] = useState<{ thread: string; list: SprintProposal[] } | null>(null);
  const root = useRef<HTMLDivElement>(null), known = useRef("");
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!threadId) return;
    // Sin respuesta no se estorba a la conversación: se vuelve a mirar en el siguiente turno.
    const list = await readSprintProposals(threadId, signal).then((r) => r.proposals, () => null);
    if (list && !signal?.aborted) setShown({ thread: threadId, list });
  }, [threadId]);
  useEffect(() => {
    if (streaming) return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, streaming]);
  const list = shown?.thread === threadId ? shown.list : [];
  const pending = list.filter((p) => p.status === "pending").map((p) => p.id).join();
  useEffect(() => {
    if (pending && pending !== known.current) root.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
    known.current = pending;
  }, [pending]);
  if (!list.length || streaming) return null;
  return <div className="ag-cards" ref={root}>{list.map((p) => <Card key={p.id} proposal={p} onDecide={async (decision) => {
    try { await decideSprintProposal(p.id, decision); } finally { await load(); }
  }} />)}</div>;
}
