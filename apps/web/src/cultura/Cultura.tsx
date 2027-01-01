// CULTURA_V1 - la Biblioteca y la Filmoteca del juego: eliges, lees por donde ibas o ves una película. Los libros van en la app; las películas las sirve Wikimedia Commons.
import { txt, datosDe } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Clapperboard, ExternalLink, X } from "lucide-react";
import { capitulos, fichaCommons, LIBROS as libros, PELICULAS as peliculas, reproductor, type Capitulo, type Libro, type Pelicula } from "./catalogo";
import "./cultura.css";
const LIBROS = datosDe(libros), PELICULAS = datosDe(peliculas);

const DONDE = "agntia.cultura.lectura"; type Marcas = Record<string, { cap: number; baja: number }>;
const marcas = (): Marcas => { try { const v = JSON.parse(localStorage.getItem(DONDE) ?? "{}") as unknown; return v && typeof v === "object" ? v as Marcas : {}; } catch { return {}; } };
const apunta = (id: string, cap: number, baja: number) => { try { localStorage.setItem(DONDE, JSON.stringify({ ...marcas(), [id]: { cap, baja } })); } catch { /* solo se olvida la página */ } };

export type Sala = "libros" | "cine";
export default function Cultura({ sala, onSala, onCierra, onIr }: { sala: Sala; onSala: (s: Sala) => void; onCierra: () => void; /** Llevar al sitio de verdad en el campus. */ onIr: ((s: Sala) => void) | null }) {
  const [libro, setLibro] = useState<Libro | null>(null), [peli, setPeli] = useState<Pelicula | null>(null), m = marcas();
  if (libro) return <Lector libro={libro} sale={() => setLibro(null)}/>;
  if (peli) return <Cine p={peli} sale={() => setPeli(null)}/>;
  return <section className="cu" role="dialog" aria-label={txt("Biblioteca y filmoteca")}><header><nav><button type="button" aria-pressed={sala === "libros"} onClick={() => onSala("libros")}><BookOpen size={18}/>{txt("Biblioteca")}</button><button type="button" aria-pressed={sala === "cine"} onClick={() => onSala("cine")}><Clapperboard size={18}/>{txt("Filmoteca")}</button></nav><button type="button" aria-label={txt("Cerrar")} onClick={onCierra}><X size={22}/></button></header>
    <div className="cu-hoja">{onIr && <button type="button" className="cu-ir" onClick={() => onIr(sala)}>{sala === "libros" ? txt("Ir a la Biblioteca del campus") : txt("Ir al Auditorio del campus")}</button>}
      <ul>{sala === "libros" ? LIBROS.map((l) => <li key={l.id}><button type="button" onClick={() => setLibro(l)}><i data-libro aria-hidden="true">{l.titulo}</i><span><b>{l.titulo}</b><small>{l.autor} · {l.ano}</small><em>{l.que}</em>{m[l.id] && <strong>{txt("Seguir por el capítulo")}{" "}{m[l.id]!.cap + 1}</strong>}</span></button></li>) : PELICULAS.map((p) => <li key={p.id}><button type="button" onClick={() => setPeli(p)}><i aria-hidden="true">{p.ano}</i><span><b>{p.titulo}</b><small>{p.director} · {p.ano} · {p.minutos}{" "}{txt("min · muda")}</small><em>{p.que}</em></span></button></li>)}</ul>
      <p>{sala === "libros" ? txt("Obras de dominio público, enteras y gratis. Se guarda por dónde vas en este aparato.") : txt("Películas de dominio público. Se ven desde Wikimedia Commons, así que hace falta conexión.")}</p></div></section>;
}
function Lector({ libro, sale }: { libro: Libro; sale: () => void }) {
  const [caps, setCaps] = useState<Capitulo[] | null>(null), [mal, setMal] = useState(false), [cap, setCap] = useState(() => marcas()[libro.id]?.cap ?? 0), [letra, setLetra] = useState(18), hoja = useRef<HTMLDivElement>(null), baja = useRef(marcas()[libro.id]?.baja ?? 0);
  useEffect(() => { let va = true; fetch(`/biblioteca/${libro.id}.txt`).then((r) => { if (!r.ok || r.headers.get("content-type")?.includes("html")) throw new Error(txt("no está")); return r.text(); }).then((t) => { if (va) setCaps(capitulos(t)); }).catch(() => { if (va) setMal(true); }); return () => { va = false; }; }, [libro]);
  // Al abrir vuelve a la altura por la que ibas; al cambiar de capítulo, arriba.
  useEffect(() => { const h = hoja.current; if (!caps || !h) return; h.scrollTop = baja.current * Math.max(0, h.scrollHeight - h.clientHeight); apunta(libro.id, cap, baja.current); }, [caps, cap, libro]);
  const t = useRef(0), guarda = () => { window.clearTimeout(t.current); t.current = window.setTimeout(() => { const h = hoja.current; if (h) { baja.current = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); apunta(libro.id, cap, baja.current); } }, 300); }, pasa = (n: number) => { baja.current = 0; setCap(n); }, c = caps?.[Math.min(cap, caps.length - 1)]; useEffect(() => () => window.clearTimeout(t.current), []);
  return <section className="cu" data-lee role="dialog" aria-label={libro.titulo}><header><button type="button" aria-label={txt("Volver a los libros")} onClick={sale}><ChevronLeft size={22}/></button><b>{libro.titulo}</b><button type="button" aria-label={txt("Letra más pequeña")} onClick={() => setLetra((x) => Math.max(14, x - 2))}>a</button><button type="button" aria-label={txt("Letra más grande")} onClick={() => setLetra((x) => Math.min(30, x + 2))}>A</button></header>
    <div className="cu-pagina" ref={hoja} onScroll={guarda} tabIndex={0}>{mal ? <p>{txt("No he podido abrir el libro. Mira la conexión y vuelve a entrar.")}</p> : !c || !caps ? <p>{txt("Abriendo…")}</p> : <article style={{ fontSize: letra }}><select aria-label={txt("Capítulo")} value={cap} onChange={(e) => pasa(Number(e.target.value))}>{caps.map((x, i) => <option key={i} value={i}>{x.titulo.slice(0, 70)}</option>)}</select><h2>{c.titulo}</h2>{c.parrafos.map((p, i) => <p key={i}>{p}</p>)}<footer>{cap > 0 && <button type="button" onClick={() => pasa(cap - 1)}><ChevronLeft size={18}/>{txt("Anterior")}</button>}{cap < caps.length - 1 && <button type="button" onClick={() => pasa(cap + 1)}>{txt("Siguiente")}<ChevronRight size={18}/></button>}</footer></article>}</div></section>;
}
function Cine({ p, sale }: { p: Pelicula; sale: () => void }) {
  return <section className="cu" data-cine role="dialog" aria-label={p.titulo}><header><button type="button" aria-label={txt("Volver a las películas")} onClick={sale}><ChevronLeft size={22}/></button><b>{p.titulo}</b><a href={fichaCommons(p)} target="_blank" rel="noopener noreferrer" aria-label={txt("Abrir en Wikimedia Commons")}><ExternalLink size={18}/></a></header>
    <iframe title={p.titulo} src={reproductor(p)} allow="autoplay; fullscreen" allowFullScreen referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-presentation"/><p>{p.original}{txt(", de")}{" "}{p.director} ({p.ano}). {p.porque}{txt(". Si no arranca, ábrela arriba a la derecha.")}</p></section>;
}
