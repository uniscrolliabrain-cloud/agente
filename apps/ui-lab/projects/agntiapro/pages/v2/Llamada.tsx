import { Hand, MicOff, PhoneOff, Volume2, X } from "lucide-react";
import { Mark, Screen } from "./kit";

export default function Llamada() {
  return <Screen nav={null}><div className="v2x-body">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}><span className="v2x-live">EN DIRECTO · 02:41</span><button className="v2x-more" aria-label="Cerrar"><X size={20} /></button></div>
    <div className="v2x-center" style={{ margin: "34px 0 10px" }}>
      <div className="v2x-rings"><span /><span /><span /><div className="v2x-ring"><Mark size={70} /></div></div>
      <h1 className="v2x-hello" style={{ marginTop: 26, fontSize: 26 }}>LAIA atiende a Hotel Brisa</h1>
      <p className="v2x-hello-sub">Reserva de grupo · +34 6•• ••• 412</p>
    </div>
    <section className="v2x-card" style={{ marginTop: 18 }}>
      <div className="v2x-speaker"><small>Cliente</small><p>Somos 12 personas, ¿tenéis habitaciones del 14 al 16?</p></div>
      <div className="v2x-speaker"><small className="laia">LAIA</small><p>Sí, tengo 6 dobles libres. Le preparo un precio de grupo ahora mismo.</p></div>
    </section>
    <div className="v2x-controls">
      <div><span className="v2x-ctrl"><MicOff size={24} /></span>Silenciar</div>
      <div><span className="v2x-ctrl"><Volume2 size={24} /></span>Altavoz</div>
      <div><span className="v2x-ctrl"><Hand size={24} /></span>Tomar la llamada</div>
      <div><span className="v2x-ctrl red"><PhoneOff size={24} /></span>Colgar</div>
    </div>
  </div></Screen>;
}
