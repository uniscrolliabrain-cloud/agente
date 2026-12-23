// CALLS_V1 - quién habla en una llamada, con qué voz y con qué cara, en orden.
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
  /** Milisegundos de sonido que quedan por oírse. */
  remaining(): number;
}
export interface VoicePorts {
  speech(key: string, text: string, signal: AbortSignal): Promise<ReadableStream<Uint8Array>>;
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
type Item = { kind: "switch"; key: string } | { kind: "end" } | { kind: "phrase"; key: string; text: string; audio?: Promise<ReadableStream<Uint8Array> | null> };

/** Lo que se oye: sin marcas de formato, direcciones ni código. */
export function speakable(text: string): string {
  return text.replace(/```[\s\S]*?(```|$)/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "el enlace")
    .replace(/^\s*(#{1,6}|[-*•]|\d+[.)])\s+/gm, "").replace(/[*_`#|~]/g, "").replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "").replace(/\s+/g, " ").trim();
}
/** Corta por frases: la primera sale en cuanto está completa, sin esperar al resto. */
export function phrases(): { add(delta: string): string[]; rest(): string[] } {
  let pending = "";
  const clean = (part: string) => { const said = speakable(part); return /[\p{L}\p{N}]/u.test(said) ? [said] : []; };
  return {
    add(delta) {
      pending += delta;
      const out: string[] = [];
      for (;;) {
        const code = pending.indexOf("```");
        const cut = /(?:[.!?…]+["»)\]*_]*\s+|\n+)/g;
        let match = cut.exec(pending);
        // «Sr. López» o «D. Juan» no terminan una frase.
        while (match && /(?:^|\s)(?:sr|sra|srta|dr|dra|d|dña|ud|uds|núm|pág|av|c|etc|\d+)\.\s+$/i.test(pending.slice(0, cut.lastIndex))) match = cut.exec(pending);
        const end = match ? cut.lastIndex : pending.length > 400 ? pending.lastIndexOf(" ", 380) + 1 || 380 : 0;
        if (!end || (code >= 0 && code < end && pending.indexOf("```", code + 3) < 0)) return out;
        out.push(...clean(pending.slice(0, end)));
        pending = pending.slice(end);
      }
    },
    rest() { const last = clean(pending); pending = ""; return last; },
  };
}

export class CallVoice {
  private queue: Item[] = [];
  private epoch = 0;
  private abort = new AbortController();
  private readonly life = new AbortController();
  private running = false;
  private closed = false;
  private current: string | null = null;
  private target: string | null = null;
  private out: Speaker;
  private split = phrases();
  private readonly mute = new Set<string>();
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
    void this.run();
  }

  /** La persona ha empezado a hablar: callar ya. */
  interrupt(): void {
    this.epoch += 1;
    this.abort.abort();
    this.abort = new AbortController();
    this.queue = [];
    this.split = phrases();
    this.out.stop();
    this.ports.onTalking(false);
    if (this.target && this.target !== this.current) this.queue.push({ kind: "switch", key: this.target });
    void this.run();
  }
  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.life.abort();
    this.epoch += 1;
    this.abort.abort();
    this.queue = [];
    this.out.stop();
    if (this.out !== this.ports.sound) this.out.close();
    this.ports.sound.close();
  }
  /** La cara se ha caído: sigue la misma persona, solo con su voz. */
  faceLost(): void {
    if (this.closed || this.out === this.ports.sound) return;
    this.out = this.ports.sound;
    if (this.current) this.ports.onSpeaker(this.current, "none");
  }
  /** Está hablando o a punto de hacerlo. */
  get talking(): boolean { return this.out.remaining() > 0 || this.queue.some((item) => item.kind === "phrase"); }

  private prepare(item: Item | undefined): void {
    if (item?.kind !== "phrase" || item.audio || this.mute.has(item.key)) return;
    item.audio = this.ports.speech(item.key, item.text, this.abort.signal).catch((error: unknown) => {
      if (error instanceof Error && error.name === "AbortError") return null;
      // Sin su voz no habla con la de otro: se lee.
      if ((error as { status?: number }).status === 409) this.mute.add(item.key);
      this.ports.onProblem(error instanceof Error ? error.message : "No se pudo oír la voz.");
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
          await this.say(item, epoch);
        } else {
          if (item.kind === "end") this.out.end();
          if (await this.drained(epoch)) this.ports.onTalking(false);
          if (item.kind === "switch" && epoch === this.epoch) {
            // Su primera frase se va preparando mientras aparece.
            this.prepare(this.queue.find((next) => next.kind === "phrase"));
            await this.change(item.key);
          }
        }
      }
    } finally { this.running = false; }
  }
  private async say(item: Extract<Item, { kind: "phrase" }>, epoch: number): Promise<void> {
    const audio = await item.audio;
    if (epoch !== this.epoch) { void audio?.cancel().catch(() => {}); return; }
    // El texto acompaña a la voz: aparece cuando empieza a oírse.
    const ahead = this.out.remaining();
    if (!audio) { if (await this.drained(epoch)) this.ports.onCaption(item.text); return; }
    void this.wait(ahead).then(() => { if (epoch === this.epoch) { this.ports.onCaption(item.text); this.ports.onTalking(true); } });
    const reader = audio.getReader();
    let odd: number | null = null;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (epoch !== this.epoch) { void reader.cancel().catch(() => {}); return; }
        if (done) return;
        // Cada muestra son dos bytes y un trozo puede partirla.
        const joined: Uint8Array = odd === null ? value : new Uint8Array([odd, ...value]);
        const whole = joined.length - (joined.length % 2);
        odd = whole < joined.length ? joined[whole]! : null;
        if (whole) this.out.push(joined.slice(0, whole));
      }
    } catch { if (epoch === this.epoch) this.ports.onProblem("Se cortó la voz."); }
  }
  private async change(key: string): Promise<void> {
    if (this.out !== this.ports.sound) { this.out.close(); this.out = this.ports.sound; }
    this.current = key;
    this.ports.onCaption("");
    if (!this.ports.openFace) { this.ports.onSpeaker(key, "none"); return; }
    this.ports.onSpeaker(key, "opening");
    // Interrumpir no cambia de persona: su cara se sigue abriendo. Solo colgar la cancela.
    try {
      const face = await this.ports.openFace(key, this.life.signal);
      if (this.closed) { face.close(); return; }
      this.out = face;
      this.ports.onSpeaker(key, "ready");
    } catch (error) {
      if (this.closed) return;
      this.ports.onSpeaker(key, "none");
      this.ports.onProblem(error instanceof Error ? error.message : "No se pudo abrir su cara.");
    }
  }
}
