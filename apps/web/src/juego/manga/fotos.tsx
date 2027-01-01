// Las fotos del taller de manga: los sitios, las hojas de personajes y las láminas para dibujar. Si una no está, no se enseña nada.
import type { Foto } from "../../../../../packages/domain/src/manga/taller";

const FOTOS = import.meta.glob<{ default: string }>("../img/manga/*.webp", { eager: true, query: "?url" });
export const foto = (nombre: string) => FOTOS[`../img/manga/${nombre}.webp`]?.default;
/** Una foto entera o una casilla de una hoja: 3 por 2 los personajes, 2 por 2 las láminas. */
export function Recorte({ f, columnas = 3, className = "" }: { f: Foto; columnas?: 2 | 3; className?: string }) {
  const url = foto(f.hoja); if (!url) return null;
  if (f.casilla === undefined) return <img className={className} src={url} alt="" loading="lazy" width={840} height={560} />;
  const x = f.casilla % columnas, y = Math.floor(f.casilla / columnas);
  return <span className={`mg-recorte ${className}`} aria-hidden="true" style={{ backgroundImage: `url(${url})`, backgroundSize: `${columnas * 100}% 200%`, backgroundPosition: `${x / (columnas - 1) * 100}% ${y * 100}%` }} />;
}
