// CIUDAD_V1 - dónde está la ciudad, qué local hay en cada sitio y quién vive un mal momento en ella. Solo datos y matemáticas, sin motor.
import { type Vida } from "../../../../../../../packages/domain/src/vida";
import { SITIOS_VIDA, VECINOS_CIUDAD } from "../vida-textos";
import { dockOf, SPAWN } from "../worldgen";
import { ORIGEN, zonaEn } from "./plano";

/** El centro, en metros del mundo, al noroeste del campus. Dentro, x va al este y z al sur. */
export const CIUDAD = { x: -1130, z: -170, y: 7, hx: 92, hz: 76 } as const;
const BORDE = 28;
const suave = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
export const enCiudad = (wx: number, wz: number, m = 0) => Math.abs(wx - CIUDAD.x) < CIUDAD.hx + m && Math.abs(wz - CIUDAD.z) < CIUDAD.hz + m;
/** El suelo de la ciudad es llano y se funde con el prado de alrededor. */
export function alturaCiudad(wx: number, wz: number, h: number): number {
  const d = Math.max(Math.abs(wx - CIUDAD.x) - CIUDAD.hx, Math.abs(wz - CIUDAD.z) - CIUDAD.hz); if (d >= BORDE) return h; return h + (CIUDAD.y - h) * (1 - suave(d / BORDE));
}
/** Si alguien ya ha construido ahí, sus piezas mandan y la ciudad no se pone. */
export const cabeCiudad = (piezas: readonly { x: number; z: number }[]) => !piezas.some((p) => enCiudad(p.x, p.z, BORDE));

/** Un local al que se entra. `sur`: su puerta mira al sur; si no, al norte. */
export interface Local { id: string; x: number; z: number; sur: boolean; pared: string; toldo: string; dentro: "tienda" | "taller" | "cafe" | "salud" | "sala" | "oficina" }
const local = (id: string, x: number, z: number, sur: boolean, pared: string, toldo: string, dentro: Local["dentro"]): Local => ({ id, x, z, sur, pared, toldo, dentro });
export const LOCALES: readonly Local[] = [
  local("mercado", -62, -19.5, true, "#f4e3c1", "#4f9e5a", "tienda"), local("segunda-vuelta", -43, -19.5, true, "#e9d3e6", "#8a5fc4", "tienda"), local("taller", -24, -19.5, true, "#d9dfe6", "#e0803c", "taller"),
  local("salud", 24, -19.5, true, "#eef4f3", "#2fa38f", "salud"), local("asociaciones", 43, -19.5, true, "#f6d9b8", "#c4566f", "sala"), local("empleo", 62, -19.5, true, "#dce6f2", "#3d7fd0", "oficina"),
  local("heladeria", -62, 19.5, false, "#fbe1e6", "#e2607f", "cafe"), local("cafeteria", -43, 19.5, false, "#f0dcc4", "#8a5a34", "cafe"), local("bazar", -24, 19.5, false, "#fdf0cf", "#d19a2c", "tienda"),
];
/** Medidas de un local. */
export const L_ANCHO = 15, L_FONDO = 11, L_ALTO = 4.4;
/** Bloques de pisos: se ven y no se entra. */
export const PISOS = [{ x: -60, z: -47, n: 4, c: "#e8c7a4" }, { x: -34, z: -47, n: 3, c: "#cfdcc4" }, { x: 34, z: -47, n: 3, c: "#e3cfe0" }, { x: 60, z: -47, n: 4, c: "#f0d9a8" }, { x: -60, z: 47, n: 3, c: "#c9dbe6" }, { x: -34, z: 47, n: 4, c: "#ecc9bd" }] as const;
/** El parque y lo que tiene dentro. */
export const PARQUE = { x: 42, z: 35, w: 62, d: 46 } as const;
export const EN_PARQUE = { banos: { x: 67, z: 17, r: 5 }, "punto-limpio": { x: 54, z: 16, r: 4.5 }, "huerto-barrio": { x: 62, z: 50, r: 8 }, "mesa-comun": { x: 22, z: 50, r: 8 } } as const;
export const FUENTE = { x: 42, z: 33 } as const;

/** Las paradas del autobús, en metros del mundo. */
export const paradas = (seed: number): Record<"ciudad" | "campus" | "prado" | "muelle", { x: number; z: number; ry: number }> => ({
  ciudad: { x: CIUDAD.x - 73.4, z: CIUDAD.z + 8.5, ry: -90 }, campus: { x: ORIGEN.x - 217, z: ORIGEN.z + 40, ry: 90 }, prado: { x: SPAWN.x - 9, z: SPAWN.z + 9, ry: 90 }, muelle: { x: dockOf(seed).x - 24, z: dockOf(seed).z + 7, ry: 90 },
});
export function paradaCerca(seed: number, wx: number, wz: number, r = 7): string | null { for (const [id, p] of Object.entries(paradas(seed))) if (Math.hypot(p.x - wx, p.z - wz) < r) return id; return null; }

/** En qué sitio de los que tienen cosas que hacer estás, o `null`. */
export function sitioVida(seed: number, wx: number, wz: number, conCiudad: boolean): string | null {
  if (conCiudad && enCiudad(wx, wz)) {
    const x = wx - CIUDAD.x, z = wz - CIUDAD.z; for (const [id, q] of Object.entries(EN_PARQUE)) if (Math.hypot(x - q.x, z - q.z) < q.r) return id;
    for (const l of LOCALES) if (Math.abs(x - l.x) < L_ANCHO / 2 && Math.abs(z - l.z - (l.sur ? 1.5 : -1.5)) < L_FONDO / 2 + 1.5) return l.id;
    return Math.abs(x - PARQUE.x) < PARQUE.w / 2 && Math.abs(z - PARQUE.z) < PARQUE.d / 2 ? "parque" : null;
  }
  const m = dockOf(seed); if (Math.hypot(wx - m.x, wz - m.z) < 24) return "muelle"; const q = zonaEn(wx, wz)?.id; return q && Object.hasOwn(SITIOS_VIDA, q) ? q : null;
}

/** Dónde está cada vecino al principio y dónde cuando ya le va bien. */
export const SITIO_VECINO: Readonly<Record<string, { antes: readonly [number, number]; luego: readonly [number, number]; ropa: { skin: string; hair: string; hairColor: string; top: string; topColor: string; bottomColor: string; shoeColor: string; face: string; accessory?: string; beard?: string }; voz: string }>> = {
  rosa: { antes: [30, 25], luego: [-52.5, -9.6], ropa: { skin: "#eeb48f", hair: "Moño", hairColor: "#8a8580", top: "Chaqueta", topColor: "#c4566f", bottomColor: "#4a4650", shoeColor: "#5a3a26", face: "Tranquilo" }, voz: "vera" },
  tomas: { antes: [54, 25], luego: [-14.4, -10], ropa: { skin: "#f0c8a8", hair: "Rapado", hairColor: "#d8d4ce", top: "Chaqueta", topColor: "#4a5a6a", bottomColor: "#6a5a48", shoeColor: "#3a2a20", face: "Serio", accessory: "Gafas", beard: "Corta" }, voz: "george" },
  amina: { antes: [30, 42], luego: [33.6, -10], ropa: { skin: "#a86f48", hair: "Largo", hairColor: "#1f1410", top: "Camiseta", topColor: "#2fa38f", bottomColor: "#e8e4dc", shoeColor: "#3a3547", face: "Tranquilo" }, voz: "estelle" },
  bruno: { antes: [54, 42], luego: [42, 23], ropa: { skin: "#8a5534", hair: "Rizado", hairColor: "#2a1c17", top: "Sudadera", topColor: "#d19a2c", bottomColor: "#39424f", shoeColor: "#7a3f2a", face: "Risa", beard: "Corta" }, voz: "marius" },
  lia: { antes: [14, 14], luego: [52.5, -10], ropa: { skin: "#dba27c", hair: "Flequillo", hairColor: "#5d3a28", top: "Sudadera", topColor: "#5f86c4", bottomColor: "#2a2630", shoeColor: "#f4f1ea", face: "Serio" }, voz: "alba" },
};
export const pasoDe = (v: Pick<Vida, "ayuda"> | null, id: string) => v?.ayuda[id]?.paso ?? 0;
export const yaBien = (v: Pick<Vida, "ayuda"> | null, id: string) => pasoDe(v, id) >= (VECINOS_CIUDAD[id]?.pasos.length ?? Infinity);
/** En metros del mundo. */
export const dondeVecino = (v: Pick<Vida, "ayuda"> | null, id: string) => { const s = SITIO_VECINO[id]!, [x, z] = yaBien(v, id) ? s.luego : s.antes; return { x: CIUDAD.x + x, z: CIUDAD.z + z }; };
