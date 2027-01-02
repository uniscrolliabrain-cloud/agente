// CURSO_DJ_V1 - las manos del profe: mueve los mandos de la mesa como una persona, a compás, y señala el que toca. También deja la mesa lista para cada clase.
import { txt } from "../i18n";
import { golpeEn, iguala } from "../../../../packages/domain/src/dj/analiza";
import type { Montaje } from "../../../../packages/domain/src/dj/curso";
import type { Cosa, Orden } from "../../../../packages/domain/src/dj/ordenes";
import type { MesaDicha } from "../api/juego";
import type { Tema } from "./canciones";
import { OTRO, type Lado, type Mando } from "./motor";
import type { SesionDJ } from "./sesion";

const MANDOS = ["agudos", "medios", "graves", "filtro", "volumen"] as const;
export const duerme = (ms: number, signal: AbortSignal) => new Promise<void>((ya) => { if (signal.aborted) { ya(); return; } const fin = () => { window.clearTimeout(t); signal.removeEventListener("abort", fin); ya(); }, t = window.setTimeout(fin, ms); signal.addEventListener("abort", fin); });
/** Dónde está cada mando en la pantalla. */
function sitio(cosa: Cosa, l: Lado | null): string {
  const lado = l ? `[data-lado="${l}"]` : "", rueda: Partial<Record<Cosa, string>> = { agudos: txt("Agudos"), medios: txt("Medios"), graves: txt("Graves"), filtro: txt("Filtro") };
  if (cosa === "cruce") return ".dj-cruce .dj-fader"; if (cosa === "ondas") return ".dj-ondas"; if (cosa === "disco") return `.dj-plato${lado} .dj-disco`; if (cosa === "pitch") return `.dj-plato${lado} .dj-pitch .dj-fader`; if (cosa === "puntos") return `.dj-plato${lado} .dj-pads`;
  if (cosa === "play") return `.dj-plato${lado} [data-play]`; if (cosa === "cue") return `.dj-plato${lado} [data-cue]`; if (cosa === "sync") return `.dj-plato${lado} [data-sync]`; if (cosa === "volumen") return `.dj-canal${lado} .dj-fader`; return `.dj-canal${lado} .dj-rueda [aria-label="${rueda[cosa]}"]`;
}
export function senala(cosa: Cosa, l: Lado | null, ms = 2200): void { for (const el of document.querySelectorAll<HTMLElement>(`.dj ${sitio(cosa, l)}`)) { el.setAttribute("data-mira", ""); window.setTimeout(() => el.removeAttribute("data-mira"), ms); } }

const compas = (s: SesionDJ): number => { const { a, b } = s.mesa.estado, l: Lado = a.toca || !b.toca ? "a" : "b"; return 60_000 / (s.mesa.bpm(l) || 120); };
/** Lleva un mando de donde está a donde toca, en unos dos golpes. */
async function lleva(de: number, a: number, pon: (v: number) => void, ms: number, signal: AbortSignal): Promise<void> { const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); pon(de + (a - de) * (k * k * (3 - 2 * k))); if (k >= 1 || signal.aborted) return; await duerme(30, signal); } }
export async function mueve(s: SesionDJ, hace: readonly Orden[], signal: AbortSignal): Promise<void> {
  const m = s.mesa; if (s.dj.activo && hace.some((o) => o.que !== "mira" && o.que !== "espera")) s.dj.deja(""); await m.ctx.resume();
  for (const o of hace) {
    if (signal.aborted) return; const golpe = compas(s);
    if (o.que === "espera") { await duerme(o.golpes * golpe, signal); continue; }
    if (o.que === "mira") { senala(o.cosa, o.plato); await duerme(500, signal); continue; }
    if (o.que === "frase") { const l: Lado = m.estado.a.toca ? "a" : "b", c = m.estado[l].cancion; if (!c || !m.estado[l].toca) continue; const g = golpeEn(m.donde(l), c.analisis), faltan = 32 - ((g % 32) + 32) % 32; await duerme(Math.max(0, (faltan < 1 ? faltan + 32 : faltan) * golpe - 30), signal); continue; }
    if (o.que === "cruce") { senala("cruce", null); await lleva(m.estado.cruce, o.a, (v) => m.cruza(v), Math.max(300, Math.abs(o.a - m.estado.cruce) * 4 * golpe), signal); continue; }
    const l = o.plato, e = m.estado[l];
    if (o.que === "otra") { if (e.toca) m.para(l); await s.otra(l); continue; }
    if (!e.cancion) continue;
    switch (o.que) {
      // Como quien sabe: si la otra suena, entra en el golpe que viene.
      case "play": { senala("play", l); if (e.toca) break; const otra = m.estado[OTRO[l]], c = otra.cancion; if (otra.toca && c) { const g = golpeEn(m.donde(OTRO[l]), c.analisis), falta = Math.ceil(g + 0.05) - g; m.play(l, m.ctx.currentTime + falta * golpe / 1000, m.donde(l)); await duerme(falta * golpe, signal); } else m.play(l); break; }
      case "para": senala("play", l); if (e.toca) m.para(l); break;
      case "cue": senala("cue", l); if (e.toca) { m.cueBaja(l); m.cueSube(l); } else m.salta(l, e.cue); break;
      case "sync": senala("sync", l); if (!e.sync) m.sync(l); break;
      case "pitch": senala("pitch", l); await lleva(e.pitch, o.a, (v) => m.pitch(l, v), 2 * golpe, signal); break;
      case "bucle": senala("puntos", l); m.bucle(l, o.golpes); break;
      case "eco": case "sala": case "corte": senala("puntos", l); m.efecto(l, o.que); await duerme(o.golpes * golpe, signal); if (m.estado[l].efecto === o.que) m.efecto(l, null); break;
      case "agudos": case "medios": case "graves": case "filtro": case "volumen": { const mando: Mando = o.que; senala(mando, l); await lleva(e[mando], o.a, (v) => m.gira(l, mando, v), mando === "graves" ? golpe : 2 * golpe, signal); }
    }
  }
}
/** Dos para practicar: tuyas si ya se conocen, llevan ritmo claro y van casi al mismo paso; si no, dos de la casa. */
export function pareja(temas: readonly Tema[]): [string, string] {
  const v = temas.filter((t) => !t.casa && t.ficha && t.ficha.analisis.fijo > 0.55 && t.ficha.analisis.energia >= 5 && t.ficha.analisis.segundos >= 30);
  for (const a of v) for (const b of v) if (a !== b) { const r = Math.abs(iguala(a.ficha!.analisis.bpm, b.ficha!.analisis.bpm) - 1); if (r > 0.004 && r < 0.07) return [a.id, b.id]; } return ["casa-0", "casa-1"];
}
export async function monta(s: SesionDJ, pide: readonly Montaje[], signal: AbortSignal): Promise<void> {
  const m = s.mesa; if (s.dj.activo) s.dj.deja(""); await m.ctx.resume();
  // Recién abierta, la mesa aún está trayendo sus dos canciones: si no se espera, la que llega tarde para el plato.
  for (let i = 0; i < 150 && (m.estado.a.cargando || m.estado.b.cargando); i++) { await duerme(100, signal); if (signal.aborted) return; }
  for (const l of ["a", "b"] as const) { m.efecto(l, null); if (m.estado[l].toca) m.para(l); if (m.estado[l].bucle) m.bucle(l, m.estado[l].bucle!.golpes); if (m.estado[l].sync) m.sync(l); if (m.estado[l].oye) m.oye(l); for (const k of MANDOS) m.gira(l, k, k === "volumen" ? 0.85 : 0); } if (m.estado.cascos) m.cascos(false);
  const [a, b] = pareja(s.temas), quiere: Record<Lado, string> = pide.includes("clara") ? { a: "casa-0", b: "casa-8" } : { a, b };
  for (const l of ["a", "b"] as const) { const c = m.estado[l].cancion; if (c?.id !== quiere[l] && (!c || pide.includes("clara") || quiere[l].startsWith("casa-") !== c.id.startsWith("casa-") || c.id === quiere[OTRO[l]] || !quiere[l].startsWith("casa-"))) await s.pon(l, quiere[l]); if (signal.aborted) return; }
  for (const l of ["a", "b"] as const) { const c = m.estado[l].cancion!; m.salta(l, c.analisis.primero); m.pitch(l, 0); if (c.analisis.segundos < 90 && !pide.includes("sinBucle")) m.bucle(l, 32); }
  if (pide.includes("iguala")) m.pitch("b", iguala(m.bpm("a"), m.estado.b.cancion!.analisis.bpm) - 1);
  m.cruza(pide.includes("cruceA") ? -1 : 0); if (pide.includes("sinGravesB")) m.gira("b", "graves", -1); if (pide.includes("sync")) m.sync("b");
  if (pide.includes("suenaA") || pide.includes("suenanDos")) m.play("a"); if (pide.includes("suenanDos")) { if (!pide.includes("sync")) await duerme(compas(s) * 0.8, signal); if (!signal.aborted) m.play("b"); }
}
export function mesaDicha(s: SesionDJ): MesaDicha {
  const m = s.mesa, n = (v: number) => Math.round(v * 100) / 100, p = (l: Lado) => { const c = m.estado[l]; return { cancion: (c.cancion?.nombre ?? "").slice(0, 60), bpm: n(m.bpm(l)), tono: (c.cancion?.analisis.tono ?? "").slice(0, 4), toca: c.toca, sync: c.sync, pitch: n(c.pitch), agudos: n(c.agudos), medios: n(c.medios), graves: n(c.graves), filtro: n(c.filtro), volumen: n(c.volumen) }; };
  return { a: p("a"), b: p("b"), cruce: n(m.estado.cruce), desfase: m.desfase() };
}
