// MESA_DJ_V1 - dos canciones hechas por cuentas, para tener algo que mezclar antes de subir las tuyas. Son de la casa: no tienen dueño ni licencia.
export interface Maqueta { nombre: string; artista: string; bpm: number; tono: string; raiz: number; acordes: readonly (readonly number[])[]; semilla: number }
export const MAQUETAS: readonly Maqueta[] = [
  { nombre: "Orilla de noche", artista: "Agntia", bpm: 122, tono: "8A", raiz: 57, acordes: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], semilla: 7 },
  { nombre: "Bosque en marcha", artista: "Agntia", bpm: 126, tono: "9A", raiz: 52, acordes: [[0, 3, 7], [3, 7, 10], [-2, 2, 5], [-4, 0, 3]], semilla: 21 },
];
/** Qué suena en cada bloque de 8 compases: bombo, bajo, acordes, melodía y platillos. */
const FORMA = ["bh", "bhc", "bxhc", "c m", "bxhcm", "bxhcm", "hc", "bh"];
export function maqueta(m: Maqueta, hz: number, bloques = FORMA.length): Float32Array {
  const golpe = 60 / m.bpm, n = Math.round(bloques * 32 * golpe * hz), o = new Float32Array(n), f = (nota: number) => 440 * 2 ** ((nota - 69) / 12); let azar = m.semilla * 7919 + 1; const ruido = () => { azar = (Math.imul(azar, 1664525) + 1013904223) >>> 0; return azar / 2147483648 - 1; };
  const pon = (seg: number, dura: number, v: (t: number) => number) => { const a = Math.round(seg * hz), b = Math.min(n, a + Math.round(dura * hz)); for (let i = Math.max(0, a); i < b; i++) o[i]! += v((i - a) / hz); };
  for (let k = 0; k < bloques; k++) {
    const suena = FORMA[k % FORMA.length]!, t0 = k * 32 * golpe;
    for (let g = 0; g < 32; g++) {
      const t = t0 + g * golpe, ac = m.acordes[Math.floor(g / 8) % 4]!, nota = m.raiz + ac[0]!;
      if (suena.includes("b")) { let fase = 0, antes = 0; pon(t, 0.32, (s) => { fase += 2 * Math.PI * (48 + 130 * Math.exp(-s * 34)) * (s - antes); antes = s; return Math.sin(fase) * Math.exp(-s * 9) * 0.62; }); if (g % 2) pon(t, 0.16, (s) => ruido() * Math.exp(-s * 26) * 0.16); }
      if (suena.includes("h")) { pon(t + golpe / 2, 0.07, (s) => ruido() * Math.exp(-s * 55) * 0.13); if (g % 4 === 3) pon(t + golpe * 0.75, 0.05, (s) => ruido() * Math.exp(-s * 80) * 0.08); }
      if (suena.includes("x")) for (const q of [0.5, 0.75]) pon(t + golpe * q, golpe * 0.24, (s) => (2 * ((f(nota - 24) * s) % 1) - 1) * Math.exp(-s * 7) * 0.26);
      if (suena.includes("c") && (g % 4 === 0 || g % 4 === 2)) for (const d of ac) pon(t + (g % 4 ? golpe / 2 : 0), golpe * 1.4, (s) => Math.sin(2 * Math.PI * f(m.raiz + d) * s + 0.6 * Math.sin(2 * Math.PI * f(m.raiz + d) * 2 * s)) * Math.min(1, s * 40) * Math.exp(-s * 3.2) * 0.075);
      if (suena.includes("m")) { const mel = [0, 7, 3, 10, 7, 3, 5, 2][(g + m.semilla) % 8]!; pon(t + (g % 3 ? golpe / 2 : 0), golpe * 0.9, (s) => Math.sin(2 * Math.PI * f(m.raiz + 12 + mel) * s) * Math.min(1, s * 80) * Math.exp(-s * 5) * 0.09); }
    }
  }
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i]! * 1.15); return o;
}
