import { CalendarDays, Check, ChevronDown, Clock3, Trash2, X } from "lucide-react";
import TareasPendientes from "./TareasPendientes";
import { Av, TEAM, useTheme } from "./kit";

export default function EditarTarea() {
  return <>
    <TareasPendientes />
    <div className={useTheme()} style={{ position: "fixed", inset: 0, minHeight: 0, background: "transparent", zIndex: 30 }}><div className="v2x-modal-shade" style={{ alignItems: "end", padding: 0 }}>
      <div className="v2x-sheet" style={{ display: "grid", gap: 16, maxHeight: "86dvh", overflow: "auto" }}><div className="grab" style={{ margin: "0 auto -4px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}><div><b style={{ fontSize: 23 }}>Tarea de la rota</b><small style={{ display: "block", color: "var(--muted)", fontSize: 14.5 }}>Marcos · JUE 24 · 16:30 · Pendiente</small></div><button className="v2x-more" aria-label="Cerrar"><X size={19} /></button></div>
        <div className="v2d-field"><label>EMPLEADO</label><div className="v2d-pick" style={{ height: "auto", border: 0, background: "none", padding: 0 }}>{TEAM.map((p) => <button key={p.n} className={p.n === "Marcos" ? "on" : ""} style={{ ["--c" as string]: p.c, padding: "10px 2px" }}><Av n={p.n} size={46} /><b>{p.n}</b></button>)}</div></div>
        <div className="v2d-field"><label>TAREA</label><div className="focus">Cierre comercial</div></div>
        <div className="v2d-grid2"><div className="v2d-field"><label>DÍA</label><div>24/12/2026<CalendarDays size={19} /></div></div><div className="v2d-field"><label>HORA</label><div>16:30<Clock3 size={19} /></div></div></div>
        <div className="v2d-grid2"><div className="v2d-field"><label>DURACIÓN</label><div>30 min<ChevronDown size={19} /></div></div><div className="v2d-field"><label>CATEGORÍA</label><div>Ventas<ChevronDown size={19} /></div></div></div>
        <div className="v2d-field"><label>PRIORIDAD</label><div className="v2d-seg" style={{ margin: 0 }}><button>Baja</button><button className="on">Media</button><button>Alta</button></div></div>
        <button className="v2x-btn gold full">Guardar cambios</button>
        <div className="v2d-grid2"><button className="v2x-btn lilac"><Check size={18} />Marcar hecha</button><button className="v2x-btn lilac" style={{ color: "#f2867d" }}><Trash2 size={18} />Borrar</button></div>
      </div></div></div>
  </>;
}
