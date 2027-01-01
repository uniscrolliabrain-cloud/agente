// MESA_DJ_V1 - la mesa por dentro: dos platos, mezclador, efectos, sync, bucles, auriculares y grabación. No sabe nada de botones: la sencilla, la pro y el DJ usan esta misma.
import { txt } from "../i18n";
import { desfase, golpeEn, iguala, segDe, type Analisis } from "../../../../packages/domain/src/dj/analiza";

export type Lado = "a" | "b";
export const OTRO: Record<Lado, Lado> = { a: "b", b: "a" };
export type Efecto = "eco" | "sala" | "corte" | "freno";
export interface Cancion { id: string; nombre: string; artista: string; analisis: Analisis; puntos: (number | null)[] }
export interface Canal { cancion: Cancion | null; cargando: boolean; toca: boolean; /** Lo que mueve el pitch: 0 es la velocidad de la canción. */ pitch: number; rango: 8 | 16 | 50; candado: boolean; sync: boolean; cue: number; bucle: { a: number; b: number; golpes: number } | null; agudos: number; medios: number; graves: number; filtro: number; volumen: number; oye: boolean; efecto: Efecto | null }
export interface EstadoMesa { a: Canal; b: Canal; cruce: number; master: number; cascos: boolean; graba: number | null }
const canal = (): Canal => ({ cancion: null, cargando: false, toca: false, pitch: 0, rango: 8, candado: false, sync: false, cue: 0, bucle: null, agudos: 0, medios: 0, graves: 0, filtro: 0, volumen: 0.85, oye: false, efecto: null });
export type Mando = "agudos" | "medios" | "graves" | "filtro" | "volumen";
interface Nodos { plato: AudioWorkletNode; bajos: BiquadFilterNode; centro: BiquadFilterNode; altos: BiquadFilterNode; lp: BiquadFilterNode; hp: BiquadFilterNode; corte: GainNode; vol: GainNode; cruza: GainNode; mide: AnalyserNode; pre: GainNode; eco: { manda: GainNode; tiempo: DelayNode }; sala: GainNode; pos: number; va: number; t: number }
/** Del mando (-1 a 1) a decibelios: a la izquierda del todo, desaparece. */
export const db = (v: number, sube = 6) => v >= 0 ? v * sube : v > -0.98 ? -30 * Math.pow(-v, 1.6) : -60;
/** El cruce de las mesas de club: en el centro suenan las dos enteras. */
export const cruceDe = (x: number, l: Lado) => { const v = l === "a" ? x : -x; return v <= 0 ? 1 : v >= 1 ? 0 : Math.cos(v * Math.PI / 2); };

export class Mesa {
  estado: EstadoMesa = { a: canal(), b: canal(), cruce: 0, master: 0.9, cascos: false, graba: null };
  private oyentes = new Set<() => void>(); private n: Record<Lado, Nodos> | null = null; private reloj = 0; private mezcla!: GainNode; private suma!: GainNode; private sale!: GainNode; private entero!: GainNode; private partido!: GainNode; private cinta: { r: MediaRecorder; trozos: Blob[]; nodo: MediaStreamAudioDestinationNode } | null = null; private cortes: Record<Lado, number> = { a: 0, b: 0 }; private pulsado: Record<Lado, boolean> = { a: false, b: false };
  constructor(readonly ctx: AudioContext) {}
  suscribe = (f: () => void) => { this.oyentes.add(f); return () => { this.oyentes.delete(f); }; };
  foto = () => this.estado;
  private enLote = false; private sucio = false;
  private pon(x: Partial<EstadoMesa>) { this.estado = { ...this.estado, ...x }; if (this.enLote) { this.sucio = true; return; } for (const f of this.oyentes) f(); }
  /** Muchos cambios juntos, un solo aviso a la pantalla. */
  lote(f: () => void) { this.enLote = true; try { f(); } finally { this.enLote = false; if (this.sucio) { this.sucio = false; for (const g of this.oyentes) g(); } } }
  private ponC(l: Lado, x: Partial<Canal>) { this.pon({ [l]: { ...this.estado[l], ...x } }); }

  async enchufa(destino: AudioNode): Promise<void> {
    if (this.n) { this.sale.disconnect(); this.sale.connect(destino); return; }
    const c = this.ctx; await c.audioWorklet.addModule((await import("./plato.js?url")).default); const g = (v = 1) => { const x = c.createGain(); x.gain.value = v; return x; };
    this.suma = g(); this.mezcla = g(this.estado.master); this.sale = g(); this.entero = g(1); this.partido = g(0); const cue = g(), limite = c.createDynamicsCompressor(); limite.threshold.value = -4; limite.knee.value = 3; limite.ratio.value = 16; limite.attack.value = 0.002; limite.release.value = 0.12;
    this.suma.connect(limite); limite.connect(this.mezcla); this.mezcla.connect(this.entero); this.entero.connect(this.sale);
    // Con auriculares partidos: por un oído la mezcla y por el otro la que preparas.
    const junta = c.createChannelMerger(2), mono = () => { const x = g(); x.channelCount = 1; x.channelCountMode = "explicit"; return x; }, m1 = mono(), m2 = mono(); this.mezcla.connect(m1); cue.connect(m2); m1.connect(junta, 0, 0); m2.connect(junta, 0, 1); junta.connect(this.partido); this.partido.connect(this.sale);
    const golpea = c.createBuffer(2, Math.floor(c.sampleRate * 2.2), c.sampleRate); for (let k = 0; k < 2; k++) { const d = golpea.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    const sala = c.createConvolver(); sala.buffer = golpea; const vuelve = g(0.55); sala.connect(vuelve); vuelve.connect(this.suma);
    const lado = (l: Lado): Nodos => {
      const f = (type: BiquadFilterType, frequency: number, Q?: number) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = frequency; if (Q) x.Q.value = Q; return x; };
      const plato = new AudioWorkletNode(c, "plato", { numberOfInputs: 0, outputChannelCount: [2] }), bajos = f("lowshelf", 220), centro = f("peaking", 1000, 0.55), altos = f("highshelf", 3200), lp = f("lowpass", 20000, 0.8), hp = f("highpass", 10, 0.8), corte = g(), vol = g(), cruza = g(), mide = c.createAnalyser(), pre = g(0); mide.fftSize = 512;
      plato.connect(bajos); bajos.connect(centro); centro.connect(altos); altos.connect(lp); lp.connect(hp); hp.connect(corte); corte.connect(vol); hp.connect(pre); pre.connect(cue); vol.connect(mide); vol.connect(cruza); cruza.connect(this.suma);
      const manda = g(0), tiempo = c.createDelay(2), atras = g(0.55), fino = f("highpass", 260); cruza.connect(manda); manda.connect(fino); fino.connect(tiempo); tiempo.connect(atras); atras.connect(tiempo); tiempo.connect(this.suma); const aSala = g(0); cruza.connect(aSala); aSala.connect(sala);
      const n: Nodos = { plato, bajos, centro, altos, lp, hp, corte, vol, cruza, mide, pre, eco: { manda, tiempo }, sala: aSala, pos: 0, va: 0, t: 0 };
      plato.port.onmessage = (e: MessageEvent<{ pos: number; va: number; toca: boolean; t: number }>) => { n.pos = e.data.pos / c.sampleRate; n.va = e.data.va; n.t = e.data.t; if (!e.data.toca && this.estado[l].toca && n.pos >= (this.estado[l].cancion?.analisis.segundos ?? Infinity) - 0.05) this.ponC(l, { toca: false }); };
      return n;
    };
    this.n = { a: lado("a"), b: lado("b") }; this.sale.connect(destino); for (const l of ["a", "b"] as const) for (const m of ["agudos", "medios", "graves", "filtro", "volumen"] as const) this.gira(l, m, this.estado[l][m]); this.cruza(0);
    this.reloj = window.setInterval(() => this.vigila(), 60);
  }
  apaga() { window.clearInterval(this.reloj); void this.paraCinta(); this.sale?.disconnect(); for (const l of ["a", "b"] as const) this.n?.[l].plato.port.postMessage({ que: "para" }); this.oyentes.clear(); }
  private di(l: Lado, m: Record<string, unknown>, van: Transferable[] = []) { this.n?.[l].plato.port.postMessage(m, van); }

  // ───────── Canción y transporte ─────────
  cargando(l: Lado, cargando: boolean) { this.ponC(l, { cargando }); }
  carga(l: Lado, cancion: Cancion, i: Int16Array, d: Int16Array) {
    const pos = cancion.analisis.primero; this.di(l, { que: "carga", l: i, r: d, pos: pos * this.ctx.sampleRate }, i === d ? [i.buffer] : [i.buffer, d.buffer]); const n = this.n?.[l]; if (n) { n.pos = pos; n.va = 0; }
    this.ponC(l, { cancion, cargando: false, toca: false, cue: pos, bucle: null, pitch: 0, sync: false }); this.velocidad(l);
  }
  cambia(l: Lado, x: Partial<Pick<Cancion, "nombre" | "artista" | "puntos" | "analisis">>) { const c = this.estado[l].cancion; if (c) { this.ponC(l, { cancion: { ...c, ...x } }); this.velocidad(l); } }
  /** Dónde está la aguja ahora mismo, en segundos de la canción. */
  donde(l: Lado): number { const n = this.n?.[l]; if (!n) return 0; const p = n.pos + (n.va ? Math.max(0, Math.min(0.2, this.ctx.currentTime - n.t)) * n.va : 0), b = this.estado[l].bucle; return b && p >= b.b && n.pos < b.b ? p - (b.b - b.a) : p; }
  vel(l: Lado) { return 1 + this.estado[l].pitch; }
  bpm(l: Lado) { return (this.estado[l].cancion?.analisis.bpm ?? 0) * this.vel(l); }
  nivel(l: Lado): number { const n = this.n?.[l]; if (!n) return 0; const d = new Uint8Array(256); n.mide.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128)); return m / 128; }
  /** Cuánto va B adelantada respecto a A, en golpes. Null si no suenan las dos. */
  desfase(): number | null { const { a, b } = this.estado; if (!a.cancion || !b.cancion || !a.toca || !b.toca) return null; return desfase(golpeEn(this.donde("a"), a.cancion.analisis) * this.razon("a"), golpeEn(this.donde("b"), b.cancion.analisis) * this.razon("b")); }
  /** Si una va al doble que la otra, se cuentan los golpes de la lenta. */
  private razon(l: Lado) { const x = this.bpm(l), y = this.bpm(OTRO[l]); return !x || !y ? 1 : x / y > 1.42 ? 0.5 : 1; }
  play(l: Lado, en?: number, pos?: number) { const s = this.estado[l]; if (!s.cancion) return; void this.ctx.resume(); if (s.toca && en === undefined) { this.di(l, { que: "para" }); this.ponC(l, { toca: false }); return; } this.ponC(l, { toca: true }); if (s.sync && en === undefined && this.estado[OTRO[l]].toca) { const p = this.encaja(l); this.di(l, { que: "toca", pos: p * this.ctx.sampleRate }); } else this.di(l, { que: "toca", ...(en === undefined ? {} : { en }), ...(pos === undefined ? {} : { pos: pos * this.ctx.sampleRate }) }); }
  para(l: Lado, freno = 0) { this.di(l, { que: "para", freno }); this.ponC(l, { toca: false }); }
  /** El CUE de toda la vida: parada, marca el sitio y suena mientras aprietas; sonando, vuelve a la marca. */
  cueBaja(l: Lado) { const s = this.estado[l]; if (!s.cancion) return; void this.ctx.resume(); if (s.toca) { this.para(l); this.salta(l, s.cue); return; } const p = this.donde(l); if (Math.abs(p - s.cue) > 0.03) this.ponC(l, { cue: this.cuadra(l, p) }); this.salta(l, this.estado[l].cue); this.pulsado[l] = true; this.di(l, { que: "toca", pos: this.estado[l].cue * this.ctx.sampleRate }); }
  cueSube(l: Lado) { if (!this.pulsado[l]) return; this.pulsado[l] = false; if (this.estado[l].toca) return; this.di(l, { que: "para" }); this.salta(l, this.estado[l].cue); }
  salta(l: Lado, seg: number) { const p = Math.max(0, seg); this.di(l, { que: "salta", pos: p * this.ctx.sampleRate }); const n = this.n?.[l]; if (n) { n.pos = p; n.t = this.ctx.currentTime; } }
  /** Al golpe más cercano, si está a tiro. */
  cuadra(l: Lado, seg: number): number { const a = this.estado[l].cancion?.analisis; if (!a) return seg; return Math.max(0, segDe(Math.round(golpeEn(seg, a)), a)); }
  /** El dedo en el disco. Null lo suelta. */
  dedo(l: Lado, seg: number | null) { this.di(l, { que: "dedo", pos: seg === null ? null : seg * this.ctx.sampleRate }); }
  empuja(l: Lado, v: number) { this.di(l, { que: "empuje", v }); }

  // ───────── Velocidad ─────────
  private velocidad(l: Lado) { const n = this.n?.[l]; this.di(l, { que: "vel", v: this.vel(l) }); if (n && this.bpm(l)) n.eco.tiempo.delayTime.setTargetAtTime(Math.min(1.9, 45 / this.bpm(l)), this.ctx.currentTime, 0.05); }
  pitch(l: Lado, v: number) { const r = this.estado[l].rango / 100; this.ponC(l, { pitch: Math.max(-r, Math.min(r, v)), sync: false }); this.velocidad(l); this.empuja(l, 0); this.sigue(OTRO[l]); }
  rango(l: Lado) { const r = this.estado[l].rango, rango = r === 8 ? 16 : r === 16 ? 50 : 8; this.ponC(l, { rango, pitch: Math.max(-rango / 100, Math.min(rango / 100, this.estado[l].pitch)) }); this.velocidad(l); }
  candado(l: Lado) { const on = !this.estado[l].candado; this.ponC(l, { candado: on }); this.di(l, { que: "candado", on }); }
  /** Dónde tiene que estar `l` para que su golpe caiga con el de la otra. */
  private encaja(l: Lado): number { const o = OTRO[l], a = this.estado[o].cancion!.analisis, b = this.estado[l].cancion!.analisis, p = this.donde(l), d = desfase(golpeEn(this.donde(o), a) * this.razon(o), golpeEn(p, b) * this.razon(l)); return Math.max(0, p - d / this.razon(l) * 60 / b.bpm); }
  private sigue(l: Lado) { const o = OTRO[l], a = this.estado[o].cancion, b = this.estado[l].cancion; if (!this.estado[l].sync || !a || !b) return; const pitch = iguala(this.bpm(o), b.analisis.bpm) - 1; this.ponC(l, { pitch }); this.velocidad(l); }
  sync(l: Lado) { const s = this.estado[l]; if (s.sync) { this.ponC(l, { sync: false }); this.empuja(l, 0); return; } if (!s.cancion || !this.estado[OTRO[l]].cancion) return; this.pon({ [l]: { ...s, sync: true }, [OTRO[l]]: { ...this.estado[OTRO[l]], sync: false } }); this.empuja(OTRO[l], 0); this.sigue(l); if (s.toca && this.estado[OTRO[l]].toca) this.salta(l, this.encaja(l)); }
  /** Con SYNC puesto corrige un pelo cada poco, como quien roza el plato. */
  private vigila() {
    for (const l of ["a", "b"] as const) { if (!this.estado[l].sync) continue; const d = this.desfase(); if (d === null) continue; const e = l === "b" ? d : -d; this.empuja(l, Math.abs(e) < 0.004 ? 0 : Math.max(-0.03, Math.min(0.03, -e * 0.25))); }
  }

  // ───────── Mezclador ─────────
  private a(p: AudioParam, v: number, s = 0.012) { p.setTargetAtTime(v, this.ctx.currentTime, s); }
  gira(l: Lado, m: Mando, v: number) {
    const x = Math.max(m === "volumen" ? 0 : -1, Math.min(1, v)); if (this.estado[l][m] !== x) this.ponC(l, { [m]: x }); const n = this.n?.[l]; if (!n) return;
    if (m === "agudos") this.a(n.altos.gain, db(x)); else if (m === "medios") this.a(n.centro.gain, db(x)); else if (m === "graves") this.a(n.bajos.gain, db(x)); else if (m === "volumen") this.a(n.vol.gain, Math.pow(x, 1.6) * 1.1);
    else { const k = Math.abs(x) < 0.04 ? 0 : x; this.a(n.lp.frequency, k < 0 ? 20000 * Math.pow(110 / 20000, -k) : 20000); this.a(n.hp.frequency, k > 0 ? 20 * Math.pow(7000 / 20, k) : 10); }
  }
  cruza(x: number) { const cruce = Math.max(-1, Math.min(1, x)); this.pon({ cruce }); if (this.n) for (const l of ["a", "b"] as const) this.a(this.n[l].cruza.gain, cruceDe(cruce, l)); }
  master(v: number) { this.pon({ master: v }); if (this.n) this.a(this.mezcla.gain, v); }
  cascos(on = !this.estado.cascos) { this.pon({ cascos: on }); if (this.n) { this.a(this.entero.gain, on ? 0 : 1); this.a(this.partido.gain, on ? 1 : 0); } }
  /** CURSO_DJ_V1 - baja la música mientras habla el profe o le hablas tú. Lo que se graba no cambia. */
  baja(cuanto: number) { if (this.n) this.a(this.sale.gain, cuanto, cuanto < 1 ? 0.06 : 0.3); }
  oye(l: Lado) { const on = !this.estado[l].oye; this.ponC(l, { oye: on }); if (this.n) this.a(this.n[l].pre.gain, on ? 0.9 : 0); }

  // ───────── Puntos, bucles y efectos ─────────
  /** Vacío, guarda el sitio. Lleno, salta a él. */
  punto(l: Lado, i: number): (number | null)[] | null { const c = this.estado[l].cancion; if (!c) return null; const v = c.puntos[i]; if (v === null || v === undefined) { const puntos = [0, 1, 2, 3].map((k) => k === i ? this.cuadra(l, this.donde(l)) : c.puntos[k] ?? null); this.cambia(l, { puntos }); return puntos; } this.salta(l, v); if (this.estado[l].sync && this.estado[l].toca && this.estado[OTRO[l]].toca) this.salta(l, this.encaja(l)); return null; }
  borraPunto(l: Lado, i: number) { const c = this.estado[l].cancion; if (!c) return null; const puntos = c.puntos.map((p, k) => k === i ? null : p); this.cambia(l, { puntos }); return puntos; }
  bucle(l: Lado, golpes: number) {
    const s = this.estado[l], an = s.cancion?.analisis; if (!an) return; if (s.bucle?.golpes === golpes) { this.di(l, { que: "bucle", a: null }); this.ponC(l, { bucle: null }); return; }
    const a = s.bucle?.a ?? Math.max(0, segDe(Math.floor(golpeEn(this.donde(l), an) + 0.12), an)), b = a + golpes * 60 / an.bpm, sr = this.ctx.sampleRate; this.di(l, { que: "bucle", a: a * sr, b: b * sr }); this.ponC(l, { bucle: { a, b, golpes } });
  }
  efecto(l: Lado, que: Efecto | null) {
    const n = this.n?.[l], antes = this.estado[l].efecto; if (!n || antes === que) return; window.clearInterval(this.cortes[l]);
    if (antes === "eco") this.a(n.eco.manda.gain, 0); if (antes === "sala") this.a(n.sala.gain, 0, 0.08); if (antes === "corte") { n.corte.gain.cancelScheduledValues(0); this.a(n.corte.gain, 1, 0.005); }
    this.ponC(l, { efecto: que }); if (que === "eco") this.a(n.eco.manda.gain, 0.75); if (que === "sala") this.a(n.sala.gain, 0.9, 0.05); if (que === "freno") { this.para(l, 1.1); }
    if (que === "corte") { const an = this.estado[l].cancion?.analisis; if (!an) return; let hecho = -1; const da = () => { const g = golpeEn(this.donde(l), an) * 4, v = this.bpm(l) / 60 * 4; for (let k = Math.ceil(g); k < g + v * 0.2; k++) { if (k <= hecho) continue; hecho = k; n.corte.gain.setTargetAtTime(k % 2 ? 0 : 1, this.ctx.currentTime + (k - g) / v, 0.003); } }; da(); this.cortes[l] = window.setInterval(da, 60); }
  }

  // ───────── Clips ─────────
  /** CLIPS_V1 - suelta un sonido encima de la mezcla, sin gastar un plato. También queda en la grabación. */
  async lanza(datos: ArrayBuffer, fin: () => void): Promise<{ para(): void }> {
    if (!this.n) throw new Error(txt("La mesa todavía no está lista.")); void this.ctx.resume(); let audio: AudioBuffer; try { audio = await this.ctx.decodeAudioData(datos); } catch { throw new Error(txt("Este móvil no sabe abrir ese sonido. Prueba con MP3, M4A o WAV.")); }
    const f = this.ctx.createBufferSource(); f.buffer = audio; f.connect(this.suma); f.onended = () => { f.disconnect(); fin(); }; f.start(); return { para: () => { try { f.stop(); } catch { /* ya había acabado */ } } };
  }

  // ───────── Grabar la sesión ─────────
  graba(): boolean {
    if (this.cinta || !this.n || typeof MediaRecorder === "undefined") return false; const nodo = this.ctx.createMediaStreamDestination(), tipo = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t)); if (!tipo) return false;
    const r = new MediaRecorder(nodo.stream, { mimeType: tipo, audioBitsPerSecond: 192_000 }), trozos: Blob[] = []; r.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); }; this.mezcla.connect(nodo); r.start(1000); this.cinta = { r, trozos, nodo }; this.pon({ graba: Date.now() }); return true;
  }
  paraCinta(): Promise<Blob | null> { const c = this.cinta; if (!c) return Promise.resolve(null); this.cinta = null; this.pon({ graba: null }); return new Promise((ya) => { c.r.onstop = () => { this.mezcla.disconnect(c.nodo); ya(c.trozos.length ? new Blob(c.trozos, { type: c.r.mimeType.split(";")[0]! }) : null); }; c.r.stop(); }); }
}
