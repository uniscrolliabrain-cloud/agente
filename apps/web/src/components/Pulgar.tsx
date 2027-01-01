// Lo de abajo en el móvil: cinco botones con capas, la caja del chat siempre a la vista y la pestaña que sube y baja la pantalla.
//
// PULGAR_V1 - sustituye a la barra de arriba y a la franja de iconos. El chat vive detrás y la pantalla, delante.
// PULGAR_V2 - los gestos son hacia los cuatro lados y el menú sube aquí mismo, con el chat encima.
// Las capas y los gestos están en lib/pulgar.ts; lo que cada pantalla deja aquí abajo, en lib/pulgar-sitio.ts.
import { txt } from "../i18n";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as Puntero, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, Bell, BookOpen, BriefcaseBusiness, CalendarDays, Camera, House, LayoutGrid, ListChecks, MailPlus, Menu, MessageCircle, MessagesSquare, Phone, Pin, Plus, Settings, Sparkles, SquarePen, Star, Users, Video, X, type LucideIcon } from "lucide-react";
import { captureSession, isSyntheticWorkspace } from "../api/client";
import { useNotifications } from "../hooks/useNotifications";
import { useAppBridge } from "../lib/app-bridge";
import { startCall } from "../lib/call";
import { SIN_GUSTO, campana, creaGesto, devuelve, enseña, marca, ordena, posa, quita, siguiente, type Capa, type Gusto } from "../lib/pulgar";
import { ponHueco, usePide, useVolver } from "../lib/pulgar-sitio";
import { ponCanal } from "../workspaces/comunicacion-v1/Comunicacion";
import { PEOPLE } from "../workspaces/agenda-v1/model";
import { Foto, Hoja } from "../workspaces/piel-v1/Piel";
import Avisos from "./Avisos";
import { CaptureDialog } from "./KnowledgeCamera";
import MenuAbajo from "./MenuAbajo";
import { QUE } from "./menu-filas";
import SidebarChat, { type DockChat } from "./SidebarChat";
import type { AppView } from "./SidebarV2";
import "./MobileChatSheet.css";
import "./pulgar.css";

interface Piso extends Capa { label: string; icon: LucideIcon; foto?: string; vista?: AppView; /** Qué es, en una línea; y contado mejor. */ que: string; mas: string; abre: () => void }
interface Boton { id: string; label: string; capas: Piso[]; todas: Piso[] }
type Dice = { id: string; que: "cambia" | "dice" | "explica" | "arriba" | "abajo"; n: number };

const GUSTOS = "agntia_pulgar_gustos", VISTO = "agntia_avisos_visto";
const PISTA = txt("Desliza a la derecha y sale el siguiente. Arriba, importante. Abajo, lo quitas.");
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
  /** El menú sube desde abajo; `abierto` es lo que ya sale desplegado. */
  menu: { abierto: string | null } | null;
  onMenu: (abierto?: string) => void;
  onCierraMenu: () => void;
  onMenuDeAntes: () => void;
  onBuscar: () => void;
  /** Abre el chat de un agente. */
  onHablar: (id: string) => void;
  onAviso: (a: { texto: string; otra?: () => void; boton?: string }) => void;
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
  const [gustos, setGustos] = useState<Record<string, Gusto>>(() => lee(GUSTOS, {})), [ve, setVe] = useState<Record<string, string>>({}), [organiza, setOrganiza] = useState<string | null>(null);
  const [dedo, setDedo] = useState<string | null>(null), [rotulo, setRotulo] = useState<Dice | null>(null), bridge = useAppBridge();
  const [aqui, setAqui] = useState(false), [responde, setResponde] = useState(false), [barra, setBarra] = useState<HTMLElement | null>(null);
  const dock = useRef<HTMLDivElement>(null), tras = useRef<HTMLDivElement>(null);

  const conCamara = !isSyntheticWorkspace() && Boolean(captureSession().session);
  const quien = p.agentes.find((a) => a.id === p.agente) ?? p.agentes[0];
  const veAvisos = () => { const ya = new Date().toISOString(); setVisto(ya); guarda(VISTO, ya); setAvisos(true); };
  const pantalla = (id: AppView, label: string, icon: LucideIcon, mas: string): Piso => ({ id, label, icon, vista: id, que: QUE[id] ?? "", mas, abre: () => p.ir(id) });
  const nombreChat = chat.who ?? "LAIA";
  const botones: Boton[] = [
    { id: "inicio", label: txt("Inicio"), capas: [
      ...(volver && arriba ? [{ id: "volver", label: txt("Volver"), icon: ArrowLeft, fija: true, que: txt("Un paso atrás"), mas: txt("Vuelve a lo que estabas viendo antes en esta misma pantalla."), abre: volver }] : []),
      pantalla("today", txt("Inicio"), House, txt("Tu próximo paso, lo que está en marcha y lo que ha pasado en la empresa.")), pantalla("tasks", txt("Tareas"), ListChecks, txt("Todo lo que hacen tus agentes: lo que espera tu sí, lo que va y lo que ya está.")),
      pantalla("agenda", txt("Agenda"), CalendarDays, txt("Tus citas y lo que tiene cada agente para hoy y los próximos días.")), pantalla("projects", txt("Proyectos"), BriefcaseBusiness, txt("Los trabajos grandes, con sus tarjetas y por dónde va cada uno."))] },
    { id: "mensajes", label: txt("Mensajes"), capas: [
      ...(p.juego ? [{ id: "charla", label: txt("Hablar con {nombre}", { nombre: p.juego.nombre }), icon: MessagesSquare, fija: true, que: txt("Sin salir del juego"), mas: txt("Abre la charla encima del juego. Al cerrarla sigues donde estabas."), abre: p.juego.toca }] : []),
      pantalla("whatsapp", txt("Mensajes"), MessageCircle, txt("Lo que te llega de fuera: correo, WhatsApp y llamadas, en el mismo sitio.")), pantalla("correo", txt("Correo nuevo"), MailPlus, txt("Escribe un correo desde la cuenta de tu empresa.")),
      { id: "nuevo", label: txt("Chat nuevo"), icon: SquarePen, que: txt("Empezar de cero con {nombre}", { nombre: nombreChat }), mas: txt("Empieza una conversación limpia. La de antes se queda guardada."), abre: p.onChatNuevo },
      { id: "chats", label: txt("Tus chats"), icon: MessagesSquare, que: txt("Las conversaciones guardadas"), mas: txt("Abre el menú con el chat de cada agente para seguir donde lo dejaste."), abre: () => p.onMenu("chats") }] },
    { id: "agentes", label: txt("Agentes"), capas: [
      ...p.agentes.map((a): Piso => { const area = PEOPLE.find((x) => x.id === a.id)?.area ?? txt("Tu equipo"); return { id: a.id, label: a.title, icon: Users, foto: a.id, que: area, mas: txt("Toca para ver su cara, su muro y su ficha. Lo que escribas ahí le llega a {nombre}.", { nombre: a.title }), abre: () => p.onAgente(a.id) }; }),
      pantalla("team", txt("Equipo"), Users, txt("Todas las personas y los agentes de tu empresa.")), pantalla("elia", "Elia", Sparkles, txt("Una charla tranquila con Elia, que recuerda lo que le cuentas."))] },
    { id: "camara", label: txt("Cámara"), capas: [
      ...(conCamara ? [{ id: "graba", label: txt("Grabar"), icon: Camera, que: txt("Que la app aprenda algo"), mas: txt("Graba hasta tres minutos. Lo que enseñes y cuentes se guarda para que lo use tu equipo."), abre: () => setGraba(true) }] : []),
      { id: "video", label: txt("Videollamada"), icon: Video, que: txt("Verte con {nombre}", { nombre: nombreChat }), mas: txt("Hablas con {nombre} y puede ver lo que enseñas con la cámara.", { nombre: nombreChat }), abre: () => startCall("video") },
      { id: "voz", label: txt("Llamar"), icon: Phone, que: txt("Hablar con {nombre}", { nombre: nombreChat }), mas: txt("Una llamada de voz con {nombre}. Lo hablado queda en el chat.", { nombre: nombreChat }), abre: () => startCall("voice") },
      pantalla("memory", txt("Conocimiento"), BookOpen, txt("Lo que tu empresa ha guardado: notas, fotos y vídeos, para buscarlo."))] },
    { id: "gestion", label: txt("Gestión"), capas: [
      { id: "menu", label: txt("Menú"), icon: Menu, que: txt("Todo lo que hay, en una lista"), mas: txt("Sube desde abajo y deja el chat encima, para hablar mientras te organizas."), abre: () => { if (p.menu) p.onCierraMenu(); else p.onMenu(); } },
      pantalla("apps", "Apps", LayoutGrid, txt("Todas tus aplicaciones con su dibujo, como en el móvil.")), { id: "rueda", label: txt("Ajustes"), icon: Settings, que: txt("Voces, tema y sesión"), mas: txt("Tu cuenta, el modo oscuro, las voces de los agentes y cerrar sesión."), abre: p.onAjustes },
      { id: "campana", label: unread ? txt("Avisos, {n} sin leer", { n: unread }) : txt("Avisos"), icon: Bell, que: unread ? `${unread} sin leer` : txt("Nada nuevo"), mas: txt("Lo que ha pasado y lo que espera tu respuesta."), abre: veAvisos }] },
  ].map((b) => ({ ...b, todas: b.capas, capas: ordena(b.capas as Piso[], gustos[b.id]) }));
  // La campana se pone sola solo si es importante, y calla si la persona pasa a otra cosa hasta que llegue algo nuevo. Lo demás es un punto.
  const ultimo = items.find((n) => !n.read)?.id ?? null, [callada, setCallada] = useState<string | null>(null);
  const llama = Boolean(color && color !== "normal" && ultimo !== callada && !gustos.gestion?.fuera.includes("campana"));
  const enseñado = (id: string): string | null => id === "gestion" && llama ? "campana" : ve[id] ?? (id === "agentes" ? quien?.id ?? null : null);
  const vivo = useRef({ botones, enseñado, hoja, ultimo, gustos }); vivo.current = { botones, enseñado, hoja, ultimo, gustos };

  // Al aparecer o irse «Volver», ese botón enseña lo de delante; al cambiar de agente, el suyo.
  const hayVolver = Boolean(volver && arriba);
  const suelta = (id: string) => setVe(({ [id]: _, ...v }) => v);
  useEffect(() => { suelta("inicio"); }, [hayVolver]);
  useEffect(() => { suelta("agentes"); }, [p.agente]);
  useEffect(() => { if (dedo || !rotulo) return; const t = setTimeout(() => setRotulo(null), rotulo.que === "explica" ? 5200 : rotulo.que === "dice" ? 2600 : 1300); return () => clearTimeout(t); }, [dedo, rotulo]);

  const gusta = useCallback((id: string, haz: (g: Gusto) => Gusto) => setGustos((t) => { const n = { ...t, [id]: haz(t[id] ?? SIN_GUSTO) }; guarda(GUSTOS, n); return n; }), []);
  const aviso = useRef(p.onAviso); aviso.current = p.onAviso;
  const decide = useCallback((id: string, que: "arriba" | "abajo", cual?: string) => {
    const b = vivo.current.botones.find((x) => x.id === id)!, capa = cual ? b.todas.find((c) => c.id === cual)! : enseña(b.capas, vivo.current.enseñado(id)), nombre = capa.id === "campana" ? txt("Avisos") : capa.label, antes = vivo.current.gustos[id] ?? SIN_GUSTO;
    navigator.vibrate?.([10, 40, 18]);
    const deshaz = () => gusta(id, () => antes);
    if (capa.fija) { aviso.current({ texto: txt("«{nombre}» sale solo cuando hace falta. No se quita.", { nombre }) }); return; }
    if (que === "arriba") { const ya = antes.importa.includes(capa.id); gusta(id, (g) => marca(g, capa.id)); setVe((v) => ({ ...v, [id]: capa.id })); aviso.current({ texto: ya ? txt("{nombre} ya no va primero.", { nombre }) : txt("{nombre} es importante: va primero en este botón.", { nombre }), otra: deshaz, boton: txt("Deshacer") }); return; }
    if (id === "gestion" && capa.id === "campana" && vivo.current.ultimo && !cual) { setCallada(vivo.current.ultimo); suelta(id); aviso.current({ texto: txt("Avisos callados hasta que llegue algo nuevo.") }); return; }
    if (b.capas.filter((c) => !c.fija).length < 2) { aviso.current({ texto: txt("Es lo único que queda en este botón.") }); return; }
    gusta(id, (g) => quita(g, capa.id)); suelta(id); aviso.current({ texto: txt("{nombre}, quitado. Mantén el botón para recuperarlo.", { nombre }), otra: deshaz, boton: txt("Deshacer") });
  }, [gusta]);
  const gestos = useMemo(() => new Map(["inicio", "mensajes", "agentes", "camara", "gestion"].map((id) => {
    const boton = () => vivo.current.botones.find((b) => b.id === id)!;
    const di = (que: Dice["que"]) => setRotulo((r) => ({ id, que, n: (r?.n ?? 0) + 1 }));
    return [id, creaGesto(() => ({
      toca: () => { setRotulo(null); enseña(boton().capas, vivo.current.enseñado(id)).abre(); },
      siguiente: () => { navigator.vibrate?.(8); const va = siguiente(boton().capas, vivo.current.enseñado(id)); if (id === "gestion") setCallada(vivo.current.ultimo); setVe((v) => ({ ...v, [id]: va })); di("cambia"); },
      dice: () => { navigator.vibrate?.(6); di("dice"); },
      explica: () => { navigator.vibrate?.(12); di("explica"); },
      quieto: () => { navigator.vibrate?.(16); setRotulo(null); setOrganiza(id); },
      asoma: (a) => { if (a) { navigator.vibrate?.(8); di(a); } else setRotulo(null); },
      decide: (a) => { setRotulo(null); decide(id, a); },
      fin: () => setDedo(null),
    }))] as const;
  })), [decide]);

  // La casa: cuánto ocupa lo de abajo, el teclado y a qué altura está la pantalla.
  useLayoutEffect(() => {
    const main = dock.current?.parentElement, view = window.visualViewport; if (!main || !dock.current) return;
    const mide = () => {
      const teclado = view && document.documentElement.hasAttribute("data-keyboard") ? Math.max(0, Math.round(window.innerHeight - view.height - view.offsetTop)) : 0;
      main.style.setProperty("--pu-kb", `${teclado}px`);
      main.style.setProperty("--pu-dock", `${dock.current?.offsetHeight ? dock.current.offsetHeight + teclado : 0}px`);
    };
    const ojo = new ResizeObserver(mide); ojo.observe(dock.current); ojo.observe(main); mide();
    view?.addEventListener("resize", mide); view?.addEventListener("scroll", mide);
    return () => { ojo.disconnect(); view?.removeEventListener("resize", mide); view?.removeEventListener("scroll", mide); for (const v of ["--pu-kb", "--pu-dock", "--pu-f", "--pu-q"]) main.style.removeProperty(v); };
  }, []);
  useLayoutEffect(() => {
    const main = dock.current?.parentElement, html = document.documentElement; if (!main) return;
    main.style.setProperty("--pu-f", String(hoja)); main.style.setProperty("--pu-q", String(hoja));
    html.setAttribute("data-hoja", arriba ? "arriba" : abajo ? "abajo" : "medio"); html.toggleAttribute("data-hoja-suelta", !p.juego);
    main.querySelector(":scope > .v2-content:not([data-mo-leaving])")?.toggleAttribute("inert", abajo);
    tras.current?.toggleAttribute("inert", arriba);
    if (!arriba) { setResponde(false); const b = tras.current?.querySelector(".side-chat-body"); if (b) b.scrollTop = b.scrollHeight; }
  }, [hoja, arriba, abajo, Boolean(p.juego)]); // eslint-disable-line react-hooks/exhaustive-deps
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
  // PULGAR_V2 - con la pantalla arriba del todo y sin nada que subir, tirar de ella hacia abajo desde cualquier sitio la baja.
  const juega = Boolean(p.juego);
  useEffect(() => {
    const main = dock.current?.parentElement; if (!main || juega) return;
    let g: { x: number; y: number; ult: number; t: number; v: number; alto: number; va: boolean } | null = null;
    const empieza = (e: TouchEvent) => {
      g = null; const t = e.target as Element, casa = t.closest<HTMLElement>(".v2-content"), d = e.touches[0]; if (!casa || !d || e.touches.length > 1 || vivo.current.hoja !== 0 || casa.hasAttribute("data-mo-leaving") || document.documentElement.hasAttribute("data-keyboard")) return;
      if (t.closest("input, textarea, select, canvas, iframe, video, [contenteditable], [role=slider], [role=separator], [draggable=true], [data-edit], .side-chat-body")) return;
      for (let n: Element | null = t; n && n !== main; n = n.parentElement) if (n.scrollTop > 0) return;
      g = { x: d.clientX, y: d.clientY, ult: d.clientY, t: e.timeStamp, v: 0, alto: casa.offsetHeight, va: false };
    };
    const sigue = (e: TouchEvent) => {
      const d = e.touches[0]; if (!g || !d) return; const dx = d.clientX - g.x, dy = d.clientY - g.y;
      if (!g.va) { if (e.touches.length > 1 || !e.cancelable || e.defaultPrevented) { g = null; return; } if (Math.hypot(dx, dy) < 6) return; if (dy <= 0 || dy < Math.abs(dx) * 1.4) { g = null; return; } g.va = true; main.setAttribute("data-arrastra", ""); }
      if (e.cancelable) e.preventDefault();
      g.v = (d.clientY - g.ult) / Math.max(1, e.timeStamp - g.t); g.ult = d.clientY; g.t = e.timeStamp;
      main.style.setProperty("--pu-f", String(Math.min(1, Math.max(0, dy / g.alto))));
    };
    const acaba = (e: TouchEvent) => {
      const s = g; g = null; if (!s?.va) return; if (e.cancelable) e.preventDefault(); main.removeAttribute("data-arrastra");
      const lleva = Math.max(0, (s.ult - s.y) / s.alto), f = e.type === "touchcancel" ? 0 : posa(lleva, s.v); main.style.setProperty("--pu-f", String(f)); if (f) { navigator.vibrate?.(8); setHoja(f); }
    };
    main.addEventListener("touchstart", empieza, { passive: true }); main.addEventListener("touchmove", sigue, { passive: false }); main.addEventListener("touchend", acaba); main.addEventListener("touchcancel", acaba);
    return () => { main.removeEventListener("touchstart", empieza); main.removeEventListener("touchmove", sigue); main.removeEventListener("touchend", acaba); main.removeEventListener("touchcancel", acaba); };
  }, [juega, setHoja]);
  // Con el dedo, el navegador manda además un «clic» donde se levantó. Si ahí acaba de salir otra cosa, la tocaba: el menú se abría y se cerraba solo.
  const sinEco = { onTouchEnd: (e: { cancelable: boolean; preventDefault: () => void; target: EventTarget }) => { if (e.cancelable && !(e.target as Element).closest(".pu-fijar, .pu-cerrar")) e.preventDefault(); } };
  const huecoPestanas = useCallback((el: HTMLElement | null) => ponHueco("pestanas", el), []), huecoAcciones = useCallback((el: HTMLElement | null) => ponHueco("acciones", el), []), huecoPide = useCallback((el: HTMLElement | null) => ponHueco("pide", el), []);

  const dibujo = (b: Boton): ReactNode => {
    const capa = enseña(b.capas, enseñado(b.id)), Icono = capa.icon, suena = b.id === "gestion" && capa.id === "campana" && llama && color;
    const activo = arriba && (b.id === "agentes" && p.ficha ? capa.id === p.ficha : !p.ficha && capa.vista === p.vista) || (capa.id === "menu" && Boolean(p.menu));
    const gesto = gestos.get(b.id)!, dice = rotulo?.id === b.id ? rotulo.que : null, importa = gustos[b.id]?.importa.includes(capa.id), punto = b.id === "gestion" && capa.id !== "campana" && color;
    return <div className="pu-sitio" key={b.id} data-boton={b.id}>
      {dice && <div className="pu-rotulo" data-que={dice} role="status">
        {dice === "arriba" ? <b><Star size={17} fill="currentColor" aria-hidden="true" />{importa ? txt("{nombre} deja de ir primero", { nombre: capa.label }) : txt("{nombre}, importante", { nombre: capa.label })}</b> : dice === "abajo" ? <b><ArrowDown size={17} aria-hidden="true" />{capa.id === "campana" && ultimo ? txt("Callar los avisos") : txt("Quitar {nombre} de aquí", { nombre: capa.label })}</b>
          : <><b>{capa.label}</b><small>{dice === "explica" ? capa.mas : capa.que}</small>{dice === "explica" && <small>{PISTA}</small>}</>}
      </div>}
      <button type="button" className="pu-boton" aria-label={punto ? txt("{nombre}. {n} avisos sin leer", { nombre: capa.label, n: unread }) : capa.label} aria-description={capa.que} aria-current={activo ? "page" : undefined} aria-keyshortcuts="ArrowRight ArrowLeft ArrowUp ArrowDown" data-aviso={suena || undefined} data-dedo={dedo === b.id || undefined} data-va={dedo === b.id && (dice === "arriba" || dice === "abajo") ? dice : undefined} data-foto={capa.foto ? "" : undefined} {...sinEco}
        onPointerDown={(e) => { e.stopPropagation(); if (e.button !== 0) return; e.currentTarget.setPointerCapture?.(e.pointerId); setDedo(b.id); gesto.down(e.pointerId, e.clientX, e.clientY); }}
        onPointerMove={(e) => gesto.move(e.pointerId, e.clientX, e.clientY)} onPointerUp={(e) => gesto.up(e.pointerId)} onPointerCancel={() => gesto.cancel()} onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => { if (e.detail === 0) { gesto.down(-1, 0, 0); gesto.up(-1); } }}
        onKeyDown={(e) => { const [x, y] = { ArrowRight: [30, 0], ArrowLeft: [-30, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[e.key] ?? []; if (x === undefined) return; e.preventDefault(); gesto.down(-1, 0, 0); gesto.move(-1, x, y!); gesto.up(-1); }}>
        <span className="pu-icono" key={capa.id} data-dir={dice === "cambia" ? 1 : undefined}>{capa.foto ? <Foto agent={capa.foto} name={capa.label} size={44} /> : <Icono size={23} strokeWidth={1.9} />}</span>
        {importa && <Star className="pu-estrella" size={13} fill="currentColor" aria-hidden="true" />}{punto && <i className="pu-punto" data-color={punto} aria-hidden="true" />}
        {(dice || dedo === b.id) && b.capas.length < 7 && <span className="pu-capas" aria-hidden="true">{b.capas.map((c) => <i key={c.id} data-on={c === capa || undefined} />)}</span>}
      </button>
    </div>;
  };
  const ordenando = botones.find((b) => b.id === organiza);
  const conBarra = !p.juego && !(p.propia && arriba), enApp = Boolean(pide && arriba && aqui);
  return <>
    {!p.juego && !p.tapada && <div className="pu-chat" ref={tras}>
      <SidebarChat chat={chat} tenantLabel={p.tenantLabel} variant="sheet" pie={barra} onClose={() => setHoja(0)} onOpenFullChat={() => setHoja(1)} onOpenSettings={p.onAjustes} onNewChat={p.onChatNuevo} onRevealMobileBody={() => { if (vivo.current.hoja === 0) setHoja(1); }} />
    </div>}
    {!p.juego && <div className="pu-via"><div className="pu-borde" {...tira} {...sinEco}>
      {!p.fijada && <button type="button" className="pu-fijar" aria-label={txt("Dejarla como pantalla principal y abrir un chat nuevo")} title={txt("Fijar y abrir un chat nuevo")} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); p.onFijar(); }}><Pin size={19} /></button>}
      <button type="button" className="pu-tirador" aria-label={arriba ? txt("Bajar {nombre}", { nombre: p.nombre }) : txt("Subir {nombre}", { nombre: p.nombre })}><i /><span>{p.nombre}</span></button>
      {(!p.fijada || arriba) && <button type="button" className="pu-cerrar" aria-label={p.fijada ? txt("Bajar {nombre} y ver el chat", { nombre: p.nombre }) : txt("Quitar {nombre}", { nombre: p.nombre })} title={p.fijada ? txt("Bajar") : txt("Quitar")} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); p.onCerrar(); }}><X size={20} /></button>}
    </div></div>}
    <div className="pu-dock" ref={dock} data-juego={p.juego ? "" : undefined} data-menu={p.menu ? "" : undefined}>
      {!p.juego && <button type="button" className="pu-asa" aria-label={txt("Bajar {nombre} y ver el chat", { nombre: p.nombre })} data-piensa={chat.streaming || undefined} {...tira} {...sinEco}>{responde ? <b>{chat.who ?? "LAIA"}{" "}{txt("te ha contestado")}</b> : <i />}</button>}
      <div className="pu-tira"><div className="pz-root pu-hueco pu-pestanas" ref={huecoPestanas} /><div className="pz-root pu-hueco pu-acciones" ref={huecoAcciones} /></div>
      <div className="pu-fila">
        {conBarra && <div className="pu-barra">
          {pide && arriba && <button type="button" className="pu-quien" aria-pressed={aqui} aria-label={aqui ? txt("Pides a {nombre}. Cambiar a {laia}", { nombre: p.nombre, laia: chat.who ?? "LAIA" }) : txt("Escribes a {laia}. Cambiar a {nombre}", { laia: chat.who ?? "LAIA", nombre: p.nombre })} onClick={() => setAqui((v) => !v)}>{aqui ? <Sparkles size={21} /> : <Foto agent={p.agente} name={chat.who ?? "LAIA"} size={40} />}</button>}
          <div className="side-chat minimal-side-chat sheet pu-caja" hidden={enApp} ref={setBarra} />
          <div className="pz-root pu-hueco pu-pide" hidden={!enApp} ref={huecoPide} />
        </div>}
        {p.menu && <MenuAbajo abierto={p.menu.abierto} onClose={p.onCierraMenu} puertas={{ ir: p.ir, canal: (c) => { ponCanal(c as "Correo"); p.ir("whatsapp"); }, talk: p.onHablar, perfil: p.onAgente, chatNuevo: p.onChatNuevo, buscar: p.onBuscar, ajustes: p.onAjustes, empresa: () => bridge?.openCompany(), codigo: () => bridge?.open("codigo"), observar: () => bridge?.open("observabilidad"), menuDeAntes: p.onMenuDeAntes, agentes: p.agentes }} />}
        <nav className="pu-circulos" aria-label={txt("Navegación principal")}>{botones.map(dibujo)}</nav>
      </div>
    </div>
    {avisos && <Avisos items={items} onClose={() => setAvisos(false)} onRead={(id) => { void markRead(id); }} onAll={() => { void markAllRead(); }} onOpen={p.onTarea} />}
    {ordenando && <Hoja title={txt("Botón {nombre}", { nombre: ordenando.label })} onClose={() => setOrganiza(null)}>
      <p className="pz-quiet">{txt("Lo que guarda este botón. La estrella lo pone primero.")}</p>
      <ul className="pu-orden">{[...ordenando.capas, ...ordenando.todas.filter((c) => !ordenando.capas.includes(c))].filter((c) => !c.fija).map((c) => { const fuera = !ordenando.capas.includes(c), importa = gustos[ordenando.id]?.importa.includes(c.id), I = c.icon; return <li key={c.id} data-fuera={fuera || undefined}>
        <button type="button" onClick={() => { setOrganiza(null); c.abre(); }}>{c.foto ? <Foto agent={c.foto} name={c.label} size={40} /> : <i aria-hidden="true"><I size={20} /></i>}<span><b>{c.label}</b><small>{fuera ? txt("Quitado de este botón") : c.que}</small></span></button>
        {fuera ? <button type="button" className="pz-round" aria-label={txt("Volver a poner {nombre}", { nombre: c.label })} onClick={() => gusta(ordenando.id, (g) => devuelve(g, c.id))}><Plus size={19} /></button> : <>
          <button type="button" className="pz-round" aria-label={txt("{nombre}, importante", { nombre: c.label })} aria-pressed={Boolean(importa)} onClick={() => gusta(ordenando.id, (g) => marca(g, c.id))}><Star size={18} fill={importa ? "currentColor" : "none"} /></button>
          <button type="button" className="pz-round" aria-label={txt("Quitar {nombre}", { nombre: c.label })} disabled={ordenando.capas.filter((x) => !x.fija).length < 2} onClick={() => gusta(ordenando.id, (g) => quita(g, c.id))}><X size={18} /></button></>}
      </li>; })}</ul>
    </Hoja>}
    {graba && <CaptureDialog onClose={() => setGraba(false)} />}
  </>;
}
