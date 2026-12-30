// RESPUESTA_ADELANTADA_V1 - la respuesta empieza a pensarse en la primera pausa, sin que suene nada.
//
// Si la persona sigue hablando se tira al momento. Solo se oye lo que contesta el turno de verdad: aquí se deja
// lista su primera frase y se aprende si la idea estaba terminada.
import { phrases } from "./call-voice.ts";

export type AheadVerdict = "speaking" | "sigue" | "mirar" | "nada";
export interface AheadPorts {
  think(words: string, signal: AbortSignal, onText: (delta: string) => void): Promise<AheadVerdict>;
  /** Primera frase de lo que quizá se conteste. */
  expect(text: string): void;
  forget(): void;
}
/** Silencio con el que se empieza, y el que hace falta si la frase se queda en el aire. */
export const PAUSE_MS = 220, OPEN_PAUSE_MS = 600;
/** Intentos por frase: quien habla a trompicones no gasta sin fin. */
const TRIES = 4;
const plain = (text: string) => text.toLowerCase().replace(/[.,;:…]/g, " ").replace(/\s+/g, " ").trim();

export class CallAhead {
  private words = "";
  private tries = 0;
  private abort: AbortController | null = null;
  private seen: "complete" | "open" | null = null;
  private state: "pensando" | "lista" | "sigue" | "mirar" | "nada" | "tirada" = "nada";
  constructor(private readonly ports: AheadPorts) {}
  /** Empieza otra frase. */
  reset(): void { this.drop(); this.tries = 0; this.state = "nada"; }
  /** Sigue hablando, o era un ruido: lo adelantado ya no vale. */
  drop(): void { if (this.abort && (this.state === "pensando" || this.state === "lista")) this.state = "tirada"; this.abort?.abort(); this.abort = null; this.words = ""; this.seen = null; this.ports.forget(); }
  /** Cómo ha acabado lo adelantado de esta frase, para los tiempos. */
  get outcome(): { ahead: "pensando" | "lista" | "sigue" | "mirar" | "nada" | "tirada"; tries: number } { return { ahead: this.state, tries: this.tries }; }
  /** Lo que se ha entendido sobre estas palabras. */
  meant(words: string): "complete" | "open" | null { return this.words && plain(words) === plain(this.words) ? this.seen : null; }
  pause(words: string, silence: number, open: boolean): void {
    if (silence < (open ? OPEN_PAUSE_MS : PAUSE_MS) || !plain(words) || plain(words) === plain(this.words) || this.tries >= TRIES) return;
    this.drop();
    this.tries += 1; this.words = words; this.state = "pensando";
    const abort = this.abort = new AbortController(), split = phrases();
    const mine = () => this.abort === abort;
    let ready = false;
    const first = (said: string[]) => { if (!ready && said[0] && mine()) { ready = true; this.state = "lista"; this.ports.expect(said[0]); } };
    void this.ports.think(words, abort.signal, (delta) => { if (mine()) { this.seen = "complete"; first(split.add(delta)); } })
      .then((verdict) => {
        if (!mine()) return;
        if (verdict === "speaking") { first(split.rest()); return; }
        this.state = verdict;
        this.seen = verdict === "sigue" ? "open" : verdict === "mirar" ? "complete" : null;
      }).catch(() => { if (mine()) this.state = "nada"; /* contesta el camino de siempre */ });
  }
}
