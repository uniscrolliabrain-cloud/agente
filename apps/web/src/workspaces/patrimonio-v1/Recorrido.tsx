// TALLER_V1 - el flujo como un plano de metro: siete líneas salen del original, pasan por sus SOP y por JEV, y solo llegan las que dan la nota.
import { useState, type CSSProperties } from "react";
import { txt } from "../../i18n";
import { Check, Minus, Plus } from "lucide-react";
import { guardarFlujo, type Tanda } from "../../api/tandas";
import { BrandMark } from "../../components/BrandMark";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { Cara } from "./Cara";
import { enNota, pasa, quien } from "./taller";

const ANCHO = 350, Y = { original: 26, cara: 116, sop: 186, jev: 262, montaje: 366, kernel: 432, main: 498 };
export default function Recorrido({ tanda, onGuardado }: { tanda: Tanda; onGuardado: (t: Tanda) => void }) {
  const [flujo, setFlujo] = useState(tanda.flujo), [abierto, setAbierto] = useState(""), [bad, setBad] = useState(""), [ocupado, setOcupado] = useState(false);
  const n = tanda.versiones.length, x = (i: number) => n < 2 ? ANCHO / 2 : 26 + i * (ANCHO - 52) / (n - 1), medio = ANCHO / 2, pasan = tanda.versiones.filter((v) => pasa(v, flujo.minima)).length, cambiado = JSON.stringify(flujo) !== JSON.stringify(tanda.flujo), puede = tanda.puede.cambiarFlujo;
  const guarda = async () => { setOcupado(true); setBad(""); try { onGuardado(await guardarFlujo(tanda, flujo)); } catch (e) { setBad(said(e)); setOcupado(false); } };
  const alterna = (id: string) => setFlujo((f) => { const suyos = f.sops[abierto] ?? []; return { ...f, sops: { ...f.sops, [abierto]: suyos.includes(id) ? suyos.filter((s) => s !== id) : [...suyos, id] } }; });
  return <>
    <section className="tl-mando">
      <label><span>{txt("Nota mínima")}<b>{enNota(flujo.minima)}</b></span><input type="range" min={5} max={10} step={.1} value={flujo.minima} disabled={!puede} aria-valuetext={enNota(flujo.minima)} style={{ "--v": `${(flujo.minima - 5) / 5 * 100}%` } as CSSProperties} onChange={(e) => setFlujo({ ...flujo, minima: Number(e.target.value) })} /></label>
      <p role="status">{pasan === n ? txt("Llegan todas") : pasan === 0 ? txt("No llega ninguna") : pasan === 1 ? txt("Llega una") : txt("Llegan {pasan} de {n}", { pasan, n })}</p>
    </section>
    <div className="tl-plano">
      <svg viewBox={`0 0 ${ANCHO} 526`} aria-hidden="true">
        {tanda.versiones.map((v, i) => { const vale = pasa(v, flujo.minima), cx = x(i), c = quien(v.agente).color; return <g key={v.agente} style={{ "--c": c } as CSSProperties}>
          <path className="tl-linea" d={`M${medio} ${Y.original}C${medio} ${Y.original + 48} ${cx} ${Y.original + 34} ${cx} ${Y.cara}V${Y.jev}`} />
          <path className="tl-linea" data-corta={!vale || undefined} d={vale ? `M${cx} ${Y.jev}C${cx} ${Y.jev + 62} ${medio} ${Y.montaje - 54} ${medio} ${Y.montaje}` : `M${cx} ${Y.jev}v34`} />
          {(flujo.sops[v.agente] ?? []).slice(0, 3).map((s, k) => <circle key={s} className="tl-parada" cx={cx} cy={Y.sop - 8 + k * 12} r="4.5" />)}
          <circle className="tl-jev" data-no={!vale || undefined} cx={cx} cy={Y.jev} r="9" />{!vale && <path className="tl-tope" d={`M${cx - 8} ${Y.jev + 36}h16`} />}
        </g>; })}
        <path className="tl-tronco" data-off={!pasan || undefined} d={`M${medio} ${Y.montaje}V${Y.main}`} />
        {[Y.original, Y.montaje, Y.kernel].map((y) => <circle key={y} className="tl-estacion" cx={medio} cy={y} r="10" />)}
      </svg>
      <span className="tl-rotulo" style={{ top: Y.original }}><b>{txt("Original")}</b></span>
      <span className="tl-rotulo" style={{ top: Y.montaje }}><b>{txt("Montaje")}</b>{txt("Eliges tú")}</span><span className="tl-rotulo" style={{ top: Y.kernel }}><b>{txt("Kernel")}</b>{txt("Comprueba y firma")}</span><span className="tl-rotulo" style={{ top: Y.main }}><b>{txt("main")}</b>{txt("Versión buena")}</span>
      <span className="tl-llegada" style={{ top: Y.main }}><BrandMark size={26} casa /></span>
      {tanda.versiones.map((v, i) => <button key={v.agente} type="button" className="tl-tren" style={{ left: `${x(i) / ANCHO * 100}%`, top: Y.cara }} aria-label={txt("SOP de {nombre}", { nombre: quien(v.agente).nombre })} onClick={() => setAbierto(v.agente)}><Cara id={v.agente} size={38} /></button>)}
      {tanda.versiones.map((v, i) => <span key={v.agente} className="tl-marca" data-no={!pasa(v, flujo.minima) || undefined} style={{ left: `${x(i) / ANCHO * 100}%`, top: Y.jev - 30 }}>{enNota(v.nota)}</span>)}
    </div>
    <p className="pz-quiet">{txt("Toca a un agente para elegir sus SOP: son los puntos de su línea. El círculo grande es la nota de JEV.")}</p>
    <div className="tl-vueltas"><span><b>{txt("Si no llega, repite")}</b><small>{flujo.vueltas === 0 ? txt("No repite") : flujo.vueltas === 1 ? txt("Una vez más") : txt("Hasta {n} veces más", { n: flujo.vueltas })}{txt(". Cada vez gasta.")}</small></span><button type="button" className="pz-round" aria-label={txt("Menos")} disabled={!puede || flujo.vueltas <= 0} onClick={() => setFlujo({ ...flujo, vueltas: flujo.vueltas - 1 })}><Minus size={18} /></button><strong>{flujo.vueltas}</strong><button type="button" className="pz-round" aria-label={txt("Más")} disabled={!puede || flujo.vueltas >= 3} onClick={() => setFlujo({ ...flujo, vueltas: flujo.vueltas + 1 })}><Plus size={18} /></button></div>
    {bad && <p className="pz-error" role="alert">{bad}</p>}
    {puede && <button type="button" className="pt-oro" disabled={!cambiado || ocupado} onClick={() => void guarda()}>{ocupado ? txt("Guardando…") : cambiado ? txt("Guardar el flujo") : txt("Flujo guardado")}</button>}
    {abierto && <Hoja title={txt("SOP de {nombre}", { nombre: quien(abierto).nombre })} onClose={() => setAbierto("")}><div className="es-menu">{tanda.sops.map((s) => { const on = (flujo.sops[abierto] ?? []).includes(s.id); return <button key={s.id} type="button" role="checkbox" aria-checked={on} disabled={!puede} onClick={() => alterna(s.id)}><span className="tl-check" data-on={on || undefined}>{on && <Check size={16} />}</span>{s.nombre}</button>; })}</div>{!tanda.sops.length && <p className="pz-quiet">{txt("La empresa aún no tiene SOP.")}</p>}</Hoja>}
  </>;
}
