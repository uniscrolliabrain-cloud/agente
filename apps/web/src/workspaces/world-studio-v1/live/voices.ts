// VOCES_V1 - los personajes con IA y los MCP hablan con las voces propias del servidor (Pocket TTS).
// Si el servidor no tiene motor de voz o falla, habla la voz del navegador. También el micrófono para hablarles.
import { captureSession, isDemoSession, apiFetch } from "../../../api/client";
import { hear } from "../../../api/calls";
import { loudspeaker, openMic, type Mic } from "../../../lib/call-audio";
import { speakable } from "../../../lib/call-voice";
import type { BrainRequest } from "./characters";
import type { GameAudio } from "./sound";

export interface GameVoiceInfo { id: string; nombre: string; tipo: string }
/** Voces propias del motor del servidor, por si la lista no llega: así se puede elegir igual. */
export const FALLBACK_VOICES: readonly GameVoiceInfo[] = [
  { id: "lola", nombre: "Lola", tipo: "mujer" }, { id: "vera", nombre: "Vera", tipo: "mujer" }, { id: "alba", nombre: "Alba", tipo: "mujer" },
  { id: "estelle", nombre: "Estelle", tipo: "mujer" }, { id: "eve", nombre: "Eve", tipo: "mujer" }, { id: "marius", nombre: "Marius", tipo: "hombre" },
  { id: "paul", nombre: "Paul", tipo: "hombre" }, { id: "george", nombre: "George", tipo: "hombre" }, { id: "charles", nombre: "Charles", tipo: "hombre" },
];
export async function listVoices(): Promise<GameVoiceInfo[]> {
  if (isDemoSession()) return [...FALLBACK_VOICES];
  try {
    const res = await apiFetch<{ voces: GameVoiceInfo[] }>("/api/mundos/voces");
    return res.voces.length ? res.voces : [...FALLBACK_VOICES];
  } catch { return [...FALLBACK_VOICES]; }
}

/** Pide una frase al motor propio y devuelve PCM a 24 kHz, o nulo si no está configurado o falla. */
async function requestSpeech(voz: string, texto: string, signal: AbortSignal): Promise<ReadableStream<Uint8Array> | null> {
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
  get isSpeaking(): boolean { return this.speaking; }
  stop(): void { this.abort?.abort(); this.abort = null; this.speaker?.stop(); this.speaker = null; try { globalThis.speechSynthesis?.cancel(); } catch { /* sin voz del navegador */ } this.speaking = false; }

  async speak(text: string, voz: string, hooks: { onStart?: () => void; onEnd?: () => void } = {}): Promise<void> {
    const said = speakable(text).slice(0, 600);
    if (!said) return;
    this.stop();
    await this.audio.unlock();
    const ctrl = new AbortController(); this.abort = ctrl; this.speaking = true; hooks.onStart?.();
    try {
      const stream = await requestSpeech(voz, said, ctrl.signal);
      if (stream && this.audio.ctx) { await this.playPcm(stream, ctrl.signal); return; }
      if (stream) await stream.cancel().catch(() => undefined);
      if (!ctrl.signal.aborted) await this.browserSpeak(said, voz, ctrl.signal);
    } finally {
      if (this.abort === ctrl) { this.abort = null; this.speaking = false; }
      hooks.onEnd?.();
    }
  }
  private async playPcm(stream: ReadableStream<Uint8Array>, signal: AbortSignal): Promise<void> {
    const ctx = this.audio.ctx; if (!ctx) { await stream.cancel().catch(() => undefined); return; }
    const speaker = loudspeaker(ctx, 24000, this.audio.voiceOut ?? undefined); this.speaker = speaker; speaker.level(this.audio.volume.voz);
    const reader = stream.getReader();
    const stop = () => { speaker.stop(); void reader.cancel().catch(() => undefined); };
    signal.addEventListener("abort", stop, { once: true });
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done || signal.aborted) break;
        if (value?.length) speaker.push(value);
      }
      while (!signal.aborted && speaker.remaining() > 20) await new Promise((r) => setTimeout(r, 60));
    } finally { speaker.stop(); signal.removeEventListener("abort", stop); if (this.speaker === speaker) this.speaker = null; }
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
      nombre: req.profile.name, rol: req.profile.role, personalidad: req.profile.personality, historia: req.profile.story, metas: req.profile.goals,
      conocimiento: req.profile.knowledge, contexto: req.context, mensaje: req.message,
      historial: req.history.slice(-10).map((m) => ({ dice: m.dice, texto: m.texto })), capacidades: req.capabilities,
    },
  });
  return JSON.stringify({ decir: answer.decir, accion: answer.accion });
}

/** Micrófono para hablar con los personajes: escucha, corta la frase al callar y la pasa a texto con el oído propio. */
export class ConversationEar {
  private mic: Mic | null = null;
  private ctrl = new AbortController();
  private busy = false;
  constructor(private readonly opts: {
    /** Mientras habla un personaje no se le escucha a sí mismo. */
    talking(): boolean; onText(text: string): void; onError?(message: string): void; onHeard?(): void;
  }) {}
  get open(): boolean { return this.mic !== null; }
  async start(): Promise<void> {
    if (this.mic) return;
    if (isDemoSession()) throw new Error("Para hablar por voz hace falta una sesión real.");
    const mic = await openMic({
      talking: () => this.opts.talking(), onStart() {}, onAudio() {}, onReady() {}, onResume() {}, patience: () => 650,
      onSaid: (audio) => { void this.hearIt(audio); }, onDrop() {}, onLevel() {},
    });
    this.mic = mic;
  }
  private async hearIt(audio: Blob): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      const text = (await hear(audio, this.ctrl.signal)).trim().slice(0, 600);
      if (text) { this.opts.onHeard?.(); this.opts.onText(text); }
    } catch { this.opts.onError?.("No te he podido oír. Prueba a escribir."); }
    finally { this.busy = false; }
  }
  stop(): void {
    this.ctrl.abort(); this.ctrl = new AbortController();
    try { this.mic?.close(); } catch { /* ya cerrado */ }
    this.mic = null;
  }
}
