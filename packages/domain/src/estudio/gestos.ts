// ESTUDIO_V1 - los movimientos y las caras de los muñecos, por cuentas. Valen para cualquiera con nuestro esqueleto, también el que venga de una IA.
import type { Acto, Cara, Mira, Movimiento } from "./tipos.ts";
export type Giro = [eje: "x" | "y" | "z", grados: number];
export type Postura = Record<string, Giro[]>;
const s = Math.sin;
const abajo = (l: "l" | "r"): Giro[] => [["z", l === "l" ? -36 : 36]];
/** Ejes del mundo: x adelante y atrás, y torcer, z a los lados. El brazo parte de 45 grados. */
export function postura(que: Movimiento, t: number): Postura {
  const base: Postura = { upperarm_l: abajo("l"), upperarm_r: abajo("r"), spine_03: [["x", s(t * 2) * 1.2]] };
  switch (que) {
    case "quieto": return { ...base, upperarm_l: [["z", -36 + s(t * 2)]], upperarm_r: [["z", 36 - s(t * 2)]] };
    case "sentado": return { ...base, thigh_l: [["x", -86]], thigh_r: [["x", -86]], calf_l: [["x", 86]], calf_r: [["x", 86]] };
    case "saludar": return { upperarm_l: abajo("l"), upperarm_r: [["z", -78]], lowerarm_r: [["z", s(t * 9) * 26 - 12]], Head: [["z", s(t * 3) * 5]] };
    case "bailar": { const p = t * 7; return { upperarm_l: [["z", 40 + s(p) * 45]], upperarm_r: [["z", -40 + s(p) * 45]], spine_01: [["y", s(p) * 14], ["z", s(p) * 6]], Head: [["z", s(p) * -9]], thigh_l: [["x", Math.max(0, s(p)) * -34]], calf_l: [["x", Math.max(0, s(p)) * 48]], thigh_r: [["x", Math.max(0, -s(p)) * -34]], calf_r: [["x", Math.max(0, -s(p)) * 48]] }; }
    // Gestos para hablar y tratar con otros.
    case "explicar": return { upperarm_l: [["z", -32], ["x", -18 + s(t * 2.3) * 8]], upperarm_r: [["z", 32], ["x", -18 + s(t * 1.9 + 1) * 8]], lowerarm_l: [["x", -62 + s(t * 3.1) * 16], ["y", 12 + s(t * 2.3) * 14]], lowerarm_r: [["x", -62 + s(t * 2.7 + 2) * 16], ["y", -12 + s(t * 2) * 14]], spine_03: [["y", s(t * 1.3) * 5]], Head: [["x", s(t * 2.6) * 4], ["y", s(t * 1.1) * 7]] };
    case "senalar": return { ...base, upperarm_r: [["z", 40], ["x", -84 + s(t * 2) * 2], ["y", -14]], spine_03: [["y", -8]], Head: [["y", -10]] };
    case "dudar": { const k = Math.max(0, s(t * 1.6)); return { upperarm_l: [["z", -30 + k * 6]], upperarm_r: [["z", 30 - k * 6]], lowerarm_l: [["x", -58 * k], ["y", 48 * k]], lowerarm_r: [["x", -58 * k], ["y", -48 * k]], Head: [["z", 9 + s(t) * 3]] }; }
    case "pensar": return { upperarm_l: abajo("l"), upperarm_r: [["z", 40], ["x", -38], ["y", 16]], lowerarm_r: [["z", 26], ["x", -118], ["y", 24]], Head: [["x", 7], ["z", -8 + s(t * 0.9) * 3]] };
    case "asentir": return { ...base, Head: [["x", 6 + s(t * 6) * 11]] };
    case "negar": return { ...base, Head: [["y", s(t * 5.5) * 24]] };
    case "reir": return { upperarm_l: [["z", -28]], upperarm_r: [["z", 28]], lowerarm_l: [["x", -34]], lowerarm_r: [["x", -34]], spine_03: [["x", -6 + s(t * 15) * 3]], Head: [["x", -12 + s(t * 15 + 0.6) * 4]] };
    case "celebrar": { const k = Math.abs(s(t * 5)); return { upperarm_l: [["z", 92 + s(t * 10) * 10]], upperarm_r: [["z", -92 + s(t * 10) * 10]], thigh_l: [["x", -26 * k]], thigh_r: [["x", -26 * k]], calf_l: [["x", 46 * k]], calf_r: [["x", 46 * k]], Head: [["x", -10]] }; }
    case "aplaudir": { const k = (1 + s(t * 14)) * 9; return { upperarm_l: [["z", -40], ["x", -34]], upperarm_r: [["z", 40], ["x", -34]], lowerarm_l: [["x", -62], ["y", -38 + k]], lowerarm_r: [["x", -62], ["y", 38 - k]], Head: [["x", 4]] }; }
    case "abrazar": { const k = (1 - Math.cos(Math.min(t % 4, 2.4) * 2.6)) / 2, y = 34 - 62 * k; return { upperarm_l: [["z", -36], ["x", -78], ["y", y]], upperarm_r: [["z", 36], ["x", -78], ["y", -y]], lowerarm_l: [["z", -36], ["x", -78], ["y", y - 34 * k]], lowerarm_r: [["z", 36], ["x", -78], ["y", 34 * k - y]], spine_01: [["x", 7 * k]], Head: [["z", 12 * k]] }; }
    case "llevar": return { ...base, upperarm_l: [["z", -42], ["x", -22]], upperarm_r: [["z", 42], ["x", -22]], lowerarm_l: [["z", -40], ["x", -84]], lowerarm_r: [["z", 40], ["x", -84]], spine_01: [["x", -4]] };
  }
  const corre = que === "correr", p = t * (corre ? 11 : 6.4), a = corre ? 46 : 27, dobla = corre ? 78 : 42, codo: Giro[] = [["x", corre ? -80 : -14]];
  return { thigh_l: [["x", -s(p) * a]], thigh_r: [["x", s(p) * a]], calf_l: [["x", Math.max(0, Math.cos(p)) * dobla + 4]], calf_r: [["x", Math.max(0, -Math.cos(p)) * dobla + 4]], upperarm_l: [["z", -36], ["x", s(p) * a]], upperarm_r: [["z", 36], ["x", -s(p) * a]], lowerarm_l: codo, lowerarm_r: codo, spine_01: [["x", corre ? 12 : 3], ["y", s(p) * 5]] };
}
export const MIRADAS: Record<Mira, Giro[]> = { frente: [], izquierda: [["y", 38]], derecha: [["y", -38]], arriba: [["x", -22]], abajo: [["x", 24]] };
/** Las formas de la cara que están puestas en ese momento, de 0 a 1. Parpadea solo cada pocos segundos. */
export function formasCara(cara: Cara, boca: string | null, t: number): Record<string, number> {
  const p = t % 3.7, cierra = p < 0.14 ? s(p / 0.14 * Math.PI) : 0, habla = boca && boca !== "sil";
  return { parpadeo_i: cierra, parpadeo_d: cierra, ...(cara === "neutra" ? {} : { [cara]: habla ? 0.35 : 1 }), ...(habla ? { [`viseme_${boca}`]: 0.9 } : {}) };
}
/** Qué acto toca en el segundo t. Al acabar vuelve a empezar. */
export function actoEn(actos: readonly Acto[], t: number): { acto: Acto; dentro: number; n: number } | null {
  const total = actos.reduce((a, x) => a + x.segundos, 0); if (!total) return null; let r = t % total;
  for (const [n, acto] of actos.entries()) { if (r < acto.segundos) return { acto, dentro: r, n }; r -= acto.segundos; } return null;
}
