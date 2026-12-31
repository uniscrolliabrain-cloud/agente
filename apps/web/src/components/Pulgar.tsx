// Lo de abajo en el móvil: cinco botones con capas, la caja del chat siempre a la vista y la pestaña que sube y baja la pantalla.
//
// PULGAR_V1 - sustituye a la barra de arriba y a la franja de iconos. El chat vive detrás y la pantalla, delante.
// Las capas y los gestos están en lib/pulgar.ts; lo que cada pantalla deja aquí abajo, en lib/pulgar-sitio.ts.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as Puntero, type ReactNode } from "react";
import { ArrowLeft, Bell, BookOpen, BriefcaseBusiness, CalendarDays, Camera, FileText, FileType, FolderOpen, HardDrive, House, LayoutGrid, ListChecks, Mail, MailPlus, Menu, MessageCircle, MessagesSquare, Phone, Pin, Settings, Sparkles, SquarePen, Table2, Users, Video, X, type LucideIcon } from "lucide-react";
import { captureSession, isSyntheticWorkspace } from "../api/client";
import { useNotifications } from "../hooks/useNotifications";
import { startCall } from "../lib/call";
import { DELANTE, alFrente, campana, creaGesto, desliza, enseña, honda, ordena, posa, type Capa, type Vista } from "../lib/pulgar";
import { ponHueco, usePide, useVolver } from "../lib/pulgar-sitio";
import { ponCanal } from "../workspaces/comunicacion-v1/Comunicacion";
import { Foto } from "../workspaces/piel-v1/Piel";
import Avisos from "./Avisos";
import { CaptureDialog } from "./KnowledgeCamera";
import SidebarChat, { type DockChat } from "./SidebarChat";
import type { AppView } from "./SidebarV2";
import "./MobileChatSheet.css";
import "./pulgar.css";

interface Dentro { id: string; label: string; icon?: LucideIcon; foto?: string }
interface Piso extends Capa { label: string; icon: LucideIcon; foto?: string; vista?: AppView; dentro?: Dentro[]; abre: (sub: string | null) => void }
interface Boton { id: string; label: string; capas: Piso[] }

const CANALES: Dentro[] = [{ id: "Correo", label: "Correo", icon: Mail }, { id: "WhatsApp", label: "WhatsApp", icon: MessageCircle }, { id: "Teléfono", label: "Teléfono", icon: Phone }];
const APPS: (Dentro & { id: AppView })[] = [
  { id: "drive", label: "Drive", icon: HardDrive }, { id: "docs", label: "Documentos", icon: FileText }, { id: "hojas", label: "Hojas de cálculo", icon: Table2 }, { id: "pdf", label: "PDF", icon: FileType },
  { id: "documents", label: "Archivos", icon: FolderOpen }, { id: "projects", label: "Proyectos", icon: BriefcaseBusiness },
];
const ORDEN = "agntia_pulgar_orden", VISTO = "agntia_avisos_visto";
const lee = <T,>(k: string, si: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "null") ?? si; } catch { return si; } };
const guarda = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin memoria vale para hoy */ } };

/** Marca <html data-keyboard> mientras se escribe: «chat» si es en la caja de abajo. */
function useKeyboardFlag() {
  useEffect(() => {
    const editable = (t: EventTarget | null): t is HTMLElement => t instanceof HTMLElement && (t.isContentEditable || t.matches("textarea, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not([type=range])"));
    // Al tocar un botón, el campo pierde el foco antes de que el toque termine. Si la barra
    // volviera en ese instante, empujaría el botón bajo el dedo y el toque se perdería.
    let back = 0;
    const on = (e: FocusEvent) => { if (!editable(e.target)) return; clearTimeout(back); document.documentElement.setAttribute("data-keyboard", e.target.closest(".pu-dock") ? "chat" : ""); };
    const off = (e: FocusEvent) => { if (!editable(e.target) || editable(e.relatedTarget)) return; clearTimeout(back); back = window.setTimeout(() => document.documentElement.removeAttribute("data-keyboard"), 180); };
    document.addEventListener("focusin", on);
    document.addEventListener("focusout", off);
    return () => { clearTimeout(back); document.removeEventListener("focusin", on); document.removeEventListener("focusout", off); document.documentElement.removeAttribute("data-keyboard"); };
  }, []);
}

export interface PulgarProps {
  vista: AppView;
  /** Nombre de lo que hay en la pantalla, para la pestaña. */
  nombre: string;
  /** Perfil abierto, si lo hay. */
  ficha: string | null;
  agente: string;
  agentes: readonly { id: string; title: string }[];
  /** 0: la pantalla está arriba del todo. 1: abajo, solo la pestaña. */
  hoja: number;
  setHoja: (f: number) => void;
  /** Es la pantalla principal: no lleva botones arriba. */
  fijada: boolean;
  onFijar: () => void;
  onCerrar: () => void;
  chat: DockChat;
  tenantLabel: string;
  /** Se guardan nada más llegar; dentro de El Mundo el chat es la hoja de siempre. */
  juego: { abierto: boolean; toca: () => void; nombre: string } | null;
  /** La pantalla ya es un chat y lleva su propia caja. */
  propia: boolean;
  tapada: boolean;
  ir: (v: AppView) => void;
  onAgente: (id: string) => void;
  onChatNuevo: () => void;
  onMenu: () => void;
  onAjustes: () => void;
  onTarea: (id: string) => void;
}

export default function Pulgar(p: PulgarProps) {
  useKeyboardFlag();
  const { hoja, setHoja, chat } = p, arriba = hoja === 0, abajo = hoja === 1;
  const volver = useVolver(), pide = usePide();
  const { items, unread, markRead, markAllRead } = useNotifications(true);
  const [visto, setVisto] = useState<string | null>(() => lee<string | null>(VISTO, null)), color = campana(items, visto);
  const [avisos, setAvisos] = useState(() => new URLSearchParams(location.search).get("avisos") === "1"), [graba, setGraba] = useState(false);
  const [orden, setOrden] = useState<Record<string, string[]>>(() => lee(ORDEN, {})), [vistas, setVistas] = useState<Record<string, Vista>>({});
  const [dedo, setDedo] = useState<string | null>(null), [rotulo, setRotulo] = useState<{ id: string; dir: number; n: number } | null>(null);
  const [aqui, setAqui] = useState(false), [responde, setResponde] = useState(false), [barra, setBarra] = useState<HTMLElement | null>(null);
  const abierto = useRef<string | null>(null), dock = useRef<HTMLDivElement>(null), tras = useRef<HTMLDivElement>(null);

  const conCamara = !isSyntheticWorkspace() && Boolean(captureSession().session);
  const quien = p.agentes.find((a) => a.id === p.agente) ?? p.agentes[0];
  const veAvisos = () => { const ya = new Date().toISOString(); setVisto(ya); guarda(VISTO, ya); setAvisos(true); };
  const pantalla = (id: AppView, label: string, icon: LucideIcon): Piso => ({ id, label, icon, vista: id, abre: () => p.ir(id) });
  const botones: Boton[] = [
    { id: "inicio", label: "Inicio", capas: [
      ...(volver && arriba ? [{ id: "volver", label: "Volver", icon: ArrowLeft, fija: true, abre: volver }] : []),
      pantalla("today", "Inicio", House), pantalla("tasks", "Tareas", ListChecks), pantalla("agenda", "Agenda", CalendarDays), pantalla("projects", "Proyectos", BriefcaseBusiness)] },
    { id: "mensajes", label: "Mensajes", capas: [
      ...(p.juego ? [{ id: "charla", label: `Hablar con ${p.juego.nombre}`, icon: MessagesSquare, fija: true, abre: p.juego.toca }] : []),
      { ...pantalla("whatsapp", "Mensajes", MessageCircle), dentro: CANALES, abre: (sub: string | null) => { if (sub) ponCanal(sub as "Correo"); p.ir("whatsapp"); } },
      pantalla("correo", "Correo nuevo", MailPlus),
      { id: "nuevo", label: "Chat nuevo", icon: SquarePen, abre: p.onChatNuevo },
      { id: "chats", label: "Chats guardados", icon: MessagesSquare, abre: p.onMenu }] },
    { id: "agentes", label: "Agentes", capas: [
      { id: "agentes", label: quien?.title ?? "Agentes", icon: Users, foto: quien?.id, dentro: p.agentes.filter((a) => a.id !== quien?.id).map((a) => ({ id: a.id, label: a.title, foto: a.id })), abre: (sub: string | null) => p.onAgente(sub ?? quien?.id ?? "laia") },
      pantalla("team", "Equipo", Users), pantalla("elia", "Elia", Sparkles)] },
    { id: "camara", label: "Cámara", capas: [
      ...(conCamara ? [{ id: "graba", label: "Grabar conocimiento", icon: Camera, abre: () => setGraba(true) }] : []),
      { id: "video", label: `Videollamada con ${chat.who ?? "LAIA"}`, icon: Video, abre: () => startCall("video") },
      { id: "voz", label: `Llamar a ${chat.who ?? "LAIA"}`, icon: Phone, abre: () => startCall("voice") },
      pantalla("memory", "Conocimiento", BookOpen)] },
    { id: "gestion", label: "Gestión", capas: [
      { id: "menu", label: "Menú", icon: Menu, abre: p.onMenu },
      { ...pantalla("apps", "Apps", LayoutGrid), dentro: APPS, abre: (sub: string | null) => p.ir((sub ?? "apps") as AppView) },
      { id: "rueda", label: "Ajustes", icon: Settings, abre: p.onAjustes },
      { id: "campana", label: unread ? `Avisos, ${unread} sin leer` : "Avisos", icon: Bell, abre: veAvisos }] },
  ].map((b) => ({ ...b, capas: ordena((b.capas as Piso[]).map((c) => c.dentro ? { ...c, subs: c.dentro.map((d) => d.id) } : c), orden[b.id]) }));
  // La campana se pone sola, menos mientras el dedo está en el botón: no cambia bajo la yema.
  const sonaba = useRef(false); if (dedo !== "gestion") sonaba.current = Boolean(color);
  const llama = sonaba.current && !vistas.gestion?.capa;
  const vistaDe = (id: string): Vista => id === "gestion" && llama ? { capa: "campana", sub: null } : vistas[id] ?? DELANTE;
  const vivo = useRef({ botones, vistaDe, hoja }); vivo.current = { botones, vistaDe, hoja };

  // Al aparecer o irse «Volver», ese botón enseña lo de delante.
  const hayVolver = Boolean(volver && arriba);
  useEffect(() => { setVistas((v) => ({ ...v, inicio: DELANTE })); }, [hayVolver]);
  // Lo que se deja a medias vuelve a su sitio.
  useEffect(() => {
    if (dedo) return;
    const quita = setTimeout(() => setRotulo(null), 1300), suelta = setTimeout(() => setVistas((v) => Object.fromEntries(Object.entries(v).filter(([id]) => abierto.current === id))), 7000);
    return () => { clearTimeout(quita); clearTimeout(suelta); };
  }, [dedo, rotulo?.n]);

  const gestos = useMemo(() => new Map(["inicio", "mensajes", "agentes", "camara", "gestion"].map((id) => {
    let dentro = false;
    const capas = () => vivo.current.botones.find((b) => b.id === id)!.capas;
    const cambia = (v: Vista, dir: number) => { setVistas((t) => ({ ...t, [id]: v })); setRotulo((r) => ({ id, dir, n: (r?.n ?? 0) + 1 })); };
    return [id, creaGesto(() => ({
      toca: () => { const { capa, sub } = enseña(capas(), vivo.current.vistaDe(id)); abierto.current = capa.vista || id === "agentes" ? id : null; setRotulo(null); setVistas((v) => abierto.current && v[id] ? { [id]: v[id]! } : {}); capa.abre(sub); },
      honda: () => { navigator.vibrate?.(14); cambia(honda(capas(), vivo.current.vistaDe(id)), 0); dentro = false; },
      paso: (hacia) => {
        const antes = vivo.current.vistaDe(id), estabaDentro = enseña(capas(), antes).sub !== null; if (estabaDentro) dentro = true;
        const { vista, alFrente: trae } = desliza(capas(), antes, hacia, dentro);
        navigator.vibrate?.(8); cambia(vista, hacia); dentro = true;
        if (trae) { navigator.vibrate?.([10, 40, 18]); setOrden((o) => { const n = { ...o, [id]: alFrente(capas(), trae) }; guarda(ORDEN, n); return n; }); }
      },
      vertical: (hacia) => { if (!p.juego) setHoja(hacia > 0 ? 1 : 0); },
      fin: () => { dentro = false; setDedo(null); },
    }))] as const;
  })), [setHoja, Boolean(p.juego)]); // eslint-disable-line react-hooks/exhaustive-deps

  // La casa: cuánto ocupa lo de abajo, el teclado y a qué altura está la pantalla.
  useLayoutEffect(() => {
    const main = dock.current?.parentElement, view = window.visualViewport; if (!main || !dock.current) return;
    const mide = () => {
      const teclado = view && document.documentElement.hasAttribute("data-keyboard") ? Math.max(0, Math.round(window.innerHeight - view.height - view.offsetTop)) : 0;
      main.style.setProperty("--pu-kb", `${teclado}px`);
      main.style.setProperty("--pu-dock", `${dock.current?.offsetHeight ? Math.round(main.getBoundingClientRect().bottom - dock.current.getBoundingClientRect().top) : 0}px`);
    };
    const ojo = new ResizeObserver(mide); ojo.observe(dock.current); ojo.observe(main); mide();
    view?.addEventListener("resize", mide); view?.addEventListener("scroll", mide);
    return () => { ojo.disconnect(); view?.removeEventListener("resize", mide); view?.removeEventListener("scroll", mide); for (const v of ["--pu-kb", "--pu-dock", "--pu-f", "--pu-q"]) main.style.removeProperty(v); };
  }, []);
  useLayoutEffect(() => {
    const main = dock.current?.parentElement, html = document.documentElement; if (!main) return;
    main.style.setProperty("--pu-f", String(hoja)); main.style.setProperty("--pu-q", String(hoja));
    html.setAttribute("data-hoja", arriba ? "arriba" : abajo ? "abajo" : "medio"); html.toggleAttribute("data-hoja-suelta", !p.fijada);
    main.querySelector(":scope > .v2-content:not([data-mo-leaving])")?.toggleAttribute("inert", abajo);
    tras.current?.toggleAttribute("inert", arriba);
    if (!arriba) { setResponde(false); const b = tras.current?.querySelector(".side-chat-body"); if (b) b.scrollTop = b.scrollHeight; }
  }, [hoja, arriba, abajo, p.fijada]);
  useEffect(() => () => { const html = document.documentElement; html.removeAttribute("data-hoja"); html.removeAttribute("data-hoja-suelta"); document.querySelector(".shell__main > .v2-content")?.removeAttribute("inert"); }, []);
  // Contestó mientras mirabas otra cosa: la pestaña lo dice.
  const pensaba = useRef(chat.streaming);
  useEffect(() => { if (pensaba.current && !chat.streaming && vivo.current.hoja === 0) setResponde(true); pensaba.current = chat.streaming; }, [chat.streaming]);
  useEffect(() => { setAqui(Boolean(pide?.propia)); }, [pide?.id, pide?.propia]);

  // Arrastrar la pestaña: solo mueve la pantalla, sin volver a pintar nada, y se queda donde la dejas.
  const tiro = useRef<{ id: number; y: number; t: number; v: number; y0: number; f0: number; alto: number; f: number; movido: boolean } | null>(null);
  const tira = {
    onPointerDown: (e: Puntero<HTMLElement>) => {
      const main = dock.current?.parentElement; if (!main || e.button !== 0 || p.juego) return;
      e.stopPropagation(); e.currentTarget.setPointerCapture?.(e.pointerId);
      const alto = main.querySelector<HTMLElement>(":scope > .v2-content:not([data-mo-leaving])")?.offsetHeight ?? 1;
      tiro.current = { id: e.pointerId, y: e.clientY, y0: e.clientY, t: e.timeStamp, v: 0, f0: hoja, f: hoja, alto, movido: false };
    },
    onPointerMove: (e: Puntero<HTMLElement>) => {
      const g = tiro.current, main = dock.current?.parentElement; if (!g || !main || g.id !== e.pointerId) return;
      if (!g.movido && Math.abs(e.clientY - g.y0) < 7) return;
      if (!g.movido) { g.movido = true; main.setAttribute("data-arrastra", ""); }
      g.v = (e.clientY - g.y) / Math.max(1, e.timeStamp - g.t); g.y = e.clientY; g.t = e.timeStamp;
      g.f = Math.min(1, Math.max(0, g.f0 + (e.clientY - g.y0) / g.alto)); main.style.setProperty("--pu-f", String(g.f));
    },
    onPointerUp: (e: Puntero<HTMLElement>) => {
      const g = tiro.current, main = dock.current?.parentElement; if (!g || g.id !== e.pointerId) return; tiro.current = null; main?.removeAttribute("data-arrastra");
      if (!g.movido) { setHoja(hoja === 0 ? 1 : 0); return; }
      const f = posa(g.f, g.v); main?.style.setProperty("--pu-f", String(f)); navigator.vibrate?.(8); setHoja(f);
    },
    onPointerCancel: () => { const g = tiro.current; tiro.current = null; dock.current?.parentElement?.removeAttribute("data-arrastra"); if (g) dock.current?.parentElement?.style.setProperty("--pu-f", String(hoja)); },
    // Con teclado o lector de pantalla no hay arrastre.
    onClick: (e: { detail: number }) => { if (e.detail === 0) setHoja(hoja === 0 ? 1 : 0); },
  };
  const huecoPestanas = useCallback((el: HTMLElement | null) => ponHueco("pestanas", el), []), huecoAcciones = useCallback((el: HTMLElement | null) => ponHueco("acciones", el), []), huecoPide = useCallback((el: HTMLElement | null) => ponHueco("pide", el), []);

  const dibujo = (b: Boton): ReactNode => {
    const { capa, at, sub } = enseña(b.capas, vistaDe(b.id)), dentro = capa.dentro?.find((d) => d.id === sub), Icono = dentro?.icon ?? capa.icon, foto = dentro ? dentro.foto : capa.foto;
    const texto = dentro?.label ?? capa.label, suena = b.id === "gestion" && capa.id === "campana" && color;
    const activo = arriba && (b.id === "agentes" && p.ficha ? capa.id === "agentes" : !p.ficha && (dentro && capa.id === "apps" ? sub === p.vista : capa.vista === p.vista));
    const gesto = gestos.get(b.id)!, dice = rotulo?.id === b.id;
    return <div className="pu-sitio" key={b.id} data-boton={b.id}>
      {dice && <div className="pu-rotulo" role="status"><b>{texto}</b>{capa.dentro && <small>{dentro ? `${capa.dentro.findIndex((d) => d.id === sub) + 1} de ${capa.dentro.length}` : "Desliza a la derecha para entrar"}</small>}</div>}
      <button type="button" className="pu-boton" aria-label={texto} aria-current={activo ? "page" : undefined} aria-keyshortcuts="ArrowUp ArrowLeft ArrowRight" data-aviso={suena || undefined} data-dedo={dedo === b.id || undefined} data-foto={foto ? "" : undefined}
        onPointerDown={(e) => { e.stopPropagation(); if (e.button !== 0) return; e.currentTarget.setPointerCapture?.(e.pointerId); setDedo(b.id); gesto.down(e.pointerId, e.clientX, e.clientY); }}
        onPointerMove={(e) => gesto.move(e.pointerId, e.clientX, e.clientY)} onPointerUp={(e) => gesto.up(e.pointerId)} onPointerCancel={() => gesto.cancel()} onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => { if (e.detail === 0) { gesto.down(-1, 0, 0); gesto.up(-1); } }}
        onKeyDown={(e) => { const x = e.key === "ArrowRight" ? 30 : e.key === "ArrowLeft" ? -30 : 0; if (x) { e.preventDefault(); gesto.down(-1, 0, 0); gesto.move(-1, x, 0); gesto.up(-1); } else if (e.key === "ArrowUp") { e.preventDefault(); setVistas((v) => ({ ...v, [b.id]: honda(b.capas, vistaDe(b.id)) })); setRotulo((r) => ({ id: b.id, dir: 0, n: (r?.n ?? 0) + 1 })); } }}>
        <span className="pu-icono" key={dice ? rotulo!.n : "quieto"} data-dir={dice ? rotulo!.dir : undefined}>{foto ? <Foto agent={foto} name={texto} size={44} /> : <Icono size={23} strokeWidth={1.9} />}</span>
        {(dice || dedo === b.id) && <span className="pu-capas" aria-hidden="true">{b.capas.map((c, i) => <i key={c.id} data-on={i === at || undefined} />)}</span>}
      </button>
    </div>;
  };
  const conBarra = !p.juego && !(p.propia && arriba), enApp = Boolean(pide && arriba && aqui);
  return <>
    {!p.juego && !p.tapada && <div className="pu-chat" ref={tras}>
      <SidebarChat chat={chat} tenantLabel={p.tenantLabel} variant="sheet" pie={barra} onClose={() => setHoja(0)} onOpenFullChat={() => setHoja(1)} onOpenSettings={p.onAjustes} onNewChat={p.onChatNuevo} onRevealMobileBody={() => { if (vivo.current.hoja === 0) setHoja(1); }} />
    </div>}
    {!p.juego && <div className="pu-via"><div className="pu-borde" {...tira}>
      {!p.fijada && <button type="button" className="pu-fijar" aria-label="Dejarla como pantalla principal y abrir un chat nuevo" title="Fijar y abrir un chat nuevo" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); p.onFijar(); }}><Pin size={19} /></button>}
      <button type="button" className="pu-tirador" aria-label={arriba ? `Bajar ${p.nombre}` : `Subir ${p.nombre}`}><i /><span>{p.nombre}</span></button>
      {!p.fijada && <button type="button" className="pu-cerrar" aria-label={`Quitar ${p.nombre}`} title="Quitar" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); p.onCerrar(); }}><X size={20} /></button>}
    </div></div>}
    <div className="pu-dock" ref={dock} data-juego={p.juego ? "" : undefined}>
      {!p.juego && <button type="button" className="pu-asa" aria-label={`Bajar ${p.nombre} y ver el chat`} data-piensa={chat.streaming || undefined} {...tira}>{responde ? <b>{chat.who ?? "LAIA"} te ha contestado</b> : <i />}</button>}
      <div className="pu-tira"><div className="pz-root pu-hueco pu-pestanas" ref={huecoPestanas} /><div className="pz-root pu-hueco pu-acciones" ref={huecoAcciones} /></div>
      <div className="pu-fila">
        {conBarra && <div className="pu-barra">
          {pide && arriba && <button type="button" className="pu-quien" aria-pressed={aqui} aria-label={aqui ? `Pides a ${p.nombre}. Cambiar a ${chat.who ?? "LAIA"}` : `Escribes a ${chat.who ?? "LAIA"}. Cambiar a ${p.nombre}`} onClick={() => setAqui((v) => !v)}>{aqui ? <Sparkles size={21} /> : <Foto agent={p.agente} name={chat.who ?? "LAIA"} size={40} />}</button>}
          <div className="side-chat minimal-side-chat sheet pu-caja" hidden={enApp} ref={setBarra} />
          <div className="pz-root pu-hueco pu-pide" hidden={!enApp} ref={huecoPide} />
        </div>}
        <nav className="pu-circulos" aria-label="Navegación principal">{botones.map(dibujo)}</nav>
      </div>
    </div>
    {avisos && <Avisos items={items} onClose={() => setAvisos(false)} onRead={(id) => { void markRead(id); }} onAll={() => { void markAllRead(); }} onOpen={p.onTarea} />}
    {graba && <CaptureDialog onClose={() => setGraba(false)} />}
  </>;
}
