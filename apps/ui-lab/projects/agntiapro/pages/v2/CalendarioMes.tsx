import { CalendarPlus, ChevronDown, Plus } from "lucide-react";
import { AgendaHead, AgendaNav, Av, Screen, TEAM, color } from "./kit";

const EV: Record<number, [string, string][]> = { 2: [["Laia", "Reunión"]], 6: [["Marcos", "Entrega"], ["Juan", "Revisión"]], 8: [["Ana", "Seguimiento"]], 11: [["Laia", "Llamada"]], 15: [["Marcos", "Demo"]], 17: [["Juan", "Cliente"], ["Laia", "Informe"]], 21: [["Laia", "Planificación"], ["Ana", "Equipo"]], 22: [["Marcos", "Sprint"]], 24: [["Laia", "Cierre"], ["Juan", "Revisión"]], 25: [["Ana", "Entrega"], ["Marcos", "Soporte"]], 27: [["Juan", "Reunión"]], 30: [["Laia", "Balance"]], 31: [["Marcos", "Cierre año"], ["Ana", "Fiesta equipo"]] };

export default function CalendarioMes() {
  const cells = Array.from({ length: 35 }, (_, i) => i - 0); // 1 dic 2026 es martes
  return <Screen dark nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Agenda del equipo" />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "14px 0" }}>
      <div><h1 style={{ fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}>Diciembre<ChevronDown size={22} /></h1><small style={{ color: "var(--muted)" }}>2026 · Vista mensual</small></div>
      <div style={{ display: "flex" }}>{TEAM.map((p, i) => <span key={p.n} style={{ marginLeft: i ? -10 : 0 }}><Av n={p.n} size={38} /></span>)}</div>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div className="v2d-legend">{TEAM.map((p) => <span key={p.n} style={{ ["--c" as string]: p.c }}>{p.n}</span>)}</div><button className="v2x-chip" style={{ border: "1px solid var(--gold-line)", background: "none", color: "var(--gold)" }}>Hoy</button></div>
    <div className="v2x-card" style={{ display: "flex", gap: 12, alignItems: "center", padding: 14, margin: "14px 0 6px" }}><span className="v2x-ico gold"><CalendarPlus size={21} /></span><div style={{ flex: 1 }}><b>LAIA organiza la semana</b><small style={{ display: "block", color: "var(--muted)" }}>Te propone huecos y avisa a cada persona</small></div></div>
    <div className="v2d-dows">{["lun", "mar", "mié", "jue", "vie", "sáb", "dom"].map((d) => <span key={d}>{d}</span>)}</div>
    <div className="v2d-month">{cells.map((i) => { const day = i; const out = day < 1 || day > 31; const n = out ? (day < 1 ? 30 : day - 31) : day;
      return <div key={i} className={`${out ? "out" : ""}${day === 21 ? " today" : ""}`}><span>{n}</span>{!out && (EV[day] ?? []).map(([w, t]) => <em key={t} style={{ ["--c" as string]: color(w) }}>{t}</em>)}</div>; })}</div>
    <button className="v2x-roundgold" style={{ position: "fixed", right: 20, bottom: 96, width: 58, height: 58, zIndex: 25 }} aria-label="Añadir"><Plus size={26} /></button>
  </div><AgendaNav active="Agenda" /></Screen>;
}
