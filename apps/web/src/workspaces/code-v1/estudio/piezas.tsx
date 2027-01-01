// ESTUDIO_V1 - piezas que comparten las doce mesas: campos, reglas, colores, lienzo y elegir archivo.
import { txt, txtDato } from "../../../i18n";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Box, FileCode2, Film, Image, LoaderCircle, Music, Upload, X } from "lucide-react";
import type { Fotos, Lienzo as Pincel } from "../../../../../../packages/domain/src/estudio/pinta";
import type { Capacidades, Medio, Proyecto, TipoMedio } from "../../../../../../packages/domain/src/estudio/tipos";
import { centimos } from "./nombres";
import { IMAGENES_IA, type ModeloImagen } from "../../../../../../packages/domain/src/estudio/ia";
import { baja } from "./api";
import type { EstudioVivo } from "./useEstudio";

/** Lo que recibe cada mesa. */
export interface Mesa<H extends Proyecto["herramienta"]> { p: Proyecto<H>; d: Proyecto<H>["datos"]; e: EstudioVivo; puede: Capacidades }

/** Botón de una función que este servidor aún no tiene: se ve y se dice, no finge. `va`: ya está en ello, no se pide dos veces. */
export function Accion({ si, va, onClick, children, main }: { si: boolean; va?: boolean; onClick: () => void; children: ReactNode; main?: boolean }) {
  return <button type="button" data-main={main && si || undefined} disabled={!si || va} onClick={onClick}>{children}{!si && <small>{txt("En preparación")}</small>}</button>;
}
/** Con qué se dibuja. Se queda puesto el último que se eligió. */
export function useDibujante() { const [m, setM] = useState<ModeloImagen>(() => { try { return IMAGENES_IA.find((x) => x.id === localStorage.getItem("agntia_dibuja"))?.id ?? IMAGENES_IA[0]!.id; } catch { return IMAGENES_IA[0]!.id; } }); return [m, (v: ModeloImagen) => { setM(v); try { localStorage.setItem("agntia_dibuja", v); } catch { /* sin guardar */ } }] as const; }
export function Dibujante({ valor, elige }: { valor: ModeloImagen; elige: (m: ModeloImagen) => void }) {
  return <><Opciones que={txt("Dibuja")} valor={valor} hay={IMAGENES_IA.map((m) => [m.id, m.nombre] as const)} elige={elige}/><p className="agest-nota">{txt("Cuesta unos")}{" "}{centimos(IMAGENES_IA.find((m) => m.id === valor)!.precio)}{" "}{txt("cada imagen.")}</p></>;
}
export function Campo({ que, valor, guarda, largo = 200, area, pista, lista }: { que: string; valor: string; guarda: (v: string) => void; largo?: number; area?: number; pista?: string; lista?: boolean }) {
  const [v, setV] = useState(valor), dentro = useRef(false); useEffect(() => { if (!dentro.current) setV(valor); }, [valor]);
  const sale = () => { dentro.current = false; if (v !== valor) guarda(v); }, comun = { value: v, maxLength: largo, placeholder: pista, onFocus: () => { dentro.current = true; }, onBlur: sale };
  return <label className="agest-campo" data-lista={lista || undefined}><span>{que}</span>{area ? <textarea {...comun} rows={area} onChange={(x) => setV(x.target.value)}/> : <input {...comun} onChange={(x) => setV(x.target.value)} onKeyDown={(x) => { if (x.key === "Enter") x.currentTarget.blur(); }}/>}</label>;
}
/** Regla con el número al lado. Mientras se arrastra solo se ve; al soltar se guarda. */
export function Regla({ que, valor, min, max, paso = 1, une = "", previo, guarda }: { que: string; valor: number; min: number; max: number; paso?: number; une?: string; previo?: (v: number) => void; guarda: (v: number) => void }) {
  const [v, setV] = useState<number | null>(null), va = v ?? valor, ultimo = useRef(valor); useEffect(() => { setV(null); }, [valor]);
  const suelta = () => { if (v !== null && ultimo.current !== valor) guarda(ultimo.current); };
  return <label className="agest-regla"><span>{que}<b>{Math.round(va * 100) / 100}{une}</b></span><input type="range" min={min} max={max} step={paso} value={va} onChange={(x) => { const n = Number(x.target.value); ultimo.current = n; setV(n); previo?.(n); }} onPointerUp={suelta} onKeyUp={suelta}/></label>;
}
export function Opciones<T extends string>({ que, valor, hay, elige }: { que: string; valor: T; hay: readonly (readonly [T, string])[]; elige: (v: T) => void }) {
  return <div className="agest-opciones" role="group" aria-label={que}><span>{que}</span>{hay.map(([k, t]) => <button key={k} type="button" aria-pressed={valor === k} onClick={() => { if (k !== valor) elige(k); }}>{t}</button>)}</div>;
}
const SUELTOS = ["#ffffff", "#21182c", "#7950c7", "#ffd166", "#e4572e", "#2a9d8f"];
export function Colores({ que, valor, e, elige }: { que: string; valor: string | null; e: EstudioVivo; elige: (hex: string) => void }) {
  const marca = e.vista?.marca?.colores ?? [], todos = [...marca.map((c) => c.hex), ...SUELTOS.filter((c) => !marca.some((m) => m.hex.toLowerCase() === c))].slice(0, 8), [libre, setLibre] = useState(valor ?? "#7950c7"); useEffect(() => { if (valor) setLibre(valor); }, [valor]);
  return <div className="agest-colores" role="group" aria-label={que}><span>{que}{marca.length > 0 && <small>{txt("los primeros, de tu marca")}</small>}</span><div>{todos.map((c) => <button key={c} type="button" aria-label={txt("Color {c}", { c })} aria-pressed={valor?.toLowerCase() === c.toLowerCase()} style={{ background: c }} onClick={() => elige(c)}/>)}
    <input type="color" aria-label={txt("Otro color para {que}", { que })} value={libre} onChange={(x) => setLibre(x.target.value)} onBlur={() => { if (libre !== valor) elige(libre); }}/></div></div>;
}
const ICONO = { imagen: Image, video: Film, sonido: Music, modelo: Box, pagina: FileCode2, otro: FileCode2 };
export function Mini({ m }: { m: Medio }) {
  const [url, setUrl] = useState(""), ver = useRef<HTMLSpanElement>(null), Icono = ICONO[m.tipo];
  useEffect(() => {
    if (m.tipo !== "imagen" || !ver.current) return; let hecha = "", fin = false;
    const mira = new IntersectionObserver(([x]) => { if (!x?.isIntersecting) return; mira.disconnect(); void baja(m.id).then((b) => { if (!fin) setUrl(hecha = URL.createObjectURL(b)); }, () => undefined); });
    mira.observe(ver.current); return () => { fin = true; mira.disconnect(); if (hecha) URL.revokeObjectURL(hecha); };
  }, [m.id, m.tipo]);
  return <span ref={ver} className="agest-mini">{url ? <img src={url} alt=""/> : <Icono size={20}/>}</span>;
}
const ACEPTA: Record<TipoMedio, string> = { imagen: "image/png,image/jpeg,image/webp", sonido: "audio/*", modelo: ".glb,model/gltf-binary", video: "video/mp4,video/webm", pagina: "", otro: "" };
export const LICENCIAS = ["Mío", "CC0", "CC BY 4.0", "Con permiso del autor", "Sin indicar"];
export function Subir({ tipo, e, listo }: { tipo?: TipoMedio; e: EstudioVivo; listo?: (m: Medio) => void }) {
  const [lic, setLic] = useState(LICENCIAS[0]!), entra = useRef<HTMLInputElement>(null), [va, setVa] = useState(false);
  return <div className="agest-subir"><input ref={entra} type="file" hidden accept={tipo ? ACEPTA[tipo] : Object.values(ACEPTA).filter(Boolean).join(",")} onChange={(x) => { const f = x.target.files?.[0]; x.target.value = ""; if (!f) return; setVa(true); void e.sube(f, f.name, lic).then((m) => { setVa(false); if (m) listo?.(m); }); }}/>
    <button type="button" data-main disabled={va} onClick={() => entra.current?.click()}>{va ? <LoaderCircle size={16} className="agvid-spin"/> : <Upload size={16}/>}{va ? txt("Subiendo") : txt("Subir archivo")}</button>
    <label><span>{txt("¿De quién es?")}</span><select value={lic} onChange={(x) => setLic(x.target.value)}>{LICENCIAS.map((l) => <option key={l} value={l}>{txtDato(l)}</option>)}</select></label></div>;
}
export function Elegir({ tipo, e, elige, cierra }: { tipo: TipoMedio; e: EstudioVivo; elige: (m: Medio) => void; cierra: () => void }) {
  const hay = e.vista?.medios.filter((m) => m.tipo === tipo) ?? [];
  return <div className="agest-hoja" role="dialog" aria-label={txt("Elegir archivo")}><header><b>{txt("Elige de la mediateca")}</b><button type="button" aria-label={txt("Cerrar")} onClick={cierra}><X size={18}/></button></header><Subir tipo={tipo} e={e} listo={(m) => { if (m.tipo === tipo) elige(m); }}/>
    {hay.length ? <div className="agest-rejilla">{hay.map((m) => <button key={m.id} type="button" onClick={() => elige(m)}><Mini m={m}/><span>{m.nombre}</span></button>)}</div> : <p className="agest-nota">{txt("Todavía no hay ninguno. Sube el primero.")}</p>}</div>;
}
/** Fotos listas para pintar. */
export function useFotos(ids: (string | null | undefined)[]): Fotos {
  const clave = [...new Set(ids.filter(Boolean))].sort().join(","), [hay, setHay] = useState<Record<string, HTMLImageElement>>({});
  useEffect(() => { let fin = false; for (const id of clave ? clave.split(",") : []) void baja(id).then((b) => { const url = URL.createObjectURL(b), i = new window.Image(); i.onload = () => { if (!fin) setHay((v) => ({ ...v, [id]: i })); URL.revokeObjectURL(url); }; i.onerror = () => URL.revokeObjectURL(url); i.src = url; }, () => undefined); return () => { fin = true; }; }, [clave]);
  return useMemo(() => (id: string) => hay[id], [hay]);
}
/** Lienzo que cabe en su hueco. `pinta` dibuja en medidas del proyecto. */
export function Lienzo({ ancho, alto, pinta, etiqueta, children, cuadros }: { ancho: number; alto: number; pinta: (l: Pincel) => void; etiqueta: string; children?: (k: number) => ReactNode; cuadros?: string }) {
  const caja = useRef<HTMLDivElement>(null), tela = useRef<HTMLCanvasElement>(null), [hueco, setHueco] = useState({ w: 0, h: 0 }), [letra, setLetra] = useState(0);
  useEffect(() => { if (!caja.current) return; const o = new ResizeObserver(([x]) => { if (x) setHueco({ w: x.contentRect.width, h: x.contentRect.height }); }); o.observe(caja.current); return () => o.disconnect(); }, []);
  useEffect(() => { void Promise.all([document.fonts.load('800 20px "Manrope"'), document.fonts.load('500 20px "Fraunces"')]).then(() => setLetra(1), () => undefined); }, []);
  const k = Math.min(hueco.w / ancho, hueco.h / alto) || 0;
  useEffect(() => { const c = tela.current, l = c?.getContext("2d"); if (!c || !l || !k) return; const r = Math.min(2, window.devicePixelRatio || 1), W = Math.max(1, Math.round(ancho * k * r)), H = Math.max(1, Math.round(alto * k * r)); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } l.setTransform(k * r, 0, 0, k * r, 0, 0); pinta(l as unknown as Pincel); }, [ancho, alto, k, pinta, letra, cuadros]);
  return <div ref={caja} className="agest-lienzo"><div style={{ width: ancho * k, height: alto * k }}><canvas ref={tela} role="img" aria-label={etiqueta} style={{ width: "100%", height: "100%" }}/>{k > 0 && children?.(k)}</div></div>;
}
/** Arrastrar con el dedo: da lo movido desde el principio y avisa al soltar. */
export function arrastra(ev: React.PointerEvent, mueve: (dx: number, dy: number) => void, suelta: (dx: number, dy: number, movido: boolean) => void) {
  ev.stopPropagation(); const el = ev.currentTarget as HTMLElement, x = ev.clientX, y = ev.clientY; let movido = false; el.setPointerCapture(ev.pointerId);
  const va = (m: PointerEvent) => { const dx = m.clientX - x, dy = m.clientY - y; if (!movido && Math.hypot(dx, dy) < 5) return; movido = true; mueve(dx, dy); };
  const fin = (m: PointerEvent) => { el.removeEventListener("pointermove", va); el.removeEventListener("pointerup", fin); el.removeEventListener("pointercancel", fin); suelta(m.clientX - x, m.clientY - y, movido && m.type === "pointerup"); };
  el.addEventListener("pointermove", va); el.addEventListener("pointerup", fin); el.addEventListener("pointercancel", fin);
}
