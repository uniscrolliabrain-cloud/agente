// COOP_V1 - varios jugadores en el mismo gran mundo: se ven, se oyen por voz y los personajes con IA oyen a todos.
// Entre dos, la voz va cifrada de un navegador a otro (WebRTC); con más, la pasa el servidor sin guardarla.
import { txt } from "../../../i18n";
import { microConEfectos } from "../../../voz-fx/cadena";
import type { VozFxGuardado } from "../../../../../../packages/domain/src/voz-fx";
import { ApiError, apiFetch, isDemoSession } from "../../../api/client";
import type { CharacterDraft } from "../contracts";
import { enGrupo } from "../../../lib/en-grupo";
import { VozSala } from "./voz-sala";

export interface Montura { id: string; x: number; y: number; z: number; ry: number; anda: number; vuela: boolean }
/** ACOMPANANTES_SALA_V1 - quien va contigo en el mundo; el otro jugador también lo ve. */
export type ModoAcompanante = "sigue" | "quieta" | "vuelve";
export interface Acompanante { id: string; modo: ModoAcompanante }
export interface PeerState { x: number; y: number; z: number; ry: number; walking: boolean; aboard: boolean; name: string; who: CharacterDraft; /** La criatura que monta, para que el otro también la vea. */ cria?: Montura; /** Los que vienen con este jugador, para que el otro también los vea. */ acomp?: readonly Acompanante[] }
export interface IaMessage { charId: string; name: string; decir: string; accion: string | null }
/** BOCADILLO_V1 - lo que ha dicho en voz alta un jugador humano, para que al otro le salga en la charla. */
export interface SpeechMessage { name: string; text: string }
export type RoomStatus = "off" | "joining" | "waiting" | "connected" | "error";
export interface CoopHandlers { onPeer(id: string, state: PeerState | null): void; onIa(msg: IaMessage): void; onHabla?(msg: SpeechMessage, from: string): void; onStage?(id: string, data: unknown): void; onStatus(text: string, status: RoomStatus): void }
interface Signal { n: number; de: string; tipo: string; datos: unknown }

/** El código de sala: 4 a 8 letras o números, en mayúsculas. */
export const normalizeRoomCode = (raw: string): string => raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);

/** Lo que se espera a la voz directa antes de pasarla por el servidor. */
const RELEVO_MS = 7000;
/** Sin noticias de alguien durante este tiempo, se ha ido. */
const SE_FUE_MS = 6500;
export class CoopRoom {
  readonly me = Math.random().toString(36).slice(2, 10);
  private code = ""; private desde = 0; private pollTimer = 0; private polling = false;
  private pc: RTCPeerConnection | null = null; private local: MediaStream | null = null;
  private remote = new Map<string, HTMLAudioElement>();
  private peerId: string | null = null; private connected = false; private offerAt = 0;
  /** LLAMADA_GRUPO_V1 - si ya se habla por la llamada de la familia, la voz no sale otra vez por la partida. */
  private callada = false;
  private muted = false; private stopped = true; private lastSent = 0; private pendingState: PeerState | null = null;
  private pendingIce: RTCIceCandidateInit[] = [];
  /** SALA_VARIOS_V1 - a quién se ha oído y cuándo. Con más de uno, la voz de todos va por el servidor. */
  private readonly vistos = new Map<string, number>(); private grupo = 0;
  /** Muchos móviles no dejan que otro les llame directo: entonces la voz pasa por el servidor. */
  private relay: VozSala | null = null; private metAt = 0;
  /** VOZ_FX_V1 - tu micro con tus efectos: es lo que oye tu compañero. */
  private salida: { stream: MediaStream; close(): void } | null = null; private voz: VozFxGuardado | undefined;
  constructor(private readonly handlers: CoopHandlers) {}
  /** Cambiar tu voz, también a mitad de una partida. */
  async setVoz(fx: VozFxGuardado | undefined): Promise<void> {
    if (JSON.stringify(fx ?? {}) === JSON.stringify(this.voz ?? {})) return; this.voz = fx; if (this.relay) this.dropRelay();
    const local = this.local; if (!local) return; const vieja = this.salida, nueva = await microConEfectos(local, fx); if (this.local !== local || this.voz !== fx) { nueva.close(); return; }
    this.salida = nueva; const pista = nueva.stream.getAudioTracks()[0] ?? null;
    await Promise.all((this.pc?.getSenders() ?? []).map((s) => s.replaceTrack(pista).catch(() => undefined))); vieja?.close();
  }

  get joined(): boolean { return this.code !== ""; }
  get room(): string { return this.code; }
  get peer(): string | null { return this.peerId; }
  /** Cuántos más hay ahora en la sala. */
  get others(): number { return this.vistos.size; }
  get voiceConnected(): boolean { return this.connected; }
  get isMuted(): boolean { return this.muted; }

  async join(raw: string): Promise<void> {
    const code = normalizeRoomCode(raw);
    if (code.length < 4) throw new Error(txt("El código de sala tiene entre 4 y 8 letras o números."));
    if (isDemoSession()) throw new Error(txt("Jugar juntos necesita una sesión real."));
    this.leave(); this.stopped = false; this.code = code; this.desde = 0;
    this.handlers.onStatus(txt("Buscando a tu compañero…"), "waiting");
    await this.ensureMic().catch(() => undefined); // sin micrófono se ve al otro, pero no se oye
    this.pollTimer = window.setInterval(() => void this.poll(), 420);
    await this.poll();
  }
  private async post(tipo: string, datos: unknown): Promise<void> {
    if (!this.code) return;
    await apiFetch(`/api/mundos/sala/${this.code}`, { method: "POST", body: { de: this.me, tipo, datos } }).catch(() => undefined);
  }
  private async poll(): Promise<void> {
    if (this.stopped || this.polling || !this.code) return;
    this.polling = true;
    if (enGrupo.activo !== this.callada) { this.callada = enGrupo.activo; this.aplicaMicro(); }
    try {
      const res = await apiFetch<{ mensajes: Signal[]; presentes: string[] }>(`/api/mundos/sala/${this.code}?de=${this.me}&desde=${this.desde}`);
      if (this.stopped || this.code === "") return;
      for (const m of res.mensajes) { if (typeof m.n === "number" && m.n > this.desde) this.desde = m.n; await this.receive(m); }
      if (this.stopped || this.code === "") return;
      const others = res.presentes.filter((id) => id !== this.me);
      for (const [id, at] of this.vistos) if (Date.now() - at > SE_FUE_MS) this.seFue(id);
      if (this.peerId && !this.vistos.has(this.peerId) && Date.now() - this.offerAt > SE_FUE_MS) this.dropPeer("waiting");
      if (this.enGrupo()) { this.flush(); return; }
      if (!this.peerId && others.length) {
        const other = [...this.vistos.keys()][0] ?? others[0]!;
        if (this.me < other) void this.call(other);
      } else if (this.peerId && !this.connected && this.me < this.peerId && Date.now() - this.offerAt > (this.relay ? 60_000 : 5500)) void this.call(this.peerId);
      if (this.connected || !this.peerId) { this.dropRelay(); if (!this.peerId) this.metAt = 0; }
      else if (!this.metAt) this.metAt = Date.now();
      else if (!this.relay && Date.now() - this.metAt > RELEVO_MS) { const relay = this.relay = new VozSala(this.code, this.me, this.voz); this.handlers.onStatus(txt("Conectados: te oyes con tu compañero."), "connected"); void relay.start(this.muted || this.callada).catch(() => this.handlers.onStatus(txt("Oyes a tu compañero, pero él a ti no: falta permiso del micrófono."), "error")); }
      this.flush();
    } catch (error) {
      if (!this.stopped) this.handlers.onStatus(error instanceof ApiError && (error.status === 401 || error.status === 403) ? txt("La sala necesita una sesión real.") : txt("No hay conexión con la sala. Reintentando…"), "error");
    } finally { this.polling = false; }
  }
  private flush(): void { if (this.pendingState && Date.now() - this.lastSent > 280) { const s = this.pendingState; this.pendingState = null; this.lastSent = Date.now(); void this.post("estado", s); } }
  /** Alguien deja de dar señales: se va su muñeco y los demás siguen. */
  private seFue(id: string): void {
    this.vistos.delete(id);
    if (this.peerId === id) this.dropPeer("waiting");
    else { this.handlers.onPeer(id, null); if (!this.vistos.size && !this.peerId && !this.stopped) this.handlers.onStatus(txt("Buscando a tu compañero…"), "waiting"); }
  }
  /** Con dos o más compañeros se corta la voz directa y se abre la del servidor; al quedar uno, se vuelve a la directa. */
  private enGrupo(): boolean {
    const n = this.vistos.size;
    if (n < 2) { if (this.grupo) { this.grupo = 0; this.dropRelay(); this.metAt = 0; } return false; }
    if (!this.grupo) { this.cuelga(); this.dropRelay(); this.metAt = 0; }
    if (this.grupo !== n) this.handlers.onStatus(txt("Conectados: os oís los {valor}.", { valor: n + 1 }), "connected");
    this.grupo = n;
    if (!this.relay) { const relay = this.relay = new VozSala(this.code, this.me, this.voz); void relay.start(this.muted || this.callada).catch(() => { if (this.relay === relay) this.handlers.onStatus(txt("Oyes a los demás, pero ellos a ti no: falta permiso del micrófono."), "error"); }); }
    return true;
  }
  /** Corta la voz directa sin quitar a nadie de la vista. */
  private cuelga(): void {
    this.closePcOnly(); this.pendingIce = []; this.peerId = null;
    for (const el of this.remote.values()) { el.srcObject = null; }
    this.remote.clear();
  }
  private async receive(m: Signal): Promise<void> {
    if (m.de === this.me) return;
    this.vistos.set(m.de, Date.now());
    if (m.tipo === "estado") { this.handlers.onPeer(m.de, m.datos as PeerState); return; }
    if (m.tipo === "rodaje") { this.handlers.onStage?.(m.de, m.datos); return; }
    if (m.tipo === "ia") { this.handlers.onIa(m.datos as IaMessage); return; }
    if (m.tipo === "habla") { this.handlers.onHabla?.(m.datos as SpeechMessage, m.de); return; }
    if (this.stopped || !this.code) return;
    if (this.grupo) return; // en grupo no hay llamadas directas
    if (m.tipo === "offer") {
      if (this.peerId && this.peerId !== m.de) return;
      if (this.pc && this.pc.connectionState === "connected") return;
      await this.answer(m.de, m.datos as RTCSessionDescriptionInit);
    } else if (m.tipo === "answer") {
      if (this.pc && this.pc.signalingState !== "stable") {
        await this.pc.setRemoteDescription(m.datos as RTCSessionDescriptionInit).catch(() => undefined);
        for (const c of this.pendingIce.splice(0)) await this.pc.addIceCandidate(c).catch(() => undefined);
      }
    } else if (m.tipo === "ice") {
      const candidate = m.datos as RTCIceCandidateInit;
      if (this.pc?.remoteDescription) await this.pc.addIceCandidate(candidate).catch(() => undefined); else this.pendingIce.push(candidate);
    }
  }
  private async ensureMic(): Promise<void> {
    if (this.local) return;
    if (!navigator.mediaDevices?.getUserMedia) throw new Error(txt("Este aparato no tiene micrófono."));
    this.local = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, video: false });
    for (const track of this.local.getAudioTracks()) track.enabled = !(this.muted || this.callada);
    this.salida = await microConEfectos(this.local, this.voz);
  }
  private dropRelay(): void { this.relay?.close(); this.relay = null; }
  private closePcOnly(): void {
    if (this.pc) { try { this.pc.onicecandidate = null; this.pc.ontrack = null; this.pc.onconnectionstatechange = null; this.pc.close(); } catch { /* ya cerrada */ } this.pc = null; }
    this.connected = false;
  }
  private async makePc(peer: string): Promise<RTCPeerConnection> {
    await this.ensureMic().catch(() => undefined);
    this.closePcOnly();
    this.peerId = peer; this.pendingIce = [];
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    if (this.local) { const { stream } = this.salida ?? { stream: this.local }; for (const track of stream.getTracks()) pc.addTrack(track, stream); }
    pc.onicecandidate = (ev) => { if (ev.candidate && pc === this.pc) void this.post("ice", ev.candidate.toJSON()); };
    pc.ontrack = (ev) => {
      const stream = ev.streams[0]; if (!stream) return;
      let el = this.remote.get(peer);
      if (!el) { el = new Audio(); el.autoplay = true; this.remote.set(peer, el); }
      el.srcObject = stream; el.volume = 1; void el.play().catch(() => undefined);
    };
    pc.onconnectionstatechange = () => {
      if (pc !== this.pc) return;
      if (pc.connectionState === "connected") { this.connected = true; this.handlers.onStatus(txt("Conectados: te oyes con tu compañero."), "connected"); }
      else if (pc.connectionState === "failed" || pc.connectionState === "disconnected" || pc.connectionState === "closed") {
        if (this.connected) this.handlers.onStatus(txt("Se ha cortado la voz. Reintentando…"), "waiting");
        this.connected = false;
      }
    };
    this.pc = pc; return pc;
  }
  private async call(peer: string): Promise<void> {
    if (this.stopped) return;
    this.offerAt = Date.now();
    try {
      const pc = await this.makePc(peer), offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      if (!this.relay) this.handlers.onStatus(txt("Llamando a tu compañero…"), "joining");
      await this.post("offer", { type: pc.localDescription?.type, sdp: pc.localDescription?.sdp });
    } catch { this.handlers.onStatus(txt("No se pudo abrir la voz. Se sigue jugando."), "error"); }
  }
  private async answer(peer: string, offer: RTCSessionDescriptionInit): Promise<void> {
    if (this.stopped) return;
    try {
      const pc = await this.makePc(peer);
      await pc.setRemoteDescription(offer);
      for (const c of this.pendingIce.splice(0)) await pc.addIceCandidate(c).catch(() => undefined);
      const answer = await pc.createAnswer(); await pc.setLocalDescription(answer);
      await this.post("answer", { type: pc.localDescription?.type, sdp: pc.localDescription?.sdp });
      if (!this.relay) this.handlers.onStatus(txt("Conectando la voz…"), "joining");
    } catch { this.handlers.onStatus(txt("No se pudo abrir la voz. Se sigue jugando."), "error"); }
  }
  private dropPeer(status: RoomStatus): void {
    const old = this.peerId; this.cuelga(); this.dropRelay(); this.metAt = 0;
    if (old) this.handlers.onPeer(old, null);
    if (!this.stopped) this.handlers.onStatus(txt("Buscando a tu compañero…"), status);
  }
  /** Se llama a menudo con dónde estás: se manda como mucho tres veces por segundo. */
  state(state: PeerState): void { this.pendingState = state; }
  /** Lo que ha dicho un personaje con IA: lo oyen todos. */
  sendIa(msg: IaMessage): void { void this.post("ia", msg); }
  /** Lo que dice un jugador humano: sale en un globo de la charla del otro aparato. */
  sendHabla(msg: SpeechMessage): void { void this.post("habla", msg); }
  /** Las cámaras del plató: quién lleva cada una y cuál está en el aire. */
  sendStage(data: unknown): void { void this.post("rodaje", data); }
  setMuted(muted: boolean): void { this.muted = muted; this.aplicaMicro(); }
  private aplicaMicro(): void { const calla = this.muted || this.callada; this.relay?.mute(calla); for (const track of this.local?.getAudioTracks() ?? []) track.enabled = !calla; }
  leave(): void {
    const was = new Set(this.vistos.keys()); if (this.peerId) was.add(this.peerId); this.vistos.clear(); this.grupo = 0; this.stopped = true; this.code = ""; this.desde = 0;
    if (this.pollTimer) { window.clearInterval(this.pollTimer); this.pollTimer = 0; }
    this.closePcOnly(); this.dropRelay(); this.metAt = 0; this.pendingIce = [];
    if (this.local) { for (const track of this.local.getTracks()) track.stop(); this.local = null; }
    this.salida?.close(); this.salida = null;
    for (const el of this.remote.values()) { el.srcObject = null; }
    this.remote.clear();
    for (const id of was) this.handlers.onPeer(id, null);
    this.peerId = null; this.pendingState = null; this.polling = false;
    this.handlers.onStatus(txt("Fuera de la sala."), "off");
  }
}
