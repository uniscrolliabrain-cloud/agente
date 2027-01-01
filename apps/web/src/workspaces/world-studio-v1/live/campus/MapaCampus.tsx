// CAMPUS_V1 - el panel del mapa: tocas un sitio y apareces allí. Dos vistas, el campus y todo el mundo. También cambia la hora del día.
import { txt } from "../../../../i18n";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { dibujaMapa } from "./mapa";
import { CASAS } from "./orilla-datos";
import { dibujaMundo, destinoEn, sitiosDelMundo, type Destino } from "../viaje";
import { dentroCampus, ORIGEN, zona } from "./plano";

interface Vida { id: string; nombre: string; hace: string; sitio: string; duerme: boolean; desde: number }
export interface MotorMapa { campus: { llegar(id: string): { x: number; z: number; ry: number }; vidas(): { ahora: Vida[]; hoy: Vida[] }; juntoA(id: string): { x: number; z: number; ry: number } | null } | null; conCiudad?: boolean; setHour(h: number): void; playerAt(): { x: number; z: number; ry?: number } }
export const HORAS = [[txt("Mañana"), 8.5], [txt("Día"), 11], [txt("Atardecer"), 18.7], [txt("Noche"), 22]] as const;
export function MapaCampus({ motor, seed, piezas, viajar, cerrar }: { motor: MotorMapa; seed: number; piezas: readonly { x: number; z: number }[]; viajar: (d: Destino) => void; cerrar: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), donde = useRef<((px: number, py: number) => Destino | null) | null>(null), [mundo, setMundo] = useState(() => { const p = motor.playerAt(); return !dentroCampus(p.x, p.z); }), [sitios] = useState(() => sitiosDelMundo(seed, true, motor.conCiudad)), [vidas] = useState(() => motor.campus?.vidas() ?? { ahora: [], hoy: [] });
  useEffect(() => { const c = ref.current; if (!c) return; const w = Math.min(1400, Math.round(c.clientWidth * Math.min(2, window.devicePixelRatio || 1))) || 700; c.width = w; c.height = mundo ? w : Math.round(w * 0.8); const q = motor.playerAt(), yo = { x: q.x, z: q.z, ry: q.ry ?? 0 };
    if (mundo) { const en = dibujaMundo(c, seed, sitios, true, yo); donde.current = (px, py) => { const p = en(px, py); return destinoEn(seed, sitios, p.x, p.z, p.radio, piezas); }; }
    else { const en = dibujaMapa(c, { jugador: yo }); donde.current = (px, py) => { const p = en(px, py); return p.zona ? { nombre: zona(p.zona).nombre, ...motor.campus!.llegar(p.zona) } : destinoEn(seed, [], p.x + ORIGEN.x, p.z + ORIGEN.z, 0, piezas); }; }
  }, [motor, mundo, seed, sitios, piezas]);
  const ir = (id: string) => { const l = motor.campus?.llegar(id); if (l) viajar({ nombre: CASAS.find((c) => c.id === id)?.nombre ?? "", ...l }); };
  const con = (id: string) => { const l = motor.campus?.juntoA(id); if (l) viajar({ nombre: "", ...l }); }, hora = (m: number) => `${Math.floor((m % 1440) / 60)}:${String(m % 60).padStart(2, "0")}`;
  return (
    <section className="gm-panel" aria-label={txt("Mapa")}>
      <header><h2>{txt("Mapa")}</h2><button type="button" onClick={cerrar} aria-label={txt("Cerrar la cortina")}><X size={20} /></button></header>
      <div className="gm-row" role="group" aria-label={txt("Qué mapa ver")}><button type="button" className={mundo ? "gm-main" : "gm-soft"} aria-pressed={mundo} onClick={() => setMundo(true)}>{txt("Todo el mundo")}</button><button type="button" className={mundo ? "gm-soft" : "gm-main"} aria-pressed={!mundo} onClick={() => setMundo(false)}>{txt("Campus")}</button></div>
      <canvas ref={ref} role="img" aria-label={txt("Mapa. Toca un sitio para teletransportarte.")} style={{ width: "100%", aspectRatio: mundo ? "1" : "5 / 4", borderRadius: 14, display: "block", touchAction: "manipulation" }}
        onClick={(ev) => { const c = ev.currentTarget, r = c.getBoundingClientRect(), q = donde.current?.(((ev.clientX - r.left) * c.width) / r.width, ((ev.clientY - r.top) * c.height) / r.height); if (q) viajar(q); }} />
      <p className="gm-hint">{txt("Toca cualquier punto y te teletransportas.")}</p>
      {mundo && <div className="gm-row" role="group" aria-label={txt("Sitios del mundo")}>{sitios.map((s) => <button key={s.id} type="button" className="gm-soft" onClick={() => viajar(destinoEn(seed, [s], s.x, s.z, 1))}>{s.nombre}</button>)}</div>}
      {vidas.ahora.length > 0 && <><h3>{txt("Qué hacen ahora")}</h3>{vidas.ahora.map((v) => <div key={v.id} className="gm-row" style={{ flexWrap: "nowrap", alignItems: "center" }}><span style={{ flex: 1 }}><b>{v.nombre}</b> · {v.hace}{v.duerme ? "" : <small> ({v.sitio})</small>}</span><button type="button" className="gm-soft" aria-label={txt("Ir con {nombre}", { nombre: v.nombre })} onClick={() => con(v.id)}>{txt("Ir")}</button></div>)}</>}
      {vidas.hoy.length > 0 && <><h3>{txt("Hoy ha pasado")}</h3>{vidas.hoy.map((v) => <p key={`${v.id}${v.desde}`} className="gm-hint">{hora(v.desde)} · {v.nombre}: {v.hace}</p>)}</>}
      {CASAS.some((c) => motor.campus?.llegar(c.id)) && <><h3>{txt("Casas de la orilla del lago")}</h3><div className="gm-row" role="group" aria-label={txt("Casas de la orilla")}>{CASAS.filter((c) => motor.campus?.llegar(c.id)).map((c) => <button key={c.id} type="button" className="gm-soft" onClick={() => ir(c.id)}>{c.nombre}</button>)}</div></>}
      <div className="gm-row" role="group" aria-label={txt("Hora del día")}>{HORAS.map(([n, h]) => <button key={n} type="button" className="gm-soft" onClick={() => motor.setHour(h)}>{n}</button>)}</div>
    </section>
  );
}
