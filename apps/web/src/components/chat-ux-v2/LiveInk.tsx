// CHAT_INK_V2 - la respuesta se lee mientras nace: palabra a palabra, ya con su
// formato definitivo y con cadencia de lectura (respira en comas, puntos y párrafos).
// Si llega más deprisa de lo que se lee, acelera; nunca escupe el resto de golpe.
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { inkBeats, inkBlocks, InkMarkdown, readable } from "./Markdown";

/** Lo que tarda la última palabra en asentarse antes de cerrar la respuesta. */
const SETTLE = 620;

export default function LiveInk({ text, done, onSettled }: { text: string; done: boolean; onSettled: () => void }) {
  const reduced = useReducedMotion();
  const blocks = useMemo(() => inkBlocks(readable(text, done)), [text, done]);
  const beats = useMemo(() => inkBeats(blocks), [blocks]);
  const [shown, setShown] = useState(0);
  const live = useRef({ beats, done, onSettled });
  live.current = { beats, done, onSettled };

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let timer = 0;
    let count = 0;
    let credit = 1;
    let last = performance.now();
    const tick = (now: number) => {
      const { beats: all, done: ended } = live.current;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const pending = all.length - count;
      if (pending > 0) {
        credit += dt * Math.min(150, 15 + pending * 1.15);
        let next = count;
        while (credit >= 1 && next < all.length) {
          const word = all[next++];
          credit -= 1;
          // La pausa pesa menos cuanto más texto espera.
          const calm = 1 / (1 + pending / 45);
          if (word.endsWith("\n")) credit -= 4.5 * calm;
          else if (/[.!?…:]["»)]?$/.test(word)) credit -= 2.8 * calm;
          else if (/[,;]$/.test(word)) credit -= 1.1 * calm;
        }
        if (next !== count) { count = next; setShown(count); }
      } else {
        credit = Math.min(credit, 1);
        if (ended) { timer = window.setTimeout(() => live.current.onSettled(), SETTLE); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [reduced]);

  useEffect(() => { if (reduced && done) live.current.onSettled(); }, [reduced, done]);
  return <InkMarkdown blocks={blocks} shown={reduced ? beats.length : shown} />;
}
