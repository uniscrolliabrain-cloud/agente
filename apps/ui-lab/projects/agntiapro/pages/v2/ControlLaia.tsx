import { CalendarDays, FileText, Headphones, MessageCircle, Mic, Pause, Shield, Sparkles, Users, Zap } from "lucide-react";
import { AppHeader, Mark, Screen } from "./kit";

const nodes: [number, number, JSX.Element, string][] = [[50, 16, <Headphones size={22} />, "Llamadas"], [84, 42, <CalendarDays size={22} />, "Agenda"], [76, 80, <FileText size={22} />, "Facturas"], [24, 80, <MessageCircle size={22} />, "WhatsApp"], [16, 42, <Users size={22} />, "Equipo"]];
const modes: [JSX.Element, string][] = [[<Pause size={20} />, "1"], [<Shield size={20} />, "2"], [<Mic size={20} />, "3"], [<Sparkles size={20} />, "4"], [<Zap size={20} />, "5"], [<Users size={20} />, "6"]];
const gauges: [string, string, number, string][] = [["CPU", "Carga de trabajo", 62, ""], ["MEM", "Memoria del día", 41, "violet"], ["€", "Presupuesto IA", 23, "lav"]];

export default function ControlLaia() {
  return <Screen nav="LAIA"><div className="v2x-body">
    <AppHeader title="Control de LAIA" sub="Qué está haciendo ahora" more />
    <div className="v2x-graph">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">{nodes.map(([x, y]) => <line key={x + "" + y} x1="50" y1="50" x2={x} y2={y} stroke="#cdb7ef" strokeWidth=".5" strokeDasharray="1.5 1.5" />)}</svg>
      <div className="v2x-node core" style={{ left: "50%", top: "50%" }}><i><Mark size={40} /></i></div>
      {nodes.map(([x, y, ic, t]) => <div key={t} className="v2x-node" style={{ left: `${x}%`, top: `${y}%` }}><i>{ic}</i>{t}</div>)}
    </div>
    <p className="v2x-label" style={{ marginTop: 18 }}>Modo de trabajo</p>
    <div className="v2x-modes" style={{ marginTop: 0 }}>{modes.map(([i, n]) => <button key={n} className={n === "4" ? "on" : ""}><small>{n}</small>{i}</button>)}</div>
    <section className="v2x-card" style={{ marginTop: 16, padding: "6px 0" }}>{gauges.map(([k, t, p, c]) => <div key={k} className="v2x-gauge"><span className="v2x-ico" style={{ width: 40, height: 40, fontSize: 13, fontWeight: 800 }}>{k}</span><b>{t}</b><strong>{p}%</strong><div className={`v2x-bar ${c}`}><i style={{ width: `${p}%` }} /></div></div>)}</section>
    <div className="v2x-actions" style={{ marginTop: 18 }}><button className="v2x-btn lilac">Pausar a LAIA</button><button className="v2x-btn gold">Ver registro</button></div>
  </div></Screen>;
}
