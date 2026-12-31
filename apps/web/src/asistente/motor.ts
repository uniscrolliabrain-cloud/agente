// ASISTENTE_VOZ_V1 - qué pasa desde que se oye un nombre hasta que contesta. Sin pantalla ni micrófono: lo que
// necesita del móvil le llega por «puertos», y así se puede probar entero.
import { isTool, labelOf, orderFor, plainAnswer, saidStop, understand, wokenBy, type SpokenWord, type ToolName, type WakeName } from "./nombres.ts";

import { txt } from "../i18n/index.ts";
export interface Utterance { words: SpokenWord[]; audio: Blob; sound: Float32Array[]; rate: number }
export type Phase = "waiting" | "called" | "listening" | "thinking" | "answering" | "done";
export interface View { phase: Phase; name: WakeName | null; asked: string; answer: string; problem: string; /** Contesta sin voz. */ written: boolean; /** Hay que hacer algo con el dedo. */ touch: "open-code" | "start-tool" | null }
export const QUIET: View = { phase: "waiting", name: null, asked: "", answer: "", problem: "", written: false, touch: null };
export interface ToolReply { kind: "stop" | "asking" | "gone"; text: string }
export interface Ports {
  names(): ReadonlySet<string>;
  /** Siempre por escrito. */
  written(): boolean;
  /** Seguir hablando sin repetir el nombre. */
  follow(): boolean;
  /** true si no se ha pedido que solo valga una voz. */
  isMe(said: Utterance): Promise<boolean>;
  transcribe(audio: Blob, signal: AbortSignal): Promise<string>;
  /** Un profesional: la respuesta va llegando por trozos. */
  ask(name: WakeName, text: string, onText: (delta: string) => void, signal: AbortSignal): Promise<void>;
  /** Claude o Codex: contesta cuando termina, y puede tardar minutos. */
  tell(name: ToolName, text: string, signal: AbortSignal): Promise<ToolReply>;
  brief(text: string, signal: AbortSignal): Promise<string>;
  voice: { start(name: WakeName): void; text(delta: string): void; end(): Promise<void>; stop(): void; readonly talking: boolean };
  open(screen: string): void;
  off(): void;
  beep(kind: "heard" | "done"): void;
  show(view: View): void;
  wait?(ms: number, signal: AbortSignal): Promise<void>;
}
/** Un fallo que se le puede contar tal cual a la persona. */
export class Told extends Error { constructor(message: string, readonly touch: View["touch"] = null) { super(message); } }

/** Cuánto se queda atento tras contestar, o tras un nombre sin orden. */
export const FOLLOW_MS = 7000;
const CARD_MS = 12_000;

export class Asistente {
  private view: View = QUIET;
  private turn = new AbortController();
  private open: { name: WakeName; until: number } | null = null;
  private last: { name: WakeName; text: string } | null = null;
  private readonly errands = new Map<ToolName, AbortController>();
  private closed = false;
  /** Última vez que se le llamó de verdad. */
  used = Date.now();
  constructor(private readonly ports: Ports) {}

  private show(change: Partial<View>) { if (this.closed) return; this.view = { ...this.view, ...change }; this.ports.show(this.view); }
  private pause(ms: number, signal: AbortSignal) { return this.ports.wait?.(ms, signal) ?? new Promise<void>((done) => { const timer = setTimeout(done, ms); signal.addEventListener("abort", () => { clearTimeout(timer); done(); }, { once: true }); }); }
  private fresh(): AbortSignal { this.turn.abort(); this.turn = new AbortController(); this.ports.voice.stop(); return this.turn.signal; }

  /** Se va entendiendo algo: si es un nombre, que se note enseguida. */
  partial(words: readonly string[]) {
    if (this.closed || this.view.phase === "called" || this.ports.voice.talking) return;
    const name = wokenBy(words.slice(0, 2).map((word, i) => ({ word, conf: 1, start: i, end: i + 1 })), this.ports.names());
    if (!name) return;
    this.before = this.view;
    this.show({ ...QUIET, phase: "called", name });
    this.ports.beep("heard");
  }
  private before: View | null = null;
  private nothing() { const view = this.before ?? this.view; this.before = null; this.show(view.phase === "called" ? QUIET : view); }

  /** Una frase entera, ya terminada. */
  async heard(said: Utterance): Promise<void> {
    if (this.closed) return;
    const busy = this.ports.voice.talking, name = wokenBy(said.words, this.ports.names());
    if (busy && !name) { if (saidStop(said.words) && await this.mine(said)) this.stop(); return; }
    const following = !name && this.open && Date.now() < this.open.until ? this.open.name : null;
    const who = name ?? following;
    if (!who) { this.nothing(); return; }
    if (!await this.mine(said)) { this.nothing(); return; }
    const signal = this.fresh();
    this.open = null;
    this.before ??= this.view.phase === "listening" ? QUIET : this.view;
    this.show({ ...QUIET, phase: "thinking", name: who });
    try {
      const text = await this.ports.transcribe(said.audio, signal);
      if (signal.aborted) return;
      const order = name ? orderFor(name, text) : /[\p{L}\p{N}]/u.test(text) ? text.trim() : null;
      // La transcripción no le nombra: era otra cosa que sonaba parecida.
      if (order === null) { this.nothing(); return; }
      this.before = null;
      this.used = Date.now();
      if (!order) { this.listen(who, signal); return; }
      await this.carry(who, order, signal);
    } catch (error) { this.fail(error, signal); }
  }
  private async mine(said: Utterance) { try { return await this.ports.isMe(said); } catch { return false; } }
  private listen(name: WakeName, signal: AbortSignal) {
    this.open = { name, until: Date.now() + FOLLOW_MS };
    this.show({ phase: "listening", name });
    void this.pause(FOLLOW_MS, signal).then(() => { if (!signal.aborted && this.view.phase === "listening") { this.open = null; this.show(QUIET); } });
  }
  private async carry(name: WakeName, text: string, signal: AbortSignal) {
    const order = understand(text);
    if (order.do === "stop") { this.stop(); return; }
    if (order.do === "off") { this.show(QUIET); this.ports.off(); return; }
    if (order.do === "open") { this.ports.open(order.screen); this.show({ asked: text, answer: `Abro ${order.label}.`, phase: "done" }); this.ports.beep("done"); void this.leave(signal); return; }
    if (order.do === "repeat") {
      if (!this.last) { this.show({ asked: text, answer: txt("Todavía no te he dicho nada."), phase: "done" }); void this.leave(signal); return; }
      await this.speak(this.last.name, this.last.text, signal, false);
      return;
    }
    const written = order.written || this.ports.written();
    this.show({ asked: order.text, written });
    if (isTool(name)) { void this.errand(name, order.text, written, signal); return; }
    let answer = "";
    if (!written) this.ports.voice.start(name);
    await this.ports.ask(name, order.text, (delta) => {
      if (signal.aborted) return;
      answer += delta;
      if (!written) this.ports.voice.text(delta);
      this.show({ phase: "answering", answer });
    }, signal);
    if (signal.aborted) return;
    if (!answer.trim()) throw new Told(txt("{nombre} no ha contestado. Prueba otra vez.", { nombre: labelOf(name) }));
    this.last = { name, text: answer };
    if (!written) await this.ports.voice.end();
    this.after(name, signal);
  }
  /** El encargo sigue aunque mientras tanto se hable con otra persona; cada uno espera el suyo. */
  private async errand(name: ToolName, text: string, written: boolean, signal: AbortSignal) {
    this.errands.get(name)?.abort();
    const mine = new AbortController();
    this.errands.set(name, mine);
    const label = labelOf(name);
    try {
      this.show({ answer: "" });
      const reply = await this.ports.tell(name, text, mine.signal);
      if (mine.signal.aborted || this.closed) return;
      // No se corta a nadie: espera a que acabe lo que se esté diciendo.
      const taken = () => this.ports.voice.talking || this.view.phase === "called" || this.view.phase === "listening" || ((this.view.phase === "thinking" || this.view.phase === "answering") && this.view.name !== name);
      while (taken()) { await this.pause(300, mine.signal); if (mine.signal.aborted || this.closed) return; }
      const now = this.fresh();
      this.show({ ...QUIET, phase: "answering", name, asked: text, written });
      if (reply.kind === "asking") { this.show({ touch: "open-code" }); await this.speak(name, txt("{nombre} te pide permiso para seguir. Míralo y acéptalo con el dedo.", { nombre: label }), now, written); return; }
      if (reply.kind === "gone") { this.show({ touch: "open-code" }); await this.speak(name, txt("{nombre} se ha cerrado antes de contestar.", { nombre: label }), now, written); return; }
      const said = await this.ports.brief(reply.text, now).catch(() => plainAnswer(reply.text));
      if (!now.aborted) await this.speak(name, said, now, written);
    } catch (error) {
      if (mine.signal.aborted) return;
      this.fail(error, signal.aborted ? this.fresh() : signal, name);
    } finally { if (this.errands.get(name) === mine) this.errands.delete(name); }
  }
  private async speak(name: WakeName, text: string, signal: AbortSignal, written: boolean) {
    this.last = { name, text };
    this.show({ phase: "answering", name, answer: text, written });
    if (!written) { this.ports.voice.start(name); this.ports.voice.text(text); await this.ports.voice.end(); } else this.ports.beep("done");
    if (!signal.aborted) this.after(name, signal);
  }
  private after(name: WakeName, signal: AbortSignal) {
    this.show({ phase: "done" });
    if (this.ports.follow()) this.open = { name, until: Date.now() + FOLLOW_MS };
    void this.leave(signal);
  }
  /** La tarjeta se va sola, menos si hay que tocar algo o la respuesta es para leer. */
  private async leave(signal: AbortSignal) {
    await this.pause(CARD_MS, signal);
    if (!signal.aborted && this.view.phase === "done" && !this.view.touch && !this.view.written) this.show(QUIET);
  }
  private fail(error: unknown, signal: AbortSignal, name?: WakeName) {
    if (signal.aborted || this.closed) return;
    this.ports.voice.stop();
    this.show({ phase: "done", ...(name ? { name } : {}), problem: error instanceof Told ? error.message : txt("No ha salido bien. Prueba otra vez."), touch: error instanceof Told ? error.touch : null });
    void this.leave(signal);
  }
  get talking(): boolean { return this.ports.voice.talking; }
  /** Encargos a Claude o Codex sin contestar todavía. */
  get waitingFor(): ToolName[] { return [...this.errands.keys()]; }
  stop() { this.fresh(); this.open = null; this.before = null; this.show(QUIET); }
  close() { if (this.closed) return; this.stop(); this.closed = true; for (const errand of this.errands.values()) errand.abort(); this.errands.clear(); }
}
