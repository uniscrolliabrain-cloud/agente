// La cortina que sale de abajo al 60%: enseña un bloque entero y deja pasar al siguiente sin cerrarla.
import { txt } from "../../i18n";
import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, X } from "lucide-react";
import { useTira } from "../../lib/tira";
import { useSheet } from "../agenda-v1/useSheet";
import type { Barajado } from "./Mazo";
import "../piel-v1/piel.css";
import "./bloques.css";

/** El asa: arrastrar hacia abajo cierra y hacia arriba la agranda. */
export function useAsa(onClose: () => void, alto: boolean, setAlto: (v: boolean) => void) {
  const y = useRef<{ id: number; y: number; dy: number } | null>(null), panel = useRef<HTMLDivElement>(null);
  const pon = (dy: number) => { if (panel.current) panel.current.style.transform = dy > 0 ? `translateY(${dy}px)` : ""; };
  return { panel, asa: {
    onPointerDown: (e: PointerEvent<HTMLElement>) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture?.(e.pointerId); y.current = { id: e.pointerId, y: e.clientY, dy: 0 }; },
    onPointerMove: (e: PointerEvent<HTMLElement>) => { const v = y.current; if (!v || v.id !== e.pointerId) return; v.dy = e.clientY - v.y; pon(v.dy); },
    onPointerUp: () => { const v = y.current; y.current = null; if (!v) return; pon(0); if (v.dy > 70) { if (alto && v.dy < 260) setAlto(false); else onClose(); } else if (v.dy < -40) setAlto(true); },
    onPointerCancel: () => { y.current = null; pon(0); },
  } };
}

export function Cortina({ titulo, mazo, onClose }: { titulo: string; mazo: Barajado; onClose: () => void }) {
  const [alto, setAlto] = useState(false), { panel, asa } = useAsa(onClose, alto, setAlto), cuerpo = useRef<HTMLDivElement>(null), c = mazo.carta, varias = mazo.total > 1;
  const { pieza, tira, fueTiron } = useTira<HTMLDivElement>({ vuela: true, derecha: varias ? mazo.siguiente : undefined, izquierda: varias ? mazo.menos : undefined });
  useSheet(panel, onClose);
  useLayoutEffect(() => { cuerpo.current?.scrollTo(0, 0); }, [c?.id]);
  if (!c) return null;
  const Icono = c.icono, ir = (abre: () => void) => { onClose(); abre(); };
  return createPortal(
    <div className="pz-scrim bl-velo" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bl-cortina" data-alto={alto || undefined} ref={panel} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1}>
        <header><div className="bl-asa" {...asa} aria-hidden="true"><i /></div><h2>{titulo}{varias && <small>{mazo.at + 1}{" "}{txt("de")}{" "}{mazo.total}</small>}</h2><button type="button" className="pz-round" onClick={onClose} aria-label={txt("Cerrar")}><X size={20} /></button></header>
        <div className="bl-cuerpo" ref={cuerpo} {...tira} onClick={(e) => { if (varias && !fueTiron() && !(e.target as Element).closest("button, a, input, summary, label") && !getSelection()?.toString()) mazo.siguiente(); }}>
          <div key={c.id} ref={pieza} className="bl-dentro">
            <div className="bl-cara">{(c.foto || Icono) && <i aria-hidden="true">{c.foto ?? (Icono && <Icono size={23} />)}</i>}<div><h3>{c.titulo}</h3>{(c.marca || c.cuando) && <small>{c.marca && <em data-tono={c.tono}>{c.marca}</em>}{c.cuando}</small>}</div></div>
            {c.texto && <p>{c.texto}</p>}
            {c.detalle?.()}
          </div>
        </div>
        <footer>
          {varias && <button type="button" className="pz-second" onClick={mazo.menos}>{txt("Menos")}</button>}
          {c.otra && <button type="button" className="pz-second" onClick={() => ir(c.otra!.abre)}>{c.otra.texto}</button>}
          {c.hacer && <button type="button" className="pz-main" onClick={() => ir(c.hacer!.abre)}>{c.hacer.texto}</button>}
          {varias && <button type="button" className="pz-round" onClick={mazo.siguiente} aria-label={txt("Siguiente")}><ChevronRight size={22} /></button>}
        </footer>
      </div>
    </div>, document.body);
}
/** Lo que se cuenta dentro: un título pequeño y su texto. */
export const Dato = ({ titulo, children }: { titulo: string; children: ReactNode }) => <section className="bl-dato"><h4>{titulo}</h4>{children}</section>;
