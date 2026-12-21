import { ArrowUp, CloudOff, Mic, Plus, RefreshCw } from "lucide-react";
import { Screen } from "./kit";

export default function Offline() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 140 }}>
    <div className="v2x-topglass"><span className="v2x-pill">Reservas Hotel Brisa</span></div>
    <div className="v2x-msg-user" style={{ marginTop: 24 }}>Confirma la reserva de la habitación 204 para el viernes</div>
    <div className="v2x-msg-ai">Estoy en ello. Reviso disponibilidad y te aviso.</div>
  </div>
    <div style={{ position: "fixed", left: 0, right: 0, bottom: 92, padding: "0 18px", zIndex: 20 }}>
      <div className="v2x-offline"><span className="v2x-ico gold"><CloudOff size={22} /></span><div><b>Sin conexión</b><span>Guardo lo que escribas y lo envío al volver. Nada se pierde.</span></div><button className="v2x-round" aria-label="Reintentar"><RefreshCw size={19} /></button></div>
    </div>
    <div className="v2x-dock" style={{ bottom: 18 }}><div className="v2x-composer"><button className="v2x-icon-btn" aria-label="Adjuntar"><Plus size={22} /></button><input placeholder="Se enviará al reconectar…" /><button className="v2x-icon-btn" aria-label="Voz"><Mic size={21} /></button><button className="v2x-send" aria-label="Enviar"><ArrowUp size={21} /></button></div></div>
  </Screen>;
}
