import { Bell, Play, Plus, Search, Star } from "lucide-react";
import { BottomNav, Mark, Screen } from "./kit";
import { equipo, equipo3d, laia3d, laiaExplica, laiaJersey, laiaTablet } from "./brand";

const R: [string, string][] = [[laiaTablet, "Plan en 4 pasos"], [equipo3d, "Tu equipo en 3D"], [laiaJersey, "Cobrar sin miedo"], [laia3d, "Un día con Laia"]];

export default function FormacionInicio() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <header style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 0 10px" }}><Mark size={34} /><b style={{ flex: 1, fontSize: 20 }}>Formación</b><Search size={21} /><Bell size={21} style={{ marginLeft: 14 }} /></header>
    <div className="v2n-photo" style={{ height: 430, backgroundImage: `url(${laiaExplica})`, backgroundPosition: "50% 20%" }}><div className="shade" />
      <div className="over" style={{ textAlign: "center" }}><span className="v2x-level" style={{ background: "var(--gold-soft)", borderColor: "var(--gold-line)", padding: "4px 12px" }}><Star size={14} fill="#e0b54e" color="#e0b54e" />Nivel 24</span>
        <h2 style={{ fontSize: 30, fontWeight: 800, margin: "10px 0 4px" }}>La IA no piensa por ti</h2><small style={{ color: "var(--ink-2)" }}>Serie · 6 episodios · Laia</small>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}><button className="v2x-btn gold" style={{ flex: 1 }}><Play size={18} fill="currentColor" />Ver ahora</button><button className="v2x-btn lilac" style={{ flex: "none", width: 52, padding: 0 }} aria-label="Mi lista"><Plus size={20} /></button></div></div></div>
    <div className="v2x-sechead"><h2>Para dirigir tu empresa en invierno</h2></div>
    <div className="v2n-hl" style={{ gap: 10 }}>{R.map(([s, t]) => <div key={t} style={{ width: 128 }}><span style={{ width: 128, height: 180, borderRadius: 14, backgroundImage: `url(${s})`, boxShadow: "none", border: "1px solid var(--line)" }} /><b style={{ fontSize: 13, color: "var(--ink)" }}>{t}</b></div>)}</div>
    <div className="v2x-sechead"><h2>Con tu equipo</h2></div>
    <div className="v2n-photo" style={{ height: 150, backgroundImage: `url(${equipo})` }} />
  </div><BottomNav active="Apps" /></Screen>;
}
