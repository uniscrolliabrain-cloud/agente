// ESCRITORIO_V1 - el logo de la aplicación o, hasta que exista, un dibujo con los colores de la marca.
import type { App } from "./catalogo";

const files = import.meta.glob("./logos/*.webp", { eager: true, query: "?url" }) as Record<string, { default: string }>;
export const logoDe = (id: string): string | undefined => files[`./logos/${id}.webp`]?.default;
export function Icono({ app, mini }: { app: App; mini?: boolean }) {
  const logo = logoDe(app.id), Dibujo = app.dibujo;
  return <span className="ed-icon" data-tono={app.tono} data-logo={logo ? "" : undefined} aria-hidden="true">{logo ? <img src={logo} alt="" draggable={false} decoding="async" /> : <Dibujo strokeWidth={mini ? 2.2 : 1.7} />}</span>;
}
