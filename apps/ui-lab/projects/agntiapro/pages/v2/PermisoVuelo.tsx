import { Check, Clock3, Lock, Plane } from "lucide-react";
import { Mark, Rows, Screen } from "./kit";

export default function PermisoVuelo() {
  return <Screen><div className="v2x-body">
    <div className="v2x-hero-mark"><div className="v2x-ring"><Mark size={64} /></div></div>
    <div style={{ display: "grid", placeItems: "center", marginBottom: 18 }}><span className="v2x-waiting"><Lock size={17} color="#c3922c" /><b>LAIA</b><span style={{ color: "var(--muted)" }}>· esperando permiso</span></span></div>
    <section className="v2x-card" style={{ paddingBottom: 18 }}>
      <div className="v2x-perm-title"><span className="v2x-ico"><Plane size={22} /></span><h2>LAIA quiere comprar un vuelo</h2></div>
      <p className="v2x-perm-sub">Para la feria de Valencia del jueves. Es la opción más barata que llega antes de las 10:00.</p>
      <div className="v2x-ticket"><header>Madrid → Valencia · jueves 8 de enero</header>
        <Rows rows={[["Salida", "07:05 · MAD T4"], ["Llegada", "08:10 · VLC"], ["Pasajero", "Alfonso"], ["Equipaje", "Solo cabina"]]} />
        <div className="v2x-rows grand"><div><span>Total</span><span>84,60 €</span></div></div></div>
      <ul className="v2x-checks">
        <li><span className="v2x-dot" style={{ width: 24, height: 24 }}><Check size={14} strokeWidth={3} /></span>Dentro de tu presupuesto de viajes</li>
        <li><span className="v2x-dot" style={{ width: 24, height: 24 }}><Check size={14} strokeWidth={3} /></span>Sin choques en tu agenda</li>
        <li><span className="v2x-dot wait" style={{ width: 24, height: 24 }}><Clock3 size={13} /></span>Pago con la tarjeta de empresa al aprobar</li>
      </ul>
      <div className="v2x-actions" style={{ margin: "18px 16px 0" }}><button className="v2x-btn lilac">Denegar</button><button className="v2x-btn gold">Permitir y comprar</button></div>
    </section>
    <p style={{ color: "var(--muted)", margin: "20px 4px 2px" }}>Hablar con:</p>
    <button className="v2x-talk sug"><i>L</i><span><b>Laia</b> · Ver otras opciones</span></button>
  </div></Screen>;
}
