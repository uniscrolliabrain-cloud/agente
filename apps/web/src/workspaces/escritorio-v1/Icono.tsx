// ESCRITORIO_V1 - el icono de cada aplicación: en claro, su dibujo sobre blanco; en oscuro, su logo si lo tiene.
import { useId } from "react";
import type { App } from "./catalogo";

const files = import.meta.glob("./logos/*.webp", { eager: true, query: "?url" }) as Record<string, { default: string }>;
export const logoDe = (id: string): string | undefined => files[`./logos/${id}.webp`]?.default;
export function Icono({ app, mini }: { app: App; mini?: boolean }) {
  const logo = logoDe(app.id), Dibujo = app.dibujo, tinta = useId();
  return <span className="ed-icon" data-logo={logo ? "" : undefined} aria-hidden="true">{logo && <img src={logo} alt="" draggable={false} decoding="async" />}
    <Dibujo stroke={`url(#${tinta})`} strokeWidth={mini ? 2.6 : 2.3}><defs><linearGradient id={tinta} gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop stopColor="#8448d4" /><stop offset=".45" stopColor="#a56bdb" /><stop offset=".8" stopColor="#d9a88b" /><stop offset="1" stopColor="#e3b98e" /></linearGradient></defs></Dibujo></span>;
}
