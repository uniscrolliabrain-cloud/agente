// El menú del móvil: sube desde abajo hasta el 60% y deja el chat encima, para hablar y ordenar a la vez.
//
// MENU_ABAJO_V1 - cada fila son dos bloques: el nombre y qué es. A la derecha saca lo que lleva dentro; a la izquierda, importa menos y baja.
import { txt } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronRight, X } from "lucide-react";
import { useTira } from "../lib/tira";
import { useAsa } from "../workspaces/bloques-v1/Cortina";
import { Foto } from "../workspaces/piel-v1/Piel";
import { coloca, filas, type Fila, type Puertas } from "./menu-filas";
import "./menu-abajo.css";

const SITIO = "agntia_menu_abajo";
interface Orden { arriba: string[]; abajo: string[] }
const lee = (): Orden => { try { const v = JSON.parse(localStorage.getItem(SITIO) ?? "null") as Partial<Orden> | null; return { arriba: v?.arriba ?? [], abajo: v?.abajo ?? [] }; } catch { return { arriba: [], abajo: [] }; } };

function Renglon({ f, nivel, abiertas, abre, cierra, manda }: { f: Fila; nivel: number; abiertas: ReadonlySet<string>; abre: (id: string) => void; cierra: () => void; manda?: ((id: string, a: "arriba" | "abajo") => void) | undefined }) {
  const abierta = abiertas.has(f.id), hijos = f.dentro ?? [], Icono = f.icon;
  const { pieza, tira, fueTiron } = useTira<HTMLDivElement>({ derecha: hijos.length ? () => { if (!abierta) abre(f.id); } : undefined, izquierda: hijos.length && abierta ? () => abre(f.id) : manda ? () => manda(f.id, "abajo") : undefined });
  const toca = () => { if (fueTiron()) return; if (f.abre) { cierra(); f.abre(); } else abre(f.id); };
  return <li data-nivel={nivel} data-abierta={abierta || undefined}>
    <div className="ma-fila" ref={pieza} {...tira}>
      <button type="button" className="ma-va" onClick={toca} aria-expanded={f.abre ? undefined : abierta} onKeyDown={(e) => { if (hijos.length && (e.key === "ArrowRight" ? !abierta : e.key === "ArrowLeft" && abierta)) { e.preventDefault(); abre(f.id); } }}>
        <span className="ma-nombre">{f.foto ? <Foto agent={f.foto} name={f.label} size={30} /> : Icono && <Icono size={20} strokeWidth={1.9} aria-hidden="true" />}<b>{f.label}</b></span>
        <small>{f.que}</small>
      </button>
      {hijos.length > 0 ? <button type="button" className="ma-mas" aria-label={abierta ? txt("Recoger {nombre}", { nombre: f.label }) : txt("Qué hay en {nombre}", { nombre: f.label })} aria-expanded={abierta} onClick={() => { if (!fueTiron()) abre(f.id); }}><ChevronRight size={19} /></button> : <span className="ma-mas" />}
    </div>
    {abierta && <><ul>{hijos.map((h) => <Renglon key={h.id} f={h} nivel={nivel + 1} abiertas={abiertas} abre={abre} cierra={cierra} />)}</ul>
      {manda && <button type="button" className="ma-sube" onClick={() => manda(f.id, "arriba")}><ArrowUp size={16} aria-hidden="true" />{txt("Poner {nombre} arriba del todo", { nombre: f.label })}</button>}</>}
  </li>;
}

export default function MenuAbajo({ puertas, abierto, onClose }: { puertas: Puertas; /** Lo que ya sale desplegado. */ abierto: string | null; onClose: () => void }) {
  const [orden, setOrden] = useState(lee), [abiertas, setAbiertas] = useState<ReadonlySet<string>>(() => new Set(abierto ? [abierto] : [])), [alto, setAlto] = useState(false), lista = useRef<HTMLUListElement>(null);
  const { panel, asa } = useAsa(onClose, alto, setAlto);
  useEffect(() => { if (abierto) { setAbiertas((a) => new Set([...a, abierto])); } }, [abierto]);
  const abre = (id: string) => { navigator.vibrate?.(6); setAbiertas((a) => { const n = new Set(a); if (!n.delete(id)) n.add(id); return n; }); };
  const manda = (id: string, a: "arriba" | "abajo") => { navigator.vibrate?.(10); const limpio = { arriba: orden.arriba.filter((x) => x !== id), abajo: orden.abajo.filter((x) => x !== id) }, n: Orden = a === "arriba" ? { ...limpio, arriba: [id, ...limpio.arriba] } : { ...limpio, abajo: [...limpio.abajo, id] }; setOrden(n); try { localStorage.setItem(SITIO, JSON.stringify(n)); } catch { /* dura la visita */ } if (a === "arriba") lista.current?.scrollTo({ top: 0, behavior: "smooth" }); };
  const tocado = orden.arriba.length + orden.abajo.length > 0;
  return <div className="ma-menu" data-alto={alto || undefined} ref={panel} role="dialog" aria-label={txt("Menú")} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}>
    <header><div className="ma-asa" {...asa} aria-hidden="true"><i /></div><h2>{txt("Menú")}</h2><button type="button" className="ma-cierra" onClick={onClose} aria-label={txt("Cerrar el menú")}><X size={19} /></button></header>
    <ul className="ma-lista" ref={lista}>
      {coloca(filas(puertas), orden).map((f) => <Renglon key={f.id} f={f} nivel={0} abiertas={abiertas} abre={abre} cierra={onClose} manda={manda} />)}
      {tocado && <li><button type="button" className="ma-sube" onClick={() => { setOrden({ arriba: [], abajo: [] }); try { localStorage.removeItem(SITIO); } catch { /* nada que borrar */ } }}>{txt("Volver al orden de siempre")}</button></li>}
    </ul>
  </div>;
}
