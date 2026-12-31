// MESA_DJ_V1 - canciones hechas por cuentas: algo que mezclar y una banda sonora desde el primer día. Son de la casa: no tienen dueño ni licencia.
import type { Analisis } from "./analiza.ts";

/** `club` lleva bombo a negras; `calma` son acordes largos y arpegios; `marcha` son tambores para moverse; `pop` entra con todo desde el primer compás. */
export type Aire = "club" | "calma" | "marcha" | "pop";
export interface Maqueta { nombre: string; artista: string; bpm: number; tono: string; raiz: number; acordes: readonly (readonly number[])[]; semilla: number; aire?: Aire; sitios: readonly string[]; energia: number }
const MENOR = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], MAYOR = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 2]], ABIERTO = [[0, 7, 14], [-4, 3, 10], [3, 10, 17], [-2, 5, 12]];
const m = (nombre: string, bpm: number, tono: string, raiz: number, acordes: Maqueta["acordes"], semilla: number, aire: Aire, energia: number, sitios: string[]): Maqueta => ({ nombre, artista: "Agntia", bpm, tono, raiz, acordes, semilla, aire, energia, sitios });
export const MAQUETAS: readonly Maqueta[] = [
  m("Orilla de noche", 122, "8A", 57, MENOR, 7, "club", 7, ["Fiesta"]),
  m("Bosque en marcha", 126, "9A", 52, [[0, 3, 7], [3, 7, 10], [-2, 2, 5], [-4, 0, 3]], 21, "club", 8, ["Fiesta"]),
  m("Palmas arriba", 128, "8B", 60, MAYOR, 33, "club", 9, ["Fiesta"]),
  m("Prado al sol", 96, "10B", 62, MAYOR, 5, "calma", 3, ["Prado", "Campus"]),
  m("Agua quieta", 84, "9B", 55, ABIERTO, 11, "calma", 2, ["Lago", "Chill out"]),
  m("Entre raíces", 90, "5A", 60, ABIERTO, 17, "calma", 3, ["Bosque", "Isla"]),
  m("Luciérnagas", 80, "7A", 50, MENOR, 29, "calma", 2, ["Noche", "Chill out"]),
  m("Plaza abierta", 104, "7B", 53, MAYOR, 13, "marcha", 5, ["Campus", "Isla"]),
  m("Allá vamos", 132, "6A", 55, MENOR, 41, "marcha", 8, ["Aventura"]),
  m("Recreo", 112, "8B", 60, MAYOR, 9, "pop", 7, ["Campus", "Prado", "Fiesta"]),
  m("Patinete", 118, "10B", 62, [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [-5, -1, 2]], 19, "pop", 7, ["Campus", "Isla", "Fiesta"]),
  m("Neón", 124, "8A", 57, [[-4, 0, 3], [-2, 2, 5], [0, 3, 7], [3, 7, 10]], 27, "pop", 8, ["Fiesta", "Aventura"]),
];
/** De una de la casa se sabe todo: no hace falta adivinar ni la velocidad ni el tono. */
export const sabida = (q: Maqueta, a: Analisis): Analisis => {
  const largo = 240 / q.bpm * 8, forma = FORMAS[q.aire ?? "club"];
  return { ...a, bpm: q.bpm, primero: 0, fijo: 1, tono: q.tono, energia: q.energia, partes: q.aire && q.aire !== "club" ? forma.map((_, i) => ({ que: i === 0 ? "entrada" as const : i === forma.length - 1 ? "final" as const : i % 3 === 2 ? "pausa" as const : "estribillo" as const, en: i * largo })) : a.partes };
};
/** Qué suena en cada bloque de 8 compases: bombo, bajo, acordes, melodía y platillos. */
const FORMAS: Record<Aire, readonly string[]> = {
  club: ["bh", "bhc", "bxhc", "c m", "bxhcm", "bxhcm", "hc", "bh"],
  // l: acordes largos, r: arpegio, s: bajo suave, k: bombo flojo, t: tambores.
  calma: ["l", "lr", "ls", "lrsk", "lrskm", "lr", "lskm", "lr", "l"],
  marcha: ["t", "tl", "tsl", "lr", "tslrk", "tslrkm", "tsl", "t"],
  pop: ["bhcrs", "bxhcr", "bxhcrm", "lrh", "bxhcrm", "bxhcrm", "bhcr", "lr"],
};
export function maqueta(m: Maqueta, hz: number, bloques = FORMAS[m.aire ?? "club"].length): Float32Array {
  const forma = FORMAS[m.aire ?? "club"], golpe = 60 / m.bpm, n = Math.round(bloques * 32 * golpe * hz), o = new Float32Array(n), f = (nota: number) => 440 * 2 ** ((nota - 69) / 12); let azar = m.semilla * 7919 + 1; const ruido = () => { azar = (Math.imul(azar, 1664525) + 1013904223) >>> 0; return azar / 2147483648 - 1; };
  const pon = (seg: number, dura: number, v: (t: number) => number) => { const a = Math.round(seg * hz), b = Math.min(n, a + Math.round(dura * hz)); for (let i = Math.max(0, a); i < b; i++) o[i]! += v((i - a) / hz); };
  for (let k = 0; k < bloques; k++) {
    const suena = forma[k % forma.length]!, t0 = k * 32 * golpe;
    for (let g = 0; g < 32; g++) {
      const t = t0 + g * golpe, ac = m.acordes[Math.floor(g / 8) % 4]!, nota = m.raiz + ac[0]!;
      if (suena.includes("b")) { let fase = 0, antes = 0; pon(t, 0.32, (s) => { fase += 2 * Math.PI * (48 + 130 * Math.exp(-s * 34)) * (s - antes); antes = s; return Math.sin(fase) * Math.exp(-s * 9) * 0.62; }); if (g % 2) pon(t, 0.16, (s) => ruido() * Math.exp(-s * 26) * 0.16); }
      if (suena.includes("h")) { pon(t + golpe / 2, 0.07, (s) => ruido() * Math.exp(-s * 55) * 0.13); if (g % 4 === 3) pon(t + golpe * 0.75, 0.05, (s) => ruido() * Math.exp(-s * 80) * 0.08); }
      if (suena.includes("x")) for (const q of [0.5, 0.75]) pon(t + golpe * q, golpe * 0.24, (s) => (2 * ((f(nota - 24) * s) % 1) - 1) * Math.exp(-s * 7) * 0.26);
      if (suena.includes("c") && (g % 4 === 0 || g % 4 === 2)) for (const d of ac) pon(t + (g % 4 ? golpe / 2 : 0), golpe * 1.4, (s) => Math.sin(2 * Math.PI * f(m.raiz + d) * s + 0.6 * Math.sin(2 * Math.PI * f(m.raiz + d) * 2 * s)) * Math.min(1, s * 40) * Math.exp(-s * 3.2) * 0.075);
      if (suena.includes("l") && g % 8 === 0) for (const d of ac) for (const des of [-0.06, 0.05]) { const h = f(m.raiz + d + des), dura = golpe * 9; pon(t, dura, (s) => (Math.sin(2 * Math.PI * h * s) + 0.35 * Math.sin(4 * Math.PI * h * s) + 0.12 * Math.sin(6 * Math.PI * h * s)) * Math.min(1, s / 1.1) * Math.min(1, (dura - s) / 1.4) * 0.036); }
      if (suena.includes("r")) for (const q of [0, 0.5]) { const i = g * 2 + (q ? 1 : 0); if ((i * 5 + m.semilla) % 8 > 5) continue; const h = f(m.raiz + 12 + ac[(i * 2 + Math.floor(i / 3)) % ac.length]! + (i % 5 === 4 ? 12 : 0)); pon(t + golpe * q, 1.5, (s) => (Math.sin(2 * Math.PI * h * s) + 0.25 * Math.sin(2 * Math.PI * h * 3.01 * s) * Math.exp(-s * 9)) * Math.min(1, s * 120) * Math.exp(-s * 3.4) * 0.062); }
      if (suena.includes("s") && g % 4 !== 1) pon(t, golpe * 0.95, (s) => Math.sin(2 * Math.PI * f(nota - 24) * s) * Math.min(1, s * 60) * Math.min(1, (golpe * 0.95 - s) * 30) * Math.exp(-s * 1.6) * 0.2);
      if (suena.includes("k") && g % 4 === 0) { let fase = 0, antes = 0; pon(t, 0.3, (s) => { fase += 2 * Math.PI * (45 + 60 * Math.exp(-s * 30)) * (s - antes); antes = s; return Math.sin(fase) * Math.exp(-s * 10) * 0.34; }); } if (suena.includes("k") && g % 4 === 2) pon(t, 0.09, (s) => ruido() * Math.exp(-s * 45) * 0.05);
      if (suena.includes("t")) for (const [q, alto, v] of [[0, 1, g % 2 ? 0.3 : 0.48], [0.5, 1.5, 0.16], [0.75, 1.9, g % 4 === 3 ? 0.26 : 0]] as const) if (v) { let fase = 0, antes = 0; pon(t + golpe * q, 0.26, (s) => { fase += 2 * Math.PI * alto * (62 + 55 * Math.exp(-s * 26)) * (s - antes); antes = s; return Math.sin(fase) * Math.exp(-s * 12) * v; }); }
      if (suena.includes("m")) { const mel = [0, 7, 3, 10, 7, 3, 5, 2][(g + m.semilla) % 8]!; pon(t + (g % 3 ? golpe / 2 : 0), golpe * 0.9, (s) => Math.sin(2 * Math.PI * f(m.raiz + 12 + mel) * s) * Math.min(1, s * 80) * Math.exp(-s * 5) * 0.09); }
    }
  }
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i]! * 1.15); return o;
}
