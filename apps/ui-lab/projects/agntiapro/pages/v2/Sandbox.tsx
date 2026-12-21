import { ChevronRight, Lock } from "lucide-react";
import { AgendaHead, BottomNav, Screen, TEAM } from "./kit";
import { Foto, equipo } from "./brand";

const DONE: Record<string, [string, number]> = { Laia: ["Briefing y agenda listos", 100], Marcos: ["Primera oferta enviada", 80], Ana: ["Equipo dado de alta", 60], Juan: ["Primer cobro en marcha", 40] };

export default function Sandbox() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Tu empresa" />
    <div className="v2n-photo" style={{ height: 200, backgroundImage: `url(${equipo})`, backgroundPosition: "50% 35%", marginTop: 10 }}><div className="shade" />
      <div className="over"><small className="v2n-cap" style={{ color: "var(--ink-2)" }}>Tu empresa se está montando</small><div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}><b style={{ fontSize: 34 }}>70%</b><div className="v2x-bar" style={{ flex: 1, height: 8 }}><i style={{ width: "70%" }} /></div></div></div></div>
    <p className="v2n-cap" style={{ margin: "20px 2px 10px" }}>Tus agentes</p>
    <div style={{ display: "grid", gap: 10 }}>{TEAM.map((p) => { const [t, v] = DONE[p.n]; return <div key={p.n} className="v2b-member" style={{ ["--c" as string]: p.c }}>
      <Foto n={p.n} size={54} ring={p.c} /><div><b>{p.n}</b><small>{t}</small><div className="v2x-bar" style={{ height: 5, marginTop: 8 }}><i style={{ width: `${v}%`, background: p.c, boxShadow: `0 0 8px ${p.c}` }} /></div></div><ChevronRight size={18} color="var(--muted)" /></div>; })}</div>
    <div className="v2x-card" style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, marginTop: 12, opacity: .7 }}><span className="v2x-ico"><Lock size={19} /></span><div style={{ flex: 1 }}><b>Kernel</b><small style={{ display: "block", color: "var(--muted)" }}>Se desbloquea al llegar al 100%</small></div></div>
  </div><BottomNav active="Inicio" /></Screen>;
}
