// Las imágenes que ya trae la app, ordenadas por grupos, para enseñarlas en la galería.
//
// GALERIA_JUEGO_V1 - salen solas de sus carpetas: al añadir una foto al muro o a un curso, aparece aquí sin tocar nada.
import { txt } from "../i18n";

const DEL_JUEGO = import.meta.glob<string>("./img/**/*.webp", { eager: true, query: "?url", import: "default" });
const DE_DJ = import.meta.glob<string>("../dj/img/*.webp", { eager: true, query: "?url", import: "default" });
const DEL_MUNDO = import.meta.glob<string>("../workspaces/world-studio-v1/assets/**/*.webp", { eager: true, query: "?url", import: "default" });
export interface FotoApp { id: string; nombre: string; grupo: string; url: string }
const GRUPOS: Record<string, string> = { cursos: txt("Juegos", undefined, "juego"), manga: "Manga", ciencias: txt("Ciencias", undefined, "juego"), valores: txt("Modo Emperador", undefined, "juego"), ajedrez: txt("Ajedrez", undefined, "juego"), academia: txt("Academia", undefined, "juego"), frances: txt("Francés", undefined, "juego"), conocete: txt("Conócete", undefined, "juego"), dj: "DJ", mundo: txt("El mundo", undefined, "juego") };
/** De «./img/muro/manga/tren.webp» salen el grupo «Manga» y el nombre «Tren». */
export function fotoApp(ruta: string, url: string): FotoApp {
  const trozos = ruta.split("/"), archivo = trozos.at(-1)!.replace(/\.\w+$/, ""), nombre = archivo.replaceAll("-", " ");
  const carpeta = ruta.includes("/dj/") ? "dj" : ruta.includes("world-studio") ? "mundo" : trozos.at(-2)!;
  return { id: ruta, nombre: nombre[0]!.toUpperCase() + nombre.slice(1), grupo: GRUPOS[carpeta] ?? GRUPOS.mundo!, url };
}
export const FOTOS_APP: readonly FotoApp[] = Object.entries({ ...DEL_JUEGO, ...DE_DJ, ...DEL_MUNDO }).map(([r, u]) => fotoApp(r, u));
