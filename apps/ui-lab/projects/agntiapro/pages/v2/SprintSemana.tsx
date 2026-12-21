import { ChevronRight, Moon, Plus } from "lucide-react";
import { AgendaHead, AgendaNav, Screen, TEAM, color } from "./kit";

const DAYS: [string, string, [string, string, string][]][] = [
  ["lun", "28", [["Laia", "Briefing", "Equipo"], ["Marcos", "Demo", "Clínica Sur"], ["Ana", "Nóminas", "Revisión"]]],
  ["mar", "29", [["Juan", "Cobros", "3 facturas"], ["Laia", "Llamadas", "Hotel Brisa"], ["Marcos", "Leads", "Campaña"]]],
  ["mié", "30", [["Marcos", "Propuesta", "Gestoría"], ["Juan", "Bancos", "Conciliar"], ["Laia", "Entrega", "Assets"]]],
  ["jue", "31", [["Marcos", "Cierre año", "10:00"], ["Juan", "Balance", "11:00"], ["Ana", "Fiesta", "18:00"], ["Laia", "Resumen", "16:00"]]],
  ["vie", "1", [["Ana", "Festivo", "Año Nuevo"]]],
  ["sáb", "2", [["Laia", "Retro", "Notas"]]],
  ["dom", "3", []],
];
const LOAD: [string, number][] = [["Laia", 80], ["Marcos", 70], ["Juan", 65], ["Ana", 55]];

export default function SprintSemana() {
  return <Screen dark nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Agenda semanal" />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", margin: "12px 0 14px" }}>
      <div><p className="v2d-cap" style={{ margin: 0 }}>Sprint semana</p><h1 style={{ fontSize: 24, fontWeight: 800 }}>Sprint 24 <span style={{ color: "var(--muted)", fontWeight: 500, fontSize: 15 }}>· 28 dic — 3 ene</span></h1><small style={{ color: "var(--muted)" }}>4 personas · 18 tareas</small></div>
      <div style={{ width: 110 }}><small style={{ color: "var(--muted)", fontSize: 12 }}>Sprint 62%</small><div className="v2x-bar" style={{ height: 6 }}><i style={{ width: "62%" }} /></div></div>
    </div>
    <div className="v2d-legend" style={{ marginBottom: 12 }}>{TEAM.map((p) => <span key={p.n} style={{ ["--c" as string]: p.c }}>{p.n}</span>)}</div>
    <div className="v2d-week" style={{ padding: 0 }}>{DAYS.map(([d, n, ts]) => <div key={d} className={`v2d-col${d === "jue" ? " today" : ""}`}>
      <header>{d}<b>{n}</b></header>
      {ts.map(([w, t, s]) => <div key={t} className="v2d-mini" style={{ ["--c" as string]: color(w) }}><u>{w}</u><b>{t}</b><small>{s}</small></div>)}
      {ts.length === 0 ? <div className="v2d-mini" style={{ textAlign: "center", color: "var(--muted)" }}><Moon size={14} /><small>Sin tareas</small></div> : <small style={{ textAlign: "center", color: "var(--muted)", fontSize: 10.5 }}><Plus size={10} /> Añadir</small>}
    </div>)}</div>
    <div className="v2d-cap" style={{ marginTop: 24 }}>Carga por persona <span style={{ color: "var(--gold)", letterSpacing: 0, textTransform: "none", display: "flex", alignItems: "center" }}>Ver detalle<ChevronRight size={15} /></span></div>
    <section className="v2x-card" style={{ padding: "8px 0" }}>{LOAD.map(([n, p]) => <div key={n} className="v2d-load" style={{ ["--c" as string]: color(n) }}><span>{n}</span><div className="v2x-bar"><i style={{ width: `${p}%` }} /></div><strong>{p}%</strong></div>)}</section>
  </div><AgendaNav active="Agenda" /></Screen>;
}
