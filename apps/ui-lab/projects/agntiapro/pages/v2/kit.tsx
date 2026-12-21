import { useContext, type MouseEvent, type ReactNode } from "react";
import { ArrowLeft, X, BarChart3, Bell, CalendarDays, Check, Clock3, Home, LayoutGrid, ListChecks, MessageCircle, MoreVertical, UserRound } from "lucide-react";
import { BrandMark } from "../../../../../web/src/components/BrandMark";
import "./v2.css";
import "./dark.css";
import { ForceLight } from "./theme";
export { ForceLight };

/* Kit V2 de AgntiaPro para WeLabs: piezas reutilizables sacadas de las referencias. */

/* Tema: oscuro por defecto; ForceLight permite ver la misma pantalla en claro. */
export function useTheme(dark = true) { return dark && !useContext(ForceLight) ? "v2x dark" : "v2x"; }

/* Capa de interacción común: interruptores, píldoras de filtro y filas seleccionables responden al toque. */
function tap(e: MouseEvent<HTMLDivElement>) {
  const t = e.target as HTMLElement;
  const sw = t.closest(".v2n-toggle, .v2x-switch"); if (sw) { sw.classList.toggle("on"); return; }
  const pill = t.closest(".v2x-filters > button, .v2n-kind > *, .v2x-modepills > *");
  if (pill && pill.parentElement) { pill.parentElement.querySelectorAll(":scope > .on").forEach(x => x.classList.remove("on")); pill.classList.add("on"); return; }
  const row = t.closest(".v2x-radio-row"); if (row && row.parentElement) { row.parentElement.querySelectorAll(":scope > .v2x-radio-row").forEach(x => x.classList.toggle("sel", x === row)); }
}

export function Screen({ children, nav = "LAIA", dark = true }: { children: ReactNode; nav?: string | null; dark?: boolean }) {
  return <div className={useTheme(dark)} onClick={tap}><div className="v2x-wave" aria-hidden />{children}{nav !== null && <BottomNav active={nav} />}</div>;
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

export function BottomNav({ active }: { active: string }) {
  const items: [string, ReactNode][] = [["Inicio", <Home size={25} />], ["Apps", <LayoutGrid size={25} />], ["LAIA", <Mark size={30} />], ["Mensajes", <MessageCircle size={25} />], ["Tareas", <ListChecks size={25} />]];
  return <nav className="v2x-nav" aria-label="Navegación principal">{items.map(([label, icon]) =>
    <button key={label} className={(label === active ? "on " : "") + (label === "LAIA" ? "laia" : "")} aria-current={label === active ? "page" : undefined}>{icon}<span>{label}</span></button>)}</nav>;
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
  return <nav className="v2x-nav v2d-nav4" aria-label="Agenda">{items.map(([l, i]) => <button key={l} className={l === active ? "on" : ""} style={l === active ? { color: "var(--gold)" } : undefined}>{i}<span>{l}</span></button>)}</nav>;
}
export function AgendaHead({ sub = "Agenda empleado digital", children }: { sub?: string; children?: ReactNode }) {
  return <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 0 8px" }}>
    <Mark size={44} /><div style={{ flex: 1 }}><b style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-.02em" }}>Agntia<span style={{ color: "var(--violet)" }}>Pro</span></b><small style={{ display: "block", color: "var(--muted)", fontSize: 14 }}>{sub}</small></div>
    {children ?? <button className="v2x-more" aria-label="Avisos"><Bell size={19} /></button>}
  </header>;
}
