import { ArrowRight, ChevronRight, Users } from "lucide-react";
import { AgendaHead, BottomNav, Screen, color } from "./kit";
import { Foto, equipo } from "./brand";

const D: [string, string, string][] = [["LUNES", "Laia", "Briefing"], ["MARTES", "Marcos", "Primera oferta"], ["MIÉRCOLES", "Ana", "Tu equipo"], ["JUEVES", "Juan", "Primer cobro"]];

export default function Semana1() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Tu equipo · tu semana" />
    <h1 className="v2n-h1" style={{ fontSize: 40, marginBottom: 0 }}>Semana <em>1</em></h1>
    <p style={{ fontSize: 22, color: "var(--ink-2)" }}>con tu equipo</p><p className="v2n-sub">Tu primer plan de acción, paso a paso.</p>
    <div className="v2n-photo" style={{ height: 190, backgroundImage: `url(${equipo})`, backgroundPosition: "50% 35%" }}><div className="shade" /><div className="over" style={{ display: "flex", justifyContent: "space-between", alignItems: "end" }}><div><b>Nuestro equipo</b><small style={{ display: "block", color: "var(--ink-2)" }}>Juntos empezamos hoy.</small></div><span className="v2b-tag"><Users size={14} />4 agentes</span></div></div>
    <div style={{ display: "grid", gap: 10, marginTop: 14 }}>{D.map(([d, n, t]) => <div key={d} className="v2n-day" style={{ ["--c" as string]: color(n) }}><Foto n={n} size={48} ring={color(n)} /><div><span className="d">{d}</span> <b>{n}</b><small>{t}</small></div><ChevronRight size={18} color="var(--muted)" /></div>)}</div>
    <button className="v2b-cta" style={{ marginTop: 16 }}>Empezar hoy<ArrowRight size={19} /></button>
  </div><BottomNav active="Inicio" /></Screen>;
}
