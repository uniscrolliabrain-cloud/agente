// BOCADILLO_V1 - lo que dicen los personajes y los jugadores sale sobre su cabeza,
// escrito con la misma técnica que el chat (useTypewriter + cursor parpadeante).
import { useEffect, useState } from "react";
import { useTypewriter } from "../../../hooks/useTypewriter";

export interface SpeechBubbleProps {
  name: string;
  text: string;
  /** Aún se está diciendo: el texto sigue creciendo. */
  live?: boolean;
  /** Suena a la vez: se escribe al ritmo de la voz. */
  spoken?: boolean;
  /** La coloca cada cuadro el motor: `above` dice dónde está la cabeza en pantalla. */
  elRef: (el: HTMLDivElement | null) => void;
}

/** Lo que se tarda en decir una letra, más o menos, con las voces del juego. */
export const LETRA_MS = 62;
function useVoicePace(text: string, on: boolean): string {
  const [n, setN] = useState(0);
  useEffect(() => { if (!on) return; const from = performance.now(), t = window.setInterval(() => { const k = Math.ceil((performance.now() - from) / LETRA_MS); setN(k); if (k >= text.length) window.clearInterval(t); }, 50); return () => window.clearInterval(t); }, [text, on]);
  return text.slice(0, n);
}

export function SpeechBubble({ name, text, live = false, spoken = false, elRef }: SpeechBubbleProps) {
  const fast = useTypewriter(text, !live), slow = useVoicePace(text, spoken), typed = spoken ? slow : fast.text, typing = spoken ? slow.length < text.length : fast.typing;
  return (
    <div ref={elRef} className="ws-bubble gm-bubble" role="status" aria-label={`${name}: ${text}`}>
      <b aria-hidden="true">{name}</b>
      <span aria-hidden="true">{typed}{typing && <span className="stream-cursor" aria-hidden="true" />}</span>
    </div>
  );
}
