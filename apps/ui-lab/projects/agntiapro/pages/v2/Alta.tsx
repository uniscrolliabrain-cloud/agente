import { UserPlus } from "lucide-react";
import { Actions, AppHeader, Band, Note, Rows, Screen, Timeline } from "./kit";

export default function Alta() {
  return <Screen nav="Tareas"><div className="v2x-body">
    <AppHeader title="Nueva incorporación" sub="Sergio Martín · Atención al cliente" more />
    <Band icon={<UserPlus size={22} />} title="Alta preparada" refLabel="ALTA-07" />
    <section className="v2x-card" style={{ marginTop: 14 }}>
      <Rows rows={[["Empieza", "lunes 5 ene"], ["Contrato", "Indefinido · 30 h"], ["Salario bruto", "1.450 € / mes"], ["Convenio", "Oficinas y despachos"]]} />
    </section>
    <section className="v2x-card" style={{ marginTop: 14, padding: "6px 0" }}>
      <Timeline items={[{ text: "Contrato firmado por Sergio", time: "ayer" }, { text: "Datos bancarios y DNI recibidos", time: "ayer" }, { text: "Alta en la Seguridad Social", time: "antes del 5", wait: true }, { text: "Bienvenida y accesos", time: "5 ene", wait: true }]} />
    </section>
    <Note icon={<UserPlus size={20} />}>He preparado su primera semana con Laia como compañera de acompañamiento.</Note>
    <Actions secondary="Ver contrato" primary="Dar de alta" />
  </div></Screen>;
}
