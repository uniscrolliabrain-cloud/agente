import { ArrowLeft, Link2, MessageCircle, Send } from "lucide-react";
import { Screen, color } from "./kit";
import { Foto } from "./brand";

const L: [string, string, number][] = [["Laia", "La IA no piensa por ti", 100], ["Marcos", "Vender sin perseguir", 75], ["Ana", "Turnos que cuadran", 50], ["Juan", "Cobrar a tiempo", 30]];

export default function FormacionEquipo() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 30 }}>
    <header style={{ display: "flex", alignItems: "center", padding: "18px 0 6px" }}><button className="v2x-back" aria-label="Volver"><ArrowLeft size={20} /></button></header>
    <h1 className="v2n-h1">Formación de tu equipo <em>esta semana</em></h1><p className="v2n-sub">4 lecciones · 2 h 10 min en total</p>
    <section className="v2x-card">{L.map(([n, t, p]) => <div key={n} className="v2n-row"><Foto n={n} size={46} ring={color(n)} /><div><b>{t}</b><small>{n}</small><div className="v2x-bar" style={{ height: 5, marginTop: 8 }}><i style={{ width: `${p}%` }} /></div></div><b style={{ flex: "none", color: p === 100 ? "var(--gold)" : "var(--ink-2)" }}>{p}%</b></div>)}</section>
    <section className="v2x-card" style={{ marginTop: 14 }}><div className="v2n-row"><div><b>Añadir como colaborador</b><small>Pueden comentar y proponer lecciones</small></div><span className="v2n-toggle on" /></div></section>
    <p className="v2n-cap" style={{ margin: "18px 2px 10px" }}>Compartir</p>
    <div className="v2n-grid2" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>{([[<Link2 size={20} />, "Copiar enlace"], [<MessageCircle size={20} />, "WhatsApp"], [<Send size={20} />, "Enviar"]] as [JSX.Element, string][]).map(([i, t]) => <button key={t} className="v2x-btn lilac" style={{ flexDirection: "column", height: 76, gap: 6, fontSize: 13.5 }}>{i}{t}</button>)}</div>
  </div></Screen>;
}
