// CHAT_FLOW_V1 - capa de ritmo. Recibe palabras completas con su hora de llegada y
// decide cuántas se ven en cada instante. No sabe nada de red ni de pantalla.
import { CHAT_FLOW, type ChatFlowConfig } from "./config";

export class FlowPlanner {
  shown = 0;
  private words: readonly string[] = [];
  /** Tandas recibidas que aún no se ven enteras: hasta qué palabra y cuándo llegó. */
  private batches: { upto: number; at: number }[] = [];
  private endedAt: number | null = null;
  private last: number | null = null;
  private rate: number;
  // La primera palabra sale en cuanto llega.
  private credit = 1;
  private restUntil = 0;

  constructor(private readonly config: ChatFlowConfig = CHAT_FLOW) { this.rate = config.wordsPerSecond; }

  get pending(): number { return this.words.length - this.shown; }
  get done(): boolean { return this.endedAt !== null && this.pending === 0; }

  /** Todo lo recibido hasta ahora, en orden. Repetirlo no cambia nada. */
  feed(words: readonly string[], now: number): void {
    if (words.length > this.words.length) this.batches.push({ upto: words.length, at: now });
    this.words = words;
    this.shown = Math.min(this.shown, words.length);
    if (this.batches.length && this.batches.at(-1)!.upto > words.length) this.batches = [{ upto: words.length, at: now }];
  }
  end(now: number): void { this.endedAt ??= now; }
  /** Enseña de una vez todo lo recibido. */
  flush(): number { this.shown = this.words.length; this.batches = []; this.credit = Math.min(this.credit, 1); return this.shown; }

  tick(now: number): number {
    const { wordsPerSecond: base, aimLag, maxLag, drain, ease, coast } = this.config;
    const dt = Math.max(0, Math.min(100, now - (this.last ?? now)));
    this.last = now;
    if (!this.pending) { this.credit = Math.min(this.credit, 1); return this.shown; }

    // Velocidad que hace falta para que ninguna tanda se retrase.
    let need = 0;
    for (const { upto, at } of this.batches) need = Math.max(need, ((upto - this.shown) * 1000) / Math.max(16, at + aimLag - now));
    if (this.endedAt !== null) need = Math.max(need, (this.pending * 1000) / Math.max(16, this.endedAt + drain - now));
    const late = need > base;
    const target = late ? need : this.endedAt === null && this.pending <= 2 ? base * coast : base;
    this.rate += (target - this.rate) * (1 - Math.exp(-dt / ease));

    if (late || now >= this.restUntil) {
      this.credit += (this.rate * dt) / 1000;
      while (this.credit >= 1 && this.pending) {
        const word = this.words[this.shown++];
        this.credit -= 1;
        const rest = late ? 0 : this.pause(word);
        if (rest) { this.restUntil = now + rest; this.credit = Math.min(this.credit, 0); break; }
      }
    }
    // Límites duros, aunque el dispositivo vaya a tirones.
    for (const { upto, at } of this.batches) if (now - at >= maxLag) this.shown = Math.max(this.shown, upto);
    if (this.endedAt !== null && now - this.endedAt >= drain) this.shown = this.words.length;
    while (this.batches.length && this.batches[0].upto <= this.shown) this.batches.shift();
    return this.shown;
  }

  private pause(word: string): number {
    if (word.endsWith("\n")) return this.config.pauseParagraph;
    if (/[.!?…:]["»)]?$/.test(word)) return this.config.pauseSentence;
    return /[,;]$/.test(word) ? this.config.pauseComma : 0;
  }
}
