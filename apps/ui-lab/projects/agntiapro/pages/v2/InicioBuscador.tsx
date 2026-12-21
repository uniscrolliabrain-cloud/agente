import { Bell, BookOpen, CalendarDays, FileText, Mic, Newspaper, PlaySquare, Search, Sparkles, Users, Wallet } from "lucide-react";
import { Mark, Screen } from "./kit";

const apps: [JSX.Element, string][] = [[<CalendarDays size={24} />, "Agenda"], [<FileText size={24} />, "Facturas"], [<Users size={24} />, "Equipo"], [<Wallet size={24} />, "Nóminas"], [<Newspaper size={24} />, "Noticias"], [<PlaySquare size={24} />, "Reels"], [<BookOpen size={24} />, "Cursos"], [<Sparkles size={24} />, "Leads"]];

export default function InicioBuscador() {
  return <Screen nav="Inicio"><div className="v2x-body">
    <div className="v2x-date"><span style={{ display: "flex", gap: 10, alignItems: "center" }}><Mark size={30} />AgntiaPro</span><button className="v2x-more" aria-label="Avisos"><Bell size={19} /></button></div>
    <h1 className="v2x-hello" style={{ margin: "26px 0 18px" }}>¿Qué necesitas hoy?</h1>
    <div className="v2x-searchbox"><Search size={21} /><span style={{ flex: 1 }}>Pregunta o busca lo que quieras</span><Mic size={21} color="var(--violet)" /></div>
    <div className="v2x-modepills"><button><Sparkles size={18} />Preguntar a LAIA</button><button><Search size={18} />Buscar en todo</button></div>
    <div className="v2x-sechead"><h2>Tus apps</h2><button>Editar</button></div>
    <div className="v2x-card"><div className="v2x-apps" style={{ rowGap: 18 }}>{apps.map(([i, t]) => <div key={t}><i>{i}</i>{t}</div>)}</div></div>
    <div className="v2x-sechead"><h2>Retomar</h2><button>Ver todo</button></div>
    <div className="v2x-feed"><div><span className="v2x-ico gold"><FileText size={21} /></span><p><b>Presupuesto Clínica Dental Sur</b><br /><span style={{ color: "var(--muted)" }}>Aceptado · hace 2 h</span></p></div></div>
  </div></Screen>;
}
