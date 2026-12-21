import { ArrowRight, AudioLines, CalendarCheck, Cpu, FileCheck2, Phone, Sparkles, TrendingUp, Users } from "lucide-react";
import { AgendaHead, BottomNav, Screen } from "./kit";
import { equipo } from "./brand";

const STATS: [string, JSX.Element, string, string, string, string, number?][] = [
  ["#f08a3c", <CalendarCheck size={19} />, "+2 vs ayer", "9", "Reservas hoy", "3 confirmadas · 6 pendientes", 33],
  ["#4c8df5", <Phone size={19} />, "+1", "3", "Llamadas", "2 atendidas por LAIA", 66],
  ["#2fbf71", <FileCheck2 size={19} />, "Al día", "✓", "VeriFactu", "Todo en regla"],
  ["#a77cf5", <Users size={19} />, "+5", "17", "Leads recuperados", "Esta semana", 55],
];

export default function CentroMando() {
  return <Screen dark nav={null}><div className="v2x-body v2x-wide" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Centro de mando" />
    <h1 style={{ fontSize: 34, fontWeight: 400, lineHeight: 1.05, margin: "14px 0 4px" }}>Buenos días<br /><b style={{ fontWeight: 800 }}>Alfonso</b></h1>
    <p style={{ color: "var(--muted)", marginBottom: 14 }}>Aquí está tu empresa hoy.</p>
    <div className="v2b-hero l tall" data-go="laia"><img src={equipo} alt="Tu equipo: Marcos, Laia, Ana y Juan" />
      <div className="cap"><div><small>TU EMPRESA EN AUTOMÁTICO</small><b>486 € <span>fuera de horario</span></b></div><span className="v2b-tag"><Sparkles size={14} color="var(--gold)" />Tu equipo</span></div></div>
    <div className="v2b-grid r">{STATS.map(([c, ic, d, n, t, s, p]) => <div key={t} className="v2b-stat" data-toast={`${t}: ${s}`} style={{ ["--c" as string]: c }}>
      <div className="top"><i>{ic}</i><em>{d.startsWith("+") && <TrendingUp size={12} />} {d}</em></div><b>{n}</b><p>{t}</p><small>{s}</small>{p !== undefined && <div className="v2x-bar"><i style={{ width: `${p}%` }} /></div>}</div>)}</div>
    <div className="v2x-card r" style={{ padding: 14, marginTop: 12 }} data-toast="Kernel activo · todos los sistemas en orden">
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}><span className="v2x-ico" style={{ width: 36, height: 36 }}><Cpu size={18} /></span><b>Kernel</b><span className="v2b-tag ok">✓ Activo</span><span style={{ marginLeft: "auto", color: "var(--muted)", fontSize: 13 }}>Rendimiento <b style={{ color: "var(--ink)" }}>98%</b></span></div>
      <div className="v2x-bar" style={{ height: 8 }}><i style={{ width: "98%", boxShadow: "0 0 14px rgba(224,181,78,.7)" }} /></div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "var(--muted)", marginTop: 8 }}><span>Sistemas operativos</span><span>Actualizado ahora</span></div>
    </div>
    <button className="v2b-cta r" style={{ marginTop: 16 }} data-go="chat"><AudioLines size={20} />Hablar con LAIA<ArrowRight size={19} /></button>
  </div><BottomNav active="Inicio" /></Screen>;
}
