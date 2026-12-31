// Deslizar una pieza con el dedo hacia los lados: la sigue, y al soltar vuela o vuelve a su sitio.
import { useRef, type PointerEvent } from "react";

const LEJOS = 64, ROCE = 10;
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** `vuela`: la pieza se va de la pantalla, como una carta. Si no, vuelve sola. La pieza lleva `touch-action: pan-y` para que la lista siga bajando. */
export function useTira<T extends HTMLElement>({ derecha, izquierda, vuela = false }: { derecha?: (() => void) | undefined; izquierda?: (() => void) | undefined; vuela?: boolean }) {
  const pieza = useRef<T>(null), g = useRef<{ id: number; x: number; y: number; dx: number; va: boolean; t: number } | null>(null), movio = useRef(0);
  const pon = (dx: number) => { const el = pieza.current; if (el) { el.style.transform = dx ? `translateX(${dx}px)${vuela ? ` rotate(${dx / 26}deg)` : ""}` : ""; el.toggleAttribute("data-derecha", dx > ROCE); el.toggleAttribute("data-izquierda", dx < -ROCE); el.style.setProperty("--tira", String(Math.min(1, Math.abs(dx) / LEJOS))); } };
  const vuelve = (desde: number) => { pon(0); if (desde && !quieto()) pieza.current?.animate([{ transform: `translateX(${desde}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" }); };
  const suelta = (dx: number) => {
    const hace = dx > 0 ? derecha : izquierda, el = pieza.current; if (!hace) { vuelve(dx); return; }
    navigator.vibrate?.(8);
    if (!vuela || quieto() || !el) { vuelve(vuela ? 0 : dx); hace(); return; }
    const va = el.animate([{ transform: `translateX(${dx}px) rotate(${dx / 26}deg)`, opacity: 1 }, { transform: `translateX(${Math.sign(dx) * 115}%) rotate(${Math.sign(dx) * 9}deg)`, opacity: .2 }], { duration: 190, easing: "ease-in" });
    let hecho = false; const ya = () => { if (hecho) return; hecho = true; pon(0); hace(); }; va.onfinish = ya; setTimeout(ya, 320);
  };
  return {
    pieza,
    /** Un deslizamiento no es un toque. */
    fueTiron: () => performance.now() - movio.current < 350,
    tira: {
      onPointerDown: (e: PointerEvent<T>) => { if (e.button === 0 && e.isPrimary) g.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, va: false, t: e.timeStamp }; },
      onPointerMove: (e: PointerEvent<T>) => {
        const v = g.current; if (!v || v.id !== e.pointerId) return; const dx = e.clientX - v.x, dy = e.clientY - v.y;
        if (!v.va) { if (Math.hypot(dx, dy) < ROCE) return; if (Math.abs(dy) > Math.abs(dx)) { g.current = null; return; } v.va = true; e.currentTarget.setPointerCapture?.(e.pointerId); }
        v.dx = (dx > 0 ? derecha : izquierda) ? dx : dx / 5; pon(v.dx);
      },
      onPointerUp: (e: PointerEvent<T>) => { const v = g.current; g.current = null; if (!v?.va || v.id !== e.pointerId) return; movio.current = performance.now(); if (Math.abs(v.dx) >= LEJOS || (Math.abs(v.dx) > 28 && Math.abs(v.dx) / Math.max(1, e.timeStamp - v.t) > .45)) suelta(v.dx); else vuelve(v.dx); },
      onPointerCancel: () => { const v = g.current; g.current = null; if (v?.va) vuelve(v.dx); },
    },
  };
}
