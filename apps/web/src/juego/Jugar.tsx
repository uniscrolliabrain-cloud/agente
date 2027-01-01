// Los juegos hechos con Agntia Code: la ventana cerrada donde se juegan, sus botones y los que salen en la portada.
//
// JUEGOS_MIOS_V1 - un juego lo escribe un modelo: corre en un marco sin sesión, sin internet y sin nada de la app.
import { txt } from "../i18n";
import { ChevronRight, FileCode2, Globe, Lock, Play, Undo2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { hazPublico, leeJuego, leeJuegoPublico, leeJuegos, leeScripts, vuelveAtras, type MisJuegos, type ScriptRoblox } from "../api/juego";
import { Copiar } from "./Copiar";
import "./jugar.css";

const dicho = (e: unknown) => e instanceof Error ? e.message : txt("No se ha podido.", undefined, "juego");

export function Jugar({ titulo, lee, cerrar, arregla }: { titulo: string; lee: () => Promise<string>; cerrar: () => void; /** Lleva el fallo al mensaje para Agntia Code. */ arregla?: (fallo: string) => void }) {
  const marco = useRef<HTMLIFrameElement>(null), volver = useRef<HTMLButtonElement>(null), cargas = useRef(0), trae = useRef(lee);
  const [html, setHtml] = useState<string | null>(null), [listo, setListo] = useState(false), [fallo, setFallo] = useState(""), [mal, setMal] = useState("");
  useEffect(() => { let vivo = true; trae.current().then((h) => { if (vivo) setHtml(h); }, (e) => { if (vivo) setMal(dicho(e)); }); return () => { vivo = false; }; }, []);
  useEffect(() => {
    const oye = (e: MessageEvent) => {
      if (e.source !== marco.current?.contentWindow || typeof e.data !== "object" || !e.data) return;
      if (e.data.listo === true) setListo(true); else if (typeof e.data.fallo === "string") setFallo((antes) => antes || e.data.fallo.slice(0, 300));
    };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") cerrar(); };
    window.addEventListener("message", oye); window.addEventListener("keydown", tecla); volver.current?.focus();
    return () => { window.removeEventListener("message", oye); window.removeEventListener("keydown", tecla); };
  }, [cerrar]);
  const enviado = useRef(false);
  useEffect(() => { if (!listo || html === null || enviado.current) return; enviado.current = true; marco.current?.contentWindow?.postMessage({ juego: html }, "*"); marco.current?.focus(); }, [listo, html]);
  // El juego se escribe dentro de la hoja en blanco. Si después intenta irse a otra página, se cierra.
  const carga = () => { cargas.current += 1; if (cargas.current > 2) cerrar(); };
  return createPortal(
    <div className="jj-ventana" role="dialog" aria-modal="true" aria-label={titulo}>
      <header><strong>{titulo}</strong><button ref={volver} type="button" aria-label={txt("Cerrar el juego", undefined, "juego")} onClick={cerrar}><X size={22} /></button></header>
      {mal ? <p role="alert">{mal}</p> : <iframe ref={marco} title={titulo} src="/juego-marco" sandbox="allow-scripts allow-pointer-lock" referrerPolicy="no-referrer" onLoad={carga} />}
      {fallo && <footer role="alert"><span>{txt("El juego ha fallado: {fallo}", { fallo }, "juego")}</span>{arregla && <button type="button" onClick={() => arregla(fallo)}>{txt("Pedir que lo arregle", undefined, "juego")}</button>}<button type="button" aria-label={txt("Quitar aviso", undefined, "juego")} onClick={() => setFallo("")}><X size={18} /></button></footer>}
    </div>, document.body);
}

/** SCRIPTS_ROBLOX_V1 - los scripts de esta conversación, para copiarlos. Aquí no se ejecutan ni se publican. */
function Scripts({ scripts, cerrar }: { scripts: ScriptRoblox[]; cerrar: () => void }) {
  const volver = useRef<HTMLButtonElement>(null);
  useEffect(() => { volver.current?.focus(); const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") cerrar(); }; window.addEventListener("keydown", tecla); return () => window.removeEventListener("keydown", tecla); }, [cerrar]);
  return createPortal(<div className="jj-ventana" role="dialog" aria-modal="true" aria-label={txt("Scripts de Roblox", undefined, "juego")}>
    <header><strong>{txt("Scripts de Roblox", undefined, "juego")}</strong><button ref={volver} type="button" aria-label={txt("Cerrar", undefined, "juego")} onClick={cerrar}><X size={22} /></button></header>
    <div className="jj-scripts"><p>{txt("Están sin probar. Cópialos en Roblox y prueba uno cada vez.", undefined, "juego")}</p>
      {scripts.map((s) => <details key={s.donde + s.nombre} open={scripts.length === 1}><summary><b>{s.nombre}</b><small>{s.donde}</small></summary>{s.ojo && <p role="note"><b>{txt("Enséñaselo antes a un mayor.", undefined, "juego")}</b> {s.ojo}</p>}<Copiar texto={s.codigo}>{txt("Copiar este script", undefined, "juego")}</Copiar><pre>{s.codigo}</pre></details>)}</div>
  </div>, document.body);
}

/** Bajo el chat de Agntia Code: lo que se puede hacer con el juego de esa conversación. */
export default function BarraJuego({ sesion, ocupado, escribe }: { sesion: string; ocupado: boolean; escribe: (texto: string) => void }) {
  const [datos, setDatos] = useState<MisJuegos | null>(null), [jugando, setJugando] = useState(false), [dice, setDice] = useState(""), [yendo, setYendo] = useState(false), [scripts, setScripts] = useState<ScriptRoblox[]>([]), [viendo, setViendo] = useState(false);
  const lee = useCallback(() => leeJuegos().then(setDatos, () => undefined), []);
  useEffect(() => { let vivo = true; if (!ocupado) { void lee(); leeScripts(sesion).then((x) => { if (vivo) setScripts(x); }, () => { if (vivo) setScripts([]); }); } setDice(""); return () => { vivo = false; }; }, [ocupado, sesion, lee]);
  const cierra = useCallback(() => setJugando(false), []), dejaVer = useCallback(() => setViendo(false), []);
  const mio = datos?.mios.find((j) => j.sesion === sesion); const roblox = scripts.length > 0 && <><button type="button" {...(mio ? {} : { "data-si": true })} onClick={() => setViendo(true)}><FileCode2 size={17} aria-hidden="true" />{txt("Scripts de Roblox ({n})", { n: scripts.length }, "juego")}</button>{viendo && <Scripts scripts={scripts} cerrar={dejaVer} />}</>;
  if (!mio) return roblox ? <div className="jj-barra" role="group" aria-label={txt("Scripts de Roblox", undefined, "juego")}>{roblox}</div> : null;
  const haz = async (que: () => Promise<unknown>, bien: string) => { setYendo(true); setDice(""); try { await que(); await lee(); setDice(bien); } catch (e) { setDice(dicho(e)); } finally { setYendo(false); } };
  return <div className="jj-barra" role="group" aria-label={mio.titulo}>
    <button type="button" data-si onClick={() => setJugando(true)}><Play size={17} fill="currentColor" aria-hidden="true" />{txt("Probar", undefined, "juego")}</button>
    <button type="button" disabled={ocupado || yendo || mio.versiones < 2} onClick={() => void haz(() => vuelveAtras(sesion), txt("Ha vuelto a como estaba antes.", undefined, "juego"))}><Undo2 size={17} aria-hidden="true" />{txt("Volver atrás", undefined, "juego")}</button>
    <button type="button" aria-pressed={mio.publico} disabled={ocupado || yendo} onClick={() => void haz(() => hazPublico(sesion, !mio.publico), mio.publico ? txt("Ya solo lo ves tú.", undefined, "juego") : txt("Ya lo ve quien tenga cuenta en El Mundo.", undefined, "juego"))}>{mio.publico ? <Lock size={17} aria-hidden="true" /> : <Globe size={17} aria-hidden="true" />}{mio.publico ? txt("Hacer privado", undefined, "juego") : txt("Hacer público", undefined, "juego")}</button>
    {mio.publico && !ocupado && <button type="button" disabled={yendo} onClick={() => void haz(() => hazPublico(sesion, true), txt("Los demás ya ven esta versión.", undefined, "juego"))}>{txt("Publicar esta versión", undefined, "juego")}</button>}
    {roblox}{dice && <small role="status">{dice}</small>}
    {jugando && <Jugar titulo={mio.titulo} lee={() => leeJuego(sesion)} cerrar={cierra} arregla={(f) => { setJugando(false); escribe(txt("Al probar el juego sale este fallo: {fallo}. Arréglalo.", { fallo: f }, "juego")); }} />}
  </div>;
}

/** En la portada: los míos y los que otros han hecho públicos. Si no hay ninguno, no sale nada. */
export function JuegosDelMundo() {
  const [datos, setDatos] = useState<MisJuegos | null>(null), [abierto, setAbierto] = useState<{ titulo: string; lee: () => Promise<string> } | null>(null);
  useEffect(() => { leeJuegos().then(setDatos, () => undefined); }, []);
  const cierra = useCallback(() => setAbierto(null), []);
  if (!datos || !datos.mios.length && !datos.publicos.length) return null;
  const fila = (clave: string, titulo: string, de: string, lee: () => Promise<string>) => <button key={clave} type="button" className="jg-fila" onClick={() => setAbierto({ titulo, lee })}><span><b>{titulo}</b><small>{de}</small></span><ChevronRight size={18} aria-hidden="true" /></button>;
  return <section className="jg-hoy jg-dentro"><header><h2>{txt("Juegos hechos aquí", undefined, "juego")}</h2></header>
    {datos.mios.map((j) => fila(j.sesion, j.titulo, j.publico ? txt("Tuyo · público", undefined, "juego") : txt("Tuyo · solo lo ves tú", undefined, "juego"), () => leeJuego(j.sesion)))}
    {datos.publicos.map((j) => fila(j.id, j.titulo, txt("De {nombre}", { nombre: j.de.split(" ")[0]! }, "juego"), () => leeJuegoPublico(j.id)))}
    {abierto && <Jugar titulo={abierto.titulo} lee={abierto.lee} cerrar={cierra} />}
  </section>;
}
