import { Check, Lock, Play } from "lucide-react";
import { AppHeader, Screen } from "./kit";

const lessons: [string, string, "ok" | "now" | "lock"][] = [
  ["Por qué los clientes pagan tarde", "4 min", "ok"], ["El recordatorio que no molesta", "6 min", "ok"], ["Cobrar por adelantado", "5 min", "ok"],
  ["Cuándo llamar y qué decir", "7 min", "now"], ["Plazos en el presupuesto", "4 min", "lock"], ["Práctica con LAIA", "10 min", "lock"],
];

export default function Formacion() {
  return <Screen nav="Apps"><div className="v2x-body">
    <AppHeader title="Cobrar a tiempo" sub="Curso · 6 lecciones · 36 min" more />
    <div className="v2x-art dark" style={{ height: 200 }}><button className="v2x-play" aria-label="Reproducir"><Play size={28} fill="currentColor" /></button><span className="v2x-dur">7:12</span></div>
    <div style={{ margin: "16px 2px" }}><div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, marginBottom: 8 }}><span>Tu progreso</span><span style={{ color: "var(--gold-2)" }}>3 de 6</span></div><div className="v2x-bar"><i style={{ width: "50%" }} /></div></div>
    <section className="v2x-card">{lessons.map(([t, d, s], i) => <div key={t} className="v2x-radio-row" style={{ padding: "14px 18px", opacity: s === "lock" ? .55 : 1, background: s === "now" ? "rgba(224,181,78,.08)" : undefined }}>
      <span className={s === "ok" ? "v2x-dot" : s === "now" ? "v2x-num" : "v2x-ico"} style={{ width: 34, height: 34, fontSize: 15 }}>{s === "ok" ? <Check size={16} strokeWidth={3} /> : s === "now" ? i + 1 : <Lock size={16} />}</span>
      <div style={{ flex: 1 }}><b style={{ fontSize: 16 }}>{t}</b><span>{d}</span></div></div>)}</section>
    <button className="v2x-btn gold full" style={{ marginTop: 18 }}>Continuar lección 4</button>
  </div></Screen>;
}
