// Un carrusel de consejos del muro: los personajes de las portadas hablan encima de su foto. Se pasa con el dedo o con las flechas.
//
// CONSEJOS_MURO_V1 - los textos están en consejos-datos.ts. No pide nada al servidor.
import { txt } from "../i18n";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Carrusel } from "./consejos-datos";
import { portada } from "./Cursos";
import { fotoMuro } from "./fotos-muro";

/** «materia/nombre» es una foto del muro; sin barra, la portada de un curso. */
const foto = (f: string) => f.includes("/") ? fotoMuro(f) : portada(f);

export default function Consejos({ c, abrir }: { c: Pick<Carrusel, "tema" | "titulo" | "boton" | "consejos">; abrir: () => void }) {
  const tira = useRef<HTMLUListElement>(null), [va, setVa] = useState(0), total = c.consejos.length;
  const fotos = () => [...(tira.current?.children ?? [])] as HTMLElement[];
  const mira = () => {
    const t = tira.current; if (!t) return;
    // Al final del todo manda la última, aunque no llegue a tocar el borde izquierdo.
    if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) { setVa(total - 1); return; }
    const lejos = fotos().map((f) => Math.abs(f.offsetLeft - t.scrollLeft)); setVa(lejos.indexOf(Math.min(...lejos)));
  };
  const pasa = (n: number) => { const f = fotos()[n]; if (f) tira.current?.scrollTo({ left: f.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  return (
    <section className="jg-consejos" aria-label={txt("Consejos: {titulo}", { titulo: c.titulo }, "juego")}>
      <header><div><em>{c.tema}</em><h2>{c.titulo}</h2></div>
        <button type="button" className="jg-icono" aria-label={txt("Consejo anterior", undefined, "juego")} disabled={va === 0} onClick={() => pasa(va - 1)}><ChevronLeft size={20} /></button>
        <button type="button" className="jg-icono" aria-label={txt("Consejo siguiente", undefined, "juego")} disabled={va === total - 1} onClick={() => pasa(va + 1)}><ChevronRight size={20} /></button></header>
      <ul ref={tira} tabIndex={0} aria-label={txt("Consejos, desliza para ver más", undefined, "juego")} onScroll={mira}>{c.consejos.map((k, i) => <li key={k.foto} data-arriba={k.arriba}>
        <img src={foto(k.foto)} alt="" loading="lazy" width={840} height={560} style={{ objectPosition: `${k.x}% 50%` }} />
        <small>{i + 1}/{total}</small><p><b>{k.quien}</b>{k.dice}</p>
      </li>)}</ul>
      <button type="button" className="jg-accion" onClick={abrir}>{c.boton}<ChevronRight size={17} aria-hidden="true" /></button>
    </section>
  );
}
