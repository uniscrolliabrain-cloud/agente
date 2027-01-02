// «Tu página»: se parte en viñetas, se le ponen los dibujos de Maya, los del cuaderno o los del aparato, y encima los bocadillos y los sonidos.
//
// TALLER_MANGA_V1 - la página vive en este aparato. Sale de aquí al descargarla o guardarla en Drive.
import { txt } from "../../i18n";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ImagePlus, Sparkles } from "lucide-react";
import { ELECCIONES, NOMBRE_GOLPE, PAGINAS, prompt, type Elegidas } from "../../../../../packages/domain/src/manga/taller";
import type { Creacion } from "../../api/chat-views";
import { leeDibujosManga } from "../../api/juego";
import { DibujoAcciones } from "../Copiar";
import { dicho as enSuIdioma } from "../textos";
import { enBlob, encoge, guardaPagina, leeMisDibujos, leePagina, type MiDibujo } from "./guarda";
import { ALTO, ANCHO, cajaDe, enQue, nueva, pinta, VACIA, type Dentro, type Globo, type Pagina } from "./pinta";

const GLOBOS: [Globo, string][] = [["dice", txt("Habla", undefined, "juego")], ["grita", txt("Grita", undefined, "juego")], ["piensa", txt("Piensa", undefined, "juego")], ["narra", txt("Narra", undefined, "juego")]];
type Mueve = "foto" | "texto" | "sonido";
const acota = (n: number) => Math.min(1, Math.max(0, n));

export default function TuPagina({ yo, elegidas, maya, vineta = null, usada }: { vineta?: Blob | null; usada?: () => void; yo: string; elegidas: Elegidas; maya: (texto: string) => void }) {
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
  const suelta = () => { const x = pendiente.current; pendiente.current = null; if (x) guardaPagina(yo, x).catch(() => setMal(txt("Este aparato no deja guardar la página. Descárgala antes de salir.", undefined, "juego"))); };
  const cambia = (x: Pagina) => { setP(x); setLista(null); pendiente.current = x; };
  useEffect(() => { if (!pendiente.current) return; const t = setTimeout(suelta, 500); return () => clearTimeout(t); }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => suelta, []); // eslint-disable-line react-hooks/exhaustive-deps
  const vs = PAGINAS[p?.plantilla ?? "cuatro"]!, d = p?.dentro[cual] ?? VACIA, blobs = p?.dentro.map((x) => x.foto);
  useEffect(() => { if (!blobs) return; const n = ++turno.current; void Promise.all(blobs.map((b) => b ? createImageBitmap(b).catch(() => null) : null)).then((x) => { if (n === turno.current) setFotos(x); }); }, blobs ? [...blobs, ...Array(4 - blobs.length).fill(undefined)] : [undefined, undefined, undefined, undefined]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const c = lienzo.current?.getContext("2d"); if (c && p) pinta(c, vs, p.dentro, fotos, { marca: cual, ayuda: vs.map((v) => enSuIdioma(NOMBRE_GOLPE[v.golpe])) }); }, [p, fotos, cual, vs]);
  // GALERIA_JUEGO_V1 - la que viene de la galería va a la primera viñeta vacía. Si están todas llenas, no pisa ninguna: se queda en «mis dibujos».
  const poniendo = useRef(false), hayPagina = Boolean(p);
  useEffect(() => {
    if (!vineta || !p || poniendo.current) return; poniendo.current = true;
    const libre = vs.findIndex((_, i) => !p.dentro[i]?.foto);
    void encoge(vineta).then(async (foto) => {
      if (libre >= 0) { setCual(libre); setP((v) => { if (!v) return v; const x = { ...v, dentro: vs.map((_, i) => i === libre ? { ...VACIA, ...v.dentro[i], foto, zoom: 1, fx: .5, fy: .5 } : v.dentro[i] ?? VACIA) }; pendiente.current = x; return x; }); return; }
      const todos = [{ id: crypto.randomUUID(), foto }, ...await leeMisDibujos(yo)]; setMios(todos);
      setMal(txt("Tus viñetas ya están llenas. Toca la que quieras cambiar y elige la imagen nueva, que está la primera de tus dibujos.", undefined, "juego"));
    }).catch(() => setMal(txt("Esa imagen no se ha podido abrir.", undefined, "juego"))).finally(() => { poniendo.current = false; usada?.(); });
  }, [vineta, hayPagina]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (lista) URL.revokeObjectURL(lista); }, [lista]);
  const urls = useMemo(() => mios.map((m) => ({ ...m, url: URL.createObjectURL(m.foto) })), [mios]);
  useEffect(() => () => { for (const u of urls) URL.revokeObjectURL(u.url); }, [urls]);
  if (!p) return <p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>;

  const pon = (x: Partial<Dentro>) => cambia({ ...p, dentro: vs.map((_, i) => i === cual ? { ...d, ...x } : p.dentro[i] ?? VACIA) });
  const ponFoto = async (de: () => Promise<Blob>) => { setMal(""); const i = cual; try { const foto = await encoge(await de()); setP((v) => { if (!v) return v; const x = { ...v, dentro: v.dentro.map((q, k) => k === i ? { ...q, foto, zoom: 1, fx: .5, fy: .5 } : q) }; pendiente.current = x; return x; }); setLista(null); } catch { setMal(txt("Esa imagen no se ha podido abrir.", undefined, "juego")); } };
  const baja = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error("sin foto"); return r.blob(); };
  const empuja = (dx: number, dy: number) => { const c = cajaDe(vs[cual]!), x = dx / c.w, y = dy / c.h; if (mueve === "texto") pon({ tx: acota(d.tx + x), ty: acota(d.ty + y) }); else if (mueve === "sonido") pon({ sx: acota(d.sx + x), sy: acota(d.sy + y) }); else pon({ fx: acota(d.fx - x), fy: acota(d.fy - y) }); };
  const punto = (e: PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * ANCHO, y: (e.clientY - r.top) / r.height * ALTO }; };
  const pulsa = (e: PointerEvent<HTMLCanvasElement>) => { const { x, y } = punto(e), i = enQue(vs, x, y); if (i < 0) return; setCual(i); e.currentTarget.setPointerCapture(e.pointerId); toca.current = { id: e.pointerId, x, y }; };
  const arrastra = (e: PointerEvent<HTMLCanvasElement>) => { const t = toca.current; if (t?.id !== e.pointerId) return; const { x, y } = punto(e); if (Math.hypot(x - t.x, y - t.y) < 4) return; empuja(x - t.x, y - t.y); toca.current = { ...t, x, y }; };
  const teclas = (e: KeyboardEvent) => { const v = ({ ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] } as Record<string, [number, number]>)[e.key]; if (v) { e.preventDefault(); empuja(...v); } };
  const termina = async () => { const l = document.createElement("canvas"); l.width = ANCHO; l.height = ALTO; pinta(l.getContext("2d")!, vs, p.dentro, fotos); try { setLista(URL.createObjectURL(await enBlob(l))); setMal(""); } catch { setMal(txt("No se ha podido hacer la imagen. Prueba otra vez.", undefined, "juego")); } };
  const cambiaPlantilla = (id: string) => { const antes = PAGINAS[p.plantilla]!; cambia({ plantilla: id, dentro: PAGINAS[id]!.map((v) => { const i = antes.findIndex((x) => x.golpe === v.golpe); return i < 0 ? { ...VACIA } : p.dentro[i] ?? { ...VACIA }; }) }); setCual(0); };
  return (
    <div className="mg-pagina">
      <p className="jg-suave">{txt("Se lee de derecha a izquierda. Toca una viñeta para llenarla y arrastra para colocar las cosas.", undefined, "juego")}</p>
      <div className="jg-tipos" role="group" aria-label={txt("Plantilla", undefined, "juego")}>{ELECCIONES.get("pagina")!.opciones.map((x) => <button key={x.id} type="button" aria-pressed={p.plantilla === x.id} onClick={() => { if (x.id !== p.plantilla) cambiaPlantilla(x.id); }}>{enSuIdioma(x.texto)}</button>)}</div>
      <div className="mg-mesa">
        <canvas ref={lienzo} width={ANCHO} height={ALTO} tabIndex={0} aria-label={txt("Tu página. Viñeta {valor} de {length}: {golpe}", { valor: cual + 1, length: vs.length, golpe: enSuIdioma(NOMBRE_GOLPE[vs[cual]!.golpe]) }, "juego")} onPointerDown={pulsa} onPointerMove={arrastra} onPointerUp={() => { toca.current = null; }} onPointerCancel={() => { toca.current = null; }} onKeyDown={teclas} />
        <section className="mg-editor" aria-label={txt("Viñeta {valor}", { valor: cual + 1 }, "juego")}>
          <header><h2>{txt("Viñeta", undefined, "juego")}{" "}{cual + 1}: {enSuIdioma(NOMBRE_GOLPE[vs[cual]!.golpe])}</h2>{vs.length > 1 && <button type="button" className="jg-accion" onClick={() => setCual((cual + 1) % vs.length)}>{txt("Otra viñeta", undefined, "juego")}</button>}</header>
          <h3>{txt("El dibujo", undefined, "juego")}</h3>
          <div className="mg-fotos">
            <label className="mg-sube"><ImagePlus size={22} aria-hidden="true" /><span>{txt("Del aparato", undefined, "juego")}</span><input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void ponFoto(async () => f); }} /></label>
            <button type="button" className="mg-sube" onClick={() => maya(prompt(elegidas, vs[cual]!.golpe, enSuIdioma))}><Sparkles size={22} aria-hidden="true" /><span>{txt("Pedírselo a Maya", undefined, "juego")}</span></button>
            {deMaya.map((x) => <button key={x.id} type="button" aria-label={txt("Poner este dibujo de Maya o Gonzo", undefined, "juego")} onClick={() => void ponFoto(() => baja(x.url!))}><img src={x.url} alt="" loading="lazy" /></button>)}
            {urls.map((x) => <button key={x.id} type="button" aria-label={txt("Poner este dibujo mío", undefined, "juego")} onClick={() => void ponFoto(async () => x.foto)}><img src={x.url} alt="" /></button>)}
          </div>
          {d.foto && <label className="mg-zoom"><span>{txt("Acercar", undefined, "juego")}</span><input type="range" min={1} max={3} step={.05} value={d.zoom} onChange={(e) => pon({ zoom: Number(e.target.value) })} /></label>}
          {d.foto && <button type="button" className="jg-copia" onClick={() => { const { foto: _, ...resto } = d; cambia({ ...p, dentro: p.dentro.map((x, i) => i === cual ? resto : x) }); }}>{txt("Quitar el dibujo", undefined, "juego")}</button>}
          <h3>{txt("El bocadillo", undefined, "juego")}</h3>
          <input maxLength={90} value={d.texto} placeholder={txt("Ocho palabras como mucho", undefined, "juego")} aria-label={txt("Texto del bocadillo", undefined, "juego")} onChange={(e) => { setMueve("texto"); pon({ texto: e.target.value }); }} />
          <div className="mg-mandos" role="group" aria-label={txt("Tipo de bocadillo", undefined, "juego")}>{GLOBOS.map(([id, t]) => <button key={id} type="button" aria-pressed={d.globo === id} onClick={() => pon({ globo: id })}>{t}</button>)}</div>
          {d.texto.trim().split(/\s+/).length > 12 && <p className="jg-suave">{txt("Eso ya es un discurso. Prueba a quitarle la mitad.", undefined, "juego")}</p>}
          <h3>{txt("El sonido", undefined, "juego")}</h3>
          <input maxLength={18} value={d.sonido} placeholder={txt("¡KRAAASH!", undefined, "juego")} aria-label={txt("Sonido de la viñeta", undefined, "juego")} onChange={(e) => { setMueve("sonido"); pon({ sonido: e.target.value }); }} />
          <h3>{txt("Al arrastrar, mueves", undefined, "juego")}</h3>
          <div className="mg-mandos" role="group" aria-label={txt("Qué se mueve", undefined, "juego")}>{([["texto", txt("El bocadillo", undefined, "juego")], ["sonido", txt("El sonido", undefined, "juego")], ["foto", txt("El dibujo", undefined, "juego")]] as const).map(([id, t]) => <button key={id} type="button" aria-pressed={mueve === id} onClick={() => setMueve(id)}>{t}</button>)}</div>
        </section>
      </div>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      {lista ? <div className="mg-lista" role="status"><b>{txt("Tu página está lista", undefined, "juego")}</b><DibujoAcciones url={lista} nombre="Mi manga.png" /></div> : <button type="button" className="jg-boton" onClick={() => void termina()}>{txt("Terminar la página", undefined, "juego")}</button>}
      <p className="jg-suave">{txt("La página se guarda sola en este aparato. Para tenerla en otro sitio, termínala y guárdala en Drive.", undefined, "juego")}</p>
    </div>
  );
}
