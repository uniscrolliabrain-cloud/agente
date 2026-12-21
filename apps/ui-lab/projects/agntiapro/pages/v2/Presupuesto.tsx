import { CalendarDays, Check, FileText } from "lucide-react";
import { AppHeader, Band, Mark, Rows, Screen, Timeline } from "./kit";

export default function Presupuesto() {
  return <Screen><div className="v2x-body v2x-wide">
    <AppHeader title="Presupuesto P-2026-087" sub="Clínica Dental Sur · enviado hace 5 días" more />
    <section className="v2x-card l tall">
      <Band icon={<span className="v2x-dot" style={{ width: 28, height: 28 }}><Check size={16} strokeWidth={3} /></span>} title="Presupuesto aceptado" refLabel="P-2026-087" />
      <Rows rows={[["Reforma de recepción", "3.800,00 €"], ["Iluminación y mobiliario", "1.450,00 €"], ["IVA 21%", "1.102,50 €"]]} />
      <div className="v2x-total"><span>Total</span><strong>6.352,50 €</strong></div>
    </section>
    <div className="r"><Timeline items={[{ text: "Enviado con enlace de aceptación" }, { text: "Visto por el cliente · 2 veces" }, { text: "Aceptado y firmado en el móvil" }, { text: "Anticipo 30% cobrado · 1.905,75 €" }, { text: "Factura VeriFactu al entregar", wait: true }]} />
    </div><div className="v2x-note r"><span className="v2x-note-ico" style={{ border: 0, background: "transparent" }}><Mark size={36} /></span><p><b>LAIA hizo el seguimiento:</b> 2 recordatorios amables, sin que movieras un dedo.</p></div>
    <div className="v2x-actions r"><button className="v2x-btn lilac" data-go="compartir"><FileText size={18} />Ver documento</button><button className="v2x-btn gold" data-toast="Trabajo programado para el lunes 28"><CalendarDays size={18} />Programar trabajo</button></div>
  </div></Screen>;
}
