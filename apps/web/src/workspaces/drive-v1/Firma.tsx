// PDF_V1 - la firma se hace con el dedo. Vive solo en la memoria de esta pestaña: ni se guarda aparte ni la usa la IA.
import { useRef, useState, type PointerEvent } from "react";
import { txt } from "../../i18n";
import { Hoja } from "../piel-v1/Piel";

export interface Trazo { lines: { x: number; y: number }[][]; width: number; height: number; preview: string }
const W = 600, H = 300, INK = 5, COLOR = "#1a2a6c";
function paint(at: CanvasRenderingContext2D, lines: Trazo["lines"], dx = 0, dy = 0) {
  at.strokeStyle = at.fillStyle = COLOR; at.lineWidth = INK; at.lineCap = at.lineJoin = "round";
  for (const l of lines) { at.beginPath(); at.moveTo(l[0]!.x - dx, l[0]!.y - dy); for (const p of l) at.lineTo(p.x - dx, p.y - dy); at.stroke(); }
}
export function trim(lines: Trazo["lines"]): Pick<Trazo, "lines" | "width" | "height"> {
  const all = lines.flat(), x0 = Math.min(...all.map((p) => p.x)) - INK, y0 = Math.min(...all.map((p) => p.y)) - INK;
  return { lines: lines.map((l) => l.map((p) => ({ x: p.x - x0, y: p.y - y0 }))), width: Math.max(...all.map((p) => p.x)) - x0 + INK, height: Math.max(...all.map((p) => p.y)) - y0 + INK };
}
export function Firma({ last, onClose, onDone }: { last: Trazo | null; onClose: () => void; onDone: (t: Trazo) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), lines = useRef<Trazo["lines"]>([]), drawing = useRef<number | null>(null), [any, setAny] = useState(false);
  const spot = (e: PointerEvent) => { const r = canvas.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  const redraw = () => { const at = canvas.current?.getContext("2d"); if (at) { at.clearRect(0, 0, W, H); paint(at, lines.current); } };
  const down = (e: PointerEvent) => { if (drawing.current !== null) return; e.preventDefault(); canvas.current!.setPointerCapture(e.pointerId); drawing.current = e.pointerId; lines.current.push([spot(e)]); };
  const move = (e: PointerEvent) => { if (drawing.current !== e.pointerId) return; lines.current.at(-1)!.push(spot(e)); redraw(); };
  const up = (e: PointerEvent) => { if (drawing.current !== e.pointerId) return; drawing.current = null; if (lines.current.at(-1)!.length < 2) lines.current.pop(); setAny(lines.current.length > 0); redraw(); };
  const done = () => { const t = trim(lines.current), c = document.createElement("canvas"); c.width = Math.ceil(t.width); c.height = Math.ceil(t.height); paint(c.getContext("2d")!, t.lines); onDone({ ...t, preview: c.toDataURL("image/png") }); };
  return (
    <Hoja title={txt("Firma aquí")} onClose={onClose}>
      <canvas ref={canvas} width={W} height={H} className="es-pad" role="img" aria-label={txt("Espacio para firmar con el dedo")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div className="pz-wrap"><button type="button" className="pz-main" disabled={!any} onClick={done}>{txt("Usar esta firma")}</button><button type="button" className="pz-second" disabled={!any} onClick={() => { lines.current = []; setAny(false); redraw(); }}>{txt("Borrar")}</button>{last && !any && <button type="button" className="pz-second" onClick={() => onDone(last)}>{txt("Usar la de antes")}</button>}</div>
      <p className="pz-quiet">{txt("Después toca en el PDF donde quieres ponerla.")}</p>
    </Hoja>
  );
}
