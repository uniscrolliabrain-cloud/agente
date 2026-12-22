// CHAT_INK_V3 - la respuesta se lee mientras nace: palabra a palabra, ya con su
// formato definitivo y a ritmo de lectura humana (respira en comas, puntos y párrafos).
// El ritmo no depende de lo que espere detrás. Quien no quiera esperar toca el texto.
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { inkBeats, inkBlocks, InkMarkdown, readable } from "./Markdown";

/** Lo que tarda la última palabra en asentarse antes de cerrar la respuesta. */
const SETTLE = 620;
/** Palabras por segundo dentro de una frase; con sus pausas, unas 290 por minuto. */
export const PACE = 6;
/** Pausa que sigue a cada golpe, medida en palabras. */
export function breath(word: string): number {
  if (word.endsWith("\n")) return 3;
  if (/[.!?…:]["»)]?$/.test(word)) return 1.8;
  return /[,;]$/.test(word) ? 0.7 : 0;
}

export default function LiveInk({ text, done, onSettled }: { text: string; done: boolean; onSettled: () => void }) {
  const reduced = useReducedMotion();
  const blocks = useMemo(() => inkBlocks(readable(text, done)), [text, done]);
  const beats = useMemo(() => inkBeats(blocks), [blocks]);
  const [shown, setShown] = useState(0);
  const [all, setAll] = useState(false);
  const whole = reduced || all;
  const live = useRef({ beats, done, onSettled });
  live.current = { beats, done, onSettled };

  useEffect(() => {
    if (whole) return;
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
        credit += dt * PACE;
        let next = count;
        while (credit >= 1 && next < all.length) {
          const word = all[next++];
          credit -= 1 + breath(word);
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
  }, [whole]);

  useEffect(() => { if (whole && done) live.current.onSettled(); }, [whole, done]);
  return <div onClick={() => setAll(true)}><InkMarkdown blocks={blocks} shown={whole ? beats.length : shown} /></div>;
}
