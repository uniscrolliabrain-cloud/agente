// El cuaderno del taller de manga: se dibuja con el dedo o el lápiz, con la lámina debajo para calcar si se quiere.
//
// TALLER_MANGA_V1 - los trazos se guardan como puntos, así «Deshacer» quita uno entero. Al guardar, el dibujo se queda en este aparato.
import { txt } from "../../i18n";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Eraser, PenLine, Save, Trash2, Undo2 } from "lucide-react";
import type { Mano } from "../../../../../packages/domain/src/manga/taller";
import { DibujoAcciones } from "../Copiar";
import { foto, Recorte } from "./fotos";
import { enBlob, guardaMisDibujos, leeMisDibujos, type MiDibujo } from "./guarda";

const LADO = 1000, GROSOR = [[txt("Fino", undefined, "juego"), 4], [txt("Medio", undefined, "juego"), 9], [txt("Gordo", undefined, "juego"), 22]] as const, CABEN = 30;
interface Trazo { goma: boolean; grosor: number; puntos: [number, number][] }
function pinta(ctx: CanvasRenderingContext2D, trazos: readonly Trazo[]) {
  ctx.clearRect(0, 0, LADO, LADO); ctx.lineCap = ctx.lineJoin = "round";
  for (const t of trazos) {
    ctx.globalCompositeOperation = t.goma ? "destination-out" : "source-over"; ctx.strokeStyle = "#111"; ctx.lineWidth = t.grosor; ctx.beginPath();
    const [x, y] = t.puntos[0]!; ctx.moveTo(x, y); if (t.puntos.length === 1) ctx.lineTo(x + .1, y);
    // Se pasa por el medio de cada dos puntos: la línea sale curva y no a trompicones.
    for (let i = 1; i < t.puntos.length; i += 1) { const a = t.puntos[i - 1]!, b = t.puntos[i]!; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
}

export default function Cuaderno({ yo, laminas, puesta = -1 }: { yo: string; /** Las que se pueden poner debajo. */ laminas: readonly { mano: Mano; reto: boolean }[]; /** La que sale puesta; -1, hoja en blanco. */ puesta?: number }) {
  const lienzo = useRef<HTMLCanvasElement>(null), trazos = useRef<Trazo[]>([]), dedo = useRef<number | null>(null);
  const [cuantos, setCuantos] = useState(0), [goma, setGoma] = useState(false), [grosor, setGrosor] = useState<number>(9), [casilla, setCasilla] = useState(0), [calca, setCalca] = useState(true), [cual, setCual] = useState(puesta), mano = laminas[cual]?.mano;
  const [mios, setMios] = useState<MiDibujo[]>([]), [abierto, setAbierto] = useState<string | null>(null), [aviso, setAviso] = useState(""), hay = Boolean(mano && foto(mano.lamina));
  useEffect(() => { let vivo = true; leeMisDibujos(yo).then((d) => { if (vivo) setMios(d); }, () => undefined); return () => { vivo = false; }; }, [yo]);
  const repinta = () => { const c = lienzo.current?.getContext("2d"); if (c) pinta(c, trazos.current); };
  const punto = (e: { clientX: number; clientY: number }): [number, number] => { const r = lienzo.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LADO, (e.clientY - r.top) / r.height * LADO]; };
  const baja = (e: PointerEvent<HTMLCanvasElement>) => { if (dedo.current !== null || e.button > 0) return; dedo.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); trazos.current.push({ goma, grosor: goma ? grosor * 3 : grosor, puntos: [punto(e)] }); setCuantos(trazos.current.length); setAviso(""); repinta(); };
  const mueve = (e: PointerEvent<HTMLCanvasElement>) => { if (dedo.current !== e.pointerId) return; const n = e.nativeEvent, t = trazos.current.at(-1); if (!t) return; for (const x of n.getCoalescedEvents?.().length ? n.getCoalescedEvents() : [n]) t.puntos.push(punto(x)); repinta(); };
  const sube = (e: PointerEvent<HTMLCanvasElement>) => { if (dedo.current === e.pointerId) dedo.current = null; };
  const quita = (todo: boolean) => { trazos.current = todo ? [] : trazos.current.slice(0, -1); setCuantos(trazos.current.length); repinta(); };
  const guarda = async () => {
    const l = document.createElement("canvas"); l.width = l.height = LADO; const c = l.getContext("2d")!; c.fillStyle = "#fff"; c.fillRect(0, 0, LADO, LADO); c.drawImage(lienzo.current!, 0, 0);
    try { const nuevo = { id: crypto.randomUUID(), foto: await enBlob(l) }, todos = [nuevo, ...mios]; if (todos.length > CABEN) { setAviso(txt("Caben {caben} dibujos. Borra alguno para guardar este.", { caben: CABEN }, "juego")); return; } await guardaMisDibujos(yo, todos); setMios(todos); setAviso(txt("Guardado en este aparato. Ya puedes ponerlo en tu página.", undefined, "juego")); } catch { setAviso(txt("No se ha podido guardar en este aparato.", undefined, "juego")); }
  };
  const borra = async (id: string) => { const quedan = mios.filter((d) => d.id !== id); try { await guardaMisDibujos(yo, quedan); setMios(quedan); setAbierto(null); } catch { setAviso(txt("No se ha podido borrar.", undefined, "juego")); } };
  const urls = useMemo(() => new Map(mios.map((d) => [d.id, URL.createObjectURL(d.foto)])), [mios]);
  useEffect(() => () => { for (const u of urls.values()) URL.revokeObjectURL(u); }, [urls]);
  return (
    <div className="mg-cuaderno">
      <div className="mg-laminas" role="group" aria-label={txt("Qué lámina", undefined, "juego")}>
        {puesta < 0 && <button type="button" aria-pressed={cual < 0} onClick={() => setCual(-1)}><span className="mg-hueco" /><span><small>{txt("Sin lámina", undefined, "juego")}</small><b>{txt("Hoja en blanco", undefined, "juego")}</b></span></button>}
        {laminas.map(({ mano: m, reto }, i) => <button key={m.lamina} type="button" aria-pressed={cual === i} onClick={() => { setCual(i); setCasilla(0); }}><Recorte f={{ hoja: m.lamina, casilla: 3 }} columnas={2} /><span><small>{reto ? txt("El reto", undefined, "juego") : txt("Calentamiento", undefined, "juego")}</small><b>{m.titulo}</b></span></button>)}
      </div>
      {mano && <div className="mg-fases" role="group" aria-label={txt("Pasos de la lámina", undefined, "juego")}>{mano.pasos.map((t, i) => <button key={t} type="button" aria-pressed={casilla === i} onClick={() => setCasilla(i)}>{hay && <Recorte f={{ hoja: mano.lamina, casilla: i }} columnas={2} />}<b>{i + 1}</b></button>)}</div>}
      {mano && <p className="mg-fase" role="status"><b>{mano.sueltas ? txt("Plano {valor}.", { valor: casilla + 1 }, "juego") : txt("Paso {valor}.", { valor: casilla + 1 }, "juego")}</b> {mano.pasos[casilla]}</p>}
      <div className="mg-papel">
        {hay && calca && <Recorte f={{ hoja: mano!.lamina, casilla }} columnas={2} className="mg-calca" />}
        <canvas ref={lienzo} width={LADO} height={LADO} aria-label={txt("Papel para dibujar", undefined, "juego")} onPointerDown={baja} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={sube} />
      </div>
      <div className="mg-mandos">
        <button type="button" aria-pressed={!goma} onClick={() => setGoma(false)}><PenLine size={18} aria-hidden="true" />{txt("Tinta", undefined, "juego")}</button>
        <button type="button" aria-pressed={goma} onClick={() => setGoma(true)}><Eraser size={18} aria-hidden="true" />{txt("Goma", undefined, "juego")}</button>
        {GROSOR.map(([n, g]) => <button key={n} type="button" aria-pressed={grosor === g} onClick={() => setGrosor(g)}>{n}</button>)}
        {hay && <button type="button" aria-pressed={calca} onClick={() => setCalca(!calca)}>{txt("Calcar", undefined, "juego")}</button>}
        <button type="button" disabled={!cuantos} onClick={() => quita(false)}><Undo2 size={18} aria-hidden="true" />{txt("Deshacer", undefined, "juego")}</button>
        <button type="button" disabled={!cuantos} onClick={() => quita(true)}>{txt("Hoja nueva", undefined, "juego")}</button>
      </div>
      <button type="button" className="jg-accion" disabled={!cuantos} onClick={() => void guarda()}><Save size={17} aria-hidden="true" />{txt("Guardar el dibujo", undefined, "juego")}</button>
      {aviso && <p className="jg-suave" role="status">{aviso}</p>}
      {mano?.ficha && foto(mano.ficha) && <figure className="mg-ficha"><img src={foto(mano.ficha)} alt={txt("El personaje a color, de frente, de lado, de espaldas y con varias caras", undefined, "juego")} loading="lazy" width={1000} height={1000} /><figcaption><b>{txt("Y esto es una ficha de personaje.", undefined, "juego")}</b> {txt("El mismo bicho de frente, de lado, de espaldas y con todas sus caras. Hazle una a tu prota y te saldrá igual en todas las viñetas.", undefined, "juego")}</figcaption></figure>}
      {mios.length > 0 && <section className="mg-mios"><h2>{txt("Mis dibujos", undefined, "juego")}</h2><ul>{mios.map((d, i) => <li key={d.id}><button type="button" aria-expanded={abierto === d.id} aria-label={txt("Dibujo {i}", { i: mios.length - i }, "juego")} onClick={() => setAbierto(abierto === d.id ? null : d.id)}><img src={urls.get(d.id)} alt="" /></button></li>)}</ul>
        {abierto && urls.has(abierto) && <div className="mg-uno"><img src={urls.get(abierto)} alt={txt("Tu dibujo", undefined, "juego")} /><DibujoAcciones key={abierto} url={urls.get(abierto)!} nombre="Mi dibujo.png" /><button type="button" className="jg-copia" onClick={() => void borra(abierto)}><Trash2 size={16} aria-hidden="true" />{txt("Borrar este dibujo", undefined, "juego")}</button></div>}</section>}
    </div>
  );
}
