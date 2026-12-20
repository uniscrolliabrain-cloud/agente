import { Check, Clock3, Lock, ReceiptText } from "lucide-react";
import { Mark, Rows, Screen } from "./kit";

export default function Permiso() {
  return <Screen><div className="v2x-body">
    <div className="v2x-hero-mark"><div className="v2x-ring"><Mark size={64} /></div></div>
    <div style={{ display: "grid", placeItems: "center", marginBottom: 18 }}><span className="v2x-waiting"><Lock size={17} color="#c3922c" /><b>LAIA</b><span style={{ color: "var(--muted)" }}>· esperando permiso</span></span></div>
    <section className="v2x-card" style={{ paddingBottom: 18 }}>
      <div className="v2x-perm-title"><span className="v2x-ico"><ReceiptText size={22} /></span><h2>LAIA quiere emitir una factura</h2></div>
      <p className="v2x-perm-sub">Al aprobar se genera el registro de facturación, se encadena su huella y se remite a la AEAT. Nada se borra: se anula.</p>
      <div className="v2x-ticket"><header>Factura F2026-0142 · VERI*FACTU</header>
        <Rows rows={[["Cliente", "Clínica Dental Sur"], ["Base imponible", "1.000,00 €"], ["IVA 21%", "210,00 €"]]} />
        <div className="v2x-rows grand"><div><span>Total</span><span>1.210,00 €</span></div></div></div>
      <ul className="v2x-checks">
        <li><span className="v2x-dot" style={{ width: 24, height: 24 }}><Check size={14} strokeWidth={3} /></span>Registro de alta generado</li>
        <li><span className="v2x-dot" style={{ width: 24, height: 24 }}><Check size={14} strokeWidth={3} /></span>Huella SHA-256 encadenada</li>
        <li><span className="v2x-dot wait" style={{ width: 24, height: 24 }}><Clock3 size={13} /></span>Envío a la AEAT al aprobar</li>
      </ul>
      <div className="v2x-actions" style={{ margin: "18px 16px 0" }}><button className="v2x-btn lilac">Denegar</button><button className="v2x-btn gold">Permitir y emitir</button></div>
    </section>
    <p style={{ color: "var(--muted)", margin: "20px 4px 2px" }}>Hablar con:</p>
    <button className="v2x-talk sug"><i>J</i><span><b>Juan</b> · Administración y gestoría</span></button>
    <button className="v2x-talk"><i>L</i><span><b>Laia</b> · Coordinación</span></button>
    <button className="v2x-talk"><i>A</i><span><b>Antonio</b> · Finanzas</span></button>
  </div></Screen>;
}
