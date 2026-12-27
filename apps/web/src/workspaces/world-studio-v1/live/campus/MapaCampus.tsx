// CAMPUS_V1 - el panel del mapa: tocas un sitio y vas. También cambia la hora del día.
import { useEffect, useRef, useState } from "react";
import { dibujaMapa } from "./mapa";
import { CASAS } from "./orilla-datos";
import { zona } from "./plano";

interface Vida { id: string; nombre: string; hace: string; sitio: string; duerme: boolean; desde: number }
export interface MotorMapa { campus: { llegar(id: string): { x: number; z: number; ry: number }; vidas(): { ahora: Vida[]; hoy: Vida[] }; juntoA(id: string): { x: number; z: number; ry: number } | null } | null; goTo(x: number, z: number, ry?: number): void; setHour(h: number): void; playerAt(): { x: number; z: number; ry?: number } }
export const HORAS = [["Mañana", 8.5], ["Día", 11], ["Atardecer", 18.7], ["Noche", 22]] as const;
export function MapaCampus({ motor, cerrar }: { motor: MotorMapa; cerrar: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), donde = useRef<ReturnType<typeof dibujaMapa> | null>(null), [elegida, setElegida] = useState<string | null>(null), [vidas] = useState(() => motor.campus?.vidas() ?? { ahora: [], hoy: [] });
  useEffect(() => { const c = ref.current; if (!c) return; const w = Math.min(1400, Math.round(c.clientWidth * Math.min(2, window.devicePixelRatio || 1))) || 700; c.width = w; c.height = Math.round(w * 0.8); const p = motor.playerAt(); donde.current = dibujaMapa(c, { jugador: { x: p.x, z: p.z, ry: p.ry ?? 0 } }); }, [motor]);
  const ir = (id: string) => { const l = motor.campus?.llegar(id); if (!l) return; motor.goTo(l.x, l.z, l.ry); cerrar(); };
  const con = (id: string) => { const l = motor.campus?.juntoA(id); if (!l) return; motor.goTo(l.x, l.z, l.ry); cerrar(); }, hora = (m: number) => `${Math.floor((m % 1440) / 60)}:${String(m % 60).padStart(2, "0")}`;
  return (
    <section className="gm-panel" aria-label="Mapa del campus">
      <header><h2>Mapa del campus</h2><button type="button" onClick={cerrar} aria-label="Cerrar">✕</button></header>
      <canvas ref={ref} role="img" aria-label="Mapa del campus. Toca un sitio para elegirlo." style={{ width: "100%", aspectRatio: "5 / 4", borderRadius: 14, display: "block", touchAction: "manipulation" }}
        onClick={(ev) => { const c = ev.currentTarget, r = c.getBoundingClientRect(), q = donde.current?.(((ev.clientX - r.left) * c.width) / r.width, ((ev.clientY - r.top) * c.height) / r.height); setElegida(q?.zona ?? null); }} />
      <div className="gm-row">{elegida ? <button type="button" className="gm-main" onClick={() => ir(elegida)}>Ir a {zona(elegida).nombre}</button> : <p className="gm-hint">Toca un sitio del mapa para ir.</p>}</div>
      {vidas.ahora.length > 0 && <><h3>Qué hacen ahora</h3>{vidas.ahora.map((v) => <div key={v.id} className="gm-row" style={{ flexWrap: "nowrap", alignItems: "center" }}><span style={{ flex: 1 }}><b>{v.nombre}</b> · {v.hace}{v.duerme ? "" : <small> ({v.sitio})</small>}</span><button type="button" className="gm-soft" aria-label={`Ir con ${v.nombre}`} onClick={() => con(v.id)}>Ir</button></div>)}</>}
      {vidas.hoy.length > 0 && <><h3>Hoy ha pasado</h3>{vidas.hoy.map((v) => <p key={`${v.id}${v.desde}`} className="gm-hint">{hora(v.desde)} · {v.nombre}: {v.hace}</p>)}</>}
      {CASAS.some((c) => motor.campus?.llegar(c.id)) && <><h3>Casas de la orilla del lago</h3><div className="gm-row" role="group" aria-label="Casas de la orilla">{CASAS.filter((c) => motor.campus?.llegar(c.id)).map((c) => <button key={c.id} type="button" className="gm-soft" onClick={() => ir(c.id)}>{c.nombre}</button>)}</div></>}
      <div className="gm-row" role="group" aria-label="Hora del día">{HORAS.map(([n, h]) => <button key={n} type="button" className="gm-soft" onClick={() => motor.setHour(h)}>{n}</button>)}</div>
    </section>
  );
}
