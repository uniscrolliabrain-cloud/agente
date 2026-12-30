// LLAMADA_GRUPO_V1 - la llamada de la familia: todos se oyen y cada uno mueve su retrato con su voz. Maya y Gonzo entran si se les invita.
//
// Reutiliza la sala de voz del juego. Solo se pasa a texto lo que dice este aparato, y solo mientras haya un agente dentro.
import { contestaEnGrupo, type Quien } from "../api/juego";
import { hear, speech } from "../api/calls";
import { apiFetch } from "../api/client";
import { enGrupo } from "../lib/en-grupo";
import { VozSala } from "../workspaces/world-studio-v1/live/voz-sala";

/** Una sala fija por espacio: el servidor ya separa las de cada empresa. */
const SALA = "FAMILIA", CADA_MS = 1200, SE_FUE_MS = 9000, SIGUE_MS = 15_000;
export const AGENTES: Record<Quien, string> = { maya: "Maya", gonzo: "Gonzo" };
export const AGENTE_VOZ: Record<Quien, string> = { maya: "agente-maya", gonzo: "agente-gonzo" };
interface Señal { n: number; de: string; tipo: string; datos: unknown }
interface Estado { persona: string; callado: boolean; agentes: Partial<Record<Quien, number>> }
export interface Dentro { /** El aparato. */ de: string; persona: string; callado: boolean }
export interface Vista { gente: Dentro[]; agentes: Quien[]; pensando: Quien | null; fallo: string }

/** ¿Le hablan a él? Lo nombran, o sigue la charla con quien acaba de contestar. */
export function paraQuien(texto: string, dentro: readonly Quien[], ultimo: { quien: Quien; at: number } | null, ahora: number): Quien | null {
  const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), oye: Record<Quien, RegExp> = { maya: /\bmayas?\b|\bmalla\b/, gonzo: /\bgon[sz]o\b|\bgonzalo\b/ };
  const nombrados = dentro.filter((q) => oye[q].test(t)).sort((a, b) => t.search(oye[a]) - t.search(oye[b]));
  if (nombrados[0]) return nombrados[0];
  return ultimo && dentro.includes(ultimo.quien) && ahora - ultimo.at < SIGUE_MS ? ultimo.quien : null;
}
/** Quién está dentro según el último que lo tocó: el signo dice si entró o salió. */
export function juntaAgentes(mio: Partial<Record<Quien, number>>, suyo: Partial<Record<Quien, number>>): Partial<Record<Quien, number>> {
  const r = { ...mio };
  for (const q of ["maya", "gonzo"] as const) { const v = suyo[q]; if (typeof v === "number" && Number.isFinite(v) && Math.abs(v) > Math.abs(r[q] ?? 0)) r[q] = v; }
  return r;
}

export class Grupo {
  readonly me = `p-${Math.random().toString(36).slice(2, 12)}`;
  private desde = 0; private reloj = 0; private mirando = false; private fuera = new AbortController();
  private readonly gente = new Map<string, { estado: Estado; at: number }>(); private agentes: Partial<Record<Quien, number>> = {};
  private readonly oidos = new Map<string, AnalyserNode>(); private voz: VozSala; private callado = false;
  private dichos: { de: string; texto: string }[] = []; private ultimo: { quien: Quien; at: number } | null = null; private cola: Promise<void> = Promise.resolve();
  private pensando: Quien | null = null; private fallo = "";
  constructor(private readonly yo: { id: string; nombre: string }, private readonly cambia: (v: Vista) => void) {
    this.voz = new VozSala(SALA, this.me, undefined, {
      sale: (de, context) => { const oye = this.oido(de, context); oye.connect(context.destination); return oye; },
      // Lo mío solo se mira, no suena: si no, me oiría a mí.
      micro: (micro, context) => { context.createMediaStreamSource(micro).connect(this.oido(this.me, context)); },
      dicho: (audio) => { this.cola = this.cola.then(() => this.dicho(audio)).catch(() => undefined); },
    });
  }
  private oido(de: string, context: AudioContext): AnalyserNode { const a = context.createAnalyser(); a.fftSize = 1024; this.oidos.set(de, a); return a; }
  /** Lo que suena ahora de esa persona, para mover su boca. */
  onda(de: string, papel: Float32Array<ArrayBuffer>): number | null { const a = this.oidos.get(de); if (!a || (de === this.me && this.callado)) return null; a.getFloatTimeDomainData(papel); return a.context.sampleRate; }

  async entra(): Promise<void> {
    enGrupo.activo = true; this.avisa();
    // Lo de antes de entrar no cuenta: se empieza por el último recado.
    await this.mira(true); this.reloj = window.setInterval(() => void this.mira(), CADA_MS); void this.mira();
    try { await this.voz.start(this.callado); } catch { this.fallo = "Oyes a los demás, pero ellos a ti no: falta permiso del micrófono."; this.avisa(); }
  }
  private manda(tipo: string, datos: unknown): Promise<unknown> { return apiFetch(`/api/mundos/sala/${SALA}`, { method: "POST", body: { de: this.me, tipo, datos } }); }
  private estado(): Estado { return { persona: this.yo.id, callado: this.callado, agentes: this.agentes }; }
  private async mira(primera = false): Promise<void> {
    if (this.mirando || this.fuera.signal.aborted) return; this.mirando = true;
    try {
      const { mensajes } = await apiFetch<{ mensajes: Señal[] }>(`/api/mundos/sala/${SALA}?de=${this.me}&desde=${this.desde}`);
      // Si el servidor se reinicia, los recados vuelven a empezar por el uno.
      if (!mensajes.length && !primera && ![...this.gente.values()].some((g) => Date.now() - g.at < SE_FUE_MS / 2)) this.desde = 0;
      for (const m of mensajes) {
        this.desde = Math.max(this.desde, m.n); if (m.de === this.me || primera) continue;
        if (m.tipo === "estado") {
          const e = m.datos as (Estado & { adios?: boolean }) | null; if (!e || typeof e.persona !== "string") continue;
          if (e.adios) this.gente.delete(m.de); else { this.gente.set(m.de, { estado: e, at: Date.now() }); this.agentes = juntaAgentes(this.agentes, e.agentes ?? {}); }
        } else if (m.tipo === "habla") {
          const d = m.datos as { name?: unknown; text?: unknown; agente?: Quien } | null;
          if (typeof d?.name === "string" && typeof d.text === "string") { this.apunta(d.name, d.text); if (d.agente) this.ultimo = null; }
        }
      }
      await this.manda("estado", this.estado());
      if (this.fallo.startsWith("Sin conexión")) this.fallo = "";
    } catch { this.fallo = "Sin conexión con la llamada. Reintentando…"; }
    finally {
      this.mirando = false;
      for (const [de, g] of this.gente) if (Date.now() - g.at > SE_FUE_MS) this.gente.delete(de);
      this.avisa();
    }
  }
  private apunta(de: string, texto: string): void { this.dichos = [...this.dichos, { de: de.slice(0, 40), texto: texto.slice(0, 600) }].slice(-12); }
  private dentro(): Quien[] { return (["maya", "gonzo"] as const).filter((q) => (this.agentes[q] ?? 0) > 0); }
  private avisa(): void {
    if (this.fuera.signal.aborted) return;
    this.cambia({ gente: [{ de: this.me, persona: this.yo.id, callado: this.callado }, ...[...this.gente].map(([de, g]) => ({ de, persona: g.estado.persona, callado: Boolean(g.estado.callado) }))], agentes: this.dentro(), pensando: this.pensando, fallo: this.fallo });
  }
  invita(quien: Quien): void {
    const estaba = (this.agentes[quien] ?? 0) > 0;
    this.agentes = { ...this.agentes, [quien]: estaba ? -Date.now() : Date.now() };
    // Recién llegado, le hablas sin tener que nombrarlo.
    this.ultimo = estaba ? null : { quien, at: Date.now() }; this.avisa(); void this.manda("estado", this.estado()).catch(() => undefined);
  }
  calla(callado: boolean): void { this.callado = callado; this.voz.mute(callado); this.avisa(); }
  /** Contesta el aparato de quien ha hablado: así nunca responden dos a la vez. */
  private async dicho(audio: Blob): Promise<void> {
    if (!this.dentro().length || this.fuera.signal.aborted) return;
    const texto = (await hear(audio, this.fuera.signal)).trim().slice(0, 600); if (!/[\p{L}\p{N}]/u.test(texto)) return;
    const quien = paraQuien(texto, this.dentro(), this.ultimo, Date.now()), antes = this.dichos;
    this.apunta(this.yo.nombre, texto); void this.manda("habla", { name: this.yo.nombre, text: texto }).catch(() => undefined);
    if (!quien) return;
    this.pensando = quien; this.fallo = ""; this.avisa();
    try {
      const { decir } = await contestaEnGrupo(quien, texto, antes, this.fuera.signal);
      this.apunta(AGENTES[quien], decir); void this.manda("habla", { name: AGENTES[quien], text: decir, agente: quien }).catch(() => undefined);
      const reader = (await speech(quien, decir, 24000, this.fuera.signal)).getReader(), de = AGENTE_VOZ[quien]; let junto = new Uint8Array(0), ms = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (value) { const mas = new Uint8Array(junto.length + value.length); mas.set(junto); mas.set(value, junto.length); junto = mas; }
        const sale = done ? junto.length & ~1 : junto.length >= 24_000 ? junto.length & ~1 : 0;
        if (sale) { await this.voz.presta(de, junto.slice(0, sale), 24000); ms += sale / 48; junto = junto.slice(sale); }
        if (done) break;
      }
      this.ultimo = { quien, at: Date.now() + ms };
    } catch (e) { if (!this.fuera.signal.aborted) this.fallo = `${AGENTES[quien]} no ha podido contestar.${e instanceof Error && e.message ? ` ${e.message}` : ""}`; }
    finally { this.pensando = null; this.avisa(); }
  }
  sale(): void {
    if (this.fuera.signal.aborted) return;
    void this.manda("estado", { ...this.estado(), adios: true }).catch(() => undefined);
    this.fuera.abort(); clearInterval(this.reloj); this.voz.close(); enGrupo.activo = false;
  }
}
