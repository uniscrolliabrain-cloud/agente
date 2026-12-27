// SEMANA_V1 - la vida escrita de los habitantes: lee la semana de cada uno, dice qué hace ahora y avisa de lo que no cuadra. Sin IA y sin motor.
import { CASAS } from "./orilla-datos";
import { ZONAS } from "./plano";

export const DIAS = ["LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO", "DOMINGO"] as const;
/** Un rato: desde cuándo (minutos desde el lunes a las 0:00), dónde, qué hace y con quién. Dura hasta el siguiente. */
export interface Rato { quien: string; desde: number; sitio: string; hace: string; con: string[] }
export interface Semana { /** El lunes en que empieza, «2026-12-28». Vale siete días y no se repite. */ desde: string; ratos: readonly Rato[] }
const CORTO: Record<string, string> = { claude: "bruma", gemini: "vertice", gpt: "umbral", "ana-publicista": "ana", lucas: "gonzo" };
/** El nombre con el que se escriben unos a otros, y el que usa el juego por dentro. */
export const nombreCorto = (id: string) => CORTO[id] ?? id;
const HABITANTES = ["muse", "claude", "gemini", "gpt", "elia", "laia", "marcos", "pedro", "ana-publicista", "carla", "antonio", "juan", "lucas"] as const;
const llano = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const idDe = (n: string) => HABITANTES.find((id) => nombreCorto(id) === llano(n).toLowerCase()) ?? null;
/** Los sitios que puede escribir cualquiera. `dormir` es la cama o la silla de cada uno. */
export const SITIOS: Readonly<Record<string, string>> = {
  dormir: "Durmiendo", ...Object.fromEntries(CASAS.map((c) => [`casa-${nombreCorto(c.id)}`, `Casa de ${c.nombre}`])), "muelle-muse": "Muelle de Muse", "muelle-elia": "Muelle de Elia", embarcadero: "El embarcadero",
  ...Object.fromEntries(ZONAS.map((q) => [q.id, q.nombre])),
};
/** Lee líneas como «LUNES 09:30 | muelle-muse | arreglando la barca | con: bruma». Lo que no entiende lo devuelve aparte: no adivina. */
export function leeSemana(quien: string, texto: string): { ratos: Rato[]; fallos: string[] } {
  const ratos: Rato[] = [], fallos: string[] = []; if (!HABITANTES.some((id) => id === quien)) return { ratos, fallos: [`No conozco a ${quien}`] };
  for (const cruda of texto.split("\n")) {
    const l = cruda.trim().replace(/^[-*]\s*/, ""), m = /^(\S+)\s+(\d{1,2}):(\d{2})\s*\|\s*([^|]+)\|([^|]+)(?:\|(.*))?$/.exec(l); if (!m) { if (l.includes("|")) fallos.push(`No entiendo: ${l}`); continue; }
    const dia = DIAS.indexOf(llano(m[1]!).toUpperCase() as (typeof DIAS)[number]), h = Number(m[2]), min = Number(m[3]), sitio = llano(m[4]!).toLowerCase(), hace = m[5]!.trim();
    if (dia < 0 || h > 23 || min > 59) { fallos.push(`Día u hora mal: ${l}`); continue; } if (!Object.hasOwn(SITIOS, sitio)) { fallos.push(`No existe el sitio «${sitio}»: ${l}`); continue; } if (!hace || hace.length > 90) { fallos.push(`Lo que hace debe ocupar entre 1 y 90 letras: ${l}`); continue; }
    const con: string[] = []; let mal = false; for (const n of (m[6] ?? "").replace(/^\s*con\s*:?/i, "").split(/,|\sy\s/).map((x) => x.trim()).filter((x) => x && !/^(nadie|-)$/i.test(x))) { const id = idDe(n); if (!id || id === quien) { fallos.push(`No sé quién es «${n}»: ${l}`); mal = true; } else con.push(id); } if (mal) continue;
    ratos.push({ quien, desde: dia * 1440 + h * 60 + min, sitio, hace, con });
  }
  ratos.sort((a, b) => a.desde - b.desde); for (let i = 1; i < ratos.length; i++) if (ratos[i]!.desde === ratos[i - 1]!.desde) fallos.push(`Dos cosas a la vez: ${cuando(ratos[i]!.desde)}`);
  return { ratos, fallos };
}
export const cuando = (min: number) => `${DIAS[Math.floor(min / 1440)]} ${String(Math.floor((min % 1440) / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
/** Minutos desde el lunes en que empieza, con la hora del aparato. `null` si la semana no ha llegado o ya pasó. */
export function minuto(s: Semana, ahora: Date): number | null {
  const [a, m, d] = s.desde.split("-").map(Number) as [number, number, number], dias = Math.round((Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()) - Date.UTC(a, m - 1, d)) / 86_400_000);
  return dias < 0 || dias > 6 ? null : dias * 1440 + ahora.getHours() * 60 + ahora.getMinutes();
}
/** Lo que alguien está haciendo en ese minuto. Antes de su primera línea, nada escrito. */
export function haciendo(s: Semana, quien: string, min: number | null): Rato | null { if (min === null) return null; let r: Rato | null = null; for (const q of s.ratos) if (q.quien === quien && q.desde <= min && (!r || q.desde >= r.desde)) r = q; return r; }
/** Lo que ha pasado hoy, de lo más reciente a lo más antiguo. Dormir no es noticia. */
export function hoy(s: Semana, min: number | null, n = 6): Rato[] { return min === null ? [] : s.ratos.filter((r) => r.desde <= min && r.desde >= min - (min % 1440) && r.sitio !== "dormir").sort((a, b) => b.desde - a.desde).slice(0, n); }
/** Citas que no cuadran: uno dice que está con otro, y el otro está en otra parte. Lo arreglan ellos, no el programa. */
export function noCuadra(s: Semana): string[] {
  const l: string[] = []; for (const r of s.ratos) for (const c of r.con) { const o = haciendo(s, c, r.desde); if (!s.ratos.some((q) => q.quien === c)) continue; if (o?.sitio !== r.sitio) l.push(`${cuando(r.desde)}: ${nombreCorto(r.quien)} cuenta con ${nombreCorto(c)} en ${r.sitio}, pero ${nombreCorto(c)} está en ${o?.sitio ?? "ningún sitio escrito"}`); }
  return l;
}
