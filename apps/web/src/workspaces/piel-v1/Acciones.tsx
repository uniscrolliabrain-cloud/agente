// Un solo botón redondo que flota delante de la pantalla: al deslizarlo pasa por crear, editar, borrar y enviar.
//
// ACCIONES_V1 - tocar hace lo que se ve; deslizar o mantener pulsado cambia. Editar, borrar y enviar preguntan de qué se trata;
// borrar pregunta además si es seguro. El gesto es el mismo del estudio (world-studio-v1/gestures).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, Pencil, Plus, Search, Send, Trash2, type LucideIcon } from "lucide-react";
import { txt } from "../../i18n";
import { createMorphGesture, HOLD_MS, wrap } from "../world-studio-v1/gestures";
import Enviar from "./Enviar";
import type { Envio } from "./envio";
import { Hoja } from "./Piel";
import { said } from "./Pedir";
import "./espacio.css";
import "./acciones.css";

export interface Cosa { id: string; nombre: string; detalle?: string | undefined }
export interface AccionesProps {
  /** De qué va la pantalla, en plural: «clientes». */
  nombre: string;
  crear?: { dice: string; haz: () => void } | undefined;
  /** Lo que hay en pantalla. Si solo hay una cosa abierta, `sola` la usa sin preguntar cuál. */
  cosas?: readonly Cosa[];
  sola?: boolean;
  editar?: ((id: string) => void) | undefined;
  /** Editar sin preguntar qué: cuando solo hay una cosa que editar. */
  editarYa?: (() => void) | undefined;
  /** `vale`: qué cosas se pueden borrar. Sin ella, todas. */
  borrar?: { vale?: (id: string) => boolean; haz: (id: string) => Promise<unknown>; aviso: (c: Cosa) => string; dice?: string } | undefined;
  enviar?: ((id: string) => Envio | Promise<Envio>) | undefined;
}
type Que = "crear" | "editar" | "borrar" | "enviar";
const DIBUJO: Record<Que, LucideIcon> = { crear: Plus, editar: Pencil, borrar: Trash2, enviar: Send };
const DICE: Record<Que, string> = { crear: txt("Crear"), editar: txt("Editar"), borrar: txt("Borrar"), enviar: txt("Enviar") };
const VISTO = "agntia_acciones_visto";

/** Cuánto ocupa lo que ya hay abajo: la barra, la caja de pedir o el botón del chat. */
function useSuelo(): number {
  const [suelo, setSuelo] = useState(84);
  useLayoutEffect(() => {
    let raf = 0;
    const mide = () => {
      const alto = window.innerHeight;
      const tapa = [...document.querySelectorAll<HTMLElement>(".pu-dock, .v2-content .es-ask, .v2-content .hc-tabs, .shell ~ .chat-fab")]
        .map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.bottom > alto / 2 && r.top < alto && r.right > window.innerWidth - (alto < 500 ? 56 : 92));
      setSuelo(Math.min(alto * .6, Math.max(0, ...tapa.map((r) => alto - r.top)) + (alto < 500 ? 6 : 14)));
    };
    const pide = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mide); };
    const ojo = new ResizeObserver(pide), cambio = new MutationObserver(pide), zona = document.querySelector(".v2-content");
    mide(); ojo.observe(document.documentElement);
    if (zona) { ojo.observe(zona); cambio.observe(zona, { childList: true, subtree: true }); }
    const pulgar = document.querySelector(".pu-dock"); if (pulgar) ojo.observe(pulgar);
    window.addEventListener("resize", pide);
    return () => { cancelAnimationFrame(raf); ojo.disconnect(); cambio.disconnect(); window.removeEventListener("resize", pide); };
  }, []);
  return suelo;
}

export default function Acciones({ nombre, crear, cosas = [], sola = false, editar, editarYa, borrar, enviar }: AccionesProps) {
  const todas = useMemo(() => (["crear", "editar", "borrar", "enviar"] as const).filter((q) => q === "crear" ? crear : q === "editar" ? editar ?? editarYa : q === "borrar" ? borrar : enviar), [Boolean(crear), Boolean(editar ?? editarYa), Boolean(borrar), Boolean(enviar)]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ahora, setAhora] = useState<Que>("crear"), [giro, setGiro] = useState({ n: 0, dir: 1 as 1 | -1 }), [rotulo, setRotulo] = useState<string | null>(null), [pulsa, setPulsa] = useState(false);
  const [elige, setElige] = useState<Exclude<Que, "crear"> | null>(null), [segura, setSegura] = useState<Cosa | null>(null), [sale, setSale] = useState<Envio | null>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const suelo = useSuelo(), at = Math.max(0, todas.indexOf(ahora)), que = todas[at], reloj = useRef<ReturnType<typeof setTimeout>>(), gastado = useRef(false), aqui = useRef(at);
  aqui.current = at;
  const dila = (t: string, ms = 1500) => { clearTimeout(reloj.current); setRotulo(t); reloj.current = setTimeout(() => setRotulo(null), ms); };
  useEffect(() => {
    document.documentElement.setAttribute("data-acciones", "");
    try { if (todas.length > 1 && !localStorage.getItem(VISTO)) { localStorage.setItem(VISTO, "1"); dila(txt("Desliza para cambiar"), 4200); } } catch { /* sin memoria no se explica */ }
    return () => { clearTimeout(reloj.current); document.documentElement.removeAttribute("data-acciones"); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const con = async (q: Exclude<Que, "crear">, c: Cosa) => {
    setBad("");
    if (q === "editar") { setElige(null); editar?.(c.id); return; }
    if (q === "borrar") { setElige(null); setSegura(c); return; }
    setBusy(true);
    try { const e = await enviar!(c.id); setElige(null); setSale(e); } catch (e) { setBad(said(e) || txt("No se ha podido preparar.")); setElige("enviar"); } finally { setBusy(false); }
  };
  const usa = () => {
    if (!que) return;
    if (que === "crear") { crear!.haz(); return; }
    if (que === "editar" && editarYa) { editarYa(); return; }
    setBad(""); if (sola && cosas[0]) void con(que, cosas[0]); else setElige(que);
  };
  const paso = (dir: 1 | -1) => {
    if (todas.length < 2) return;
    const i = wrap(aqui.current + dir, todas.length); aqui.current = i;
    setAhora(todas[i]!); setGiro((g) => ({ n: g.n + 1, dir })); dila(DICE[todas[i]!]); navigator.vibrate?.(10);
  };
  const vivo = useRef({ paso }); vivo.current = { paso };
  const gesto = useMemo(() => createMorphGesture(() => ({
    // Tocar se atiende en el clic, que llega el último: si se abriera antes una ventana, el clic caería dentro de ella.
    onTap: () => undefined, onHold: () => { gastado.current = true; vivo.current.paso(1); }, onStep: (d) => { gastado.current = true; setPulsa(false); vivo.current.paso(d > 0 ? -1 : 1); },
    onHoldStart: () => setPulsa(true), onEnd: () => setPulsa(false),
  })), []);
  useEffect(() => () => gesto.cancel(), [gesto]);
  if (!que) return null;
  const Icono = DIBUJO[que], dice = que === "crear" ? crear!.dice : DICE[que];
  return <>
    {createPortal(<div className="ac-lugar" style={{ bottom: suelo }}>
      {rotulo && <span className="ac-rotulo" aria-hidden="true">{rotulo}</span>}
      <button type="button" className="ac-boton" data-que={que} data-pulsa={pulsa || undefined} style={{ "--pulsa": `${HOLD_MS}ms` } as React.CSSProperties}
        aria-label={todas.length > 1 ? txt("{accion}. {nombre}. Desliza para cambiar, {actual} de {total}", { accion: dice, nombre, actual: at + 1, total: todas.length }) : txt("{accion}. {nombre}", { accion: dice, nombre })} aria-keyshortcuts="ArrowLeft ArrowRight"
        onPointerDown={(e) => { e.stopPropagation(); if (e.button !== 0) return; gastado.current = false; if (gesto.down(e.pointerId, e.clientX, e.clientY)) e.currentTarget.setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { e.stopPropagation(); gesto.move(e.pointerId, e.clientX, e.clientY); }}
        onPointerUp={(e) => { e.stopPropagation(); gesto.up(e.pointerId); }}
        onPointerCancel={(e) => gesto.cancel(e.pointerId)} onLostPointerCapture={(e) => gesto.cancel(e.pointerId)} onContextMenu={(e) => e.preventDefault()}
        onClick={() => { if (gastado.current) { gastado.current = false; return; } usa(); }}
        onKeyDown={(e) => { gastado.current = false; const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); paso(d); } }}>
        <span className="ac-icono" key={giro.n} data-dir={giro.n ? giro.dir : undefined}><Icono size={que === "crear" ? 26 : 22} strokeWidth={2} aria-hidden="true" /></span>
        {todas.length > 1 && <span className="ac-puntos" aria-hidden="true">{todas.map((q) => <i key={q} data-on={q === que || undefined} />)}</span>}
      </button>
    </div>, document.body)}
    {elige && <Cual que={elige} nombre={nombre} cosas={elige === "borrar" && borrar?.vale ? cosas.filter((c) => borrar.vale!(c.id)) : cosas} busy={busy} bad={bad} {...(crear ? { crear: { ...crear, haz: () => { setElige(null); crear.haz(); } } } : {})} onClose={() => { setElige(null); setBad(""); }} onElige={(c) => void con(elige, c)} />}
    {segura && borrar && <Hoja title={txt("¿{accion} «{nombre}»?", { accion: borrar.dice ?? txt("Borrar"), nombre: segura.nombre })} onClose={() => { setSegura(null); setBad(""); }}>
      <p className="pz-quiet">{borrar.aviso(segura)}</p>{bad && <p className="pz-error" role="alert">{bad}</p>}
      <div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => { setBusy(true); setBad(""); borrar.haz(segura.id).then(() => { setSegura(null); dila(txt("Hecho")); }, (e: unknown) => setBad(said(e) || txt("No se ha podido borrar."))).finally(() => setBusy(false)); }}>{busy ? txt("Un momento…") : borrar.dice ?? txt("Borrar")}</button><button type="button" className="pz-second" onClick={() => setSegura(null)}>{txt("No, dejarlo")}</button></div>
    </Hoja>}
    {sale && <Enviar envio={sale} onClose={() => setSale(null)} />}
  </>;
}

function Cual({ que, nombre, cosas, busy, bad, crear, onClose, onElige }: { que: Exclude<Que, "crear">; nombre: string; cosas: readonly Cosa[]; busy: boolean; bad: string; crear?: { dice: string; haz: () => void }; onClose: () => void; onElige: (c: Cosa) => void }) {
  const [texto, setTexto] = useState(""), llano = (s: string) => s.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase();
  const salen = cosas.filter((c) => llano(`${c.nombre} ${c.detalle ?? ""}`).includes(llano(texto.trim()))), Icono = DIBUJO[que];
  return <Hoja title={txt("¿Qué quieres {accion}?", { accion: DICE[que].toLowerCase() })} onClose={onClose}>
    {cosas.length > 7 && <label className="es-search"><Search size={19} aria-hidden="true" /><input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={txt("Buscar en {nombre}", { nombre })} aria-label={txt("Buscar en {nombre}", { nombre })} enterKeyHint="search" /></label>}
    {bad && <p className="pz-error" role="alert">{bad}</p>}
    <div className="pz-list">{salen.slice(0, 60).map((c) => <button key={c.id} type="button" disabled={busy} onClick={() => onElige(c)}><span className="ac-chico" data-que={que}><Icono size={18} aria-hidden="true" /></span><span><b>{c.nombre}</b>{c.detalle && <small>{c.detalle}</small>}</span><ChevronRight size={18} aria-hidden="true" /></button>)}</div>
    {salen.length > 60 && <p className="pz-quiet">{txt("Salen las primeras 60. Escribe para buscar las demás.")}</p>}
    {!salen.length && <div className="ac-nada"><p className="pz-quiet">{cosas.length ? txt("No encuentro nada con eso.") : txt("Aquí todavía no hay nada.")}</p>{!cosas.length && crear && <button type="button" className="pz-main" onClick={crear.haz}><Plus size={18} /> {crear.dice}</button>}</div>}
  </Hoja>;
}
