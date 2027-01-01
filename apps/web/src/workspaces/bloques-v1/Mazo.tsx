// Un bloque de la pantalla como una notificación: a la derecha sale el siguiente, a la izquierda importa menos y tocar abre su cortina.
//
// BLOQUES_V1 - lo apartado no se borra: se va al final del mazo y se recuerda en este móvil, para poder aprender de ello más adelante.
import { txt } from "../../i18n";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, type LucideIcon } from "lucide-react";
import { captureSession } from "../../api/client";
import { aparta, baraja, sigue, type Menos } from "../../lib/mazo";
import { useTira } from "../../lib/tira";
import { Cortina } from "./Cortina";
import "./bloques.css";

export interface Carta {
  id: string; titulo: string; texto?: string | undefined; icono?: LucideIcon; foto?: ReactNode;
  /** Etiqueta corta a la derecha y su color. */
  marca?: string | undefined; tono?: "bien" | "mira" | "mal" | undefined; cuando?: string | undefined;
  /** Lo de dentro de la cortina. */
  detalle?: () => ReactNode; hacer?: { texto: string; abre: () => void } | undefined; otra?: { texto: string; abre: () => void } | undefined;
}
const sitio = () => `agntia_menos_importa:${captureSession().session?.tenantId ?? ""}`;
const lee = (k: string): Menos => { try { const v: unknown = JSON.parse(localStorage.getItem(k) ?? "{}"); return v && typeof v === "object" ? v as Menos : {}; } catch { return {}; } };

/** El mazo y sus dos movimientos. Lo comparten el bloque y la cortina. */
export function useMazo(cartas: readonly Carta[], nombre: string, primera?: string) {
  const [k] = useState(sitio), [menos, setMenos] = useState<Menos>(() => lee(k)), [ve, setVe] = useState<string | null>(primera ?? null);
  const clave = (id: string) => `${nombre}/${id}`;
  const mazo = baraja(cartas.map((c) => ({ id: clave(c.id), c })), menos), at = Math.max(0, mazo.findIndex((m) => m.c.id === ve)), carta = mazo[at]?.c;
  const orden = mazo.map((m) => m.c), pasa = () => { if (carta) setVe(sigue(orden, carta.id)); };
  return {
    carta, at, total: mazo.length, ve: setVe, siguiente: pasa,
    menos: () => { if (!carta) return; const otra = sigue(orden, carta.id), n = aparta(lee(k), clave(carta.id)); setVe(otra); setMenos(n); try { localStorage.setItem(k, JSON.stringify(n)); } catch { /* sin sitio, dura lo que la visita */ } },
  };
}
export type Barajado = ReturnType<typeof useMazo>;

export function Mazo({ nombre, titulo, cartas, vacio, abierta, onCerrada, ver }: { nombre: string; titulo?: string; cartas: readonly Carta[]; vacio?: string; /** Abre la cortina desde fuera. */ abierta?: boolean; onCerrada?: () => void; /** Abre la pantalla entera. */ ver?: { texto: string; abre: () => void } | undefined }) {
  const m = useMazo(cartas, nombre), [abre, setAbre] = useState(false), varias = m.total > 1, c = m.carta;
  const { pieza, tira, fueTiron } = useTira<HTMLButtonElement>({ vuela: true, derecha: varias ? m.siguiente : undefined, izquierda: varias ? m.menos : undefined });
  useEffect(() => { if (abierta) setAbre(true); }, [abierta]);
  if (!c && !vacio) return null;
  const Icono = c?.icono;
  return <section className="bl-mazo" aria-label={titulo ?? nombre}>
    {titulo && <header><h2>{titulo}</h2><span>{varias && <button type="button" onClick={m.siguiente} aria-label={txt("{n} de {total}. Ver el siguiente", { n: m.at + 1, total: m.total })}>{txt("{n} de {total}", { n: m.at + 1, total: m.total })}<ChevronRight size={16} aria-hidden="true" /></button>}{ver && <button type="button" className="bl-boton" onClick={ver.abre} aria-label={ver.texto} title={ver.texto}><ArrowUpRight size={18} aria-hidden="true" /></button>}</span></header>}
    {!c ? <p className="bl-vacio">{vacio}</p> : <div className="bl-pila" data-detras={Math.min(2, m.total - 1)}>
      <button key={c.id} ref={pieza} type="button" className="bl-carta" {...tira} aria-haspopup="dialog" aria-keyshortcuts="ArrowRight ArrowLeft"
        onClick={() => { if (!fueTiron()) setAbre(true); }} onKeyDown={(e) => { if (varias && e.key === "ArrowRight") { e.preventDefault(); m.siguiente(); } else if (varias && e.key === "ArrowLeft") { e.preventDefault(); m.menos(); } }}>
        {(c.foto || Icono) && <i aria-hidden="true">{c.foto ?? (Icono && <Icono size={21} />)}</i>}
        <span><b>{c.titulo}</b>{c.texto && <span>{c.texto}</span>}{(c.marca || c.cuando) && <small>{c.marca && <em data-tono={c.tono}>{c.marca}</em>}{c.cuando}</small>}</span>
        {!titulo && varias && <u aria-hidden="true">{m.at + 1}/{m.total}</u>}
        <mark data-lado="derecha" aria-hidden="true">{txt("Siguiente")}</mark><mark data-lado="izquierda" aria-hidden="true">{txt("Me importa menos")}</mark>
      </button>
    </div>}
    {abre && c && <Cortina titulo={titulo ?? c.titulo} mazo={m} onClose={() => { setAbre(false); onCerrada?.(); }} />}
  </section>;
}
