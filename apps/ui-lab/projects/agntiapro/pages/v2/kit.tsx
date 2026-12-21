import { useContext, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, X, BarChart3, Bell, CalendarDays, Check, Clock3, Home, LayoutGrid, ListChecks, MessageCircle, MoreVertical, UserRound } from "lucide-react";
import { BrandMark } from "../../../../../web/src/components/BrandMark";
import "./v2.css";
import "./dark.css";
import { ForceLight } from "./theme";
export { ForceLight };

/* Kit V2 de AgntiaPro para WeLabs: piezas reutilizables sacadas de las referencias. */

/* Tema: oscuro por defecto; ForceLight permite ver la misma pantalla en claro. */
export function useTheme(dark = true) { return dark && !useContext(ForceLight) ? "v2x dark" : "v2x"; }

/* Navegación real entre las pantallas del Top 10 (en claro va a la versión clara si existe). */
const RUTA_OSCURA: Record<string, string> = { inicio: "v2b-centro-mando", laia: "v2n-hola-laia", apps: "v2n-biblioteca", tareas: "v2d-agenda", lista: "v2d-tareas", chat: "v2-chat", perfil: "v2-perfil-laia", presupuesto: "v2-presupuesto", verificar: "v2-verificacion", compartir: "v2-compartir" };
const RUTA_CLARA: Record<string, string> = { inicio: "top-claro-1", chat: "top-claro-2", presupuesto: "top-claro-3", perfil: "top-claro-4", laia: "top-claro-4", compartir: "top-claro-5" };
export function go(dest: string, light = false) {
  const id = (light && RUTA_CLARA[dest]) || RUTA_OSCURA[dest]; if (!id) return;
  if (!window.dispatchEvent(new CustomEvent("v2x:go", { detail: id, cancelable: true }))) return; // la galería lo atiende
  const u = new URL(location.href); u.searchParams.set("view", id); location.assign(u.toString());
}

/* Capa de interacción común: onda al tocar, interruptores, píldoras, filas, avisos (data-toast) y destinos (data-go). */
const TOCABLE = "button, .v2x-card, .v2n-tile, .v2d-task, .v2b-stat, .v2x-feed > div, .v2x-skills > div, .v2x-apps > div, .v2b-hero, .v2n-photo, .v2x-portrait";
function onda(e: PointerEvent<HTMLDivElement>) {
  const el = (e.target as HTMLElement).closest(TOCABLE) as HTMLElement | null; if (!el || el.closest(".v2x-nav")) return;
  const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, o = document.createElement("span");
  o.className = "v2x-onda"; o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.classList.add("v2x-ondea"); el.appendChild(o); setTimeout(() => o.remove(), 600);
}
function useTap(light: boolean) {
  const [msg, setMsg] = useState(""); const t = useRef<number>();
  const aviso = (m: string) => { setMsg(m); clearTimeout(t.current); t.current = window.setTimeout(() => setMsg(""), 2200); };
  const tap = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    const g = el.closest("[data-go]") as HTMLElement | null; if (g) { go(g.dataset.go!, light); return; }
    const k = el.closest("[data-toast]") as HTMLElement | null; if (k) aviso(k.dataset.toast!);
    const sw = el.closest(".v2n-toggle, .v2x-switch"); if (sw) { sw.classList.toggle("on"); aviso(sw.classList.contains("on") ? "Activado" : "Desactivado"); return; }
    const pill = el.closest(".v2x-filters > button, .v2n-kind > *, .v2x-modepills > *, .v2n-seg > button, .v2d-days > button");
    if (pill && pill.parentElement) { pill.parentElement.querySelectorAll(":scope > .on").forEach(x => x.classList.remove("on")); pill.classList.add("on"); return; }
    const row = el.closest(".v2x-radio-row"); if (row && row.parentElement) { row.parentElement.querySelectorAll(":scope > .v2x-radio-row").forEach(x => x.classList.toggle("sel", x === row)); }
  };
  return { tap, aviso, toast: <div className={`v2x-toast${msg ? " show" : ""}`} role="status" aria-live="polite">{msg}</div> };
}

export function Screen({ children, nav = "LAIA", dark = true }: { children: ReactNode; nav?: string | null; dark?: boolean }) {
  const light = useContext(ForceLight) || !dark; const { tap, toast } = useTap(light);
  return <div className={useTheme(dark)} onClick={tap} onPointerDown={onda}><div className="v2x-wave" aria-hidden />{children}{nav !== null && <BottomNav active={nav} />}{toast}</div>;
}

/* Cabecera de hoja emergente: volver, título grande y cerrar (como el panel de WeLabs). */
export function SheetHead({ title, back = true }: { title: string; back?: boolean }) {
  return <div className="v2x-sheethead">{back && <button aria-label="Volver"><ArrowLeft size={22} /></button>}<h2>{title}</h2><button aria-label="Cerrar"><X size={22} /></button></div>;
}

export function Mark({ size = 34 }: { size?: number }) { return <BrandMark size={size} />; }

export function AppHeader({ title, sub, more }: { title: string; sub?: string; more?: boolean }) {
  return <header className="v2x-head">
    <button className="v2x-back" aria-label="Volver"><ArrowLeft size={20} /></button>
    <span className="v2x-head-mark"><Mark size={40} /></span>
    <div className="v2x-head-text"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
    {more && <button className="v2x-more" aria-label="Más"><MoreVertical size={20} /></button>}
  </header>;
}

const NAV_GO: Record<string, string> = { Inicio: "inicio", Apps: "apps", LAIA: "laia", Mensajes: "chat", Tareas: "tareas", Agenda: "tareas", Resumen: "inicio", Perfil: "perfil" };
export function BottomNav({ active }: { active: string }) {
  const items: [string, ReactNode][] = [["Inicio", <Home size={25} />], ["Apps", <LayoutGrid size={25} />], ["LAIA", <Mark size={30} />], ["Mensajes", <MessageCircle size={25} />], ["Tareas", <ListChecks size={25} />]];
  return <nav className="v2x-nav" aria-label="Navegación principal">{items.map(([label, icon]) =>
    <button key={label} data-go={NAV_GO[label]} className={(label === active ? "on " : "") + (label === "LAIA" ? "laia" : "")} aria-current={label === active ? "page" : undefined}>{icon}<span>{label}</span></button>)}</nav>;
}

export function Band({ icon, title, refLabel }: { icon: ReactNode; title: ReactNode; refLabel?: string }) {
  return <div className="v2x-band"><span className="v2x-band-ico">{icon}</span><h3>{title}</h3>{refLabel && <span className="v2x-ref">{refLabel}</span>}</div>;
}

export function Rows({ rows }: { rows: [string, string, boolean?][] }) {
  return <div className="v2x-rows">{rows.map(([k, v, neg]) => <div key={k}><span>{k}</span><span className={neg ? "neg" : ""}>{v}</span></div>)}</div>;
}

export function Timeline({ items }: { items: { text: ReactNode; time?: string; wait?: boolean }[] }) {
  return <ol className="v2x-timeline">{items.map((it, i) => <li key={i} className={it.wait ? "wait" : ""}>
    <span className={"v2x-dot" + (it.wait ? " wait" : "")}>{it.wait ? <Clock3 size={16} /> : <Check size={17} strokeWidth={3} />}</span>
    <div>{it.time && <small>{it.time}</small>}<p>{it.text}</p></div></li>)}</ol>;
}

export function Kpis({ items, money }: { items: [string, string][]; money?: ReactNode }) {
  return <section className="v2x-card"><div className="v2x-kpis">{items.map(([n, l]) => <div key={l}><strong>{n}</strong><span>{l}</span></div>)}</div>
    {money && <div className="v2x-money"><span className="v2x-coin">€</span>{money}</div>}</section>;
}

export function Note({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <div className="v2x-note"><span className="v2x-note-ico">{icon}</span><p>{children}</p></div>;
}

export function Actions({ secondary, primary, primaryIcon }: { secondary: ReactNode; primary: ReactNode; primaryIcon?: ReactNode }) {
  return <div className="v2x-actions"><button className="v2x-btn lilac">{secondary}</button><button className="v2x-btn gold">{primaryIcon}{primary}</button></div>;
}

export function Avatar({ name, brand }: { name: string; brand?: boolean }) {
  return <span className={"v2x-avatar" + (brand ? " brand" : "")}>{brand ? <Mark size={30} /> : name.slice(0, 1)}</span>;
}

/* ===== Modo oscuro: personas y agenda ===== */
export type Persona = { n: string; r: string; c: string };
export const TEAM: Persona[] = [
  { n: "Laia", r: "Coordinación", c: "#a77cf5" }, { n: "Marcos", r: "Comercial", c: "#2bb8cc" },
  { n: "Ana", r: "Personas", c: "#e0569c" }, { n: "Juan", r: "Finanzas", c: "#f0a330" },
];
export const color = (n: string) => (TEAM.find((p) => p.n === n) ?? { c: "#a77cf5" }).c;
export function Av({ n, size }: { n: string; size?: number }) {
  return <span className="v2d-av" style={{ ["--c" as string]: color(n), ...(size ? { width: size, height: size, fontSize: size * .4 } : {}) }}>{n[0]}</span>;
}
export function AgendaNav({ active }: { active: string }) {
  const items: [string, ReactNode][] = [["Agenda", <CalendarDays size={24} />], ["Tareas", <ListChecks size={24} />], ["Resumen", <BarChart3 size={24} />], ["Perfil", <UserRound size={24} />]];
  return <nav className="v2x-nav v2d-nav4" aria-label="Agenda">{items.map(([l, i]) => <button key={l} data-go={l === "Tareas" ? "lista" : NAV_GO[l]} className={l === active ? "on" : ""} style={l === active ? { color: "var(--gold)" } : undefined}>{i}<span>{l}</span></button>)}</nav>;
}
export function AgendaHead({ sub = "Agenda empleado digital", children }: { sub?: string; children?: ReactNode }) {
  return <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 0 8px" }}>
    <Mark size={44} /><div style={{ flex: 1 }}><b style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-.02em" }}>Agntia<span style={{ color: "var(--violet)" }}>Pro</span></b><small style={{ display: "block", color: "var(--muted)", fontSize: 14 }}>{sub}</small></div>
    {children ?? <button className="v2x-more" aria-label="Avisos"><Bell size={19} /></button>}
  </header>;
}
