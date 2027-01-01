// Los botones del juego se explican: al pulsar y subir un poco el dedo se levantan y dicen su nombre; si te quedas arriba, sale qué hacen y cómo.
//
// PISTAS_V1 - escucha en la raíz del juego, así vale para todos los botones. Mirar un botón no lo usa.
import { txt } from "../../../i18n";
import { useEffect, useRef, useState, type RefObject } from "react";
import { explica, nombreDe } from "./pistas";

/** Desde cuánto se sube para que salga el nombre, cuánto antes de que gire la rueda y cuánto se espera para la explicación. */
const SUBE = 11, ESPERA_MS = 550, QUIETO_MS = 170;
export const TOPE_RUEDA = 46;
interface Vista { nombre: string; dice: string; x: number; y: number; lado: "arriba" | "derecha" | "izquierda" }

/** Las piezas y las personas son muchas y todas funcionan igual: se explican por su sitio. */
const POR_SITIO: readonly (readonly [string, string])[] = [
  [".gm-charla-gente", txt("Toca para hablar con este personaje. Lo que digas le llega.")], [".ws-carousel, .ws-library", txt("Toca la pieza para ponerla en tu mundo. Luego la mueves con Mover.")], [".gm-globo", txt("Toca el globo para leer la conversación entera.")],
];
/** Dentro de algo que se puede mover arriba y abajo. */
const enLista = (b: HTMLElement, fin: HTMLElement) => { for (let e = b.parentElement; e && e !== fin; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return true; return false; };
function lee(b: HTMLButtonElement): { nombre: string; dice: string } {
  if (b.matches(".gm-globo")) return { nombre: txt("Charla"), dice: POR_SITIO[2]![1] };
  const sitio = POR_SITIO.find(([s]) => b.closest(s)), nombre = nombreDe(b.getAttribute("aria-label") ?? (sitio || b.closest(".gm-apps, .gm-barra") ? b.querySelector("b, span:last-child")?.textContent : null) ?? b.textContent ?? "");
  return { nombre, dice: sitio ? sitio[1] : explica(nombre) };
}

export function Pistas({ raiz }: { raiz: RefObject<HTMLElement> }) {
  const [vista, setVista] = useState<Vista | null>(null), [larga, setLarga] = useState(false), globo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = raiz.current; if (!el) return;
    let g: { id: number; x: number; y: number; t: number; b: HTMLButtonElement; ve: boolean; reloj: number } | null = null, callado: { b: HTMLButtonElement; hasta: number } | null = null;
    const fin = () => { if (!g) return; window.clearTimeout(g.reloj); delete g.b.dataset.alza; delete g.b.dataset.explica; if (g.ve) { callado = { b: g.b, hasta: performance.now() + 400 }; setVista(null); setLarga(false); } g = null; };
    const baja = (ev: PointerEvent) => { if (g) { fin(); return; } const b = (ev.target as Element).closest?.("button"); if (!b || ev.button || b.disabled) return; callado = null; g = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: ev.timeStamp, b, ve: false, reloj: 0 }; };
    const mueve = (ev: PointerEvent) => {
      if (g?.id !== ev.pointerId) return; const dx = ev.clientX - g.x, dy = ev.clientY - g.y;
      if (!g.ve) {
        if (Math.hypot(dx, dy) < SUBE) return; if (dy > 0 || Math.abs(dx) > Math.abs(dy) || (ev.pointerType === "touch" && ev.timeStamp - g.t < QUIETO_MS && enLista(g.b, el))) { g = null; return; }
        const { nombre, dice } = lee(g.b); if (!nombre) { g = null; return; }
        const q = g.b.getBoundingClientRect(), r = el.getBoundingClientRect(), arriba = q.top - r.top > 150, aDerecha = q.left + q.width / 2 < r.left + r.width / 2;
        g.ve = true; g.b.dataset.alza = ""; const b = g.b; setVista({ nombre, dice, lado: arriba ? "arriba" : aDerecha ? "derecha" : "izquierda", x: (arriba ? q.left + q.width / 2 : aDerecha ? q.right + 16 : q.left - 16) - r.left, y: (arriba ? q.top - 48 : q.top + q.height / 2) - r.top });
        g.reloj = window.setTimeout(() => { if (!dice || g?.b !== b) return; b.dataset.explica = ""; navigator.vibrate?.(8); setLarga(true); }, ESPERA_MS); return;
      }
      // Más arriba, un botón de la rueda ya no se está mirando: se está girando la rueda.
      if (dy < -TOPE_RUEDA && !("explica" in g.b.dataset) && g.b.closest(".cz-puesto")) fin();
    };
    const sube = (ev: PointerEvent) => { if (g?.id === ev.pointerId) fin(); };
    // En una lista, un gesto rápido la mueve; si el dedo ya estaba quieto en el botón, es para mirarlo.
    const toca = (ev: TouchEvent) => { if (g && ev.cancelable && (g.ve || (ev.timeStamp - g.t >= QUIETO_MS && (ev.touches[0]?.clientY ?? g.y) < g.y))) ev.preventDefault(); };
    const clic = (ev: MouseEvent) => { const c = callado; callado = null; if (!c || performance.now() > c.hasta || !c.b.contains(ev.target as Node)) return; ev.preventDefault(); ev.stopPropagation(); };
    // Con el ratón, el navegador querría llevarse el dibujo del botón.
    const noLlevar = (ev: Event) => { if (g) ev.preventDefault(); };
    const o = { capture: true } as const; el.addEventListener("dragstart", noLlevar, o); el.addEventListener("contextmenu", noLlevar, o);
    el.addEventListener("pointerdown", baja, o); el.addEventListener("pointermove", mueve, o); el.addEventListener("pointerup", sube, o); el.addEventListener("pointercancel", sube, o); el.addEventListener("click", clic, o); el.addEventListener("touchmove", toca, { capture: true, passive: false });
    return () => { fin(); el.removeEventListener("dragstart", noLlevar, o); el.removeEventListener("contextmenu", noLlevar, o); el.removeEventListener("pointerdown", baja, o); el.removeEventListener("pointermove", mueve, o); el.removeEventListener("pointerup", sube, o); el.removeEventListener("pointercancel", sube, o); el.removeEventListener("click", clic, o); el.removeEventListener("touchmove", toca, o); };
  }, [raiz]);
  // No se sale de la pantalla por los lados.
  useEffect(() => { const e = globo.current, r = raiz.current; if (!e || !r || !vista || vista.lado !== "arriba") return; const m = e.offsetWidth / 2 + 10; e.style.left = `${Math.max(m, Math.min(r.clientWidth - m, vista.x))}px`; });
  return vista && <div ref={globo} className="gm-pista" role="status" data-lado-pista={vista.lado} data-larga={larga || undefined} style={{ left: vista.x, top: vista.y }}><b>{vista.nombre}</b>{larga && <span>{vista.dice}</span>}</div>;
}
