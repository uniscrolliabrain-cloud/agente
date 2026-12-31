// PATRIMONIO_V1 - lo que se repite: cabecera, dibujo de cada archivo, su tarjeta, sus opciones y las pestañas.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { txt } from "../../i18n";
import { ArrowLeft, BadgeCheck, Blend, Box, Download, ExternalLink, FolderOpen, Image as ImageIcon, MoreVertical, Music, Play, ShieldCheck } from "lucide-react";
import { openItem } from "../../api/espacio";
import { COLLECTIONS } from "../../api/mediateca";
import { BrandMark } from "../../components/BrandMark";
import { useAppBridge } from "../../lib/app-bridge";
import { useBrand } from "../../lib/company-brand";
import { sizeOf } from "../drive-v1/modelo";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import Permisos from "../permisos-v1/Permisos";
import EditarFicha from "./EditarFicha";
import { claveDe, diaLargo, extension, type Pieza } from "./modelo";

export function Cabeza({ titulo, grande, onBack, children }: { titulo: string; grande?: boolean; onBack: () => void; children?: ReactNode }) {
  const empresa = useBrand()?.brand?.name ?? "AgntiaPro";
  return (
    <header className="pt-head" data-grande={grande || undefined}>
      <button type="button" className="pz-round" onClick={onBack} aria-label={txt("Volver")}><ArrowLeft size={21} /></button>
      <div><p className="pt-over">{txt("Workspace")}{" "}<b>{empresa}</b></p><h1>{titulo}</h1></div>
      {children}
    </header>
  );
}
/** Pestañas de una fila: subrayado morado y punto dorado en la abierta. */
export function Pestanas<T extends string>({ nombre, todas, abierta, onAbrir }: { nombre: string; todas: readonly (readonly [T, string])[]; abierta: T | null; onAbrir: (t: T) => void }) {
  const fila = useRef<HTMLElement>(null);
  useEffect(() => { const n = fila.current, b = n?.querySelector<HTMLElement>("[aria-current]"); if (n && b) n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; }, [abierta]);
  return <nav className="pt-tabs" aria-label={nombre} ref={fila}>{todas.map(([id, t]) => <button key={id} type="button" aria-current={abierta === id ? "page" : undefined} onClick={() => onAbrir(id)}>{t}</button>)}</nav>;
}
const LIGERA = 3 * 1024 * 1024;
/** Las fotos ligeras se ven; lo demás lleva la hoja de la marca. Las de Drive se piden cuando asoman. */
export function Dibujo({ pieza }: { pieza: Pieza }) {
  const caja = useRef<HTMLSpanElement>(null), [url, setUrl] = useState(pieza.url), [mala, setMala] = useState(false), foto = pieza.tipo === "imagenes" && !/svg|heic/.test(pieza.mime) && (pieza.bytes ?? 0) <= LIGERA;
  const { id, de, origen } = pieza;
  useEffect(() => {
    setUrl(pieza.url); setMala(false);
    if (!foto || origen !== "drive" || !caja.current) return;
    const c = new AbortController(), ojo = new IntersectionObserver((e) => { if (!e.some((x) => x.isIntersecting)) return; ojo.disconnect(); openItem({ id, de }, c.signal).then((n) => setUrl(n.enlace ?? null), () => undefined); }, { rootMargin: "160px" });
    ojo.observe(caja.current);
    return () => { ojo.disconnect(); c.abort(); };
  }, [id, de, origen, foto, pieza.url]);
  if (foto && url && !mala) return <span className="pt-foto" ref={caja}><img src={url} alt="" loading="lazy" onError={() => setMala(true)} /></span>;
  const Sello = pieza.es3d ? Box : pieza.tipo === "videos" ? Play : pieza.tipo === "audio" ? Music : pieza.tipo === "imagenes" ? ImageIcon : null;
  return <span className="pt-hoja" data-clara={pieza.tipo !== "documentos" || undefined} ref={caja} aria-hidden="true"><BrandMark size={30} casa />{Sello ? <i><Sello size={15} strokeWidth={2} /></i> : <em>{extension(pieza.nombre) || txt("doc")}</em>}</span>;
}
export const medida = (p: Pieza) => p.bytes === null ? "Documento" : sizeOf(p.bytes);
export function Tarjeta({ pieza, onAbrir }: { pieza: Pieza; onAbrir: (p: Pieza) => void }) {
  return <button type="button" className="pt-card" onClick={() => onAbrir(pieza)}><Dibujo pieza={pieza} /><span><b>{pieza.nombre}</b><small><span>{medida(pieza)}</span><span>{diaLargo(pieza.at)}</span></small></span><MoreVertical size={19} aria-hidden="true" /></button>;
}
export function Ficha({ pieza, onClose, onTaller }: { pieza: Pieza; onClose: () => void; onTaller: (p: Pieza) => void }) {
  const bridge = useAppBridge(), [url, setUrl] = useState(pieza.url), [bad, setBad] = useState(""), [otra, setOtra] = useState<"ficha" | "permisos" | null>(null);
  const propio = pieza.origen === "drive" && !pieza.de;
  useEffect(() => { if (pieza.origen !== "drive" || pieza.bytes === null) return; const c = new AbortController(); openItem(pieza, c.signal).then((n) => setUrl(n.enlace ?? null), (e) => { if (!c.signal.aborted) setBad(said(e)); }); return () => c.abort(); }, [pieza]);
  const grupo = COLLECTIONS.find((c) => c.id === pieza.coleccion)?.label;
  if (otra === "ficha") return <EditarFicha pieza={pieza} onClose={() => setOtra(null)} />;
  if (otra === "permisos") return <Permisos en={claveDe(pieza)} titulo={pieza.nombre} onClose={() => setOtra(null)} />;
  return (
    <Hoja title={pieza.nombre} onClose={onClose}>
      {url && pieza.tipo === "imagenes" && !/svg/.test(pieza.mime) && <img className="pt-ver" src={url} alt={pieza.nombre} />}
      {url && pieza.tipo === "videos" && <video className="pt-ver" src={url} controls playsInline preload="metadata" />}
      {url && pieza.tipo === "audio" && <audio src={url} controls />}
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      <dl className="pt-datos">
        <div><dt>{txt("Tamaño")}</dt><dd>{medida(pieza)}</dd></div>
        <div><dt>{txt("Guardado")}</dt><dd>{diaLargo(pieza.creada)}</dd></div>
        <div><dt>{txt("Último cambio")}</dt><dd>{diaLargo(pieza.at)}</dd></div>
        <div><dt>{txt("Está en")}</dt><dd>{pieza.origen === "empresa" ? `Conocimiento${grupo ? ` · ${grupo}` : ""}` : propio ? txt("Tu Drive") : txt("Drive de otra persona")}</dd></div>
        {pieza.etiquetas.length > 0 && <div><dt>{txt("Etiquetas")}</dt><dd>{pieza.etiquetas.join(", ")}</dd></div>}
      </dl>
      <div className="es-menu">
        {!pieza.de && <button type="button" onClick={() => setOtra("ficha")}><BadgeCheck size={20} />{txt("Ficha")}</button>}
        <button type="button" onClick={() => setOtra("permisos")}><ShieldCheck size={20} />{txt("Permisos de los agentes")}</button>
        {pieza.tipo === "documentos" && <button type="button" onClick={() => { onClose(); onTaller(pieza); }}><Blend size={20} />{txt("Siete versiones")}</button>}
        {propio && <button type="button" onClick={() => { onClose(); bridge?.go("drive", pieza.id); }}><FolderOpen size={20} />{txt("Abrir en Drive")}</button>}
        {pieza.origen === "empresa" && <button type="button" onClick={() => { onClose(); bridge?.go("memory"); }}><FolderOpen size={20} />{txt("Ir a Conocimiento")}</button>}
        {url && pieza.origen === "empresa" && <a href={url} target="_blank" rel="noreferrer"><ExternalLink size={20} />{txt("Abrir")}</a>}
        {url && pieza.origen === "drive" && <a href={`${url}&descargar=1`} download={pieza.nombre}><Download size={20} />{txt("Descargar")}</a>}
      </div>
    </Hoja>
  );
}
