import { AlertTriangle, ArrowRight, Bell, FileText, MessageCircle, Moon, Play, Users } from "lucide-react";
import { Avatar, Kpis, Mark, Screen } from "./kit";

export default function Inicio() {
  return <Screen nav="Inicio"><div className="v2x-body v2x-wide">
    <div className="v2x-date"><span style={{ display: "flex", gap: 10, alignItems: "center" }}><Mark size={30} />domingo, 21 de diciembre</span><button className="v2x-more" aria-label="Avisos" data-toast="Sin avisos nuevos"><Bell size={19} /></button></div>
    <div><h1 className="v2x-hello">Buenos días, Alfonso</h1><p className="v2x-hello-sub">Esto pasó mientras dormías.</p></div>
    <div className="l"><Kpis items={[["9", "citas hoy"], ["3", "llamadas atendidas"], ["2", "reservas cerradas"]]} money={<span><b>486 €</b> generados fuera de horario</span>} /></div>
    <div className="v2x-feed r tall" style={{ marginTop: 10 }}>
      <div data-go="chat"><span className="v2x-ico gold"><Moon size={21} /></span><p><b>LAIA</b> atendió 3 llamadas esta noche y cerró 2 reservas de hotel</p></div>
      <div><span className="v2x-ico"><MessageCircle size={21} /></span><p>Marta confirmó su cita de las 17:00, sin ausencias previstas</p></div>
      <div><span className="v2x-ico"><FileText size={21} /></span><p>Factura F2026-0142 enviada a la AEAT, huella encadenada</p></div>
      <div data-go="presupuesto"><span className="v2x-ico gold"><AlertTriangle size={21} /></span><p>2 presupuestos llevan 5 días sin respuesta, ¿los reactivo?</p></div>
    </div>
    <section className="v2x-team l"><h3><Users size={19} color="#7b3fe0" />Tu equipo hoy</h3><div className="v2x-team-row">
      <div><Avatar name="Laia" brand /><div><b>Laia</b><span>coordina</span></div></div>
      <div><Avatar name="Marcos" /><div><b>Marcos</b><span>instala</span></div></div>
      <div><Avatar name="Juan" /><div><b>Juan</b><span>gestoría</span></div></div>
    </div></section>
    <div className="v2x-actions l"><button className="v2x-btn lilac" data-toast="Reproduciendo el briefing de hoy"><Play size={18} />Escuchar briefing</button><button className="v2x-btn gold" data-go="presupuesto">Ver mi día<ArrowRight size={20} /></button></div>
  </div></Screen>;
}
