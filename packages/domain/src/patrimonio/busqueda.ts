// Busca en nombres, fichas y texto, con filtros, y dice en qué punto del archivo está cada cosa.
import type { Activo } from "./activo.ts";
import { llano, textoDeTarjetas, type FichaArchivo } from "../ficha-archivo.ts";
import type { Prueba } from "./relaciones.ts";

/** Un trozo de texto con su sitio: una página o un rato de vídeo o audio. */
export interface Trozo { texto: string; pagina?: number; desdeMs?: number; hastaMs?: number }
export interface Buscable { activo: Activo; ficha?: FichaArchivo; trozos?: Trozo[] }
export interface Filtros { mime?: string; carpeta?: string; coleccion?: string; etiqueta?: string; desde?: string; hasta?: string }
export interface Hallazgo { activo: Activo; en: "nombre" | "ficha" | "texto"; prueba: Prueba; valor: number }
const palabras = (s: string) => [...new Set(llano(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1))].slice(0, 12);
const cumple = ({ activo: a, ficha }: Buscable, f: Filtros) => (!f.mime || a.mime === f.mime || a.mime.startsWith(`${f.mime}/`)) && (!f.carpeta || a.carpeta === f.carpeta) && (!f.coleccion || a.colecciones.includes(f.coleccion)) && (!f.etiqueta || Boolean(ficha?.etiquetas.some((e) => llano(e) === llano(f.etiqueta!)))) && (!f.desde || a.cambiado >= f.desde) && (!f.hasta || a.cambiado <= f.hasta);
/** La frase donde aparece, tal como está escrita. */
function frase(texto: string, ws: string[]): string { const fs = texto.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean), n = (s: string) => ws.filter((w) => llano(s).includes(w)).length; return (fs.sort((a, b) => n(b) - n(a))[0] ?? "").slice(0, 300); }
/** Todas las palabras tienen que estar. Solo busca en lo que se le da: quien llama ya ha quitado lo que esa persona no puede ver. */
export function busca(todos: readonly Buscable[], texto: string, f: Filtros = {}, tope = 50): Hallazgo[] {
  const ws = palabras(texto), dentro = todos.filter((b) => cumple(b, f)), tiene = (s: string) => { const t = llano(s); return ws.every((w) => t.includes(w)); };
  const salen = dentro.flatMap((b): Hallazgo[] => {
    const base = { activo: b.activo.id, huella: b.activo.huella }; if (!ws.length) return texto.trim() ? [] : [{ activo: b.activo, en: "nombre", prueba: base, valor: 0 }];
    if (tiene(b.activo.nombre)) return [{ activo: b.activo, en: "nombre", prueba: base, valor: 3 }];
    const t = b.trozos?.find((x) => tiene(x.texto)); if (t) { const { texto: dice, ...sitio } = t; return [{ activo: b.activo, en: "texto", prueba: { ...base, ...sitio, cita: frase(dice, ws) }, valor: 1 }]; }
    return b.ficha && tiene(textoDeTarjetas(b.activo.nombre, b.ficha)) ? [{ activo: b.activo, en: "ficha", prueba: base, valor: 2 }] : [];
  });
  return salen.sort((a, b) => b.valor - a.valor || b.activo.cambiado.localeCompare(a.activo.cambiado)).slice(0, tope);
}
