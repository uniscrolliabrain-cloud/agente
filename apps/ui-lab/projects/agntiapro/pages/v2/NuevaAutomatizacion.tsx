import { CalendarClock, ChevronDown, Sparkles, X } from "lucide-react";
import { Screen } from "./kit";

export default function NuevaAutomatizacion() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 40 }}>
    <header style={{ display: "flex", alignItems: "center", padding: "18px 0 6px" }}><button className="v2x-more" aria-label="Cerrar"><X size={19} /></button><b style={{ flex: 1, textAlign: "center", fontSize: 19 }}>Nueva automatización</b><button className="v2x-btn gold" style={{ flex: "none", height: 40, padding: "0 16px" }}>Crear</button></header>
    <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
      <div className="v2n-field"><label>NOMBRE</label><b style={{ fontSize: 19 }}>Recordatorio de citas</b></div>
      <div className="v2n-dash"><span className="v2x-ico gold"><CalendarClock size={21} /></span><div style={{ flex: 1 }}><b style={{ color: "var(--ink)" }}>Programar</b><small style={{ display: "block", color: "var(--muted)" }}>Todos los días a las 09:00</small></div><ChevronDown size={18} /></div>
      <div className="v2n-field" style={{ minHeight: 150 }}><label>INSTRUCCIONES</label><p style={{ color: "var(--ink-2)" }}>Revisa las citas de mañana y envía por WhatsApp un recordatorio amable a cada cliente. Si alguien cancela, avisa a Laia y ofrece el hueco a la lista de espera.</p></div>
      <div className="v2n-field" style={{ display: "flex", alignItems: "center", gap: 10 }}><Sparkles size={18} color="var(--gold)" /><span style={{ flex: 1 }}>Quién lo hace</span><span className="v2b-tag">Laia · Auto <ChevronDown size={14} /></span></div>
      <p className="v2n-cap" style={{ margin: "10px 2px 0" }}>Avisos</p>
      <section className="v2x-card">
        <div className="v2n-row"><div><b>Avisarme al terminar</b><small>Resumen en tu móvil</small></div><span className="v2n-toggle on" /></div>
        <div className="v2n-row"><div><b>Pedir permiso antes de enviar</b><small>Solo la primera vez</small></div><span className="v2n-toggle on" /></div>
        <div className="v2n-row"><div><b>Avisar si falla</b><small>Nunca se reintenta a ciegas</small></div><span className="v2n-toggle" /></div>
      </section>
    </div>
  </div></Screen>;
}
