// VISTAS_CHAT_V5 - una cosa útil, ya preparada, si la espera se nota. No pide nada al modelo.
import { txt } from "../../i18n";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { checkWaiting, openWaiting, type ChatView, type WaitingItem } from "../../api/chat-views";
import { Face } from "../../workspaces/agenda-v1/Task";
import { personOf } from "../../workspaces/agenda-v1/model";
import { ViewSheet } from "./ChatViews";
import { pickWaiting } from "./chat-views-model";

/** Una espera más corta no la enseña. Se comprueba un poco antes, para estar a tiempo. */
export const SHOW_AT = 1500, CHECK_AT = 1100, GIVE_UP_AT = 2600;
const LEAVE_MS = 260, SEEN = "agente_espera_vista";
const readSeen = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(SEEN) ?? "{}") as Record<string, string>; } catch { return {}; } };
const markSeen = (c: WaitingItem) => { try { const { [c.id]: _, ...rest } = readSeen(); localStorage.setItem(SEEN, JSON.stringify(Object.fromEntries([...Object.entries(rest), [c.id, c.version]].slice(-60)))); } catch { /* sin memoria del navegador puede repetirse */ } };

export interface WaitingInput { cards: readonly WaitingItem[]; person: string; question: string }

/** `waiting`: se ha enviado y aún no hay ni una palabra. Al llegar se recoge sin mover el texto: la altura que había se conserva y la va ocupando la respuesta. */
export function WaitingCard({ waiting, input, scroller }: { waiting: boolean; input: WaitingInput; scroller: RefObject<HTMLElement | null> }) {
  const [card, setCard] = useState<WaitingItem | null>(null), [open, setOpen] = useState<ChatView | null>(null);
  const latest = useRef(input), box = useRef<HTMLDivElement>(null), place = useRef<{ top: number; left: number; width: number; full: number } | null>(null);
  latest.current = input;
  const leaving = card !== null && !waiting;

  useEffect(() => {
    if (!waiting) return;
    setCard(null); place.current = null;
    const controller = new AbortController(), began = performance.now(), timers: number[] = [];
    timers.push(window.setTimeout(() => {
      const { cards, person, question } = latest.current, chosen = pickWaiting(cards, readSeen(), person, question);
      if (!chosen) return;
      void checkWaiting(chosen, controller.signal).then(({ vigente }) => {
        const passed = performance.now() - began;
        // Si no contesta a tiempo o ha cambiado, queda la espiral de siempre.
        if (!vigente || controller.signal.aborted || passed > GIVE_UP_AT) return;
        timers.push(window.setTimeout(() => { setCard(chosen); markSeen(chosen); }, Math.max(0, SHOW_AT - passed)));
      }, () => undefined);
    }, CHECK_AT));
    return () => { controller.abort(); timers.forEach(clearTimeout); };
  }, [waiting]);

  useLayoutEffect(() => {
    const el = box.current, view = scroller.current, body = el?.parentElement;
    if (!el || !view || !body || !waiting || !card) return;
    const start = body === view ? 0 : body.getBoundingClientRect().top - view.getBoundingClientRect().top + view.scrollTop;
    place.current = { top: el.offsetTop, left: el.offsetLeft, width: el.offsetWidth, full: Math.floor(view.scrollHeight - start) };
  });
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setCard(null), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);
  const person = card ? personOf((card.people.find((p) => p === input.person) ?? card.people[0] ?? "laia") as never) : null;
  // Una capa fuera del texto, tan alta como lo que había: nada encoge y nada empuja.
  const was = waiting ? null : place.current;
  return <>
    <div ref={box} className="vw-wait" data-held={was ? true : undefined} style={was ? { height: was.full, left: was.left, width: was.width } : undefined}>
      {card && person && <button type="button" className="ag-card vw-wait-card" data-leaving={leaving || undefined} style={was ? { top: was.top } : undefined}
        aria-label={txt("Mientras tanto. {lead}: {title}. {detail}", { lead: card.lead, title: card.title, detail: card.detail })} onClick={() => void openWaiting(card).then(({ view }) => setOpen(view), () => undefined)}>
        <Face person={person} size={36} /><span><small>{card.lead}</small><strong>{card.title}</strong>{card.detail && <small>{card.detail}</small>}</span>
      </button>}
    </div>
    {open && <ViewSheet view={open} onClose={() => setOpen(null)} />}
  </>;
}
