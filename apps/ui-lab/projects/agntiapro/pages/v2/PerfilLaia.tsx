import { CalendarDays, FileText, Headphones, Languages, MessageCircle, Sparkles, Star } from "lucide-react";
import { AppHeader, Mark, Screen } from "./kit";
import laiaFoto from "../../assets/personas/laia-hd-taza.jpg";

const skills: [JSX.Element, string][] = [[<Headphones size={22} />, "Llamadas"], [<CalendarDays size={22} />, "Agenda"], [<FileText size={22} />, "Facturas"], [<MessageCircle size={22} />, "WhatsApp"], [<Languages size={22} />, "4 idiomas"], [<Sparkles size={22} />, "Ventas"]];

export default function PerfilLaia() {
  return <Screen nav="LAIA"><div className="v2x-body v2x-wide">
    <AppHeader title="LAIA" sub="Coordinadora de tu equipo" more />
    <div className="v2x-portrait l tall" data-toast="Laia está activa y atendiendo" style={{ backgroundImage: `url(${laiaFoto})` }}><span className="badge"><Mark size={20} />IA · ACTIVA</span></div>
    <div className="r" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "18px 2px" }}>
      <div><b style={{ fontSize: 24 }}>Laia</b><span style={{ display: "block", color: "var(--muted)" }}>Contigo desde marzo · 9 meses</span></div>
      <span className="v2x-level"><Star size={17} color="#b98a25" fill="#d1a53c" />Nivel 7</span>
    </div>
    <div className="v2x-kpis r"><div><b>1.284</b><span>tareas</span></div><div><b>312</b><span>llamadas</span></div><div><b>98%</b><span>a tiempo</span></div></div>
    <div className="v2x-sechead r"><h2>Sabe hacer</h2><button data-toast="Cuéntale a Laia qué quieres que aprenda">Enseñarle</button></div>
    <div className="v2x-skills r">{skills.map(([i, t]) => <div key={t} data-toast={`${t}: activo`}><span className="v2x-ico">{i}</span>{t}</div>)}</div>
    <button className="v2x-btn gold full r" style={{ marginTop: 22 }} data-go="chat">Hablar con Laia</button>
  </div></Screen>;
}
