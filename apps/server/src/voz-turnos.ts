// Reparte los motores de la voz propia: quien está en una llamada pasa delante del juego, las muestras y el Estudio.
//
// VOZ_TURNOS_V1 - el servicio de voz hace pocas frases a la vez y, llena, contesta que está ocupada. Aquí se espera
// en orden en vez de insistir. Cuenta por proceso; el servicio sigue teniendo su propio límite.

/** Tras una llamada, lo demás deja un motor libre durante este tiempo. */
const CALLING_MS = 60_000;
/** Nadie se queda un motor para siempre, aunque no termine de recoger su sonido. */
const HOLD_MS = 45_000;
interface Waiting { urgent: boolean; go(): void }

export class Turnos {
  private busy = 0;
  private called = -Infinity;
  private queue: Waiting[] = [];
  constructor(private readonly places: number, private readonly now: () => number = () => performance.now(), private readonly holdMs = HOLD_MS) {}
  private fits(urgent: boolean): boolean {
    return this.busy < (urgent || this.now() - this.called > CALLING_MS ? this.places : Math.max(1, this.places - 1));
  }
  private take(): () => void {
    this.busy += 1;
    let mine = true;
    const free = () => { if (!mine) return; mine = false; clearTimeout(late); this.busy -= 1; this.next(); };
    const late = setTimeout(free, this.holdMs);
    late.unref?.();
    return free;
  }
  private next(): void {
    for (const urgent of [true, false]) for (;;) {
      const at = this.queue.findIndex((item) => item.urgent === urgent);
      if (at < 0 || !this.fits(urgent)) break;
      this.queue.splice(at, 1)[0]!.go();
    }
  }
  /** Devuelve cómo dejar el sitio libre, o null si no lo hay a tiempo o ya no hace falta. */
  enter(urgent: boolean, ms: number, signal: AbortSignal): Promise<(() => void) | null> {
    if (signal.aborted) return Promise.resolve(null);
    if (urgent) this.called = this.now();
    if (this.fits(urgent) && !this.queue.some((item) => item.urgent || !urgent)) return Promise.resolve(this.take());
    return new Promise((resolve) => {
      const leave = () => { clearTimeout(late); signal.removeEventListener("abort", stop); const at = this.queue.indexOf(item); if (at >= 0) this.queue.splice(at, 1); };
      const stop = () => { leave(); resolve(null); };
      const item: Waiting = { urgent, go: () => { leave(); resolve(this.take()); } };
      const late = setTimeout(stop, ms);
      signal.addEventListener("abort", stop, { once: true });
      this.queue.push(item);
    });
  }
}
