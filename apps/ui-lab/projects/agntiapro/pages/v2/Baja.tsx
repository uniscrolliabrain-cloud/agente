import { HeartPulse } from "lucide-react";
import { Actions, AppHeader, Band, Note, Rows, Screen, Timeline } from "./kit";

export default function Baja() {
  return <Screen nav="Tareas"><div className="v2x-body">
    <AppHeader title="Baja médica" sub="Marta López · Recepción" more />
    <Band icon={<HeartPulse size={22} />} title="Baja comunicada" refLabel="IT-0031" />
    <section className="v2x-card" style={{ marginTop: 14 }}>
      <Rows rows={[["Desde", "lunes 22 dic"], ["Duración estimada", "5 días"], ["Tipo", "Enfermedad común"], ["Parte", "Recibido"]]} />
    </section>
    <section className="v2x-card" style={{ marginTop: 14, padding: "6px 0" }}>
      <Timeline items={[{ text: "Parte médico recibido", time: "08:40" }, { text: "Turnos de Marta reasignados a Sergio", time: "08:52" }, { text: "Comunicación a la Seguridad Social", time: "hoy", wait: true }, { text: "Ajuste en la nómina de diciembre", time: "31 dic", wait: true }]} />
    </section>
    <Note icon={<HeartPulse size={20} />}>Le he enviado a Marta un mensaje deseándole que se mejore. Sin preguntas de trabajo.</Note>
    <Actions secondary="Ver turnos" primary="Comunicar baja" />
  </div></Screen>;
}
