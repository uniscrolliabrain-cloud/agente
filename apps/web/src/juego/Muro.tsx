// Las piezas de cada materia en el muro: carruseles de consejos y entradas cortas que se abren en una ventanita.
//
// MURO_TEMAS_V1 - los textos están en packages/domain/src/muro/. No pide ni guarda nada en el servidor.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, X } from "lucide-react";
import type { Entrada, Pieza } from "../../../../packages/domain/src/muro/tipos";
import Consejos from "./Consejos";
import { fotoMuro } from "./fotos-muro";
import "./muro.css";

export default function PiezaMuro({ p, abrir }: { p: Pieza; abrir: () => void }) {
  const [abierta, setAbierta] = useState(false);
  if (p.tipo === "consejos") return <Consejos c={p} abrir={abrir} />;
  return <>
    <button type="button" className="jg-tarjeta" onClick={() => setAbierta(true)}>
      <Foto p={p} lazy />
      <span><em>{p.tema}</em><b>{p.titulo}</b><small>{p.gancho}</small></span>
    </button>
    {abierta && <Ventanita p={p} cerrar={() => setAbierta(false)} abrir={abrir} />}
  </>;
}

/** La foto y, si es un meme, su texto encima. */
function Foto({ p, lazy = false }: { p: Entrada; lazy?: boolean }) {
  const img = <img src={fotoMuro(p.foto)} alt="" loading={lazy ? "lazy" : undefined} width={840} height={560} />;
  return p.meme ? <span className="jm-meme">{img}{p.meme.arriba && <strong data-arriba>{p.meme.arriba}</strong>}<strong>{p.meme.abajo}</strong></span> : img;
}

/** El diálogo del navegador ya atrapa el foco, se cierra con Escape y lo devuelve al sitio. */
function Ventanita({ p, cerrar, abrir }: { p: Entrada; cerrar: () => void; abrir: () => void }) {
  const caja = useRef<HTMLDialogElement>(null), [dicha, setDicha] = useState<number | null>(null), t = p.prueba;
  // Cada vez en otro orden, para que la buena no esté siempre en el mismo sitio.
  const [orden] = useState(() => (t?.opciones ?? []).map((o, i) => ({ o, i, al: Math.random() })).sort((a, b) => a.al - b.al));
  useEffect(() => { caja.current?.showModal(); }, []);
  return (
    <dialog ref={caja} className="jm" aria-label={p.titulo} onClose={cerrar} onClick={(e) => { if (e.target === caja.current) caja.current?.close(); }}>
      <article>
        <button type="button" className="jg-icono jm-cierra" aria-label="Cerrar" onClick={() => caja.current?.close()}><X size={22} /></button>
        <Foto p={p} />
        <div className="jm-texto">
          <em>{p.tema}</em><h2>{p.titulo}</h2>
          {p.parrafos.map((x) => <p key={x}>{x}</p>)}
          {t && <section><h3>{t.pregunta}</h3>
            <div>{orden.map(({ o, i }) => <button key={o} type="button" disabled={dicha !== null} data-es={dicha === null ? undefined : i === t.buena ? "bien" : i === dicha ? "mal" : undefined} onClick={() => setDicha(i)}>{o}{dicha !== null && i === t.buena && <Check size={18} aria-label="La buena" />}</button>)}</div>
            <p role="status">{dicha !== null && <><b>{dicha === t.buena ? "¡Eso es!" : "Casi."}</b> {t.porque}</>}</p></section>}
          <button type="button" className="jg-boton" onClick={abrir}>{p.va === "maya" ? "Hablarlo con Maya" : p.va === "gonzo" ? "Hablarlo con Gonzo" : p.va === "academia" ? "Ir a la Academia" : "Ver los cursos"}<ChevronRight size={18} aria-hidden="true" /></button>
        </div>
      </article>
    </dialog>);
}
