// La bandera de Ajustes, al lado del sol y la luna: se toca o se desliza y cambia el idioma de la app.
//
// BANDERA_IDIOMA_V1 - cambiar recarga la página, así que espera un momento por si se quiere pasar a la siguiente bandera.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { banderaA, cambiaIdioma, idioma, IDIOMAS, txt, type Idioma } from "../i18n";
import { getSession } from "../api/client";
import { myLanguage } from "../api/espacio";

const ESPERA_MS = 900, ANCHO = 30, TODOS = Object.keys(IDIOMAS) as Idioma[];
const BANDERAS: Record<Idioma, ReactNode> = {
  es: <><path fill="#c8102e" d="M0 0h30v20H0z" /><path fill="#ffc72c" d="M0 5h30v10H0z" /></>,
  en: <><path fill="#012169" d="M0 0h30v20H0z" /><path stroke="#fff" strokeWidth="4" d="m0 0 30 20M30 0 0 20" /><path stroke="#c8102e" strokeWidth="1.6" d="m0 0 30 20M30 0 0 20" /><path stroke="#fff" strokeWidth="6.6" d="M15 0v20M0 10h30" /><path stroke="#c8102e" strokeWidth="4" d="M15 0v20M0 10h30" /></>,
  fr: <><path fill="#fff" d="M0 0h30v20H0z" /><path fill="#002654" d="M0 0h10v20H0z" /><path fill="#ce1126" d="M20 0h10v20H20z" /></>,
};

export function BotonIdioma() {
  const [cual, setCual] = useState(() => TODOS.indexOf(idioma())), [tira, setTira] = useState(0), dedo = useRef<number | null>(null), movido = useRef(false), elegido = TODOS[cual]!;
  useEffect(() => { if (elegido === idioma()) return; const t = setTimeout(() => {
    // IDIOMA_CUENTA_V1 - lo elegido se guarda en la cuenta y, si no se puede, al menos en este aparato.
    const guardar = getSession()?.mode === "live" ? myLanguage(elegido).catch(() => undefined) : Promise.resolve();
    void guardar.finally(() => cambiaIdioma(elegido));
  }, ESPERA_MS); return () => clearTimeout(t); }, [elegido]);
  const baja = (e: PointerEvent<HTMLButtonElement>) => { dedo.current = e.clientX; movido.current = false; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* el clic vale igual */ } };
  const mueve = (e: PointerEvent) => { if (dedo.current === null) return; const d = e.clientX - dedo.current; if (Math.abs(d) > 6) movido.current = true; setTira(Math.max(-ANCHO, Math.min(ANCHO, d))); };
  const sube = () => { if (dedo.current === null) return; dedo.current = null; if (Math.abs(tira) > 14) setCual((c) => banderaA(c, tira < 0 ? 1 : -1)); setTira(0); };
  const teclas = (e: KeyboardEvent) => { const p = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (p) { e.preventDefault(); setCual((c) => banderaA(c, p)); } };
  return (
    <button type="button" className="aj-icon aj-idioma" aria-label={txt("Idioma: {nombre}. Toca o desliza para cambiarlo", { nombre: IDIOMAS[elegido].nombre })} title={IDIOMAS[elegido].nombre}
      onPointerDown={baja} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={() => { dedo.current = null; setTira(0); }} onKeyDown={teclas} onClick={() => { if (movido.current) { movido.current = false; return; } setCual((c) => banderaA(c, 1)); }}>
      <span className="aj-bandera" aria-hidden="true"><span data-tira={tira !== 0 || undefined} style={{ transform: `translateX(${tira - cual * ANCHO}px)` }}>{TODOS.map((i) => <svg key={i} viewBox="0 0 30 20" width={ANCHO} height={20}>{BANDERAS[i]}</svg>)}</span></span>
      <span className="aj-puntos" aria-hidden="true">{TODOS.map((i) => <i key={i} data-aqui={i === elegido || undefined} />)}</span>
    </button>
  );
}
