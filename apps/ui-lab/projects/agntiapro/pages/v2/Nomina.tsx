import { Wallet } from "lucide-react";
import { Actions, AppHeader, Band, Kpis, Note, Rows, Screen } from "./kit";

export default function Nomina() {
  return <Screen nav="Tareas"><div className="v2x-body">
    <AppHeader title="Nóminas de diciembre" sub="5 personas · pago el 31" more />
    <Kpis items={[["5", "nóminas"], ["1", "con cambios"], ["0", "errores"]]} money={<>7.920 € netos a pagar</>} />
    <Band icon={<Wallet size={22} />} title="Lista para revisar" refLabel="NOM-12" />
    <section className="v2x-card" style={{ marginTop: 14 }}>
      <Rows rows={[["Salarios brutos", "9.850,00 €"], ["IRPF retenido", "−1.310,00 €", true], ["Seguridad Social trabajador", "−620,00 €", true], ["Coste empresa", "12.980,00 €"]]} />
      <div className="v2x-total"><span>Neto total</span><strong>7.920,00 €</strong></div>
    </section>
    <Note icon={<Wallet size={20} />}>La de Marta incluye 1 día de baja. Lo he calculado con su convenio.</Note>
    <Actions secondary="Ver una a una" primary="Aprobar nóminas" />
  </div></Screen>;
}
