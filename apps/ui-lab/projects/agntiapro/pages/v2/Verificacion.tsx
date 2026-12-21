import { ShieldCheck, X } from "lucide-react";
import Inicio from "./Inicio";

export default function Verificacion() {
  return <>
    <Inicio />
    <div className="v2x dark v2x-modal-shade"><div className="v2x-modal">
      <button className="v2x-more" aria-label="Cerrar" style={{ position: "absolute", right: 16, top: 16 }}><X size={19} /></button>
      <span className="v2x-ico gold" style={{ margin: "0 auto 14px", width: 60, height: 60 }}><ShieldCheck size={28} /></span>
      <h2 style={{ fontSize: 24, fontWeight: 800 }}>Confirma que eres tú</h2>
      <p style={{ color: "var(--muted)", marginTop: 8 }}>Te he enviado un código de 6 cifras a tu correo para autorizar el pago.</p>
      <div className="v2x-otp"><span>4</span><span>8</span><span>2</span><span /><span /><span /></div>
      <p style={{ color: "var(--muted)", fontSize: 14 }}>¿No te llega? <b style={{ color: "var(--violet)" }}>Reenviar en 0:42</b></p>
      <button className="v2x-btn gold full" style={{ marginTop: 18 }}>Verificar</button>
    </div></div>
  </>;
}
