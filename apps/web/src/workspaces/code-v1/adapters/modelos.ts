// Une los modelos fijos de Agntia Code con todos los de OpenRouter, los busca y dice lo que cuestan.
import { txt, local } from "../../../i18n";
import type { CodeModel } from "../components/CodeComposer";

/** Primero los de siempre, con su precio si se sabe; detrás el resto, por nombre. */
export function juntaModelos(fijos: readonly CodeModel[], abiertos: readonly CodeModel[]): readonly CodeModel[] {
  if (!abiertos.length) return fijos;
  const sabe = new Map(abiertos.map((m) => [m.id, m])), estan = new Set(fijos.map((m) => m.id));
  return [
    ...fijos.map((m) => ({ ...sabe.get(m.id), ...m })),
    ...abiertos.filter((m) => !estan.has(m.id)).sort((a, b) => a.label.localeCompare(b.label, "es")),
  ];
}
export type FiltroModelo = "todos" | "gratis" | "baratos" | "fotos";
export const FILTROS: readonly (readonly [FiltroModelo, string])[] = [["todos", txt("Todos", undefined, "modelos")], ["gratis", txt("Gratis")], ["baratos", txt("Baratos")], ["fotos", txt("Ven fotos")]];
const plano = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const esGratis = (m: CodeModel) => m.entra === 0 && m.sale === 0;
export function buscaModelos(todos: readonly CodeModel[], texto: string, filtro: FiltroModelo): readonly CodeModel[] {
  const trozos = plano(texto).split(/\s+/).filter(Boolean);
  return todos.filter((m) => {
    if (filtro === "gratis" && !esGratis(m)) return false;
    if (filtro === "baratos" && !(m.sale !== undefined && m.sale <= 2)) return false;
    if (filtro === "fotos" && !m.ve) return false;
    const donde = plano(m.label + " " + m.id);
    return trozos.every((t) => donde.includes(t));
  });
}
const dinero = (n: number) => n.toLocaleString(local(), { minimumFractionDigits: n < 10 ? 2 : 0, maximumFractionDigits: n < 10 ? 2 : 0 }) + " $";
/** Por millón de palabras partidas; se enseña lo que cuesta leer y lo que cuesta escribir. */
export function precioModelo(m: CodeModel): string {
  if (m.entra === undefined || m.sale === undefined) return "";
  return esGratis(m) ? txt("Gratis") : txt("Lee {dinero} · escribe {dinerob}", { dinero: dinero(m.entra), dinerob: dinero(m.sale) });
}
/** Avisa de los que se comen el saldo. */
export const esCaro = (m: CodeModel) => (m.sale ?? 0) >= 15;
