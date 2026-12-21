import { CalendarDays, Mail, Plus, UserRound } from "lucide-react";
import { AgendaHead, AgendaNav, Av, Screen, TEAM, color } from "./kit";

export const TAREAS: [string, string, string, JSX.Element][] = [
  ["Juan", "Briefing finanzas", "JUE 24 · 08:00 · 30 min · Finanzas", <UserRound size={20} />],
  ["Juan", "Cobros", "JUE 24 · 09:00 · 1 h · Clientes · Rota", <CalendarDays size={20} />],
  ["Juan", "Emails bancos", "JUE 24 · 10:00 · 30 min · Gestión", <Mail size={20} />],
  ["Marcos", "Demo producto", "JUE 24 · 11:00 · 1 h · Producto", <CalendarDays size={20} />],
  ["Ana", "Entrevista Sergio", "JUE 24 · 11:30 · 45 min · Personas", <UserRound size={20} />],
  ["Marcos", "Seguimiento", "JUE 24 · 12:00 · 45 min · Leads", <CalendarDays size={20} />],
  ["Laia", "Pausa · rota", "JUE 24 · 13:00 · 1 h · Bienestar", <CalendarDays size={20} />],
];

export default function TareasPendientes() {
  return <Screen dark nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "18px 0 14px" }}><h1 style={{ fontSize: 28, fontWeight: 800 }}>Tareas pendientes</h1><button className="v2x-btn gold" style={{ flex: "none", height: 46, padding: "0 18px" }}><Plus size={18} />Añadir</button></div>
    <div className="v2x-filters"><button className="on">Todos</button>{TEAM.map((p) => <button key={p.n} style={{ background: "var(--card)", color: "var(--ink)", borderColor: "var(--line)" }}><span style={{ color: p.c }}>● </span>{p.n}</button>)}</div>
    <div style={{ display: "grid", gap: 10 }}>{TAREAS.map(([n, t, s, ic]) => <div key={t} style={{ display: "flex", gap: 12, alignItems: "center" }}><Av n={n} size={46} />
      <div className="v2d-task" style={{ ["--c" as string]: color(n), flex: 1, padding: "13px 14px" }}><span style={{ width: 30, height: 30, borderRadius: "50%", border: `2.5px solid ${color(n)}`, flex: "none" }} /><div><b>{t}</b><small style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s}</small></div><span style={{ color: color(n) }}>{ic}</span></div></div>)}</div>
  </div><AgendaNav active="Tareas" /></Screen>;
}
