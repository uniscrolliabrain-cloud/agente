import { AppHeader, Screen } from "./kit";

const opts: [string, string, boolean?][] = [
  ["Pedirme permiso siempre", "LAIA te pregunta antes de cada acción"],
  ["Solo lo importante", "Pagos, facturas y mensajes a clientes", true],
  ["Trabajar sola", "Te resume lo hecho al final del día"],
];

export default function SegundoPlano() {
  return <Screen nav="LAIA"><div className="v2x-body">
    <AppHeader title="LAIA en segundo plano" sub="Mientras no estás en la app" />
    <p className="v2x-label">¿Cómo quieres que trabaje?</p>
    <section className="v2x-card">{opts.map(([t, s, on]) => <div key={t} className="v2x-radio-row"><div><b>{t}</b><span>{s}</span></div><span className={`v2x-radio${on ? " on" : ""}`} /></div>)}</section>
    <p className="v2x-label" style={{ marginTop: 22 }}>Horario</p>
    <section className="v2x-card">{([["Solo en horario laboral", "L–V · 9:00 a 19:00"], ["Siempre", "También noches y festivos", true]] as [string, string, boolean?][]).map(([t, s, on]) => <div key={t} className="v2x-radio-row"><div><b>{t}</b><span>{s}</span></div><span className={`v2x-radio${on ? " on" : ""}`} /></div>)}</section>
    <button className="v2x-btn gold full" style={{ marginTop: 22 }}>Guardar</button>
  </div></Screen>;
}
