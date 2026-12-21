import { Check, Heart, Sparkles, Star } from "lucide-react";
import { AgendaNav, Av, Mark, Screen } from "./kit";
import { DIA } from "./agenda-data";

export default function RotaDiaria() {
  return <Screen dark nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 0" }}><span style={{ display: "flex", gap: 10, alignItems: "center" }}><Mark size={40} /><span><b style={{ fontSize: 22 }}>AgntiaPro</b><small style={{ display: "block", letterSpacing: ".3em", fontSize: 11, color: "var(--gold)" }}>ROTA DIARIA</small></span></span><span className="v2x-chip" style={{ border: "1px solid var(--line)", background: "var(--card)", color: "var(--ink)" }}>VIE 1 ENE</span></header>
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "6px 0 22px" }}>
      <div style={{ flex: 1 }}><small style={{ color: "var(--muted)" }}>Jornada de</small><h1 style={{ fontSize: 44, fontWeight: 800, lineHeight: 1 }}>Laia</h1><p style={{ color: "var(--ink-2)", margin: "8px 0 12px" }}>Enfoque, orden y buena energía.</p><span className="v2x-chip" style={{ border: "1px solid var(--line)", color: "var(--ink-2)", fontSize: 13 }}><Sparkles size={14} />08:00 — 18:00</span></div>
      <Av n="Laia" size={128} />
    </div>
    <div style={{ display: "grid", gap: 10 }}>{DIA.map((t, i) => <div key={t.t}>
      {i === 6 && <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, margin: "2px 0 12px" }}>— pausa —</p>}
      <div className="v2d-rota" style={{ ["--c" as string]: t.c }}><span>{t.h}:00</span><div className="v2d-task" style={{ ["--c" as string]: t.c }}><i>{t.ic}</i><div><b>{t.t}</b><small>{t.s}</small></div>{t.t === "Descanso vida" ? <Heart size={18} color="var(--muted)" /> : t.done ? <Check size={18} color="var(--gold)" /> : <span style={{ width: 18, height: 18, border: "1.5px solid var(--muted)", borderRadius: "50%" }} />}</div></div>
    </div>)}</div>
    <div className="v2x-card" style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, marginTop: 18 }}><Mark size={34} /><div style={{ flex: 1 }}><b>Pequeños pasos, grandes resultados.</b></div><span className="v2x-chip" style={{ border: "1px solid var(--gold-line)", color: "var(--gold)", fontSize: 12 }}><Star size={12} />HAZLO HOY</span></div>
  </div><AgendaNav active="Agenda" /></Screen>;
}
