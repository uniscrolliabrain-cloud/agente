// BOCADILLO_V1 - lo que dicen los personajes y los jugadores sale sobre su cabeza,
// escrito con la misma técnica que el chat (useTypewriter + cursor parpadeante).
import { useTypewriter } from "../../../hooks/useTypewriter";

export interface SpeechBubbleProps {
  name: string;
  text: string;
  /** La coloca cada cuadro el motor: `above` dice dónde está la cabeza en pantalla. */
  elRef: (el: HTMLDivElement | null) => void;
}

export function SpeechBubble({ name, text, elRef }: SpeechBubbleProps) {
  const { text: typed, typing } = useTypewriter(text, true);
  return (
    <div ref={elRef} className="ws-bubble gm-bubble" role="status" aria-label={`${name}: ${text}`}>
      <b aria-hidden="true">{name}</b>
      <span aria-hidden="true">{typed}{typing && <span className="stream-cursor" aria-hidden="true" />}</span>
    </div>
  );
}
