import { FileCheck2 } from "lucide-react";
import { Actions, AppHeader, Band, Note, Rows, Screen, Timeline } from "./kit";

export default function Verifactu() {
  return <Screen nav="Tareas"><div className="v2x-body">
    <AppHeader title="Factura emitida" sub="F2026-0142 · VERI*FACTU" more />
    <Band icon={<FileCheck2 size={22} />} title="Aceptada por la AEAT" refLabel="F2026-0142" />
    <section className="v2x-card" style={{ marginTop: 14 }}>
      <Rows rows={[["Cliente", "Clínica Dental Sur"], ["Base imponible", "1.000,00 €"], ["IVA 21%", "210,00 €"], ["Retención", "—"]]} />
      <div className="v2x-total"><span>Total</span><strong>1.210,00 €</strong></div>
    </section>
    <section className="v2x-card" style={{ marginTop: 14, padding: "6px 0" }}>
      <Timeline items={[{ text: "Registro de alta generado", time: "10:02" }, { text: "Huella encadenada con la anterior", time: "10:02" }, { text: "Enviada a la AEAT", time: "10:03" }, { text: "Cobro previsto", time: "20 ene", wait: true }]} />
    </section>
    <Note icon={<FileCheck2 size={20} />}>Si hay un error no se borra: se emite una rectificativa y queda trazado.</Note>
    <Actions secondary="Rectificar" primary="Enviar al cliente" />
  </div></Screen>;
}
