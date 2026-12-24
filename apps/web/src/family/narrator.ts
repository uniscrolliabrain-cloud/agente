// FAMILIA_V1 - una sola voz a la vez. Usa el audio del servidor; si no hay, la del navegador; si tampoco, solo el tiempo de lectura.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
export interface Playing { onProgress(done: number): void; onEnd(): void }
export const readingMs = (text: string) => Math.max(2600, text.split(/\s+/).length * 370);

export class Narrator {
  private audio = typeof Audio === "undefined" ? null : new Audio();
  private url: string | null = null;
  private frame = 0;
  private turn = 0;
  private resumeClock: (() => void) | null = null;
  private pauseClock: (() => void) | null = null;
  muted = false;
  /** Los móviles solo dejan sonar lo que nace de un toque: se llama dentro del primero. */
  unlock() { if (this.audio) { this.audio.src = SILENCE; void this.audio.play().catch(() => undefined); } window.speechSynthesis?.getVoices(); }
  stop() {
    this.turn++; cancelAnimationFrame(this.frame); this.pauseClock = this.resumeClock = null;
    if (this.audio) { this.audio.onended = this.audio.onerror = null; this.audio.pause(); }
    window.speechSynthesis?.cancel();
    if (this.url) URL.revokeObjectURL(this.url); this.url = null;
  }
  mute(muted: boolean) { this.muted = muted; if (this.audio) this.audio.muted = muted; }
  pause() { this.pauseClock?.(); }
  resume() { this.resumeClock?.(); }

  async play(text: string, blob: Blob | null, on: Playing): Promise<void> {
    this.stop();
    const turn = this.turn, mine = () => turn === this.turn;
    const end = () => { if (!mine()) return; cancelAnimationFrame(this.frame); on.onProgress(1); on.onEnd(); };
    const audio = this.audio;
    if (blob && audio) {
      this.url = URL.createObjectURL(blob); audio.src = this.url; audio.muted = this.muted;
      const follow = () => { if (!mine()) return; if (audio.duration) on.onProgress(audio.currentTime / audio.duration); this.frame = requestAnimationFrame(follow); };
      audio.onended = end; audio.onerror = () => { if (mine()) this.clock(text, on, mine, end); };
      this.pauseClock = () => audio.pause(); this.resumeClock = () => void audio.play().catch(() => undefined);
      try { await audio.play(); if (mine()) follow(); return; } catch { if (!mine()) return; audio.onended = audio.onerror = null; }
    }
    this.clock(text, on, mine, end);
  }
  /** Voz del navegador, con un reloj propio: hay navegadores que nunca avisan de que han terminado. */
  private clock(text: string, on: Playing, mine: () => boolean, end: () => void) {
    const synth = window.speechSynthesis;
    let speaking = false, over = false, spent = 0, last = performance.now(), paused = false;
    const total = readingMs(text);
    if (synth && !this.muted && typeof SpeechSynthesisUtterance !== "undefined") {
      const u = new SpeechSynthesisUtterance(text), voice = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith("es")).sort((a, b) => Number(b.lang === "es-ES") - Number(a.lang === "es-ES"))[0];
      u.lang = "es-ES"; if (voice) u.voice = voice;
      u.onstart = () => { speaking = true; }; u.onend = () => { over = true; }; u.onerror = () => { speaking = false; };
      synth.speak(u);
    }
    const tick = () => {
      if (!mine()) return;
      const now = performance.now(); if (!paused) spent += now - last; last = now;
      on.onProgress(Math.min(.99, spent / total));
      if (over || (spent >= total && !speaking) || spent >= total * 2.2) { end(); return; }
      this.frame = requestAnimationFrame(tick);
    };
    this.pauseClock = () => { paused = true; synth?.pause(); }; this.resumeClock = () => { paused = false; synth?.resume(); };
    this.frame = requestAnimationFrame(tick);
  }
}
