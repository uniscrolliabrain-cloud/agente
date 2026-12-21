import { Grid3x3, Menu, PlaySquare, Plus, TrendingUp } from "lucide-react";
import { BottomNav, Screen } from "./kit";
import { FOTO, LOGO_IMG, equipo, equipo3d, laia3d, laiaCamina, laiaExplica, laiaTablet, laiaVerde, logoNeon, marcosSofa } from "./brand";

const HL: [string, string][] = [[FOTO.Laia, "Laia"], [equipo, "Equipo"], [laia3d, "3D"], [FOTO.Marcos, "Ventas"], [FOTO.Juan, "Cobros"]];
const RE: [string, string][] = [[laiaExplica, "12,4 k"], [equipo3d, "8,1 k"], [laiaCamina, "5,6 k"], [marcosSofa, "3,2 k"], [laiaTablet, "2,9 k"], [laiaVerde, "2,1 k"]];

export default function PerfilEmpresa() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <header style={{ display: "flex", alignItems: "center", padding: "16px 0" }}><b style={{ flex: 1, fontSize: 20 }}>agntiapro</b><Plus size={23} /><Menu size={23} style={{ marginLeft: 16 }} /></header>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <span style={{ width: 88, height: 88, borderRadius: "50%", display: "grid", placeItems: "center", background: "#07060a", boxShadow: "0 0 0 2px var(--paper), 0 0 0 4px var(--gold)" }}>{LOGO_IMG(logoNeon, 64)}</span>
      <div className="v2n-stats" style={{ flex: 1 }}><div><b>128</b><small>reels</small></div><div><b>4,2 k</b><small>clientes</small></div><div><b>4</b><small>agentes</small></div></div>
    </div>
    <b style={{ display: "block", marginTop: 12 }}>AgntiaPro · Tu empresa en automático</b>
    <p style={{ color: "var(--ink-2)", fontSize: 15 }}>Laia y su equipo trabajan mientras tú vives.</p>
    <div className="v2x-card" style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, margin: "12px 0" }}><span className="v2x-ico gold"><TrendingUp size={19} /></span><div style={{ flex: 1 }}><b>Tu panel</b><small style={{ display: "block", color: "var(--muted)" }}>Generado esta semana</small></div><b style={{ fontSize: 22, color: "var(--gold)" }}>486 €</b></div>
    <div className="v2n-hl">{HL.map(([s, t]) => <div key={t}><span style={{ backgroundImage: `url(${s})` }} />{t}</div>)}</div>
    <div style={{ display: "flex", justifyContent: "space-around", borderTop: "1px solid var(--line)", padding: "10px 0", margin: "8px 0 2px" }}><Grid3x3 size={22} /><PlaySquare size={22} color="var(--muted)" /></div>
    <div className="v2n-reels">{RE.map(([s, v]) => <div key={s} style={{ backgroundImage: `url(${s})`, backgroundPosition: "50% 25%" }}><small>▶ {v}</small></div>)}</div>
  </div><BottomNav active="Mensajes" /></Screen>;
}
