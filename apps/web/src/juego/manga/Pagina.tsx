// «Tu página»: se parte en viñetas, se le ponen los dibujos de Maya, los del cuaderno o los del aparato, y encima los bocadillos y los sonidos.
//
// TALLER_MANGA_V1 - la página vive en este aparato. Sale de aquí al descargarla o guardarla en Drive.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ImagePlus, Sparkles } from "lucide-react";
import { dicho, ELECCIONES, NOMBRE_GOLPE, PAGINAS, prompt, type Elegidas } from "../../../../../packages/domain/src/manga/taller";
import type { Creacion } from "../../api/chat-views";
import { leeDibujosManga } from "../../api/juego";
import { DibujoAcciones } from "../Copiar";
import { enBlob, encoge, guardaPagina, leeMisDibujos, leePagina, type MiDibujo } from "./guarda";
import { ALTO, ANCHO, cajaDe, enQue, pinta, VACIA, type Dentro, type Globo } from "./pinta";

interface Pagina { plantilla: string; dentro: Dentro[] }
const GLOBOS: [Globo, string][] = [["dice", "Habla"], ["grita", "Grita"], ["piensa", "Piensa"], ["narra", "Narra"]];
type Mueve = "foto" | "texto" | "sonido";
/** Se empieza con la frase y el sonido elegidos ya puestos en el giro. */
export function nueva(e: Elegidas, plantilla = e.pagina?.op ?? "cuatro"): Pagina {
  const sonido = dicho(e, "sonido"), frase = dicho(e, "frase").replace(/[«»]/g, "");
  return { plantilla, dentro: PAGINAS[plantilla]!.map((v) => v.golpe === "giro" ? { ...VACIA, texto: frase, sonido: sonido.startsWith("(") ? "" : sonido } : { ...VACIA }) };
}
const acota = (n: number) => Math.min(1, Math.max(0, n));

export default function TuPagina({ yo, elegidas, maya }: { yo: string; elegidas: Elegidas; maya: (texto: string) => void }) {
  const [p, setP] = useState<Pagina | null>(null), [cual, setCual] = useState(0), [mueve, setMueve] = useState<Mueve>("texto"), [mal, setMal] = useState(""), [lista, setLista] = useState<string | null>(null);
  const [deMaya, setDeMaya] = useState<Creacion[]>([]), [mios, setMios] = useState<MiDibujo[]>([]), [fotos, setFotos] = useState<(ImageBitmap | null)[]>([]);
  const lienzo = useRef<HTMLCanvasElement>(null), toca = useRef<{ id: number; x: number; y: number } | null>(null), turno = useRef(0);
  useEffect(() => {
    let vivo = true;
    leePagina<Pagina>(yo).catch(() => undefined).then((x) => { if (vivo) setP(x && PAGINAS[x.plantilla] ? x : nueva(elegidas)); });
    leeMisDibujos(yo).then((d) => { if (vivo) setMios(d); }, () => undefined); leeDibujosManga().then((d) => { if (vivo) setDeMaya(d); }, () => undefined);
    return () => { vivo = false; };
  }, [yo]); // eslint-disable-line react-hooks/exhaustive-deps
  // Se guarda un momento después de parar, no en cada letra; y también al irse.
  const pendiente = useRef<Pagina | null>(null);
  const suelta = () => { const x = pendiente.current; pendiente.current = null; if (x) guardaPagina(yo, x).catch(() => setMal("Este aparato no deja guardar la página. Descárgala antes de salir.")); };
  const cambia = (x: Pagina) => { setP(x); setLista(null); pendiente.current = x; };
  useEffect(() => { if (!pendiente.current) return; const t = setTimeout(suelta, 500); return () => clearTimeout(t); }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => suelta, []); // eslint-disable-line react-hooks/exhaustive-deps
  const vs = PAGINAS[p?.plantilla ?? "cuatro"]!, d = p?.dentro[cual] ?? VACIA, blobs = p?.dentro.map((x) => x.foto);
  useEffect(() => { if (!blobs) return; const n = ++turno.current; void Promise.all(blobs.map((b) => b ? createImageBitmap(b).catch(() => null) : null)).then((x) => { if (n === turno.current) setFotos(x); }); }, blobs ? [...blobs, ...Array(4 - blobs.length).fill(undefined)] : [undefined, undefined, undefined, undefined]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const c = lienzo.current?.getContext("2d"); if (c && p) pinta(c, vs, p.dentro, fotos, { marca: cual, ayuda: vs.map((v) => NOMBRE_GOLPE[v.golpe]) }); }, [p, fotos, cual, vs]);
  useEffect(() => () => { if (lista) URL.revokeObjectURL(lista); }, [lista]);
  const urls = useMemo(() => mios.map((m) => ({ ...m, url: URL.createObjectURL(m.foto) })), [mios]);
  useEffect(() => () => { for (const u of urls) URL.revokeObjectURL(u.url); }, [urls]);
  if (!p) return <p className="jg-suave" role="status">Un momento…</p>;

  const pon = (x: Partial<Dentro>) => cambia({ ...p, dentro: vs.map((_, i) => i === cual ? { ...d, ...x } : p.dentro[i] ?? VACIA) });
  const ponFoto = async (de: () => Promise<Blob>) => { setMal(""); const i = cual; try { const foto = await encoge(await de()); setP((v) => { if (!v) return v; const x = { ...v, dentro: v.dentro.map((q, k) => k === i ? { ...q, foto, zoom: 1, fx: .5, fy: .5 } : q) }; pendiente.current = x; return x; }); setLista(null); } catch { setMal("Esa imagen no se ha podido abrir."); } };
  const baja = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error("sin foto"); return r.blob(); };
  const empuja = (dx: number, dy: number) => { const c = cajaDe(vs[cual]!), x = dx / c.w, y = dy / c.h; if (mueve === "texto") pon({ tx: acota(d.tx + x), ty: acota(d.ty + y) }); else if (mueve === "sonido") pon({ sx: acota(d.sx + x), sy: acota(d.sy + y) }); else pon({ fx: acota(d.fx - x), fy: acota(d.fy - y) }); };
  const punto = (e: PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * ANCHO, y: (e.clientY - r.top) / r.height * ALTO }; };
  const pulsa = (e: PointerEvent<HTMLCanvasElement>) => { const { x, y } = punto(e), i = enQue(vs, x, y); if (i < 0) return; setCual(i); e.currentTarget.setPointerCapture(e.pointerId); toca.current = { id: e.pointerId, x, y }; };
  const arrastra = (e: PointerEvent<HTMLCanvasElement>) => { const t = toca.current; if (t?.id !== e.pointerId) return; const { x, y } = punto(e); if (Math.hypot(x - t.x, y - t.y) < 4) return; empuja(x - t.x, y - t.y); toca.current = { ...t, x, y }; };
  const teclas = (e: KeyboardEvent) => { const v = ({ ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] } as Record<string, [number, number]>)[e.key]; if (v) { e.preventDefault(); empuja(...v); } };
  const termina = async () => { const l = document.createElement("canvas"); l.width = ANCHO; l.height = ALTO; pinta(l.getContext("2d")!, vs, p.dentro, fotos); try { setLista(URL.createObjectURL(await enBlob(l))); setMal(""); } catch { setMal("No se ha podido hacer la imagen. Prueba otra vez."); } };
  const cambiaPlantilla = (id: string) => { const antes = PAGINAS[p.plantilla]!; cambia({ plantilla: id, dentro: PAGINAS[id]!.map((v) => { const i = antes.findIndex((x) => x.golpe === v.golpe); return i < 0 ? { ...VACIA } : p.dentro[i] ?? { ...VACIA }; }) }); setCual(0); };
  return (
    <div className="mg-pagina">
      <p className="jg-suave">Se lee de derecha a izquierda. Toca una viñeta para llenarla y arrastra para colocar las cosas.</p>
      <div className="jg-tipos" role="group" aria-label="Plantilla">{ELECCIONES.get("pagina")!.opciones.map((x) => <button key={x.id} type="button" aria-pressed={p.plantilla === x.id} onClick={() => { if (x.id !== p.plantilla) cambiaPlantilla(x.id); }}>{x.texto}</button>)}</div>
      <div className="mg-mesa">
        <canvas ref={lienzo} width={ANCHO} height={ALTO} tabIndex={0} aria-label={`Tu página. Viñeta ${cual + 1} de ${vs.length}: ${NOMBRE_GOLPE[vs[cual]!.golpe]}`} onPointerDown={pulsa} onPointerMove={arrastra} onPointerUp={() => { toca.current = null; }} onPointerCancel={() => { toca.current = null; }} onKeyDown={teclas} />
        <section className="mg-editor" aria-label={`Viñeta ${cual + 1}`}>
          <header><h2>Viñeta {cual + 1}: {NOMBRE_GOLPE[vs[cual]!.golpe]}</h2>{vs.length > 1 && <button type="button" className="jg-accion" onClick={() => setCual((cual + 1) % vs.length)}>Otra viñeta</button>}</header>
          <h3>El dibujo</h3>
          <div className="mg-fotos">
            <label className="mg-sube"><ImagePlus size={22} aria-hidden="true" /><span>Del aparato</span><input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void ponFoto(async () => f); }} /></label>
            <button type="button" className="mg-sube" onClick={() => maya(prompt(elegidas, vs[cual]!.golpe))}><Sparkles size={22} aria-hidden="true" /><span>Pedírselo a Maya</span></button>
            {deMaya.map((x) => <button key={x.id} type="button" aria-label="Poner este dibujo de Maya o Gonzo" onClick={() => void ponFoto(() => baja(x.url!))}><img src={x.url} alt="" loading="lazy" /></button>)}
            {urls.map((x) => <button key={x.id} type="button" aria-label="Poner este dibujo mío" onClick={() => void ponFoto(async () => x.foto)}><img src={x.url} alt="" /></button>)}
          </div>
          {d.foto && <label className="mg-zoom"><span>Acercar</span><input type="range" min={1} max={3} step={.05} value={d.zoom} onChange={(e) => pon({ zoom: Number(e.target.value) })} /></label>}
          {d.foto && <button type="button" className="jg-copia" onClick={() => { const { foto: _, ...resto } = d; cambia({ ...p, dentro: p.dentro.map((x, i) => i === cual ? resto : x) }); }}>Quitar el dibujo</button>}
          <h3>El bocadillo</h3>
          <input maxLength={90} value={d.texto} placeholder="Ocho palabras como mucho" aria-label="Texto del bocadillo" onChange={(e) => { setMueve("texto"); pon({ texto: e.target.value }); }} />
          <div className="mg-mandos" role="group" aria-label="Tipo de bocadillo">{GLOBOS.map(([id, t]) => <button key={id} type="button" aria-pressed={d.globo === id} onClick={() => pon({ globo: id })}>{t}</button>)}</div>
          {d.texto.trim().split(/\s+/).length > 12 && <p className="jg-suave">Eso ya es un discurso. Prueba a quitarle la mitad.</p>}
          <h3>El sonido</h3>
          <input maxLength={18} value={d.sonido} placeholder="¡KRAAASH!" aria-label="Sonido de la viñeta" onChange={(e) => { setMueve("sonido"); pon({ sonido: e.target.value }); }} />
          <h3>Al arrastrar, mueves</h3>
          <div className="mg-mandos" role="group" aria-label="Qué se mueve">{([["texto", "El bocadillo"], ["sonido", "El sonido"], ["foto", "El dibujo"]] as const).map(([id, t]) => <button key={id} type="button" aria-pressed={mueve === id} onClick={() => setMueve(id)}>{t}</button>)}</div>
        </section>
      </div>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      {lista ? <div className="mg-lista" role="status"><b>Tu página está lista</b><DibujoAcciones url={lista} nombre="Mi manga.png" /></div> : <button type="button" className="jg-boton" onClick={() => void termina()}>Terminar la página</button>}
      <p className="jg-suave">La página se guarda sola en este aparato. Para tenerla en otro sitio, termínala y guárdala en Drive.</p>
    </div>
  );
}
