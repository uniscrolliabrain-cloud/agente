// CAMPUS_V1 - criaturas en pantalla: la lista (ir, llamar, quién la lleva) y los botones de subir, bajar y gesto mientras montas.
import { useEffect, useState, type CSSProperties } from "react";
import type { Criaturas } from "./criaturas";
import { VECINOS } from "./gente-datos";
import { ORIGEN, ZONAS } from "./plano";

export interface MotorCriaturas { campus: { criaturas: Criaturas } | null; goTo(x: number, z: number, ry?: number): void; /** Solo con el modo Rodaje: llevas una cámara o se repite una toma. */ readonly frenado?: boolean }
const CLASES = [["aire", "Vuelan"], ["tierra", "Corren"], ["agua", "Nadan"]] as const;
export function PanelCriaturas({ motor, cerrar }: { motor: MotorCriaturas; cerrar: () => void }) {
  const [, late] = useState(0), [aviso, setAviso] = useState(""), [abierta, setAbierta] = useState<string | null>(null), [quien, setQuien] = useState(VECINOS[0]!.id), [sitio, setSitio] = useState("pasear"), f = motor.campus?.criaturas;
  useEffect(() => { const i = setInterval(() => late((n) => n + 1), 800); return () => clearInterval(i); }, []);
  if (!f) return null; const lista = f.lista(), nombre = (id: string | null) => (id === "yo" ? "La llevas tú" : id ? `La lleva ${VECINOS.find((v) => v.id === id)?.nombre ?? id}` : "Va sola");
  const manda = (id: string) => { const a = f.agente(quien, { accion: "montar", criatura: id }); if (!a.ok) return setAviso(a.texto); const b = f.agente(quien, sitio === "pasear" || sitio === "seguir" ? { accion: sitio } : { accion: "ir", sitio }); setAviso(b.texto); };
  return (
    <section className="gm-panel" aria-label="Criaturas">
      <header><h2>Criaturas</h2><button type="button" onClick={cerrar} aria-label="Cerrar">✕</button></header>
      <p className="gm-hint" role="status">{aviso || "Acércate a una y pulsa el botón de la mano para montar."}</p>
      {CLASES.map(([m, t]) => <div key={m}><h3>{t}</h3>{lista.filter((c) => c.medio === m).map((c) => <div key={c.id} style={{ borderTop: "1px solid rgba(255,255,255,.14)", padding: "8px 0" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <div style={{ flex: "1 1 130px", minWidth: 0 }}><b>{c.nombre}</b><br /><small>{c.clase}. {nombre(c.jinete)}</small></div>
          <button type="button" className="gm-main" style={{ minWidth: 46 }} disabled={c.jinete === "yo"} onClick={() => { const q = f.espera(c.id); if (!q) return; motor.goTo(q.x + ORIGEN.x + q.radio + 2.4, q.z + ORIGEN.z, -90); cerrar(); }}>Ir</button>
          {c.medio !== "agua" && <button type="button" disabled={c.jinete === "yo"} onClick={() => setAviso(f.llamar(c.id).texto)}>Llamar</button>}
          <button type="button" aria-expanded={abierta === c.id} disabled={c.jinete === "yo"} onClick={() => setAbierta(abierta === c.id ? null : c.id)}>Agente</button>
        </div>
        {abierta === c.id && <div className="gm-row">{c.jinete ? <button type="button" onClick={() => setAviso(f.agente(c.jinete!, { accion: "bajar" }).texto)}>Que se baje</button> : <>
          <select aria-label="Quién la lleva" value={quien} style={{ width: "auto", flex: "1 1 110px" }} onChange={(e) => setQuien(e.target.value)}>{VECINOS.filter((v) => !v.fijo).map((v) => <option key={v.id} value={v.id}>{v.nombre}</option>)}</select>
          <select aria-label="Qué hace" value={sitio} style={{ width: "auto", flex: "1 1 130px" }} onChange={(e) => setSitio(e.target.value)}><option value="pasear">Dar un paseo</option><option value="seguir">Seguirme</option>{ZONAS.map((z) => <option key={z.id} value={z.id}>Ir a {z.corto}</option>)}</select>
          <button type="button" className="gm-main" onClick={() => manda(c.id)}>Que la lleve</button></>}</div>}
      </div>)}</div>)}
    </section>
  );
}
const redondo: CSSProperties = { minWidth: 60, height: 60, borderRadius: 30, border: 0, padding: "0 14px", background: "rgba(30,19,41,.78)", color: "#fff", font: "inherit", fontSize: 14, fontWeight: 750, touchAction: "none", userSelect: "none", WebkitUserSelect: "none" };
/** Rodando, los mandos pasan a la izquierda: a la derecha están los de las cámaras. */
const RODANDO = ".campus-mandos{right:calc(14px + env(safe-area-inset-right));bottom:calc(230px + env(safe-area-inset-bottom));align-items:flex-end}.gm-root[data-film] .campus-mandos{right:auto;left:16px;bottom:calc(270px + env(safe-area-inset-bottom));align-items:flex-start}@media (max-height:520px){.campus-mandos{flex-direction:row!important}.gm-root[data-film] .campus-mandos{left:150px;bottom:calc(92px + env(safe-area-inset-bottom))}}";
/** Solo sale mientras montas. */
export function MandosCriatura({ motor }: { motor: MotorCriaturas }) {
  const [v, setV] = useState<{ medio: string; gesto: string; vuela: boolean; aviso: string } | null>(null), f = motor.campus?.criaturas;
  useEffect(() => { if (!f) return; const i = setInterval(() => { const c = f.montada; setV((a) => { if (!c || motor.frenado) return null; const n = { medio: c.p.medio, gesto: c.p.gesto, vuela: c.vuela, aviso: f.textoAviso }; return a && a.medio === n.medio && a.vuela === n.vuela && a.aviso === n.aviso && a.gesto === n.gesto ? a : n; }); }, 200); return () => { clearInterval(i); f.ponAltura(0); }; }, [f, motor]);
  if (!f || !v) return null; const pulsa = (k: number) => ({ onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); f.ponAltura(k); }, onPointerUp: () => f.ponAltura(0), onPointerCancel: () => f.ponAltura(0), onLostPointerCapture: () => f.ponAltura(0), onContextMenu: (e: React.MouseEvent) => e.preventDefault() });
  return (
    <div role="group" className="campus-mandos" aria-label="Mandos de la criatura" style={{ position: "absolute", zIndex: 9, display: "flex", flexDirection: "column", gap: 10 }}>
      <style>{RODANDO}</style>
      {v.aviso && <span role="status" style={{ background: "rgba(30,19,41,.78)", color: "#fff", borderRadius: 14, padding: "6px 12px", fontSize: 14, maxWidth: 220 }}>{v.aviso}</span>}
      <button type="button" style={redondo} onClick={() => f.hazGesto()}>{v.gesto}</button>
      <button type="button" style={redondo} {...pulsa(1)}>{v.medio === "tierra" ? "Saltar" : v.medio === "aire" && !v.vuela ? "Volar" : "Subir"}</button>
      {v.medio !== "tierra" && <button type="button" style={redondo} {...pulsa(-1)}>Bajar</button>}
    </div>
  );
}
