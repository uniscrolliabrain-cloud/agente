// La pantalla de inicio del juego dentro de la cortina: todas las aplicaciones con su icono, un buscador y la barra de abajo.
import { txt } from "../../../i18n";
import { useState, type ReactNode } from "react";
import { ListChecks, Map as MapIcon, Music, Search, LayoutGrid, type LucideIcon } from "lucide-react";
import { BrandMark } from "../../../components/BrandMark";
import lago from "../assets/lago.webp";

export interface App { id: string; nombre: string; /** Más palabras por las que se encuentra. */ pista: string; img?: string; icono?: LucideIcon; usa: () => void }
const llano = (t: string) => t.toLocaleLowerCase("es").normalize("NFD").replace(/\p{M}/gu, "");

export function Lanzador({ titulo, apps, cartel, cerrar }: { titulo: string; apps: readonly App[]; cartel: { texto: string; boton: string; usa: () => void }; cerrar: ReactNode }) {
  const [q, setQ] = useState(""), busca = llano(q.trim()), lista = busca ? apps.filter((a) => llano(`${a.nombre} ${a.pista}`).includes(busca)) : apps;
  return (
    <section className="gm-panel gm-inicio" aria-label={txt("Aplicaciones de {titulo}", { titulo })}>
      <header><label className="gm-busca"><Search size={17} aria-hidden="true" /><input type="search" value={q} aria-label={txt("Buscar en el juego")} placeholder={txt("Buscar en {titulo}", { titulo })} onChange={(ev) => setQ(ev.target.value)} /></label>{cerrar}</header>
      <div className="gm-apps">{lista.map((a) => <button key={a.id} type="button" title={a.pista} onClick={a.usa}><i data-dibujo={a.img ? undefined : true}>{a.img ? <img src={a.img} alt="" /> : a.icono && <a.icono size={24} strokeWidth={1.8} />}</i><span>{a.nombre}</span></button>)}</div>
      {!lista.length && <p className="gm-hint">{txt("No hay nada que se llame así.")}</p>}
      {!busca && <button type="button" className="gm-cartel" onClick={cartel.usa} style={{ "--foto": `url(${lago})` } as never}><b>{cartel.texto}</b><em>{cartel.boton}</em></button>}
    </section>
  );
}

const SITIOS = [["menu", txt("Inicio"), LayoutGrid], ["mapa", txt("Mapa"), MapIcon], ["charla", "Gonzo", null], ["misiones", txt("Misiones"), ListChecks], ["sonido", txt("Sonido"), Music]] as const;
export type SitioBarra = (typeof SITIOS)[number][0];
/** La barra de abajo de cada ventana. En el centro, Gonzo. */
export function Barra({ aqui, onIr }: { aqui: string; onIr: (a: SitioBarra) => void }) {
  return <nav className="gm-barra" aria-label={txt("Aplicaciones del juego")}>{SITIOS.map(([id, nombre, Icono]) => <button key={id} type="button" aria-current={aqui === id ? "page" : undefined} data-marca={Icono ? undefined : true} onClick={() => onIr(id)}>{Icono ? <Icono size={20} strokeWidth={1.9} /> : <BrandMark />}<span>{nombre}</span></button>)}</nav>;
}
