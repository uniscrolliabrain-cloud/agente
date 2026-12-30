// TIEMPOS_LLAMADA_V1 - cuánto pasa desde que la persona se calla hasta que oye la respuesta.
//
// Solo cuenta milisegundos: no guarda nada de lo que se dice.
import type { CallServerTiming } from "../../../../packages/domain/src/call-timing.ts";

export type ServerTimes = Record<string, number>;
export interface CallTurn {
  /** Silencio que se espera para dar por terminada la frase. */
  silence: number;
  /** Momentos, en milisegundos desde que la persona se calló. */
  said: number;
  heard?: number;
  sent?: number;
  text?: number;
  asked?: number;
  sound?: number;
  audible?: number;
  hearServer?: ServerTimes;
  speechServer?: ServerTimes;
  server?: CallServerTiming;
  /** Cómo acabó la respuesta adelantada y cuántas veces se intentó. */
  ahead?: "pensando" | "lista" | "sigue" | "mirar" | "nada" | "tirada";
  tries?: number;
}
export interface CallReport { mode: string; faces: number[]; turns: CallTurn[] }

export class CallClock {
  readonly report: CallReport;
  private readonly start = new WeakMap<CallTurn, number>();
  /** La frase que se está contestando. */
  private current: CallTurn | null = null;
  private last: CallTurn | null = null;
  constructor(mode: string, private readonly changed: () => void = () => {}, private readonly now: () => number = () => performance.now()) {
    this.report = { mode, faces: [], turns: [] };
  }
  private since(turn: CallTurn): number { return Math.round(this.now() - this.start.get(turn)!); }
  private first(key: "text" | "asked", turn = this.current): void {
    if (turn && turn[key] === undefined) { turn[key] = this.since(turn); this.changed(); }
  }
  /** La persona ha terminado de hablar; `silence` ya ha pasado. */
  said(silence: number): CallTurn {
    const turn: CallTurn = { silence: Math.round(silence), said: Math.round(silence) };
    this.start.set(turn, this.now() - silence);
    return turn;
  }
  /** Ya está en texto y era para el profesional: un ruido o un «ajá» no llegan aquí. */
  heard(turn: CallTurn): void { turn.heard = this.since(turn); this.last = turn; }
  sent(): void {
    if (!this.last) return;
    this.current = this.last;
    this.last = null;
    this.current.sent = this.since(this.current);
    this.report.turns = [...this.report.turns, this.current].slice(-40);
    this.changed();
  }
  text(): void { this.first("text"); }
  /** Se pide una voz. Devuelve la frase a la que pertenece si es la primera que se pide para ella. */
  asked(): CallTurn | null {
    const turn = this.current;
    if (!turn || turn.asked !== undefined) return null;
    this.first("asked");
    return turn;
  }
  /** Llega el primer sonido y empezará a oírse dentro de `lead`. */
  sound(lead: number): void {
    const turn = this.current;
    if (!turn || turn.asked === undefined || turn.sound !== undefined) return;
    turn.sound = this.since(turn);
    turn.audible = turn.sound + Math.max(0, Math.round(lead));
    this.changed();
  }
  server(value: CallServerTiming): void { if (this.current) { this.current.server = { ...this.current.server, ...value }; this.changed(); } }
  face(ms: number): void { this.report.faces.push(Math.round(ms)); this.changed(); }
}

export interface Stage { name: string; ms: number; detail?: string }
export const seconds = (ms: number): string => `${(ms / 1000).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
const gap = (from: number | undefined, to: number | undefined): number | null => from === undefined || to === undefined ? null : Math.max(0, to - from);

/** Los tramos ya medidos de una respuesta, en orden. Sumados dan el total. */
export function stages(turn: CallTurn): Stage[] {
  const out: Stage[] = [];
  const add = (name: string, ms: number | null, detail: string[] = []) => { if (ms !== null) out.push({ name, ms, ...(detail.length ? { detail: detail.join(" · ") } : {}) }); };
  const list = (times: ServerTimes | undefined, names: Record<string, string>) =>
    Object.entries(names).flatMap(([key, name]) => times?.[key] === undefined ? [] : [`${name} ${seconds(times[key])}`]);
  const { server } = turn;
  // Dentro de LAIA hay una segunda preparación antes de llamar al modelo.
  const wait = gap(server?.dispatchMs, server?.firstTokenMs);
  const thinking = [
    server?.dispatchMs === undefined ? "" : `preparar ${seconds(server.dispatchMs)}`,
    server?.laiaMs === undefined ? "" : `preparar LAIA ${seconds(server.laiaMs)}`,
    server?.presenterMs === undefined ? "" : "con lo del Presenter",
    server?.aheadMs === undefined ? "" : `respuesta adelantada ${seconds(server.aheadMs)} antes`,
    wait === null ? "" : `modelo ${seconds(Math.max(0, wait - (server?.laiaMs ?? 0)))}`,
  ].filter(Boolean);
  add("Esperar a que te calles", turn.silence);
  add("Pasar tu voz a texto", gap(turn.said, turn.heard), list(turn.hearServer, { subir: "subir", proveedor: "ElevenLabs", propio: "dictado propio" }));
  add("Esperar turno", gap(turn.heard, turn.sent));
  add("Pensar", gap(turn.sent, turn.text), thinking);
  add("Completar la primera frase", gap(turn.text, turn.asked));
  add("Crear la voz", gap(turn.asked, turn.sound), list(turn.speechServer, { quien: "buscar quién habla", proveedor: "ElevenLabs", modelo: "voz de pago", repuesto: "la de pago ha fallado", propio: "voz propia" }));
  add("Empezar a oírse (estimado)", gap(turn.sound, turn.audible));
  return out;
}
export function middle(report: CallReport): number | null {
  const all = report.turns.flatMap((turn) => turn.audible === undefined ? [] : [turn.audible]).sort((a, b) => a - b);
  if (!all.length) return null;
  const half = all.length >> 1;
  return all.length % 2 ? all[half]! : Math.round((all[half - 1]! + all[half]!) / 2);
}
/** Para pegarlo en un mensaje. */
export function reportText(report: CallReport): string {
  const usual = middle(report);
  return [
    `Tiempos de la ${report.mode === "video" ? "videollamada" : "llamada"}`,
    ...(usual === null ? [] : [`Normal: ${seconds(usual)} (${report.turns.filter((turn) => turn.audible !== undefined).length} respuestas)`]),
    ...(report.faces.length ? [`Abrir la cara: ${report.faces.map(seconds).join(", ")}`] : []),
    ...report.turns.map((turn, i) => [`\n${i + 1}. ${turn.audible === undefined ? "Sin voz" : `Total ${seconds(turn.audible)}`}`,
      ...stages(turn).map((stage) => `- ${stage.name}: ${seconds(stage.ms)}${stage.detail ? ` (${stage.detail})` : ""}`)].join("\n")),
  ].join("\n");
}

/** TIEMPOS_HISTORICO_V1 - lo que se guarda al colgar: solo milisegundos. Null si no se contestó nada. */
export function historyOf(report: CallReport): { mode: string; turns: object[] } | null {
  const turns = report.turns.filter((turn) => turn.audible !== undefined).map(({ silence, heard, sent, text, asked, audible, server, ahead, tries }) =>
    ({ silence, heard, sent, text, asked, audible, ...(tries ? { tries, ahead: server?.aheadMs === undefined ? ahead : "usada" } : {}) }));
  return turns.length ? { mode: report.mode, turns } : null;
}

const SHOW = "agntia.llamada.tiempos", LAST = "agntia.llamada.ultima";
const store = <T>(work: (storage: Storage) => T, fallback: T): T => { try { return work(window.localStorage); } catch { return fallback; } };
export const showTimes = (): boolean => store((storage) => storage.getItem(SHOW) === "1", false);
export const setShowTimes = (on: boolean): void => store((storage) => on ? storage.setItem(SHOW, "1") : storage.removeItem(SHOW), undefined);
export const lastTimes = (): string => store((storage) => storage.getItem(LAST) ?? "", "");
export const keepTimes = (text: string): void => store((storage) => storage.setItem(LAST, text), undefined);
/** «subir;dur=12.3, proveedor;dur=400» */
export function serverTimes(header: string | null): ServerTimes {
  const out: ServerTimes = {};
  for (const part of (header ?? "").split(",")) {
    const found = /^\s*([a-z][a-z0-9_-]*);dur=(\d+(?:\.\d+)?)\s*$/i.exec(part);
    if (found) out[found[1]!.toLowerCase()] = Number(found[2]);
  }
  return out;
}
