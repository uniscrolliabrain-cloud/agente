// ESTILOS_DJ_V1 - qué canciones puede poner el DJ: las del estilo elegido, y las tuyas en vez de las de la casa en cuanto hay unas pocas.
import { txt } from "../i18n";
import { MAQUETAS } from "../../../../packages/domain/src/dj/prueba";
import type { Tema } from "./canciones";

type Mira = Pick<Tema, "id" | "casa" | "nube" | "estilo"> & { ficha: { estilo: string } | null };
/** Con menos, tus canciones se repetirían cada dos por tres: se mezclan con las de la casa. */
export const BASTAN = 6;
/** MUSICA_ESTUDIO_V1 - con dos del servidor ya se puede mezclar: la música sale de ahí y las de la casa se apartan. */
export const BASTAN_NUBE = 2;
const AIRE = { club: "House", calma: "Ambiente", marcha: "Tambores", pop: "Pop" } as const;
const llano = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
/** Una canción puede llevar varios, separados por comas: «House, Flamenco». */
export function estilosDe(t: Mira): string[] {
  const suyo = t.ficha?.estilo || t.estilo || (t.id.startsWith("casa-") ? AIRE[MAQUETAS[Number(t.id.slice(5))]?.aire ?? "club"] : "");
  return suyo.split(/[,/;]/).map((x) => x.trim()).filter(Boolean).map((x) => x.charAt(0).toUpperCase() + x.slice(1));
}
/** Los que se pueden elegir, primero los que más canciones tienen. */
export function estilosQueHay(temas: readonly Mira[]): string[] {
  const n = new Map<string, { nombre: string; veces: number }>(); for (const t of deAhora(temas)) for (const e of new Set(estilosDe(t))) { const x = n.get(llano(e)); if (x) x.veces++; else n.set(llano(e), { nombre: e, veces: 1 }); }
  return [...n.values()].sort((a, b) => b.veces - a.veces || a.nombre.localeCompare(b.nombre)).slice(0, 12).map((x) => x.nombre);
}
function deAhora<T extends Mira>(temas: readonly T[]): T[] { const mias = temas.filter((t) => !t.casa); return mias.length >= BASTAN || mias.filter((t) => t.nube).length >= BASTAN_NUBE ? mias : [...temas]; }
export function candidatas<T extends Mira>(temas: readonly T[], estilo: string): T[] {
  const hay = deAhora(temas); if (estilo) { const v = hay.filter((t) => estilosDe(t).some((e) => llano(e) === llano(estilo))), mias = v.filter((t) => !t.casa); if (v.length) return mias.length > 1 ? mias : v; } return hay;
}
