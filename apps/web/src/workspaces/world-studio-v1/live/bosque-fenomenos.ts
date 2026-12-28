// Define los fenómenos visuales del bosque y su ritmo cuando alguien se acerca.
import { pasoBandada, PLUMA_AMBAR } from "./bosque-estaciones";
export const FENOMENOS = [
  { id: "corriente", x: 597, z: 69, alcance: 52, y: 1.2, color: "#7bd8e9" },
  { id: "capullo", x: 464, z: -3, alcance: 22, y: 0.48, color: "#f7b7da" },
  { id: "aurora", x: 526, z: 127, alcance: 63, y: 11, color: "#91e5c4" },
  { id: "migracion", x: 626, z: 54, alcance: 92, y: 0, color: PLUMA_AMBAR },
] as const;

export type Fenomeno = (typeof FENOMENOS)[number];
const suave = (p: number) => {
  const x = Math.max(0, Math.min(1, p));
  return x * x * (3 - 2 * x);
};

export function momentoFenomeno(id: Fenomeno["id"], segundos: number) {
  const t = Math.max(0, segundos);
  if (id === "corriente") {
    const fase = (t % 8) / 8;
    return { altura: fase * 5.2, giro: fase * 135, escala: Math.min(suave(fase / 0.16), suave((1 - fase) / 0.25)) };
  }
  if (id === "capullo") {
    const fase = t % 31;
    const abrir = suave((fase - 2) / 4) * suave((24 - fase) / 5);
    return { altura: 0, giro: fase * 1.4, escala: 0.14 + 0.86 * abrir };
  }
  if (id === "migracion") {
    const paso = pasoBandada(t);
    return { altura: paso.altura, giro: 0, escala: paso.visible ? 1 : 0 };
  }
  return { altura: Math.sin(t * 0.45) * 0.55, giro: Math.sin(t * 0.21) * 13, escala: 0.87 + Math.sin(t * 0.31) * 0.13 };
}
