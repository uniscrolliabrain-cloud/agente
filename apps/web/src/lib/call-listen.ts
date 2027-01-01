// ESCUCHA_EN_VIVO_V1 - pasa la voz a texto mientras la persona habla, con el dictado propio o con ElevenLabs Scribe
// en tiempo real, que hablan el mismo protocolo.
//
// El micrófono sigue decidiendo cuándo empieza y termina una frase. Si esta vía falla o tarda,
// `finish` devuelve null y la llamada envía el audio entero, como siempre: no se pierde lo dicho.
import { idioma } from "../i18n/index.ts";

const RATES = [8000, 16000, 22050, 24000, 44100, 48000];
/** Lo que se espera el texto final después de callarse. */
const LATE_MS = 1500;
type Socket = Pick<WebSocket, "send" | "close" | "readyState"> & { onmessage: ((event: { data: unknown }) => void) | null; onclose: (() => void) | null; onerror: (() => void) | null };

export function base64(chunks: Float32Array[]): string {
  let bytes = "";
  for (const chunk of chunks) for (const value of chunk) {
    const sample = Math.round(Math.max(-1, Math.min(1, value)) * 32767) & 0xffff;
    bytes += String.fromCharCode(sample & 255, sample >> 8);
  }
  return btoa(bytes);
}

export class LiveEar {
  private socket: Socket | null = null;
  private ready = false;
  private opening = false;
  private closed = false;
  private failures = 0;
  private spare = false;
  private mine = false;
  private rate = 0;
  /** Lo que aún no ha salido porque se está conectando. */
  private held: { audio: string; commit: boolean }[] = [];
  /** Una por frase cerrada, en orden. */
  private waiting: ((text: string | null) => void)[] = [];
  constructor(private readonly ports: {
    /** El pase. Con `own` se escucha en este servidor; con `spare` se pide el de ElevenLabs, porque el propio ha fallado. */
    token(spare: boolean): Promise<string | { token: string; provider?: "own" }>;
    onWords(text: string): void;
    connect?(url: string): Socket;
    late?: number;
  }) {}

  /** Se conecta antes de la primera frase, para no esperar entonces. */
  open(rate: number): void {
    if (this.closed || this.opening || this.socket || this.failures >= 2 || !RATES.includes(rate)) return;
    this.rate = rate; this.opening = true;
    void this.ports.token(this.spare).then((pass) => {
      const { token, provider } = typeof pass === "string" ? { token: pass, provider: undefined } : pass;
      this.opening = false;
      if (this.closed) return;
      this.mine = provider === "own";
      const query = new URLSearchParams({ model_id: "scribe_v2_realtime", token, audio_format: `pcm_${rate}`, commit_strategy: "manual", language_code: idioma() });
      const url = this.mine ? `${location.origin.replace(/^http/, "ws")}/api/calls/ear/live?token=${encodeURIComponent(token)}` : `wss://api.elevenlabs.io/v1/speech-to-text/realtime?${query}`;
      const socket = this.socket = this.ports.connect?.(url) ?? new WebSocket(url) as Socket;
      socket.onmessage = ({ data }) => { if (socket === this.socket) this.receive(String(data)); };
      socket.onclose = socket.onerror = () => { if (socket === this.socket) this.lose(); };
    }).catch(() => { this.opening = false; this.lose(); });
  }
  start(before: Float32Array[], rate: number): void { this.open(rate); this.give(before, false); }
  push(chunk: Float32Array): void { this.give([chunk], false); }
  /** La persona se ha callado. null: no hay texto por aquí. */
  finish(noise = false): Promise<string | null> {
    if (!this.socket && !this.opening) return Promise.resolve(null);
    return new Promise((resolve) => {
      const late = setTimeout(() => this.lose(noise), this.ports.late ?? LATE_MS);
      this.waiting.push((text) => { clearTimeout(late); resolve(text); });
      this.give([], true);
    });
  }
  /** Era un ruido: se cierra la frase para que no se mezcle con la siguiente. */
  drop(): void { void this.finish(true); }
  close(): void { this.closed = true; this.lose(); }

  private give(chunks: Float32Array[], commit: boolean): void {
    if (!this.socket && !this.opening) return;
    this.held.push({ audio: base64(chunks), commit });
    this.flush();
  }
  private flush(): void {
    if (!this.ready || !this.socket) return;
    try {
      for (const { audio, commit } of this.held.splice(0))
        this.socket.send(JSON.stringify({ message_type: "input_audio_chunk", audio_base_64: audio, commit, sample_rate: this.rate }));
    } catch { this.lose(); }
  }
  private receive(data: string): void {
    let message: { message_type?: unknown; text?: unknown; error?: unknown };
    try { message = JSON.parse(data); } catch { return; }
    const text = typeof message.text === "string" ? message.text.trim() : "";
    if (message.message_type === "session_started") { this.ready = true; this.flush(); }
    else if (message.message_type === "partial_transcript") { if (text && !this.waiting.length) this.ports.onWords(text); }
    else if (message.message_type === "committed_transcript") { this.failures = 0; this.waiting.shift()?.(text.slice(0, 4000)); }
    else if (message.error !== undefined) this.lose();
  }
  /** Se vuelve a conectar al empezar la frase siguiente; tras dos fallos seguidos, deja de intentarlo. */
  private lose(quiet = false): void {
    const { socket, waiting, ready } = this;
    this.socket = null; this.ready = false; this.held = []; this.waiting = [];
    // Un cierre por estar callado no es un fallo.
    if (!quiet && (!socket || (this.mine && !ready) || waiting.length)) {
      // El primer fallo del dictado propio no cuenta: se sigue con el de repuesto.
      if (this.mine && !this.spare) this.spare = true; else this.failures += 1;
    }
    if (socket) { socket.onmessage = socket.onclose = socket.onerror = null; try { socket.close(); } catch { /* ya estaba cerrada */ } }
    for (const settle of waiting) settle(null);
  }
}

/** Palabras que dejan la frase en el aire. */
const OPEN = /(?:^|\s)(?:y|e|o|u|ni|pero|que|porque|pues|si|como|cuando|donde|para|por|con|sin|de|del|a|al|en|el|la|los|las|un|una|mi|tu|su|es|o sea|este|eh|em)[.…]*$/i;
/** Cuánto silencio hace falta para dar por terminado lo dicho: poco si la frase está cerrada, más si se queda a medias. */
export function patience(text: string, meant?: "complete" | "open" | null): number {
  const said = text.trim();
  // Quien iba a contestar ha entendido la idea entera, o ha visto que falta lo que pide.
  if (meant === "complete") return 350;
  if (meant === "open") return 1600;
  if (!said) return 700;
  if (OPEN.test(said) || /(?:[,;:]|\.\.\.|…)$/.test(said)) return 1000;
  return /[.!?]$/.test(said) && said.split(/\s+/).length >= 3 ? 400 : 700;
}

/** Cada cuánto se adelanta al servidor lo que se va entendiendo: por palabras nuevas, no por cada cambio. */
export function ahead(send: (text: string) => void, now: () => number = () => performance.now()): { words(text: string): void; reset(): void } {
  let count = 0, at = -Infinity;
  return {
    words(text) {
      const total = text.split(/\s+/).filter(Boolean).length;
      if (total < 4 || total - count < 4 || now() - at < 1200) return;
      count = total; at = now(); send(text);
    },
    reset() { count = 0; },
  };
}
