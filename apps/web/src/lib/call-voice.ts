// CALLS_V1 - quién habla en una llamada, con qué voz y con qué cara, en orden.
import { txt } from "../i18n/index.ts";
//
// Todo entra en una sola cola: un cambio de persona espera a que la anterior termine, y a
// partir de ahí suenan la voz y la cara nuevas. Interrumpir vacía la cola y descarta lo que
// llegue tarde, pero no olvida quién está al habla.

/** Por donde sale el sonido: el altavoz o la cara. */
export interface Speaker {
  push(pcm: Uint8Array): void;
  /** Fin de lo que dice esta persona en este turno. */
  end(): void;
  stop(): void;
  close(): void;
  /** Volumen, de 0 a 1. */
  level(value: number): void;
  /** Milisegundos de sonido que quedan por oírse. */
  remaining(): number;
}
export interface VoicePorts {
  speech(key: string, text: string, signal: AbortSignal): Promise<ReadableStream<Uint8Array>>;
  /** Se usa una voz pedida por adelantado. */
  onReadyVoice?(): void;
  /** El altavoz, siempre disponible. */
  sound: Speaker;
  /** Abre la cara de alguien; ausente en las llamadas de voz. */
  openFace?(key: string, signal: AbortSignal): Promise<Speaker>;
  onSpeaker(key: string, face: "none" | "opening" | "ready"): void;
  onTalking(talking: boolean): void;
  onCaption(text: string): void;
  onProblem(message: string): void;
  wait?(ms: number): Promise<void>;
}
/** Lo que se dice si la respuesta tarda. Sin promesas: aún no se sabe qué va a contestar. */
export const FILLERS = [txt("Un momento."), txt("Déjame pensar."), txt("Un segundo.")];
type Item = { kind: "switch"; key: string } | { kind: "end" } | { kind: "phrase"; key: string; text: string; audio?: Promise<ReadableStream<Uint8Array> | null>; filler?: Filler };
/** Un «Un momento.» en marcha: si la respuesta llega antes de que suene, sobra. */
interface Filler { abort: AbortController; sounding: boolean }

/** Lo que se oye: sin marcas de formato, direcciones ni código. */
export function speakable(text: string): string {
  return text.replace(/```[\s\S]*?(```|$)/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, txt("el enlace"))
    .replace(/^\s*(#{1,6}|[-*•]|\d+[.)])\s+/gm, "").replace(/[*_`#|~]/g, "").replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "").replace(/\s+/g, " ").trim();
}
/** Corta por frases: la primera sale en cuanto está completa, sin esperar al resto. */
export function phrases(): { add(delta: string): string[]; rest(): string[] } {
  let pending = "", first = true;
  const clean = (part: string) => { const said = speakable(part); return /[\p{L}\p{N}]/u.test(said) ? [said] : []; };
  return {
    add(delta) {
      pending += delta;
      const out: string[] = [];
      const take = (end: number) => { first = false; out.push(...clean(pending.slice(0, end))); pending = pending.slice(end); };
      for (;;) {
        const code = pending.indexOf("```");
        const cut = /(?:[.!?…]+["»)\]*_]*\s+|\n+)/g;
        let match = cut.exec(pending);
        // «Sr. López» o «D. Juan» no terminan una frase.
        while (match && /(?:^|\s)(?:sr|sra|srta|dr|dra|d|dña|ud|uds|núm|pág|av|c|etc|\d+)\.\s+$/i.test(pending.slice(0, cut.lastIndex))) match = cut.exec(pending);
        const end = match ? cut.lastIndex : pending.length > 400 ? pending.lastIndexOf(" ", 380) + 1 || 380 : 0;
        if (!end || (code >= 0 && code < end && pending.indexOf("```", code + 3) < 0)) {
          // La voz arranca con el primer trozo que se sostiene solo, sin esperar a la frase entera.
          const pause = first && code < 0 && pending.length >= 45 ? /^[^\n]{24,}?[,;:]\s+/.exec(pending) : null;
          if (pause) take(pause[0].length);
          return out;
        }
        take(end);
      }
    },
    rest() { const last = clean(pending); pending = ""; first = true; return last; },
  };
}

const plain = (text: string) => speakable(text).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];
/** Lo oído mientras hablaba el profesional es su propia voz colada por el micrófono. */
export function isEcho(heard: string, said: string): boolean {
  const words = plain(heard), spoken = ` ${plain(said).join(" ")} `;
  if (!words.length) return true;
  if (words.length < 3) return spoken.includes(` ${words.join(" ")} `);
  const pairs = words.slice(1).map((word, i) => ` ${words[i]} ${word} `);
  return pairs.filter((pair) => spoken.includes(pair)).length / pairs.length >= 0.7;
}
/** «Vale», «sí», «ajá»: acompaña al que habla, no le quita la palabra. */
export const isNod = (heard: string): boolean => {
  const words = plain(heard);
  return words.length > 0 && words.length <= 3 && words.every((word) => /^(si|vale|ok|okey|okay|aja|claro|ya|mm+|m+hm+|eh|ah|bien|perfecto|genial|entiendo)$/.test(word));
};

/** Trozos de al menos una décima: los de la red llegan de 30 ms y sonarían entrecortados. */
const PIECE = 4800;

/** Ventana de 10 ms a 24 kHz y 16 bits; lo que se deja antes de la primera sílaba (80 ms) y lo más que se busca (1,5 s). */
const WINDOW = 480, KEEP = WINDOW * 8, SEARCH = WINDOW * 150, LOUD = 250;
/**
 * SIN_SILENCIO_V1 - quita el silencio con el que empieza cada voz: de 0,2 a 1,1 s según cuál, medido en `scripts/voz-medir`.
 * `pass` no da nada hasta que se oye algo; `rest` devuelve lo guardado si la frase acaba antes.
 */
export function trimStart(): { pass(part: Uint8Array): Uint8Array; rest(): Uint8Array } {
  let held = new Uint8Array(0), at = 0, loud = 0, open = false;
  const none = new Uint8Array(0);
  const release = (from: number) => { open = true; const out = held.slice(from); held = none; return out; };
  return {
    pass(part) {
      if (open) return part;
      const joined = new Uint8Array(held.length + part.length);
      joined.set(held); joined.set(part, held.length); held = joined;
      const view = new DataView(held.buffer);
      for (; at + WINDOW <= held.length; ) {
        let sum = 0;
        for (let i = at; i < at + WINDOW; i += 2) sum += view.getInt16(i, true) ** 2;
        loud = Math.sqrt(sum / (WINDOW / 2)) > LOUD ? loud + 1 : 0;
        at += WINDOW;
        // Dos ventanas seguidas: un chasquido suelto no es voz.
        if (loud === 2) return release(Math.max(0, at - 2 * WINDOW - KEEP));
        if (at >= SEARCH) return release(0);
      }
      return none;
    },
    rest: () => open ? none : release(0),
  };
}

export class CallVoice {
  private low = false;
  /** Lo último dicho, para reconocer el eco. */
  private said = "";
  private queue: Item[] = [];
  private epoch = 0;
  private abort = new AbortController();
  private running = false;
  private closed = false;
  private current: string | null = null;
  private target: string | null = null;
  private out: Speaker;
  private split = phrases();
  private readonly mute = new Set<string>();
  /** CARA_APARTE_V1 - la cara que se está abriendo y la que ya está lista, a la espera de un silencio para entrar. */
  private opening: AbortController | null = null;
  private face: { key: string; out: Speaker } | null = null;
  private saying = false;
  /** Lo que ha empezado a oírse de esta respuesta. */
  private heard: string[] = [];
  private filled = 0;
  private filling: Filler | null = null;
  private expected: { key: string; text: string; abort: AbortController; audio: Promise<ReadableStream<Uint8Array>> } | null = null;
  private readonly wait: (ms: number) => Promise<void>;
  constructor(private readonly ports: VoicePorts) {
    this.out = ports.sound;
    this.wait = ports.wait ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  }

  /** Pasa a hablar otra persona. Lo que diga la anterior se termina antes. */
  speaker(key: string): void {
    if (this.closed || this.target === key) return;
    this.flush();
    this.target = key;
    this.queue.push({ kind: "switch", key });
    void this.run();
  }
  text(delta: string): void { if (!this.closed) this.add(this.split.add(delta)); }
  /** Termina la respuesta. */
  flush(): void {
    if (this.closed) return;
    this.add(this.split.rest());
    this.queue.push({ kind: "end" });
    void this.run();
  }
  private add(said: string[]): void {
    const key = this.target;
    if (!key || !said.length) return;
    for (const text of said) this.queue.push({ kind: "phrase", key, text });
    const { filling } = this;
    if (filling) {
      // Ya hay respuesta: el «Un momento.» que aún no suena se tira; si está sonando, la de verdad se prepara a la vez.
      if (!filling.sounding) filling.abort.abort();
      this.prepare(this.queue.find((next) => next.kind === "phrase"));
    }
    void this.run();
  }

  /** RESPUESTA_ADELANTADA_V1 - pide la voz de una frase que quizá se diga. No suena: espera a que llegue la frase de verdad. */
  expect(text: string): void {
    const key = this.target;
    this.forget();
    if (this.closed || !key || !text || this.mute.has(key)) return;
    const abort = new AbortController(), audio = this.ports.speech(key, text, abort.signal);
    audio.catch(() => { if (this.expected?.audio === audio) this.expected = null; });
    this.expected = { key, text, abort, audio };
  }
  /** Ya no se va a decir. */
  forget(): void { const { expected } = this; this.expected = null; if (expected) { expected.abort.abort(); void expected.audio.then((voice) => voice.cancel()).catch(() => {}); } }

  /** La respuesta tarda: se dice algo corto, solo si no hay nada sonando ni a punto. */
  filler(): void {
    const key = this.target;
    if (this.closed || !key || key !== this.current || this.mute.has(key) || this.running || this.queue.length || this.out.remaining() > 0) return;
    const text = FILLERS[this.filled++ % FILLERS.length]!, filler: Filler = { abort: new AbortController(), sounding: false };
    // Si no sale a la primera no se insiste ni se avisa: es un detalle, no la respuesta.
    const audio = this.ports.speech(key, text, AbortSignal.any([this.abort.signal, filler.abort.signal])).catch(() => null);
    this.filling = filler;
    this.queue.push({ kind: "phrase", key, text, audio, filler });
    void this.run();
  }

  /** La persona ha empezado a hablar: callar ya. Devuelve lo que llegó a oír si le quedaba algo por decir; `writing`: aún la está escribiendo. */
  interrupt(writing = false): string | null {
    const left = writing || this.saying || this.talking, heard = this.heard.join(" ");
    this.heard = []; this.saying = false;
    this.epoch += 1;
    this.abort.abort();
    this.abort = new AbortController();
    this.queue = [];
    this.split = phrases();
    this.out.stop();
    this.hush(false);
    this.ports.onTalking(false);
    if (this.target && this.target !== this.current) this.queue.push({ kind: "switch", key: this.target });
    this.settle();
    void this.run();
    return left ? heard : null;
  }
  /** Parece que la persona habla: baja la voz sin perder el hilo hasta saber si es verdad. */
  hush(low: boolean): void {
    if (this.closed || this.low === low) return;
    this.low = low;
    this.out.level(low ? 0.25 : 1);
  }
  /** Quién está o va a estar al habla. */
  get who(): string | undefined { return this.target ?? undefined; }
  isEcho(heard: string): boolean { return isEcho(heard, this.said); }
  close(): void {
    if (this.closed) return;
    this.forget();
    this.closed = true;
    this.opening?.abort();
    this.face?.out.close(); this.face = null;
    this.epoch += 1;
    this.abort.abort();
    this.queue = [];
    this.out.stop();
    if (this.out !== this.ports.sound) this.out.close();
    this.ports.sound.close();
  }
  /** La cara se ha caído: sigue la misma persona, solo con su voz. */
  faceLost(): void {
    if (this.closed || (this.out === this.ports.sound && !this.face)) return;
    if (this.face) this.face = null; else this.use(this.ports.sound);
    if (this.current) this.ports.onSpeaker(this.current, "none");
  }
  /** Está hablando o a punto de hacerlo. */
  get talking(): boolean { return this.out.remaining() > 0 || this.queue.some((item) => item.kind === "phrase"); }

  private use(out: Speaker): void { this.out = out; out.level(this.low ? 0.25 : 1); }
  private prepare(item: Item | undefined): void {
    if (item?.kind !== "phrase" || item.audio || this.mute.has(item.key)) return;
    const { expected } = this;
    if (expected?.key === item.key && expected.text === item.text) {
      this.expected = null;
      const { signal } = this.abort;
      signal.addEventListener("abort", () => expected.abort.abort(), { once: true });
      this.ports.onReadyVoice?.();
      item.audio = expected.audio.catch((error: unknown) => signal.aborted || (error as { status?: number }).status !== undefined ? null : this.ports.speech(item.key, item.text, signal).catch(() => { this.ports.onProblem(txt("No se pudo oír la voz.")); return null; }));
      return;
    }
    // Las frases que ya esperan se piden juntas: menos pausas y mejor entonación.
    for (let at = this.queue.indexOf(item) + 1; ;) {
      const next = this.queue[at];
      if (next?.kind !== "phrase" || next.key !== item.key || next.audio || item.text.length + next.text.length > 220) break;
      item.text += ` ${next.text}`;
      this.queue.splice(at, 1);
    }
    const { key, text } = item, signal = this.abort.signal;
    item.audio = this.ports.speech(key, text, signal).catch(async (error: unknown) => {
      // Un tropiezo de la red no deja la frase sin decir. Si ha contestado el servidor, él ya ha insistido.
      if (signal.aborted || (error as { status?: number }).status !== undefined) throw error;
      await this.wait(300);
      signal.throwIfAborted();
      return this.ports.speech(key, text, signal);
    }).catch((error: unknown) => {
      if (error instanceof Error && error.name === "AbortError") return null;
      // Sin su voz no habla con la de otro: se lee.
      if ((error as { status?: number }).status === 409) this.mute.add(item.key);
      this.ports.onProblem(error instanceof Error ? error.message : txt("No se pudo oír la voz."));
      return null;
    });
  }
  private async drained(epoch: number): Promise<boolean> {
    while (epoch === this.epoch && this.out.remaining() > 0) await this.wait(Math.min(80, this.out.remaining()));
    return epoch === this.epoch;
  }
  private async run(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      while (this.queue.length && !this.closed) {
        const item = this.queue.shift()!, epoch = this.epoch;
        if (item.kind === "phrase") {
          this.prepare(item);
          this.prepare(this.queue.find((next) => next.kind === "phrase"));
          this.settle();
          this.saying = true;
          try { await this.say(item, epoch); } finally { this.saying = false; if (item.filler && this.filling === item.filler) this.filling = null; }
        } else {
          if (item.kind === "end") this.out.end();
          if (await this.drained(epoch)) { this.ports.onTalking(false); this.heard = []; this.settle(); }
          if (item.kind === "switch" && epoch === this.epoch) {
            // Su primera frase se va preparando mientras aparece.
            this.prepare(this.queue.find((next) => next.kind === "phrase"));
            this.change(item.key);
          }
        }
      }
    } finally { this.running = false; }
  }
  private async say(item: Extract<Item, { kind: "phrase" }>, epoch: number): Promise<void> {
    const audio = await item.audio;
    if (epoch !== this.epoch) { void audio?.cancel().catch(() => {}); return; }
    const { filler } = item;
    if (filler && (!audio || filler.abort.signal.aborted)) { void audio?.cancel().catch(() => {}); return; }
    // El texto acompaña a la voz: aparece cuando empieza a oírse.
    const ahead = this.out.remaining();
    if (!audio) { if (await this.drained(epoch)) this.ports.onCaption(item.text); return; }
    const shown = () => {
      void this.wait(ahead).then(() => { if (epoch === this.epoch) { if (!filler) this.heard.push(item.text); this.ports.onCaption(item.text); this.ports.onTalking(true); } });
      this.said = `${this.said} ${item.text}`.slice(-900);
    };
    if (!filler) shown();
    const reader = audio.getReader(), start = trimStart();
    let held: Uint8Array[] = [], size = 0;
    const give = (all: boolean) => {
      // Cada muestra son dos bytes y un trozo de la red puede partirla.
      const whole = size - (size % 2);
      if (!whole || (!all && size < PIECE)) return;
      const joined = new Uint8Array(size);
      let at = 0;
      for (const part of held) { joined.set(part, at); at += part.length; }
      held = size > whole ? [joined.slice(whole)] : []; size -= whole;
      if (filler && !filler.sounding) { filler.sounding = true; shown(); }
      this.out.push(joined.slice(0, whole));
    };
    const take = (part: Uint8Array) => { if (part.length) { held.push(part); size += part.length; } };
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (epoch !== this.epoch) { void reader.cancel().catch(() => {}); return; }
        if (filler && !filler.sounding && filler.abort.signal.aborted) { void reader.cancel().catch(() => {}); return; }
        if (done) { take(start.rest()); give(true); return; }
        take(start.pass(value));
        give(false);
      }
    } catch { if (epoch === this.epoch && !filler) { take(start.rest()); give(true); this.ports.onProblem(txt("Se cortó la voz.")); } }
  }
  /** Pasa a hablar otra persona. Su voz empieza ya, por el altavoz; la cara entra cuando esté y haya un silencio. */
  private change(key: string): void {
    this.opening?.abort(); this.opening = null;
    this.face?.out.close(); this.face = null;
    if (this.out !== this.ports.sound) { this.out.close(); this.use(this.ports.sound); }
    this.current = key;
    this.ports.onCaption("");
    if (!this.ports.openFace) { this.ports.onSpeaker(key, "none"); return; }
    this.ports.onSpeaker(key, "opening");
    // Interrumpir no cambia de persona: su cara se sigue abriendo. Solo la cancelan colgar o que hable otro.
    const abort = this.opening = new AbortController();
    void this.ports.openFace(key, abort.signal).then((out) => {
      if (this.closed || abort.signal.aborted) { out.close(); return; }
      this.face = { key, out };
      this.settle();
    }, (error: unknown) => {
      if (this.closed || abort.signal.aborted) return;
      this.ports.onSpeaker(key, "none");
      this.ports.onProblem(error instanceof Error ? error.message : txt("No se pudo abrir su cara."));
    });
  }
  /** La cara lista entra solo en silencio: a mitad de frase se oiría un salto. */
  private settle(): void {
    const { face } = this;
    if (this.closed || !face || this.saying || this.out.remaining() > 0) return;
    this.face = null;
    this.use(face.out);
    this.ports.onSpeaker(face.key, "ready");
  }
}
