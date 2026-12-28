// ESTUDIO_V1 - navegador a medias: lo que toca la persona y lo que toca la IA pasa en la misma página.
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Camera, CornerDownLeft, Delete, Globe } from "lucide-react";
import { pantalla, porQue } from "../api";
import { Opciones, type Mesa } from "../piezas";

export default function Navegador({ p, d, e }: Mesa<"navegador">) {
  const [foto, setFoto] = useState(""), [url, setUrl] = useState(d.url), [texto, setTexto] = useState(""), [punto, setPunto] = useState<{ x: number; y: number } | null>(null), img = useRef<HTMLImageElement>(null), va = useRef(false), [fallo, setFallo] = useState("");
  useEffect(() => setUrl(d.url), [d.url]);
  const mira = useCallback(async () => { if (va.current || !d.sesion) return; va.current = true; try { const b = await pantalla(p.id), u = URL.createObjectURL(b); setFallo(""); setFoto((v) => { if (v) URL.revokeObjectURL(v); return u; }); } catch (x) { setFallo(porQue(x)); } finally { va.current = false; } }, [p.id, d.sesion]);
  useEffect(() => { if (!d.sesion) return; let fin = false, t: number; const late = async () => { if (document.visibilityState === "visible") await mira(); if (!fin) t = window.setTimeout(late, 1800); }; void late(); return () => { fin = true; window.clearTimeout(t); }; }, [mira, d.sesion]);
  const haz = (c: string, a: Record<string, unknown> = {}) => void e.mando(c, a).then(() => mira()), mio = d.manda !== "ia";
  return <div className="agest-mesa"><div className="agest-ver">
    <form className="agest-tira" onSubmit={(x) => { x.preventDefault(); if (url.trim()) haz("ir", { url: url.trim() }); }}><input type="text" inputMode="url" autoCapitalize="off" autoCorrect="off" aria-label="Dirección" placeholder="Escribe una web, por ejemplo wikipedia.org" value={url} onChange={(x) => setUrl(x.target.value)}/><button type="submit" data-main disabled={!mio || e.ocupado}>Ir</button></form>
    <div className="agest-pagina">{foto && !fallo ? <div style={{ position: "relative", display: "grid", maxHeight: "100%", minHeight: 0 }}><img ref={img} src={foto} alt={`Página: ${d.titulo}`} onClick={(x) => { const r = img.current!.getBoundingClientRect(); setPunto({ x: x.clientX - r.x, y: x.clientY - r.y }); window.setTimeout(() => setPunto(null), 500); if (mio) haz("clic", { x: Math.round((x.clientX - r.x) / r.width * 1279), y: Math.round((x.clientY - r.y) / r.height * 799) }); }}/>{punto && <i style={{ position: "absolute", left: punto.x - 12, top: punto.y - 12, width: 24, height: 24, borderRadius: "50%", border: "3px solid #7950c7", pointerEvents: "none" }}/>}</div> : <p className="agest-nota">{fallo || d.sesion ? fallo ? `${fallo} Toca Ir para abrirla.` : "Abriendo la página…" : <><Globe size={18}/> Este navegador es aparte: no tiene tus claves ni entra en tu red.</>}</p>}</div>
  </div><div className="agest-mandos">
    <form className="agest-tira" onSubmit={(x) => { x.preventDefault(); if (texto) { haz("escribir", { texto }); setTexto(""); } }}><input type="text" aria-label="Texto para escribir en la página" placeholder="Toca un campo y escribe aquí" value={texto} onChange={(x) => setTexto(x.target.value)}/><button type="submit" disabled={!texto || !mio}>Escribir</button></form>
    <div className="agest-botones"><button type="button" disabled={!mio} onClick={() => haz("tecla", { tecla: "Enter" })}><CornerDownLeft size={16}/>Intro</button><button type="button" disabled={!mio} aria-label="Borrar una letra" onClick={() => haz("tecla", { tecla: "Backspace" })}><Delete size={16}/></button><button type="button" disabled={!mio} aria-label="Bajar" onClick={() => haz("bajar", { y: 600 })}><ArrowDown size={16}/></button><button type="button" disabled={!mio} aria-label="Subir" onClick={() => haz("bajar", { y: -600 })}><ArrowUp size={16}/></button><button type="button" disabled={!d.sesion} onClick={() => haz("capturar")}><Camera size={16}/>Captura</button></div>
    <Opciones que="Conduce" valor={d.manda} hay={[["los-dos", "Los dos"], ["persona", "Yo"], ["ia", "La IA"]]} elige={(quien) => haz("mando", { quien })}/>
    <p className="agest-nota">{d.capturas.length ? `${d.capturas.length === 1 ? "1 captura" : `${d.capturas.length} capturas`} en la mediateca. ` : ""}No escribas contraseñas aquí: la IA ve la misma página que tú.</p>
  </div></div>;
}
