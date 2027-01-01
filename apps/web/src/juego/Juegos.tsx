// El carrusel de juegos de la portada: se pasa con el dedo o con las flechas y, al pulsar uno, se entra.
//
// CARRUSEL_JUEGOS_V1 - primero los del espacio (el lago, Nácar y el ajedrez); detrás, los míos y los que otros han hecho públicos.
import { ChevronLeft, ChevronRight, Gamepad2, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { leeJuego, leeJuegoPublico, leeJuegos, type MisJuegos } from "../api/juego";
import { txt } from "../i18n";
import { fotoMuro } from "./fotos-muro";
import { Jugar } from "./Jugar";
import lago from "./img/lago.webp";
import nacar from "./img/nacar.webp";

interface Ficha { id: string; foto?: string; etiqueta: string; titulo: string; que: string; entra: () => void }

export default function Juegos({ quienes, lago: alLago, ajedrez }: { /** Los nombres de la gente, para el mundo que se juega juntos. */ quienes: string; lago: () => void; ajedrez: () => void }) {
  const [datos, setDatos] = useState<MisJuegos | null>(null), [abierto, setAbierto] = useState<{ titulo: string; lee: () => Promise<string> } | null>(null);
  useEffect(() => { leeJuegos().then(setDatos, () => undefined); }, []);
  const cierra = useCallback(() => setAbierto(null), []), tira = useRef<HTMLUListElement>(null), [va, setVa] = useState(0);
  const fichas: Ficha[] = [
    { id: "lago", foto: lago, etiqueta: txt("NUESTRO MUNDO", undefined, "juego"), titulo: txt("Lago del Bosque", undefined, "juego"), que: quienes, entra: alLago },
    { id: "nacar", foto: nacar, etiqueta: txt("OTRO MUNDO", undefined, "juego"), titulo: "Nácar y Aérea", que: txt("Una ciudad bajo el mar e islas en el cielo", undefined, "juego"), entra: () => window.location.assign("/nacar/") },
    { id: "ajedrez", foto: fotoMuro("ajedrez/salto"), etiqueta: txt("AJEDREZ", undefined, "juego"), titulo: txt("Gánale a Gonzo", undefined, "juego"), que: txt("Con Maya de tu lado. Te avisa antes de liarla. Casi siempre.", undefined, "juego"), entra: ajedrez },
    ...(datos?.mios ?? []).map((j) => ({ id: `mio-${j.sesion}`, etiqueta: j.publico ? txt("Tuyo · público", undefined, "juego") : txt("Tuyo · solo lo ves tú", undefined, "juego"), titulo: j.titulo, que: txt("Juegos hechos aquí", undefined, "juego"), entra: () => setAbierto({ titulo: j.titulo, lee: () => leeJuego(j.sesion) }) })),
    ...(datos?.publicos ?? []).map((j) => ({ id: `de-${j.id}`, etiqueta: txt("De {nombre}", { nombre: j.de.split(" ")[0]! }, "juego"), titulo: j.titulo, que: txt("Juegos hechos aquí", undefined, "juego"), entra: () => setAbierto({ titulo: j.titulo, lee: () => leeJuegoPublico(j.id) }) })),
  ];
  const lis = () => [...(tira.current?.children ?? [])] as HTMLElement[];
  const mira = () => {
    const t = tira.current; if (!t) return;
    if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) { setVa(fichas.length - 1); return; }
    const lejos = lis().map((f) => Math.abs(f.offsetLeft - t.scrollLeft)); setVa(lejos.indexOf(Math.min(...lejos)));
  };
  const pasa = (n: number) => { const f = lis()[n]; if (f) tira.current?.scrollTo({ left: f.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  return <section className="jg-juegos" aria-label={txt("Juegos", undefined, "juego")}>
    <header><h2>{txt("Juegos", undefined, "juego")}</h2>
      <button type="button" className="jg-icono" aria-label={txt("Juego anterior", undefined, "juego")} disabled={va === 0} onClick={() => pasa(va - 1)}><ChevronLeft size={20} /></button>
      <button type="button" className="jg-icono" aria-label={txt("Juego siguiente", undefined, "juego")} disabled={va >= fichas.length - 1} onClick={() => pasa(va + 1)}><ChevronRight size={20} /></button></header>
    <ul ref={tira} onScroll={mira}>{fichas.map((f) => <li key={f.id}><button type="button" onClick={f.entra}>
      {f.foto ? <img src={f.foto} alt="" draggable={false} /> : <Gamepad2 size={72} aria-hidden="true" />}
      <span><em>{f.etiqueta}</em><b>{f.titulo}</b>{f.que && <small>{f.que}</small>}</span><i><Play size={18} fill="currentColor" aria-hidden="true" />{txt("Jugar", undefined, "juego")}</i>
    </button></li>)}</ul>
    {abierto && <Jugar titulo={abierto.titulo} lee={abierto.lee} cerrar={cierra} />}
  </section>;
}
