import { ArrowUp, CalendarDays, FileText, Mic, Plus, Sparkles, Users } from "lucide-react";
import { Mark, Screen } from "./kit";

const ideas: [JSX.Element, string, string][] = [
  [<CalendarDays size={21} />, "Organiza mi semana", "Citas, turnos y entregas"],
  [<FileText size={21} />, "Prepara un presupuesto", "Para Clínica Dental Sur"],
  [<Users size={21} />, "¿Cómo va el equipo hoy?", "Turnos, bajas y avisos"],
  [<Sparkles size={21} />, "Busca clientes nuevos", "Leads de esta semana"],
];

export default function ChatVacio() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 140 }}>
    <div className="v2x-topglass"><span className="v2x-pill"><Mark size={22} />Nuevo chat</span></div>
    <div className="v2x-center" style={{ margin: "46px 0 26px" }}>
      <div className="v2x-ring"><Mark size={64} /></div>
      <h1 className="v2x-hello" style={{ marginTop: 18 }}>¿En qué te ayudo, Alfonso?</h1>
      <p className="v2x-hello-sub">LAIA y tu equipo están listos.</p>
    </div>
    <div className="v2x-feed">{ideas.map(([i, t, s], n) => <div key={t}><span className={`v2x-ico${n % 2 ? "" : " gold"}`}>{i}</span><p><b>{t}</b><br /><span style={{ color: "var(--muted)" }}>{s}</span></p></div>)}</div>
  </div>
    <div className="v2x-dock" style={{ bottom: 18 }}><div className="v2x-composer"><button className="v2x-icon-btn" aria-label="Adjuntar"><Plus size={22} /></button><input placeholder="Escribe a LAIA…" /><button className="v2x-icon-btn" aria-label="Voz"><Mic size={21} /></button><button className="v2x-send" aria-label="Enviar"><ArrowUp size={21} /></button></div></div>
  </Screen>;
}
