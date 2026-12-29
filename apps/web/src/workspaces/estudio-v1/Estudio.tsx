// ESTUDIO_PORTADA_V1 - la puerta del Estudio Creativo: sus herramientas y lo último hecho. Se trabaja dentro de Agntia Code.
import { useEffect, useState } from "react";
import { AudioLines, Box, Compass, Image, Music, Network, Palette, PanelsTopLeft, PersonStanding, ScrollText, Sparkles, StickyNote } from "lucide-react";
import { HERRAMIENTAS, type HerramientaId, type VistaEstudio } from "../../../../../packages/domain/src/estudio/tipos";
import { useAppBridge } from "../../lib/app-bridge";
import { crea, porQue, vista } from "../code-v1/estudio/api";
import { dejaAbierto } from "../code-v1/estudio/useEstudio";
import { Cabecera, Pantalla } from "../piel-v1/Piel";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";

const ICONOS: Record<HerramientaId, typeof Box> = { navegador: Compass, motion: Sparkles, escena: Box, personaje: PersonStanding, imagen: Image, musica: Music, web: PanelsTopLeft, guion: ScrollText, pizarra: StickyNote, sonido: AudioLines, marca: Palette, nodos: Network };
const HERRAMIENTA = new Map(HERRAMIENTAS.map((h) => [h.id, h]));
export default function Estudio() {
  const bridge = useAppBridge(), [v, setV] = useState<VistaEstudio | null>(null), [bad, setBad] = useState(""), [again, setAgain] = useState(0), [busy, setBusy] = useState<HerramientaId | null>(null);
  useEffect(() => {
    let active = true; setBad("");
    vista().then((r) => { if (!active) return; if (r.enabled) setV(r as VistaEstudio); else setBad("El Estudio está apagado."); }, (e: unknown) => { if (active) setBad(porQue(e)); });
    return () => { active = false; };
  }, [again]);
  const enter = (project: string | null) => { dejaAbierto(project); bridge?.open("codigo"); };
  /** La primera vez crea un proyecto vacío; si ya hay uno de esa herramienta, sigue con el último. */
  const start = async (h: HerramientaId) => {
    const last = v?.proyectos.filter((p) => p.herramienta === h).sort((a, b) => b.cambiado.localeCompare(a.cambiado))[0];
    if (last) { enter(last.id); return; }
    setBusy(h); setBad("");
    try { enter((await crea(h, `${HERRAMIENTA.get(h)!.nombre} 1`)).id); } catch (e) { setBad(porQue(e)); } finally { setBusy(null); }
  };
  const recent = [...(v?.proyectos ?? [])].sort((a, b) => b.cambiado.localeCompare(a.cambiado)).slice(0, 6);
  return (
    <Pantalla className="es-root cu-wide">
      <Cabecera title="Estudio" star onBack={() => bridge?.go("apps")} action={null} />
      <div className="es-body">
        {bad && (v ? <p className="pz-error" role="alert">{bad}</p> : <div className="pz-empty"><p role="alert">{bad}</p><button type="button" className="pz-second" onClick={() => setAgain((n) => n + 1)}>Probar otra vez</button></div>)}
        {!v && !bad && <p className="pz-quiet" role="status">Abriendo…</p>}
        {v && <>
          {recent.length > 0 && <><h2 className="cu-title">Sigue donde lo dejaste</h2>{recent.map((p) => { const I = ICONOS[p.herramienta]; return <div className="es-row" key={p.id}><button type="button" onClick={() => enter(p.id)}><span className="es-icon"><I size={20} /></span><span><b>{p.nombre}</b><small>{HERRAMIENTA.get(p.herramienta)?.nombre} · {new Date(p.cambiado).toLocaleDateString("es-ES", { day: "numeric", month: "long" })}</small></span></button></div>; })}</>}
          <h2 className="cu-title">Crea algo</h2>
          <div className="cu-cards">{HERRAMIENTAS.map((h) => { const I = ICONOS[h.id], off = h.id === "navegador" && !v.puede.navegador; return (
            <button key={h.id} type="button" className="cu-card" disabled={off || busy !== null} aria-busy={busy === h.id} onClick={() => void start(h.id)}><span className="es-icon"><I size={22} /></span><b>{h.nombre}</b><small>{busy === h.id ? "Abriendo…" : h.que}</small>{off && <span className="cu-tag" data-warn>En preparación</span>}</button>); })}</div>
        </>}
      </div>
    </Pantalla>
  );
}
