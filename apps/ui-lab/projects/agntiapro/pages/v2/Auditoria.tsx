import { MessageCircle, ShieldCheck } from "lucide-react";
import { AppHeader, Band, Screen } from "./kit";

const items = [
  ["3 facturas sin cobrar hace más de 60 días", "Suman 4.230 €. Puedo enviar un recordatorio amable a cada cliente."],
  ["Gastos de software duplicados", "Pagas dos herramientas de agenda. Quitar una ahorra 39 € al mes."],
  ["Precio por hora por debajo del sector", "Tu hora sale a 32 €, la media en tu zona es 41 €."],
];

export default function Auditoria() {
  return <Screen nav="Tareas"><div className="v2x-body">
    <AppHeader title="Auditoría del mes" sub="Diciembre · revisada por Antonio" more />
    <Band icon={<ShieldCheck size={22} />} title="3 cosas que mejorar" refLabel="AUD-12" />
    <div className="v2x-stack" style={{ marginTop: 14 }}>{items.map(([t, d], i) => <section key={t} className="v2x-card v2x-finding">
      <header><span className="v2x-num">{i + 1}</span><h3>{t}</h3></header><p>{d}</p>
      <button className="v2x-chipbtn"><MessageCircle size={17} />Hablar con Antonio</button>
    </section>)}</div>
    <div className="v2x-actions" style={{ marginTop: 18 }}><button className="v2x-btn lilac">Descargar informe</button><button className="v2x-btn gold">Aplicar las 3</button></div>
  </div></Screen>;
}
