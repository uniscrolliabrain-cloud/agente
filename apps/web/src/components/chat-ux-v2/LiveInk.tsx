// CHAT_FLOW_V1 - capa de pintado: enseña las palabras que decide el planificador.
// Solo se anima lo nuevo; lo que se muestra de golpe (al tocar, al volver a la
// pestaña o al reabrir el chat a medias) aparece sin animación.
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { CHAT_FLOW } from "../../chat-flow/config";
import { FlowPlanner } from "../../chat-flow/planner";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { type InkBlock, inkBeats, inkBlocks, InkMarkdown, readable } from "./Markdown";

interface Props {
  text: string;
  done: boolean;
  /** Ya se estaba escribiendo cuando se abrió esta vista: lo recibido no se repite. */
  resumed?: boolean;
  onSettled: () => void;
}

export default function LiveInk({ text, done, resumed, onSettled }: Props) {
  const reduced = useReducedMotion();
  const cache = useRef(new Map<string, InkBlock>());
  const blocks = useMemo(() => inkBlocks(readable(text, done), cache.current), [text, done]);
  const beats = useMemo(() => inkBeats(blocks), [blocks]);
  const [plan] = useState(() => new FlowPlanner());
  const [view, setView] = useState(() => (resumed ? { shown: beats.length, instant: beats.length } : { shown: 0, instant: 0 }));
  const frame = useRef(0);
  const settle = useRef(onSettled);
  settle.current = onSettled;
  const started = useRef(false);

  const flush = () => { const shown = plan.flush(); setView({ shown, instant: shown }); };
  const run = useRef(() => {});
  run.current = () => {
    if (frame.current) return;
    const step = (now: number) => {
      frame.current = 0;
      const before = plan.shown;
      const shown = plan.tick(now);
      if (shown !== before) setView((v) => ({ shown, instant: v.instant }));
      // Sin nada pendiente se duerme; lo despierta la siguiente tanda.
      if (plan.pending) frame.current = requestAnimationFrame(step);
      else if (plan.done) frame.current = window.setTimeout(() => settle.current(), CHAT_FLOW.wordFade);
    };
    frame.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (reduced) return;
    const now = performance.now();
    plan.feed(beats, now);
    if (!started.current) { started.current = true; if (resumed) plan.flush(); }
    if (done) plan.end(now);
    run.current();
  }, [beats, done, reduced, plan, resumed]);
  useEffect(() => {
    const back = () => { if (document.visibilityState === "visible" && plan.pending) flush(); };
    document.addEventListener("visibilitychange", back);
    return () => {
      document.removeEventListener("visibilitychange", back);
      cancelAnimationFrame(frame.current);
      clearTimeout(frame.current);
      frame.current = 0;
    };
  }, []);
  useEffect(() => { if (reduced && done) settle.current(); }, [reduced, done]);

  // Con movimiento reducido el texto llega por bloques ya cerrados.
  const whole = done ? beats.length : beats.length - (blocks.at(-1)?.beats.length ?? 0);
  return (
    <div
      onClick={(event) => { if (!(event.target as Element).closest("a")) flush(); }}
      style={{ "--ink-fade": `${CHAT_FLOW.wordFade}ms`, "--ink-block": `${CHAT_FLOW.blockFade}ms` } as CSSProperties}
    >
      <InkMarkdown blocks={blocks} shown={reduced ? whole : view.shown} instant={reduced ? whole : view.instant} />
    </div>
  );
}
