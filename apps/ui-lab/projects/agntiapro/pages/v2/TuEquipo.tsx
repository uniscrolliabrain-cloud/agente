import { ChevronRight, Star, Users, Video } from "lucide-react";
import { AgendaHead, BottomNav, Screen, TEAM } from "./kit";
import { Foto, equipo } from "./brand";

export default function TuEquipo() {
  return <Screen dark nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Tu equipo digital" />
    <h1 style={{ fontSize: 32, fontWeight: 800, margin: "14px 0 2px" }}>Tu equipo <span style={{ color: "var(--gold)" }}>digital</span></h1>
    <p style={{ color: "var(--muted)", marginBottom: 14 }}>Siempre conectados, siempre avanzando.</p>
    <div className="v2b-hero"><img src={equipo} alt="Marcos, Laia, Ana y Juan" style={{ height: 230 }} /></div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "20px 2px 12px" }}><b style={{ fontSize: 19 }}>Tu equipo</b><span className="v2b-tag"><Users size={14} />4 miembros</span></div>
    <div style={{ display: "grid", gap: 10 }}>{TEAM.map((p) => <div key={p.n} className="v2b-member" style={{ ["--c" as string]: p.c }}>
      <Foto n={p.n} size={62} ring={p.c} /><div><b>{p.n}</b><small>{p.r}</small>{p.n === "Laia" && <span className="v2x-level" style={{ display: "flex", width: "fit-content", marginTop: 6, padding: "3px 10px", fontSize: 13, background: "var(--gold-soft)", borderColor: "var(--gold-line)" }}><Star size={13} fill="#e0b54e" color="#e0b54e" />Nivel 24</span>}</div>
      <span className="v2b-online">En línea</span><ChevronRight size={18} color="var(--muted)" /></div>)}</div>
    <button className="v2b-cta" style={{ marginTop: 18 }}><Video size={20} />Videollamada con Laia<ChevronRight size={19} /></button>
  </div><BottomNav active="Inicio" /></Screen>;
}
