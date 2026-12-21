import { Plus } from "lucide-react";
import { AgendaHead, BottomNav, Screen, color } from "./kit";
import { Foto } from "./brand";

const A: [string, string, string, string, boolean][] = [
  ["Laia", "Recordatorio de citas", "Todos los días · 09:00", "WhatsApp", true],
  ["Juan", "Cobros pendientes", "Lunes · 10:00", "Correo", true],
  ["Marcos", "Seguimiento de leads", "Cada 2 días · 12:00", "WhatsApp", true],
  ["Ana", "Turnos de la semana", "Viernes · 17:00", "Equipo", true],
  ["Laia", "Resumen del día", "Todos los días · 19:00", "Notificación", true],
  ["Juan", "Cierre trimestral", "1 ene · 09:00", "Correo", false],
];

export default function Automatizaciones() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Automatizaciones" />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h1 className="v2n-h1">Automatizaciones</h1><button className="v2x-roundgold" aria-label="Nueva"><Plus size={22} /></button></div>
    <p className="v2n-sub"><b style={{ color: "var(--gold)" }}>5 activas</b> · trabajan mientras tú no estás</p>
    <div style={{ display: "grid", gap: 10 }}>{A.map(([n, t, h, ch, on]) => <article key={t} className="v2n-auto" style={{ ["--c" as string]: color(n), opacity: on ? 1 : .6 }}>
      <header><Foto n={n} size={44} ring={color(n)} /><div><b>{t}</b><small style={{ color: "var(--muted)" }}>{n} · {h}</small></div><span className={`v2n-toggle${on ? " on" : ""}`} /></header>
      <footer><span>{ch}</span><span className="k">Kernel ✓</span>{on && <span>Próxima: mañana</span>}</footer></article>)}</div>
  </div><BottomNav active="Tareas" /></Screen>;
}
