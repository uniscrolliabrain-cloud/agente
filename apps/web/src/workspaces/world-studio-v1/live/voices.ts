// VOCES_V1 - los personajes con IA y los MCP hablan con las voces propias del servidor (Pocket TTS).
// Si el servidor no tiene motor de voz o falla, habla la voz del navegador. También el micrófono para hablarles.
import { captureSession, isDemoSession, apiFetch } from "../../../api/client";
import { hear, openEar } from "../../../api/calls";
import { loudspeaker, openMic, type Mic } from "../../../lib/call-audio";
import { LiveEar } from "../../../lib/call-listen";
import { speakable } from "../../../lib/call-voice";
import { muestras } from "../../../lib/pcm";
import type { BrainRequest } from "./characters";
import type { GameAudio } from "./sound";
import { porEfectos } from "../../../voz-fx/cadena";
import type { VozFxGuardado } from "../../../../../../packages/domain/src/voz-fx";

export interface GameVoiceInfo { id: string; nombre: string; tipo: string }
/** Voces propias del motor del servidor, por si la lista no llega: así se puede elegir igual. */
export const FALLBACK_VOICES: readonly GameVoiceInfo[] = [
  { id: "lola", nombre: "Lola", tipo: "mujer" }, { id: "vera", nombre: "Vera", tipo: "mujer" }, { id: "alba", nombre: "Alba", tipo: "mujer" },
  { id: "estelle", nombre: "Estelle", tipo: "mujer" }, { id: "eve", nombre: "Eve", tipo: "mujer" }, { id: "marius", nombre: "Marius", tipo: "hombre" },
  { id: "paul", nombre: "Paul", tipo: "hombre" }, { id: "george", nombre: "George", tipo: "hombre" }, { id: "charles", nombre: "Charles", tipo: "hombre" },
  { id: "anna", nombre: "Anna", tipo: "mujer" }, { id: "azelma", nombre: "Azelma", tipo: "mujer" }, { id: "caro_davy", nombre: "Caro", tipo: "mujer" }, { id: "eponine", nombre: "Eponine", tipo: "mujer" },
  { id: "fantine", nombre: "Fantine", tipo: "mujer" }, { id: "jane", nombre: "Jane", tipo: "mujer" }, { id: "mary", nombre: "Mary", tipo: "mujer" }, { id: "giovanni", nombre: "Giovanni", tipo: "hombre" },
  { id: "bill_boerst", nombre: "Bill", tipo: "hombre" }, { id: "javert", nombre: "Javert", tipo: "hombre" }, { id: "michael", nombre: "Michael", tipo: "hombre" }, { id: "peter_yearsley", nombre: "Peter", tipo: "hombre" }, { id: "stuart_bell", nombre: "Stuart", tipo: "hombre" },
];
export async function listVoices(): Promise<GameVoiceInfo[]> {
  if (isDemoSession()) return [...FALLBACK_VOICES];
  try {
    const res = await apiFetch<{ voces: GameVoiceInfo[] }>("/api/mundos/voces");
    return res.voces.length ? res.voces : [...FALLBACK_VOICES];
  } catch { return [...FALLBACK_VOICES]; }
}

/** Pide una frase al motor propio y devuelve PCM a 24 kHz, o nulo si no está configurado o falla. */
export async function requestSpeech(voz: string, texto: string, signal: AbortSignal): Promise<ReadableStream<Uint8Array> | null> {
  const { session } = captureSession();
  if (!session?.token || isDemoSession()) return null;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` };
    if (session.tenantId) headers["X-Tenant-Id"] = session.tenantId;
    const res = await fetch("/api/mundos/habla", { method: "POST", headers, body: JSON.stringify({ voz, texto }), signal, cache: "no-store", redirect: "error" });
    if (!res.ok || !res.body) { await res.body?.cancel().catch(() => undefined); return null; }
    return res.body;
  } catch { return null; }
}

/** Voz de los personajes: primero la del servidor; si no, la del navegador. Una frase cada vez. */
export class GameVoice {
  private speaking = false;
  private abort: AbortController | null = null;
  private speaker: ReturnType<typeof loudspeaker> | null = null;
  constructor(private readonly audio: GameAudio) {}
  /** Lo último que ha sonado: si vuelve por el micrófono, no lo has dicho tú. */
  last = "";
  /** Con el volumen de voces a cero no hay nada que esperar. */
  get audible(): boolean { return this.audio.volume.voz > 0; }
  get isSpeaking(): boolean { return this.speaking; }
  stop(): void { this.abort?.abort(); this.abort = null; this.speaker?.stop(); this.speaker = null; try { globalThis.speechSynthesis?.cancel(); } catch { /* sin voz del navegador */ } this.speaking = false; }

  async speak(text: string, voz: string, hooks: { onSound?: () => void; onEnd?: () => void } = {}, fx?: VozFxGuardado): Promise<void> {
    const said = speakable(text).slice(0, 600);
    if (!said) return;
    this.stop();
    await this.audio.unlock();
    const ctrl = new AbortController(); this.abort = ctrl; this.speaking = true; this.last = said;
    try {
      const stream = await requestSpeech(voz, said, ctrl.signal);
      if (stream && this.audio.ctx) { await this.playPcm(stream, ctrl.signal, hooks.onSound, fx); return; }
      if (stream) await stream.cancel().catch(() => undefined);
      if (!ctrl.signal.aborted) hooks.onSound?.();
      if (!ctrl.signal.aborted) await this.browserSpeak(said, voz, ctrl.signal);
    } finally {
      if (this.abort === ctrl) { this.abort = null; this.speaking = false; }
      hooks.onEnd?.();
    }
  }
  private async playPcm(stream: ReadableStream<Uint8Array>, signal: AbortSignal, onSound?: () => void, fx?: VozFxGuardado): Promise<void> {
    let first = true; const ctx = this.audio.ctx; if (!ctx) { await stream.cancel().catch(() => undefined); return; }
    const box = await porEfectos(ctx, this.audio.voiceOut ?? ctx.destination, fx);
    const speaker = loudspeaker(ctx, 24000, box.entra); this.speaker = speaker; speaker.level(this.audio.volume.voz);
    const reader = stream.getReader(), join = muestras();
    const stop = () => { speaker.stop(); void reader.cancel().catch(() => undefined); };
    signal.addEventListener("abort", stop, { once: true });
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done || signal.aborted) break;
        const whole = value?.length ? join(value) : null;
        if (whole) { speaker.push(whole); if (first) { first = false; onSound?.(); } }
      }
      while (!signal.aborted && speaker.remaining() > 20) await new Promise((r) => setTimeout(r, 60));
    } finally { speaker.stop(); box.quita(); signal.removeEventListener("abort", stop); if (this.speaker === speaker) this.speaker = null; }
  }
  private browserSpeak(text: string, voz: string, signal: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      const synth = globalThis.speechSynthesis; if (!synth || typeof SpeechSynthesisUtterance === "undefined") { resolve(); return; }
      try { synth.cancel(); } catch { /* nada */ }
      const u = new SpeechSynthesisUtterance(text);
      let h = 0; for (const ch of voz) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const list = synth.getVoices(), wantsWoman = /^(lola|vera|alba|estelle|eve|anna|jane|mary|fantine|eponine|caro_davy|azelma)$/.test(voz);
      const spanish = list.filter((v) => /^es/i.test(v.lang));
      const pick = spanish.find((v) => wantsWoman ? /female|mujer|monica|helena|paulina|laura|sabina/i.test(v.name) : /male|hombre|jorge|diego|juan|carlos|pablo/i.test(v.name)) ?? spanish[0];
      if (pick) u.voice = pick;
      u.lang = "es-ES"; u.rate = 1.02; u.pitch = wantsWoman ? 1.12 : 0.92;
      let done = false; const finish = () => { if (done) return; done = true; signal.removeEventListener("abort", cancel); resolve(); };
      const cancel = () => { try { synth.cancel(); } catch { /* nada */ } finish(); };
      signal.addEventListener("abort", cancel, { once: true });
      u.onend = finish; u.onerror = finish;
      try { synth.speak(u); } catch { finish(); }
    });
  }
}

/** Traduce la petición del mastermind al cerebro del servidor, que devuelve decir + acción. */
export async function characterModel(req: BrainRequest): Promise<string> {
  if (isDemoSession()) throw new Error("sin cerebro en la demo");
  const answer = await apiFetch<{ decir: string; accion: string | null }>("/api/mundos/personaje", {
    method: "POST",
    body: {
      nombre: req.profile.name, rol: req.profile.role, personalidad: req.profile.personality, historia: req.profile.story, metas: req.profile.goals, conflicto: req.profile.conflict, instrucciones: req.profile.prompt,
      conocimiento: req.profile.knowledge, contexto: req.context, mensaje: req.message,
      historial: req.history.slice(-10).map((m) => ({ dice: m.dice, texto: m.texto })), capacidades: req.capabilities,
    },
  });
  return JSON.stringify({ decir: answer.decir, accion: answer.accion });
}

const palabras = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[a-zñ0-9]+/g) ?? [];
/** Lo que se ha colado por el altavoz mientras hablaba un personaje. */
export function esEco(oido: string, dicho: string): boolean {
  const en = new Set(palabras(dicho)), mias = palabras(oido); return mias.length > 0 && mias.filter((w) => en.has(w)).length >= mias.length * 0.6;
}

/** MICRO_VIVO_V1 - micrófono del juego: escribe lo que dices mientras lo dices y, al callar, lo da por dicho. */
export class ConversationEar {
  private mic: Mic | null = null;
  private live: LiveEar | null = null;
  private ctrl = new AbortController();
  /** Las frases van en fila: hablar deprisa no pierde ninguna. */
  private line: Promise<void> = Promise.resolve();
  private over = false;
  constructor(private readonly opts: {
    /** Mientras habla un personaje no se le escucha a sí mismo. */
    talking(): boolean; /** Lo último que ha dicho un personaje. */ said?(): string;
    onText(text: string): void; /** Lo que va de frase; vacío si no era nada. */ onWords?(text: string): void; onError?(message: string): void;
  }) {}
  get open(): boolean { return this.mic !== null; }
  async start(): Promise<void> {
    if (this.mic) return;
    if (isDemoSession()) throw new Error("Para hablar por voz hace falta una sesión real.");
    const { opts, ctrl } = this, mine = (text: string) => !(this.over && esEco(text, opts.said?.() ?? ""));
    const live = this.live = new LiveEar({ token: openEar, onWords: (text) => { if (!ctrl.signal.aborted && mine(text)) opts.onWords?.(text); } });
    const mic = await openMic({
      talking: () => opts.talking(), onReady: (rate) => live.open(rate), patience: () => 750, onResume() {}, onLevel() {},
      onStart: (before, rate) => { this.over = opts.talking(); live.start(before, rate); }, onAudio: (chunk) => live.push(chunk),
      onDrop: () => { live.drop(); opts.onWords?.(""); },
      onSaid: (audio) => { const over = this.over, text = live.finish(); this.line = this.line.then(() => this.hearIt(audio, text, over, ctrl.signal)); },
    }).catch((e: unknown) => { live.close(); throw e; });
    if (ctrl.signal.aborted) { mic.close(); live.close(); return; }
    this.mic = mic;
  }
  private async hearIt(audio: Blob, live: Promise<string | null>, over: boolean, signal: AbortSignal): Promise<void> {
    try {
      // Vacío es que no había palabras; nulo, que la vía en directo ha fallado y hay que mandar el audio entero.
      const text = ((await live) ?? await hear(audio, signal)).trim().slice(0, 600); if (signal.aborted) return;
      if (/[\p{L}\p{N}]/u.test(text) && !(over && esEco(text, this.opts.said?.() ?? ""))) this.opts.onText(text); else this.opts.onWords?.("");
    } catch { if (!signal.aborted) { this.opts.onWords?.(""); this.opts.onError?.("No te he podido oír. Prueba a escribir."); } }
  }
  stop(): void {
    this.ctrl.abort(); this.ctrl = new AbortController(); this.live?.close(); this.live = null;
    try { this.mic?.close(); } catch { /* ya cerrado */ }
    this.mic = null;
  }
}
