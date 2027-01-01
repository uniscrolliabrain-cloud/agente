// Lleva una llamada con una voz en directo: conecta, cambia de voz sin colgar, mide lo que tarda y encarga a Agntia lo que haga falta.
// VOZ_DIRECTA_V1 - sin pantalla ni micrófono propios, para poder probarlo.
import { txt } from "../i18n/index.ts";
export interface Linea { who: "yo" | "voz"; text: string }
export interface Donde { threadId?: string; agent?: string }
export interface Enchufe { binaryType: string; send(data: string | ArrayBuffer): void; close(): void; onmessage: ((event: { data: unknown }) => void) | null; onclose: (() => void) | null }
export interface Puertos {
  open(voice: string, said: Linea[], where: Donde, signal: AbortSignal): Promise<{ id: string; token: string }>;
  connect(token: string): Enchufe;
  /** Busca lo que viene a cuento de unas palabras y se lo pasa a la voz. */
  whisper(id: string, words: string, where: Donde): Promise<unknown>;
  /** Lo contesta el chat de siempre, con sus permisos. */
  ask(words: string, shown: string, signal: AbortSignal): Promise<string>;
  play(pcm: Uint8Array): void;
  hush(): void;
  /** Milisegundos de voz que quedan por sonar. */
  left(): number;
  where(): Donde;
  show(view: Vista): void;
  now?(): number;
}
export interface Vista { state: "off" | "opening" | "live"; voice: string | null; lines: Linea[]; asking: boolean; problem: string;
  /** Lo que tarda cada voz en empezar a contestar, en ms. */ times: Record<string, number[]>;
  /** Segundos hablados con cada voz en esta llamada. */ seconds: Record<string, number> }

const LOUD = 0.018, QUIET_MS = 250, WHISPER_MS = 500, AGAIN_MS = 5_000, WORDS_MS = 500;
const FAILED = "Agntia no ha podido contestar a esto. No consta que se haya hecho nada: dilo así y no inventes el resultado.";

const audible = (data: ArrayBuffer) => { const view = new Int16Array(data, 0, data.byteLength >> 1); for (let i = 0; i < view.length; i += 8) if (Math.abs(view[i]!) > 200) return true; return false; };

export class Charla {
  view: Vista = { state: "off", voice: null, lines: [], asking: false, problem: "", times: {}, seconds: {} };
  private socket: Enchufe | null = null;
  private opening: AbortController | null = null;
  private session = "";
  private since = 0;
  private quietAt = 0;
  private quiet = 0;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private whisperTimers: ReturnType<typeof setTimeout>[] = [];
  private asked = new AbortController();
  private queue: Promise<void> = Promise.resolve();
  private waiting = 0;
  /** Líneas ya encargadas: no se vuelven a pedir. */
  private handed = new WeakSet<Linea>();
  private mine: Linea | null = null;
  private readonly now: () => number;
  constructor(private readonly ports: Puertos) { this.now = ports.now ?? Date.now; }

  /** Descuelga con una voz o, en plena llamada, cambia a ella con lo ya hablado. `again`: la misma, abierta de nuevo. */
  async use(voice: string, again = false): Promise<void> {
    if (!again && this.view.voice === voice && this.view.state !== "off") return;
    this.unplug();
    const control = this.opening = new AbortController();
    if (this.view.state === "off") this.set({ lines: [], seconds: {} });
    this.set({ state: "opening", voice, problem: "", asking: false });
    try {
      const said = this.view.lines.slice(-24).map(({ who, text }) => ({ who, text: text.trim().slice(0, 2000) })).filter((line) => line.text);
      const { id, token } = await this.ports.open(voice, said, this.ports.where(), control.signal);
      if (control.signal.aborted) return;
      const socket = this.socket = this.ports.connect(token);
      this.session = id;
      socket.binaryType = "arraybuffer";
      socket.onmessage = ({ data }) => { if (this.socket === socket) this.heard(data); };
      socket.onclose = () => { if (this.socket === socket) this.off(this.view.problem || txt("Se ha cortado la llamada.")); };
    } catch (error) {
      if (!control.signal.aborted) this.off(error instanceof Error && error.message ? error.message : txt("No se ha podido abrir esta voz."));
    }
  }
  hang(): void { this.off(""); }

  /** Un trozo del micrófono, con su volumen. */
  mic(pcm: ArrayBuffer, level: number, ms: number): void {
    if (this.view.state !== "live" || !this.socket) return;
    this.socket.send(pcm);
    if (level > LOUD && this.now() >= this.sounding) { this.quiet = 0; this.quietAt = 0; this.spoke = true; }
    else if (this.spoke && (this.quiet += ms) >= QUIET_MS && !this.quietAt) this.quietAt = this.now() - this.quiet;
  }
  private spoke = false;
  /** Otra voz acaba de coger la llamada: su frase no sigue la de la anterior. */
  private anew = false;
  /** Hasta cuándo suena la voz. */
  private sounding = 0;

  private heard(data: unknown): void {
    if (data instanceof ArrayBuffer) {
      const pcm = new Uint8Array(data);
      this.ports.play(pcm);
      // Alguna voz manda también sus silencios: no son una respuesta.
      if (!audible(data)) return;
      // De que la persona calla a que suena la voz.
      if (this.spoke && this.quietAt && this.now() >= this.sounding && this.view.voice) {
        const took = this.now() - this.quietAt;
        if (took > 0 && took < 20_000) this.set({ times: { ...this.view.times, [this.view.voice]: [...this.view.times[this.view.voice] ?? [], took] } });
      }
      this.spoke = false; this.quietAt = 0; this.quiet = 0;
      this.sounding = this.now() + this.ports.left();
      return;
    }
    let event: { type?: string; text?: string; whole?: true; id?: string; end?: true };
    try { event = JSON.parse(String(data)) as typeof event; } catch { return; }
    if (event.type === "ready") { this.since = this.now(); this.set({ state: "live" }); }
    else if (event.type === "stop") { this.ports.hush(); this.sounding = 0; }
    else if (event.type === "mine" && event.text) { this.write(event.text, event.whole === true); this.plan(); }
    else if (event.type === "theirs" && event.text) this.add("voz", event.text);
    else if (event.type === "ask" && event.id) this.hand(event.id);
    else if (event.type === "problem" && event.text) { if (event.end) this.off(event.text); else this.set({ problem: event.text }); }
  }
  private add(who: Linea["who"], text: string): void {
    const lines = [...this.view.lines], last = lines.at(-1);
    if (last?.who === who && !this.anew) last.text += text;
    else lines.push({ who, text: text.trimStart() });
    this.anew = false;
    this.set({ lines: lines.slice(-60) });
  }
  private write(text: string, whole: boolean): void {
    if (!whole) {
      if (this.mine && this.view.lines.at(-1) === this.mine) this.add("yo", text);
      else { this.add("yo", text); this.mine = this.view.lines.at(-1)!; }
      return;
    }
    // La frase entera sustituye a la que iba a medias; si la voz ya contesta, va delante de su respuesta.
    const lines = [...this.view.lines], last = lines.at(-1);
    if (this.mine && lines.includes(this.mine)) this.mine.text = text;
    else if (last?.who === "voz") lines.splice(-1, 0, { who: "yo", text });
    else lines.push({ who: "yo", text });
    this.mine = null;
    this.set({ lines });
  }

  /** Tras una pausa se buscan apuntes, y otra vez poco después, cuando Slow ya ha pensado. */
  private plan(): void {
    for (const timer of this.whisperTimers) this.cancel(timer);
    const session = this.session, go = () => {
      if (session !== this.session || this.view.state !== "live") return;
      const words = this.view.lines.filter((line) => line.who === "yo").slice(-3).map((line) => line.text.trim()).join(" ").slice(-1500);
      if (words) void this.ports.whisper(session, words, this.ports.where()).catch(() => {});
    };
    this.whisperTimers = [this.later(WHISPER_MS, go), this.later(AGAIN_MS, go)];
  }

  /** La voz pide ayuda. Se encargan las palabras de la persona, nunca las de la voz. */
  private hand(id: string): void {
    const socket = this.socket, signal = this.asked.signal;
    this.waiting += 1; this.set({ asking: true });
    this.queue = this.queue.then(async () => {
      // Lo último que se ha dicho puede llegar escrito un poco después.
      await new Promise<void>((done) => { this.later(WORDS_MS, done); signal.addEventListener("abort", () => done(), { once: true }); });
      if (signal.aborted) return;
      const request = this.request();
      const text = request ? await this.ports.ask(request.words, request.shown, signal).catch(() => FAILED) : "No se ha entendido qué quiere la persona. Pídele que lo repita.";
      if (signal.aborted || this.socket !== socket) return;
      socket?.send(JSON.stringify({ type: "answer", id, text: text.trim().slice(0, 6000) || FAILED }));
    }).finally(() => { if (!signal.aborted) { this.waiting -= 1; this.set({ asking: this.waiting > 0 }); } });
  }
  private request(): { words: string; shown: string } | null {
    const lines = this.view.lines, fresh = lines.filter((line) => line.who === "yo" && line.text.trim() && !this.handed.has(line)).slice(-2);
    // Dos encargos seguidos de la misma frase: vale la última que se dijo.
    const mine = fresh.length ? fresh : lines.filter((line) => line.who === "yo" && line.text.trim()).slice(-1);
    if (!mine.length) return null;
    for (const line of mine) this.handed.add(line);
    const shown = mine.map((line) => line.text.trim()).join(" ").slice(0, 3000), before = lines[lines.indexOf(mine[0]!) - 1];
    // «Sí, ese» no se entiende sin lo que se había preguntado.
    return { shown, words: before?.who === "voz" && shown.length < 80 ? `${shown}\n\n(Hablando por voz. Justo antes me habías dicho: «${before.text.trim().slice(-400)}»)` : shown };
  }

  private later(ms: number, work: () => void): ReturnType<typeof setTimeout> { const timer = setTimeout(() => { this.timers.delete(timer); work(); }, ms); this.timers.add(timer); return timer; }
  private cancel(timer: ReturnType<typeof setTimeout>): void { clearTimeout(timer); this.timers.delete(timer); }
  private unplug(): void {
    this.opening?.abort(); this.opening = null;
    this.asked.abort(); this.asked = new AbortController(); this.queue = Promise.resolve(); this.waiting = 0;
    for (const timer of [...this.timers]) this.cancel(timer);
    const { voice } = this.view;
    if (this.since && voice) this.set({ seconds: { ...this.view.seconds, [voice]: (this.view.seconds[voice] ?? 0) + (this.now() - this.since) / 1000 } });
    this.since = 0; this.session = ""; this.mine = null; this.anew = true; this.spoke = false; this.quiet = 0; this.quietAt = 0; this.sounding = 0;
    const socket = this.socket; this.socket = null;
    socket?.close(); this.ports.hush();
  }
  /** Lo hablado con cada voz hasta este momento. */
  spent(): Record<string, number> {
    const { voice, seconds } = this.view;
    return this.since && voice ? { ...seconds, [voice]: (seconds[voice] ?? 0) + (this.now() - this.since) / 1000 } : seconds;
  }
  private off(problem: string): void { this.unplug(); this.set({ state: "off", asking: false, problem }); }
  private set(change: Partial<Vista>): void { this.view = { ...this.view, ...change }; this.ports.show(this.view); }
}
