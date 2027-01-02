// Guarda el ritmo del paso de las aves y el aspecto de las cuatro estaciones del estanque.
import { txt } from "../../../i18n";
export const ARBOLEDA = { x: 493, z: 92, alcance: 61 };
export const ESTACIONES_BOSQUE = [
  { nombre: txt("Primavera"), copa: "#79b46d", suelo: "#9bb86a", detalle: "#ffb8d6" },
  { nombre: txt("Verano"), copa: "#48925d", suelo: "#7bb560", detalle: "#f9d078" },
  { nombre: txt("Otoño"), copa: "#c87a46", suelo: "#af824c", detalle: "#ffc780" },
  { nombre: txt("Invierno"), copa: null, suelo: "#9aabb7", detalle: "#dcefed" },
] as const;
export type EstacionBosque = 0 | 1 | 2 | 3;
export const ESTACION_CARTA: EstacionBosque = 2;
export const siguienteEstacion = (actual: EstacionBosque): EstacionBosque => actual === 3 ? 0 : (actual + 1) as EstacionBosque;

export const PLUMA_AMBAR = "#ffc66d";
export function pasoBandada(segundos: number) {
  const t = Math.max(0, segundos) % 38;
  const fraccion = Math.max(0, Math.min(1, (t - 1.5) / 17));
  return {
    visible: t >= 1.5 && t < 18.5,
    x: (fraccion - 0.5) * 112,
    z: 16 - Math.sin(Math.PI * fraccion) * 13 + fraccion * 4,
    altura: 20 + 5.2 * Math.sin(Math.PI * fraccion),
    alabeo: 5 * Math.sin(t * 0.75),
  };
}
