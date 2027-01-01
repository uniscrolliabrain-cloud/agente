// SONIDO_V1 - el sonido del gran mundo: efectos fabricados con ondas, música de ambiente, sonidos naturales
// y pistas que sube la familia. Sin archivos de otros juegos y sin red.
import { txt } from "../../../i18n";
import { ambientTheme, naturalAt, soundDef, soundFor, type AmbientId, type GameSoundEvent, type SoundRecipe } from "./sound-rules";

export interface SoundSettings { master: number; ambiente: number; efectos: number; voz: number }
const DEFAULT_SETTINGS: SoundSettings = { master: 0.8, ambiente: 0.5, efectos: 0.85, voz: 0.9 };
const clamp01 = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

/** ECO_V1 - un poco de sala: dos rebotes cortos y apagados. La voz suena en el mundo y no dentro del móvil. */
function eco(ctx: AudioContext, from: AudioNode, to: AudioNode): void {
  const delay = ctx.createDelay(0.5), back = ctx.createGain(), soft = ctx.createBiquadFilter(), wet = ctx.createGain();
  delay.delayTime.value = 0.095; back.gain.value = 0.22; soft.type = "lowpass"; soft.frequency.value = 2600; wet.gain.value = 0.2;
  from.connect(to); from.connect(delay); delay.connect(soft); soft.connect(back); back.connect(delay); soft.connect(wet); wet.connect(to);
}

export class GameAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private voiceBus: GainNode | null = null;
  /** Las voces ya con su eco: lo que se oye y lo que se graba. */
  private voiceOutBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private settings: SoundSettings = { ...DEFAULT_SETTINGS };
  private timer = 0;
  private themeId: AmbientId | null = null;
  private tick = 0;
  private music: HTMLAudioElement | null = null;
  private musicUrl: string | null = null;
  private sfxOn = true;
  private low = false;
  private hablan = 0;
  /** BANDA_SONORA_V1 - con música de verdad puesta, del ambiente solo quedan los pájaros, el viento y el agua. */
  soloNatural = false;

  get volume(): Readonly<SoundSettings> { return this.settings; }
  get ctx(): AudioContext | null { return this.context; }
  get ambient(): AmbientId | null { return this.themeId; }
  get playingMusic(): boolean { return this.music !== null && !this.music.paused; }
  get soundIntelligence(): boolean { return this.sfxOn; }
  set soundIntelligence(on: boolean) { this.sfxOn = on; }

  /** El navegador solo deja sonar tras un toque: se llama al primer dedo o tecla. */
  async unlock(): Promise<void> {
    if (!this.context) {
      const Ctor = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try { this.context = new Ctor(); } catch { return; }
      this.master = this.context.createGain(); this.master.connect(this.context.destination);
      this.voiceBus = this.context.createGain(); this.voiceOutBus = this.context.createGain(); this.voiceOutBus.connect(this.context.destination); eco(this.context, this.voiceBus, this.voiceOutBus);
      this.sfxBus = this.context.createGain(); this.sfxBus.connect(this.master);
      this.musicBus = this.context.createGain(); this.musicBus.connect(this.master);
      this.applyVolumes();
    }
    if (this.context.state === "suspended") await this.context.resume().catch(() => undefined);
  }
  /** Por aquí salen las voces de los personajes, para que también se graben. */
  get voiceOut(): AudioNode | null { return this.voiceBus; }
  /** Copia de lo que suena, para grabarlo con el vídeo. `voice` añade tu micrófono solo a la grabación. */
  tap(voice?: MediaStream | null): { stream: MediaStream; close(): void } | null {
    if (!this.context || !this.master) return null;
    const master = this.master, out = this.context.createMediaStreamDestination(); master.connect(out); this.voiceOutBus?.connect(out); const voices = this.voiceOutBus;
    const mic = voice?.getAudioTracks().length ? this.context.createMediaStreamSource(voice) : null; mic?.connect(out);
    return { stream: out.stream, close: () => { try { master.disconnect(out); voices?.disconnect(out); } catch { /* ya cerrado */ } mic?.disconnect(); } };
  }
  /** Por aquí sale la música del juego: la mesa del DJ se enchufa aquí y baja sola cuando alguien habla. */
  get musicOut(): AudioNode | null { return this.musicBus; }
  /** Para la mesa abierta: a volumen entero, sin pasar por el de ambiente. */
  get mainOut(): AudioNode | null { return this.master; }
  /** Con el micrófono abierto la música baja: si no, tapa lo que dices. */
  listening(on: boolean): void { this.low = on; this.applyVolumes(); }
  /** Lo mismo mientras habla un personaje. Se cuentan, por si hablan dos a la vez. */
  speaking(on: boolean): void { this.hablan = Math.max(0, this.hablan + (on ? 1 : -1)); this.applyVolumes(); }
  setVolume(kind: keyof SoundSettings, value: number): void { this.settings = { ...this.settings, [kind]: clamp01(value) }; this.applyVolumes(); }
  private baja() { return this.low ? 0.25 : this.hablan ? 0.38 : 1; }
  private applyVolumes(): void {
    const now = this.context?.currentTime ?? 0;
    if (this.master) this.master.gain.setTargetAtTime(this.settings.master, now, 0.03);
    if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(this.settings.efectos, now, 0.03);
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(this.settings.ambiente * this.baja(), now, this.low || this.hablan ? 0.08 : 0.35);
    if (this.music) this.music.volume = clamp01(this.settings.master * this.settings.ambiente * this.baja() * 0.9);
  }

  private synth(r: SoundRecipe, when: number, vol: number, bus: GainNode): void {
    const ctx = this.context; if (!ctx) return;
    const start0 = ctx.currentTime + Math.max(0, when), gainValue = Math.max(0.0002, r.gain * vol);
    if (r.noise) {
      const len = Math.max(1, Math.floor(ctx.sampleRate * r.dur)), buffer = ctx.createBuffer(1, len, ctx.sampleRate), data = buffer.getChannelData(0);
      let s = 0x2f6e2b1; for (let i = 0; i < len; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; data[i] = (s / 2147483648 - 1) * (1 - (i / len) * 0.65); }
      const src = ctx.createBufferSource(); src.buffer = buffer;
      const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.Q.value = r.q ?? 0.8;
      filter.frequency.setValueAtTime(Math.max(60, r.f0 ?? 600), start0);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, r.f1 ?? 300), start0 + r.dur);
      const gain = ctx.createGain(); gain.gain.setValueAtTime(gainValue, start0); gain.gain.exponentialRampToValueAtTime(0.0001, start0 + r.dur);
      src.connect(filter); filter.connect(gain); gain.connect(bus); src.start(start0); src.stop(start0 + r.dur + 0.03);
      return;
    }
    const notes = r.notes && r.notes.length ? r.notes : [r.f0 ?? 440];
    notes.forEach((freq, i) => {
      const start = start0 + i * (r.notes ? (r.gap ?? 0.1) : 0), end = start + r.dur;
      const osc = ctx.createOscillator(); osc.type = r.wave ?? "sine";
      if (r.notes) osc.frequency.setValueAtTime(Math.max(30, freq), start);
      else { osc.frequency.setValueAtTime(Math.max(30, r.f0 ?? freq), start); osc.frequency.exponentialRampToValueAtTime(Math.max(30, r.f1 ?? freq), end); }
      const gain = ctx.createGain(); gain.gain.setValueAtTime(0.0001, start); gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.012); gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain); gain.connect(bus); osc.start(start); osc.stop(end + 0.03);
    });
  }

  /** Un efecto de la librería. Si el audio aún no está desbloqueado, no pasa nada. */
  play(id: string, vol = 1): void {
    const def = soundDef(id), bus = this.sfxBus; if (!def || !bus || !this.sfxOn) return;
    this.synth(def.receta, 0, vol, bus);
  }
  /** La inteligencia sonora: un evento del juego decide qué efecto suena. */
  playEvent(event: GameSoundEvent, vol = 1): void { this.play(soundFor(event), vol); }

  /** Música de ambiente propia del sitio (prado, lago, bosque, isla, montaña, noche). */
  startAmbient(id: AmbientId): void {
    if (this.themeId === id && this.timer) return;
    this.stopAmbient(); this.stopTrack();
    this.themeId = id;
    const theme = ambientTheme(id), bus = this.musicBus; if (!bus) return;
    this.tick = 0;
    const step = () => {
      if (!this.musicBus || !this.context) return;
      const turn = this.tick++;
      // Melodía suave: notas de la escala, pocas y espaciadas.
      if (turn % 2 === 0 && !this.soloNatural) {
        const degree = theme.scale[(turn * 5 + (turn % 3)) % theme.scale.length]!;
        const freq = theme.root * Math.pow(2, degree / 12) * (turn % 8 === 0 ? 2 : 1);
        this.synth({ wave: theme.wave, f0: freq, f1: freq, dur: (theme.tempo / 1000) * 1.7, gain: theme.pad }, 0, 1, this.musicBus);
        if (turn % 8 === 0) this.synth({ wave: "sine", f0: freq / 2, f1: freq / 2, dur: (theme.tempo / 1000) * 2.6, gain: theme.pad * 0.8 }, 0, 1, this.musicBus);
      }
      if (turn % 7 === 3) { const nat = soundDef(naturalAt(theme, turn)); if (nat) this.synth(nat.receta, 0, 0.8, this.musicBus); }
    };
    step();
    this.timer = window.setInterval(step, theme.tempo);
  }
  stopAmbient(): void {
    if (this.timer) { window.clearInterval(this.timer); this.timer = 0; }
    this.themeId = null;
  }

  /** Pone una pista subida por la familia, en bucle, al volumen de ambiente. */
  playTrack(blob: Blob, loop = true): void {
    this.stopTrack(); this.stopAmbient();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.loop = loop; audio.volume = clamp01(this.settings.master * this.settings.ambiente * 0.9);
    this.music = audio; this.musicUrl = url;
    void audio.play().catch(() => { /* el navegador pedirá otro toque */ });
  }
  stopTrack(): void {
    if (this.music) { this.music.pause(); this.music.src = ""; this.music = null; }
    if (this.musicUrl) { URL.revokeObjectURL(this.musicUrl); this.musicUrl = null; }
  }
  close(): void { this.stopAmbient(); this.stopTrack(); void this.context?.close().catch(() => undefined); this.context = null; }
}

// ───────── Pistas subidas por la familia: se guardan en este navegador (IndexedDB) ─────────
export interface TrackInfo { id: string; nombre: string; size: number; at: number }
const DB_NAME = "agntia-mundo-sonidos", STORE = "pistas";
const openDb = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  if (typeof indexedDB === "undefined") { reject(new Error(txt("sin almacenamiento"))); return; }
  const ask = indexedDB.open(DB_NAME, 1);
  ask.onupgradeneeded = () => { if (!ask.result.objectStoreNames.contains(STORE)) ask.result.createObjectStore(STORE, { keyPath: "id" }); };
  ask.onsuccess = () => resolve(ask.result);
  ask.onerror = () => reject(ask.error ?? new Error(txt("sin almacenamiento")));
});
/** Librería de música subida: hasta 80 pistas y 60 MB cada una; si el navegador no deja guardar, vive en memoria. */
export class TrackLibrary {
  private fallback = new Map<string, { info: TrackInfo; blob: Blob; ficha?: unknown }>();
  private async db(): Promise<IDBDatabase | null> { try { return await openDb(); } catch { return null; } }
  async list(): Promise<TrackInfo[]> {
    const db = await this.db();
    if (!db) return [...this.fallback.values()].map((x) => x.info).sort((a, b) => b.at - a.at);
    return new Promise((resolve) => {
      const tx = db.transaction(STORE, "readonly"), req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => { resolve((req.result as { id: string; nombre: string; blob: Blob; at: number }[]).map((x) => ({ id: x.id, nombre: x.nombre, size: x.blob.size, at: x.at })).sort((a, b) => b.at - a.at)); db.close(); };
      req.onerror = () => { resolve([]); db.close(); };
    });
  }
  async add(file: File): Promise<TrackInfo> {
    if (!/^audio\//.test(file.type) && !/\.(mp3|ogg|wav|m4a|opus|flac)$/i.test(file.name)) throw new Error(txt("Ese archivo no es música."));
    if (file.size > 60 * 1024 * 1024) throw new Error(txt("Esa música pesa más de 60 MB."));
    const previous = await this.list();
    if (previous.length >= 80) throw new Error(txt("Ya tienes 80 pistas. Borra una para subir otra."));
    const info: TrackInfo = { id: (globalThis.crypto?.randomUUID?.() ?? `t${Date.now()}`).slice(0, 36), nombre: file.name.replace(/\.[^.]+$/, "").slice(0, 60) || txt("Música"), size: file.size, at: Date.now() };
    const db = await this.db();
    if (!db) { this.fallback.set(info.id, { info, blob: file }); return info; }
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).put({ ...info, blob: file });
      tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error ?? new Error(txt("No cabe en este navegador"))); tx.onabort = () => reject(new Error(txt("No cabe en este navegador")));
    }).finally(() => db.close());
    return info;
  }
  async blob(id: string): Promise<Blob | null> {
    const db = await this.db();
    if (!db) return this.fallback.get(id)?.blob ?? null;
    return new Promise((resolve) => {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
      req.onsuccess = () => { resolve((req.result as { blob?: Blob } | undefined)?.blob ?? null); db.close(); };
      req.onerror = () => { resolve(null); db.close(); };
    });
  }
  /** MESA_DJ_V1 - la ficha de cada canción (ritmo, tono, ondas, licencia) va en su misma entrada. La escribe la mesa. */
  async fichas<T>(): Promise<{ info: TrackInfo; ficha: T | null }[]> {
    const db = await this.db();
    if (!db) return [...this.fallback.values()].map((x) => ({ info: x.info, ficha: (x.ficha as T | undefined) ?? null })).sort((a, b) => b.info.at - a.info.at);
    return new Promise((resolve) => {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
      req.onsuccess = () => { resolve((req.result as (TrackInfo & { blob: Blob; ficha?: T })[]).map((x) => ({ info: { id: x.id, nombre: x.nombre, size: x.blob.size, at: x.at }, ficha: x.ficha ?? null })).sort((a, b) => b.info.at - a.info.at)); db.close(); };
      req.onerror = () => { resolve([]); db.close(); };
    });
  }
  async apunta(id: string, ficha: { nombre: string }): Promise<void> {
    const db = await this.db(), nombre = ficha.nombre.slice(0, 60) || txt("Música");
    if (!db) { const x = this.fallback.get(id); if (x) { x.ficha = ficha; x.info = { ...x.info, nombre }; } return; }
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite"), s = tx.objectStore(STORE), req = s.get(id); req.onsuccess = () => { if (req.result) s.put({ ...(req.result as object), nombre, ficha }); };
      tx.oncomplete = () => resolve(); tx.onerror = tx.onabort = () => reject(new Error(txt("No se ha podido guardar la ficha de la canción.")));
    }).finally(() => db.close());
  }
  async remove(id: string): Promise<void> {
    const db = await this.db();
    if (!db) { this.fallback.delete(id); return; }
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve(); tx.onerror = () => resolve(); tx.onabort = () => resolve();
    }).finally(() => db.close());
  }
}
