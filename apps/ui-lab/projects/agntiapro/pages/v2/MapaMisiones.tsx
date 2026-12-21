import { Check, Cpu, Lock, Star } from "lucide-react";
import { AgendaHead, BottomNav, Screen, color } from "./kit";
import { Foto } from "./brand";

const M: [string, string, string, "done" | "now" | "lock"][] = [
  ["Laia", "Briefing de la mañana", "Lunes · +50 XP", "done"], ["Marcos", "Envía tu primera oferta", "Martes · +80 XP", "done"],
  ["Ana", "Presenta a tu equipo", "Miércoles · +60 XP", "now"], ["Juan", "Cobra tu primera factura", "Jueves · +100 XP", "lock"],
];

export default function MapaMisiones() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Misiones" />
    <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", margin: "10px 0 18px" }}><div><p className="v2n-cap">Tu progreso</p><h1 className="v2n-h1" style={{ margin: 0 }}>Nivel <em>3</em></h1></div>
      <span className="v2x-level" style={{ background: "var(--gold-soft)", borderColor: "var(--gold-line)" }}><Star size={15} fill="#e0b54e" color="#e0b54e" />290 / 400 XP</span></div>
    <div className="v2x-bar" style={{ height: 8, marginBottom: 24 }}><i style={{ width: "72%" }} /></div>
    <div style={{ position: "relative", display: "grid", gap: 26 }}><span className="v2n-path" />
      {M.map(([n, t, s, st]) => <div key={t} className={`v2n-mission ${st}`} style={{ ["--c" as string]: color(n) }}>
        <span className="node">{st === "done" ? <Check size={24} strokeWidth={3} /> : st === "lock" ? <Lock size={20} /> : <Foto n={n} size={48} />}</span>
        <div><b>{t}</b><small>{n} · {s}</small></div>{st === "now" && <button className="v2x-btn gold" style={{ height: 40, padding: "0 16px" }}>Empezar</button>}</div>)}
      <div className="v2n-mission lock"><span className="node"><Cpu size={22} /></span><div><b>Eclipse Kernel</b><small>Viernes · Pedro · +200 XP</small></div></div>
    </div>
  </div><BottomNav active="Tareas" /></Screen>;
}
