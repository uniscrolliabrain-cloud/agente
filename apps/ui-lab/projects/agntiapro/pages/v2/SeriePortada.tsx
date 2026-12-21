import { ArrowLeft, Download, Play, Plus, Share2 } from "lucide-react";
import { Screen } from "./kit";
import { equipo, laiaCamina, laiaVerde, laiaBeige } from "./brand";

const EP: [string, string, string][] = [[laiaCamina, "1. Llega Laia", "12 min"], [laiaVerde, "2. Tu primer cliente en automático", "15 min"], [laiaBeige, "3. Cuando nadie mira", "11 min"]];

export default function SeriePortada() {
  return <Screen nav={null}><div style={{ position: "relative" }}>
    <div className="v2n-photo" style={{ height: 360, borderRadius: 0, border: 0, backgroundImage: `url(${equipo})`, backgroundPosition: "50% 30%" }}><div className="shade" /></div>
    <button className="v2x-back" style={{ position: "absolute", top: 16, left: 16 }} aria-label="Volver"><ArrowLeft size={20} /></button>
  </div>
  <div className="v2x-body" style={{ marginTop: -70, paddingBottom: 30 }}>
    <span className="v2x-tag gold">NUEVO EPISODIO</span>
    <h1 className="v2n-h1" style={{ fontSize: 34 }}>Solo empresas<br />en <em>automático</em></h1>
    <p style={{ color: "var(--muted)" }}>2026 · 6 episodios · Negocio</p>
    <button className="v2x-btn gold full" style={{ marginTop: 14 }}><Play size={18} fill="currentColor" />Continuar ep. 2</button>
    <div style={{ display: "flex", justifyContent: "space-around", color: "var(--ink-2)", fontSize: 13, margin: "16px 0" }}>{([[<Plus size={22} />, "Mi lista"], [<Share2 size={22} />, "Compartir"], [<Download size={22} />, "Descargar"]] as [JSX.Element, string][]).map(([i, t]) => <span key={t} style={{ display: "grid", justifyItems: "center", gap: 4 }}>{i}{t}</span>)}</div>
    <div className="v2x-sechead"><h2>En primer plano</h2></div>
    <div style={{ display: "grid", gap: 12 }}>{EP.map(([s, t, d], i) => <div key={t} style={{ display: "flex", gap: 12, alignItems: "center" }}><div className="v2n-photo" style={{ width: 130, height: 78, borderRadius: 12, flex: "none", backgroundImage: `url(${s})`, backgroundPosition: "50% 25%" }}>{i === 1 && <div className="v2x-bar" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, borderRadius: 0 }}><i style={{ width: "40%" }} /></div>}</div><div><b>{t}</b><small style={{ display: "block", color: "var(--muted)" }}>{d}</small></div></div>)}</div>
  </div></Screen>;
}
