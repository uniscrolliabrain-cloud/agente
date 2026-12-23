// VISTAS_CHAT_V6 - lo común de las tarjetas que un profesional deja en la conversación: quién, qué y cuándo se leen.
import { useEffect, type ReactNode } from "react";
import type { Person } from "./model";
import { Face } from "./Task";
import "./agenda.css";

export function ChatCard({ person, title, note, label, className = "", enter, children }: { person: Person; title: string; note: string; label: string; className?: string; enter?: boolean; children: ReactNode }) {
  return (
    <section className={`ag-card ${className}`.trim()} data-enter={enter || undefined} aria-label={label}>
      <header><Face person={person} size={40} /><div><h3>{title}</h3><p>{note}</p></div></header>
      {children}
    </section>
  );
}

/** Se lee al abrir la conversación y cada vez que el profesional termina de hablar. */
export function useTurnEnd(streaming: boolean, load: (signal: AbortSignal) => unknown): void {
  useEffect(() => {
    if (streaming) return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, streaming]);
}
