import { Check, ChevronLeft, ChevronRight, Clock3, Phone, Plus } from "lucide-react";
import { Fragment, useState } from "react";
import { AgendaHead, AgendaNav, Av, Screen, TEAM } from "./kit";
import { DIA } from "./agenda-data";

const VISTAS = ["Semana", "3 días", "Día", "Hora"] as const;
type V = typeof VISTAS[number];
const SEM = ["LUN 21", "MAR 22", "MIÉ 23", "JUE 24", "VIE 25", "SÁB 26", "DOM 27"];
const META: Record<V, [string, string, number, string]> = {
  Semana: ["48 tareas", "Objetivo semana", 67, "32 / 48 tareas"], "3 días": ["22 tareas", "Objetivo 3 días", 64, "14 / 22 tareas"],
  Día: ["8 tareas", "Objetivo del día", 62, "5 / 8 tareas"], Hora: ["09:00 – 10:00", "Objetivo de la hora", 75, "45 / 60 min"],
};

function Semana({ n }: { n: number }) {
  return <div className={`v2d-week${n === 3 ? " three" : ""}`}>{SEM.slice(0, n).map((d, i) => <div key={d} className={`v2d-col${i === 0 ? " today" : ""}`}>
    <header>{d.split(" ")[0]}<b>{d.split(" ")[1]}</b></header>
    {DIA.slice((i * 2) % 3, (i * 2) % 3 + (n === 3 ? 7 : 5)).map((t) => <div key={t.t} className="v2d-mini" style={{ ["--c" as string]: t.c }}><b>{t.t}</b><small>{t.s.split(" · ")[0]}</small>{t.prio && <u>Prioridad alta</u>}</div>)}
  </div>)}</div>;
}
function Dia() {
  return <div className="v2d-tl">{DIA.map((t) => <Fragment key={t.t}><span>{t.h}</span><div className={`v2d-task${t.now ? " now" : ""}`} style={{ ["--c" as string]: t.c }}><i>{t.ic}</i><div><b>{t.t}</b><small>{t.s}</small></div><div style={{ flex: "none", textAlign: "right" }}><em>{t.d}</em>{t.prio && <span className="v2d-prio">Prioridad alta</span>}</div>{t.done && <Check size={16} color="var(--gold)" />}</div></Fragment>)}</div>;
}
function Hora() {
  const subs: [string, string, boolean][] = [["Revisar notas cliente", "10 min", true], ["Preparar guion de llamada", "20 min", true], ["Realizar llamadas", "20 min", false], ["Anotar acuerdos y próximos pasos", "10 min", false]];
  return <>
    <div style={{ padding: "0 14px 12px" }}><div className="v2d-task now" style={{ ["--c" as string]: "#4c8df5", padding: 16 }}><i style={{ width: 48, height: 48 }}><Phone size={22} /></i><div><b style={{ fontSize: 19 }}>Llamadas hotel</b><small>Cliente · Preparación y seguimiento</small></div><div style={{ textAlign: "right" }}><em>1 h</em><span className="v2d-prio">Prioridad alta</span></div></div></div>
    <div className="v2d-sub"><header><span>SUBTAREAS</span><span>Total 60 min</span></header>{subs.map(([t, d, on]) => <div key={t}><span className={`v2d-check${on ? " on" : ""}`}>{on && <Check size={14} strokeWidth={3} />}</span><span>{t}</span><em style={{ fontStyle: "normal", fontSize: 12, border: "1px solid var(--line)", borderRadius: 999, padding: "3px 9px" }}>{d}</em></div>)}</div>
  </>;
}

export default function AgendaEmpleado() {
  const [v, setV] = useState<V>("Día");
  const [who, setWho] = useState("Laia");
  const [big, cap, pct, done] = META[v];
  return <Screen dark nav={null}><div className="v2x-body v2x-agenda" style={{ paddingBottom: 110 }}>
    <AgendaHead />
    <p className="v2d-cap">Selecciona empleado</p>
    <div className="v2d-pick">{TEAM.map((p) => <button key={p.n} className={p.n === who ? "on" : ""} style={{ ["--c" as string]: p.c }} onClick={() => setWho(p.n)}><Av n={p.n} /><b>{p.n}</b><small>{p.r}</small></button>)}</div>
    <div className="v2d-seg">{VISTAS.map((x) => <button key={x} className={x === v ? "on" : ""} onClick={() => setV(x)}>{x}</button>)}</div>
    <p className="v2d-cap">Diciembre 2026 <span style={{ display: "flex", gap: 6 }}><button className="v2x-more" style={{ width: 30, height: 30 }} aria-label="Anterior"><ChevronLeft size={16} /></button><button className="v2x-more" style={{ width: 30, height: 30 }} aria-label="Siguiente"><ChevronRight size={16} /></button></span></p>
    <div className="v2d-days">{SEM.map((d, i) => <button key={d} className={i === 0 ? "on" : ""}>{d}</button>)}</div>
    <section className="v2d-panel">
      <div className="v2d-panel-head"><Av n={who} size={64} /><div><h2>{who}</h2><p>{TEAM.find((p) => p.n === who)!.r} · {v === "Hora" ? "Hoy 09:00 – 10:00" : "08:00 – 18:00"}</p></div><div className="big"><b>{big}</b><small style={{ color: "var(--muted)", display: "inline-flex", gap: 4, alignItems: "center" }}><Clock3 size={13} />Vista {v.toLowerCase()}</small></div></div>
      {v === "Semana" ? <Semana n={7} /> : v === "3 días" ? <Semana n={3} /> : v === "Día" ? <Dia /> : <Hora />}
      <div className="v2d-goal"><header><span>{cap.toUpperCase()}</span><b>{done}</b></header><div className="v2x-bar"><i style={{ width: `${pct}%` }} /></div><footer><span>{pct}% completado</span><span>Vas bien</span></footer>
        <button className="v2x-btn gold full" style={{ marginTop: 14 }} data-toast="Nueva tarea añadida al día"><Plus size={19} />Añadir tarea</button></div>
    </section>
  </div><AgendaNav active="Agenda" /></Screen>;
}
