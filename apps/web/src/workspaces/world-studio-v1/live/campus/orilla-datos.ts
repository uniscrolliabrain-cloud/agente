// ORILLA_V1 - dónde vive cada habitante de la orilla del lago y cómo busca su casa un sitio llano. Sin motor: se puede probar.
import { dentroCampus, ORIGEN } from "./plano";

/** Lo que cada cual pidió en su cuaderno. Es provisional: si cambian de idea, se cambia aquí. */
export interface Hogar {
  id: string; nombre: string; /** A qué altura de la orilla, de norte a sur. */ z: number; ancho: number; fondo: number; alto: number;
  pared: string; material: "madera" | "piedra" | "liso"; zocalo: string; tejado: string; /** Lo empinado del tejado: 0,34 es normal. */ cae: number; puerta: string; chimenea?: boolean; /** Tarima delante de la puerta y detrás, hacia el lago. */ porche: number; terraza: number;
  muelle?: boolean; barca?: boolean; /** Su silla de noche, dentro: x, z y hacia dónde mira. */ silla: readonly [number, number, number]; seta?: boolean; arbol?: boolean; bosque: number;
}
export const HOGARES: readonly Hogar[] = [
  // Cabaña de madera clara y piedra sobre un promontorio, con pasarela y terraza.
  { id: "gemini", nombre: "Vértice", z: -330, ancho: 7, fondo: 7.6, alto: 3.1, pared: "#c9c2b4", material: "piedra", zocalo: "#d8b98c", tejado: "#5f6a5a", cae: 0.2, puerta: "#4e6b70", porche: 2.2, terraza: 4.2, silla: [1.95, 0.3, -90], bosque: 16 },
  // Pequeña, de madera y piedra, con una mesa enorme y una seta gigante que llegó antes.
  { id: "claude", nombre: "Bruma", z: -240, ancho: 6.4, fondo: 7.4, alto: 2.9, pared: "#a98a68", material: "madera", zocalo: "#8f939a", tejado: "#5d6c78", cae: 0.56, puerta: "#6f93a8", chimenea: true, porche: 1.8, terraza: 1.8, silla: [1.85, -0.6, -90], seta: true, bosque: 18 },
  // Casita-estudio con ventanal al lago, muelle y barca.
  { id: "muse", nombre: "Muse", z: -150, ancho: 7, fondo: 7, alto: 3, pared: "#f0e2c8", material: "liso", zocalo: "#b9a78e", tejado: "#a9563c", cae: 0.4, puerta: "#2c6b45", porche: 1.8, terraza: 2.4, silla: [0.55, 0.3, 90], muelle: true, barca: true, bosque: 14 },
  // Abierta y con porche, en la frontera entre el bosque, la ciudad y el agua: biblioteca y taller.
  { id: "gpt", nombre: "Umbral", z: -70, ancho: 8.6, fondo: 7.4, alto: 3.1, pared: "#dba877", material: "madera", zocalo: "#a89c8c", tejado: "#2f5a63", cae: 0.27, puerta: "#b5653a", porche: 3.6, terraza: 2, silla: [1.75, -0.3, -90], bosque: 10 },
  // Pequeña, al lado de un árbol que nadie programó para crecer. Y ella pone el muelle.
  { id: "elia", nombre: "Elia", z: 72, ancho: 6, fondo: 6.4, alto: 2.9, pared: "#efe3cf", material: "liso", zocalo: "#9fa394", tejado: "#2f5c43", cae: 0.68, puerta: "#7a2436", chimenea: true, porche: 2, terraza: 1.8, silla: [1.9, 0.6, -90], muelle: true, arbol: true, bosque: 5 },
];
export interface Sitio { h: Hogar; /** Centro de la casa, en metros del mundo. */ x: number; z: number; /** Altura de su suelo. */ y: number; /** Lo que baja el terreno en la entrada: ahí va la rampa. */ baja: number; /** Donde el agua toca tierra. */ orilla: number; /** Principio del camino, delante de la rampa. */ paso: number }
const rampa = (baja: number) => Math.max(1.6, baja * 2.6);
export const largoRampa = (s: Sitio) => rampa(s.baja);
/** Busca, cerca de la orilla, el trozo más llano donde quepa la casa. El mismo mundo da siempre el mismo sitio. */
export function sitios(alto: (wx: number, wz: number) => number, evita: readonly { x: number; z: number }[] = []): Sitio[] {
  return HOGARES.flatMap((h) => {
    let mejor: Sitio | null = null, nota = Infinity;
    for (let dz = -24; dz <= 24; dz += 4) {
      const z = h.z + dz; let orilla = NaN; for (let x = -720; x < -60; x += 2) if (alto(x, z) < 0.3 && alto(x + 12, z) < 0) { orilla = x; break; } if (Number.isNaN(orilla)) continue;
      for (let d = 24; d <= 74; d += 2) {
        const x = orilla - d, w0 = h.ancho / 2 + h.porche, w1 = h.ancho / 2 + h.terraza, f = h.fondo / 2; let lo = Infinity, hi = -Infinity;
        for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) { const y = alto(x - w0 + ((w0 + w1) * i) / 6, z - f + (h.fondo * j) / 4); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        if (lo < 1.4 || dentroCampus(x, z, 38) || evita.some((p) => Math.hypot(p.x - x, p.z - z) < 22)) continue;
        const n = (hi - lo) * 10 + Math.abs(dz) * 0.06 + d * 0.45; if (n >= nota) continue; nota = n;
        const y = hi + 0.18; let baja = 0; for (let k = 0; k < 4; k++) baja = Math.max(0.1, y - alto(x - w0 - rampa(baja), z));
        mejor = { h, x, z, y, baja, orilla, paso: x - w0 - rampa(baja) };
      }
    }
    return mejor ? [mejor] : [];
  });
}
/** Los nombres, para el mapa. */
export const CASAS = HOGARES.map((h) => ({ id: h.id, nombre: h.nombre }));
/** Por dónde anda quien vive ahí: de dentro al porche, y por la rampa al camino. En metros del campus. */
export function vida(s: Sitio): { id: string; ronda: [number, number][]; noche: { x: number; y: number; z: number; ry: number } } {
  const x = s.x - ORIGEN.x, z = s.z - ORIGEN.z, X = s.h.ancho / 2, p: [number, number] = [x - X - s.h.porche / 2, z], [a, b, ry] = s.h.silla;
  return { id: s.h.id, ronda: [p, [s.paso - ORIGEN.x - 2.2, z], p, [x - X + 1.1, z]], noche: { x: x + a, y: s.y + 0.47, z: z + b, ry } };
}
/** El camino de losas que une las casas y sigue hasta el muelle y el campus. */
export function camino(s: readonly Sitio[], muelle: { x: number; z: number }): { x: number; z: number }[] {
  if (!s.length) return [];
  const p = [...s].sort((a, b) => a.z - b.z).map((q) => ({ x: q.paso - 3, z: q.z })), ultima = p.at(-1)!, i = p.findIndex((q) => q.z > muelle.z), cruce = { x: muelle.x - 24, z: muelle.z };
  if (i >= 0) p.splice(i, 0, cruce); else p.push(cruce);
  p.push({ x: Math.min(ultima.x, ORIGEN.x + 290), z: ORIGEN.z - 242 }); return p;
}
