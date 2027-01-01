// Cualquier bloque de la app se aparta con el dedo y sale otro en su sitio. Reconoce los bloques por su forma, así que vale también para las pantallas nuevas.
//
// OTRO_V1 - no toca datos ni borra: solo cambia el orden en pantalla. Los mazos (`Mazo`) y lo que ya tiene su propio gesto se quedan como están.
import { txt } from "../i18n";
import { captureSession } from "../api/client";
import { aparta, type Menos } from "./mazo";

const LEJOS = 64, ROCE = 10;
/** Sitios con dedo propio, conversaciones, y El Mundo y el juego. */
const AJENO = "input, textarea, select, canvas, iframe, video, audio, model-viewer, [contenteditable='true'], [role='slider'], [draggable='true'], .bl-mazo, .bl-cortina, .pu-dock, .pu-borde, .ma-menu, .chat-ux-v2, .minimal-side-chat, .side-chat, .v2-composer, .co-bubbles, .co-messages, .agcode-thread, .agterm:not(.agest), .shell__left, .ws-root, .jj-ventana, .jg-dentro, [data-juego], .settings-menu";
/** Lo que se toca para elegir: un modelo, un filtro, una opción. Ahí el dedo elige y nada se aparta. */
const ELIGE = "[role='radiogroup'], [role='listbox'], [role='menu'], [role='tablist'], [role='radio'], [role='option'], [role='tab'], [role='switch'], [role^='menuitem'], [aria-pressed], [aria-checked], [aria-selected], input[type='radio'], input[type='checkbox']";
/** Una tarjeta con su «me gusta» o su casilla sigue siendo un bloque; con varias opciones dentro, es una lista para elegir. */
const esParaElegir = (el: Element) => el.querySelectorAll(ELIGE).length > 1 || el.matches("label") || el.querySelector("select, input[type='radio'], [role='radiogroup'], [role='listbox'], [role='tablist']") !== null;

/** El siguiente orden: la que se aparta va al final de su grupo; lo que no es bloque no se mueve. */
export function alFinal<T>(todo: readonly T[], grupo: readonly T[], una: T): T[] {
  const nuevo = [...grupo.filter((x) => x !== una), una]; let i = 0; const dentro = new Set(grupo);
  return todo.map((x) => dentro.has(x) ? nuevo[i++]! : x);
}
/** ¿Tiene forma de bloque? Esquinas redondas, fondo propio y sitio de sobra. Un botón alargado o un círculo no lo son. */
export function esBloque(f: { ancho: number; alto: number; radio: number; fondo: string; suelto: boolean }, pantalla: { ancho: number; alto: number }) {
  return !f.suelto && f.ancho >= Math.min(130, pantalla.ancho * .36) && f.alto >= 60 && f.alto <= pantalla.alto * 1.5 && f.radio >= 13 && f.radio < f.alto / 2 - 1 && f.fondo !== "transparent" && !/^rgba\(.*, 0\)$/.test(f.fondo);
}
const mide = (el: HTMLElement) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return { ancho: r.width, alto: r.height, radio: parseFloat(s.borderTopLeftRadius) || 0, fondo: s.backgroundImage !== "none" ? "imagen" : s.backgroundColor, suelto: s.position === "fixed" || s.position === "absolute" }; };
const bloque = (el: Element): el is HTMLElement => el instanceof HTMLElement && !el.matches(AJENO) && esBloque(mide(el), { ancho: innerWidth, alto: innerHeight });
/** Una fila puede ser solo la caja de su bloque: `li` con una tarjeta dentro. */
const cara = (el: Element): Element | null => bloque(el) ? el : el.childElementCount === 1 && el.firstElementChild && bloque(el.firstElementChild) ? el.firstElementChild : null;

function busca(desde: Element): HTMLElement | null {
  if (desde.closest(AJENO) || desde.closest(ELIGE)) return null;
  let hay: HTMLElement | null = null;
  for (let el: Element | null = desde; el && el !== document.body; el = el.parentElement) {
    if (!(el instanceof HTMLElement)) continue;
    if (el.matches("[role='dialog'], .shell__main")) return hay?.matches("button") && el.matches("[role='dialog']") ? null : hay; // en una ventana, los botones son opciones
    // Dentro de una tira que se pasa con el dedo (los agentes de Ajustes > Modelos), el gesto es de la tira.
    const s = getComputedStyle(el); if (/none|pan-/.test(s.touchAction) || (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(s.overflowX))) return null;
    if (!hay && bloque(el)) { if (el.querySelector("textarea, input:not([type='checkbox']):not([type='radio']), [contenteditable='true']") || esParaElegir(el)) return null; hay = el; }
  }
  return hay;
}
/** El bloque y los que tiene seguidos a su lado. */
function vecinos(el: HTMLElement): { padre: HTMLElement; pieza: HTMLElement; grupo: HTMLElement[] } | null {
  for (let pieza = el, n = 0; n < 3; n++) {
    const padre = pieza.parentElement; if (!padre || padre.matches(".shell__main")) return null;
    const hijos = visibles(padre), i = hijos.indexOf(pieza); let a = i, b = i;
    while (a > 0 && cara(hijos[a - 1]!)) a--; while (b < hijos.length - 1 && cara(hijos[b + 1]!)) b++;
    if (b > a) return { padre, pieza, grupo: hijos.slice(a, b + 1) };
    if (hijos.length > 1) return null; pieza = padre;
  }
  return null;
}
const puestos = new WeakMap<HTMLElement, MutationObserver>();
const visibles = (p: HTMLElement) => { const h = [...p.children].filter((x): x is HTMLElement => x instanceof HTMLElement && x.offsetParent !== null); return h.map((x, i) => ({ x, o: Number(x.style.order) || 0, i })).sort((a, b) => a.o - b.o || a.i - b.i).map(({ x }) => x); };
function ordena(padre: HTMLElement, orden: readonly HTMLElement[]) {
  const d = getComputedStyle(padre).display;
  if (!/grid|flex/.test(d)) { padre.style.display = "flex"; padre.style.flexDirection = "column"; }
  orden.forEach((x, i) => { x.style.order = String(i + 1); });
  if (puestos.has(padre)) return;
  // Si la pantalla cambia sus bloques, vuelve el orden de siempre.
  const o = new MutationObserver(() => { for (const x of padre.children) if (x instanceof HTMLElement) x.style.order = ""; o.disconnect(); puestos.delete(padre); });
  o.observe(padre, { childList: true }); puestos.set(padre, o);
}
/** Lo que importa menos se apunta en este móvil, sin su texto, para aprender de ello más adelante. */
function apunta(el: HTMLElement) {
  try {
    const k = `agntia_menos_importa:${captureSession().session?.tenantId ?? ""}`, v = JSON.parse(localStorage.getItem(k) ?? "{}") as Menos; let h = 5381;
    for (const c of (el.innerText ?? "").slice(0, 160)) h = (h * 33 ^ c.codePointAt(0)!) >>> 0;
    localStorage.setItem(k, JSON.stringify(aparta(v, `bloque/${h.toString(36)}`)));
  } catch { /* sin sitio no se apunta */ }
}
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Se enciende una vez para toda la app. Solo dedo. */
export function enciendeOtro(): () => void {
  let g: { x: number; y: number; t: number; el: HTMLElement; dx: number; va: boolean } | null = null, movio = 0, rotulo: HTMLElement | null = null;
  const dice = (el: HTMLElement | null, dx = 0) => {
    if (!el || Math.abs(dx) < ROCE) { rotulo?.remove(); rotulo = null; return; }
    if (!rotulo) { rotulo = document.createElement("div"); rotulo.className = "bl-otro"; rotulo.setAttribute("aria-hidden", "true"); document.body.append(rotulo); }
    const r = el.getBoundingClientRect(), der = dx > 0; rotulo.textContent = der ? txt("Otro") : txt("Me importa menos");
    rotulo.style.cssText = `top:${Math.min(innerHeight - 120, Math.max(70, r.top + Math.min(r.height, 260) / 2))}px;${der ? "left:18px" : "right:18px"};opacity:${Math.min(1, Math.abs(dx) / LEJOS)}`;
  };
  const pon = (el: HTMLElement, dx: number) => { el.style.translate = dx ? `${dx}px` : ""; el.style.rotate = dx ? `${dx / 30}deg` : ""; };
  const vuelve = (el: HTMLElement, dx: number) => { pon(el, 0); if (!quieto()) el.animate([{ translate: `${dx}px` }, { translate: "0px" }], { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" }); };
  const suelta = ({ el, dx }: { el: HTMLElement; dx: number }) => {
    navigator.vibrate?.(8); if (dx < 0) apunta(el);
    const v = vecinos(el), lado = Math.sign(dx);
    const ya = () => {
      pon(el, 0);
      if (v?.padre.isConnected) {
        const antes = new Map(v.grupo.map((x) => [x, x.getBoundingClientRect()])); ordena(v.padre, alFinal(visibles(v.padre), v.grupo, v.pieza));
        if (!quieto()) for (const x of v.grupo) { if (x === v.pieza) { x.animate([{ opacity: 0, scale: .94 }, { opacity: 1, scale: 1 }], { duration: 280, easing: "ease-out" }); continue; } const a = antes.get(x)!, b = x.getBoundingClientRect(); if (a.top !== b.top || a.left !== b.left) x.animate([{ translate: `${a.left - b.left}px ${a.top - b.top}px` }, { translate: "0px 0px" }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" }); }
      } else if (el.isConnected && !quieto()) el.animate([{ translate: `${-lado * 60}px`, opacity: 0 }, { translate: "0px", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" });
    };
    if (quieto()) { ya(); return; }
    const va = el.animate([{ translate: `${dx}px`, rotate: `${dx / 30}deg`, opacity: 1 }, { translate: `${lado * innerWidth}px`, rotate: `${lado * 9}deg`, opacity: .2 }], { duration: 190, easing: "ease-in" });
    let hecho = false; const fin = () => { if (!hecho) { hecho = true; ya(); } }; va.onfinish = fin; setTimeout(fin, 320);
  };
  const baja = (e: TouchEvent) => { g = null; const t = e.touches[0]; if (e.touches.length !== 1 || !t || innerWidth > 900 || !(e.target instanceof Element)) return; const el = busca(e.target); if (el) g = { x: t.clientX, y: t.clientY, t: e.timeStamp, el, dx: 0, va: false }; };
  const mueve = (e: TouchEvent) => {
    const t = e.touches[0]; if (!g || !t) return; if (e.touches.length > 1) { if (g.va) vuelve(g.el, g.dx); dice(null); g = null; return; }
    const dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.va) { if (Math.hypot(dx, dy) < ROCE) { return; } if (Math.abs(dy) >= Math.abs(dx) || !e.cancelable || e.defaultPrevented) { g = null; return; } g.va = true; }
    if (e.cancelable) e.preventDefault(); g.dx = dx; pon(g.el, dx); dice(g.el, dx);
  };
  const sube = (e: TouchEvent) => {
    const v = g; g = null; dice(null); if (!v?.va) return; movio = performance.now(); if (e.cancelable) e.preventDefault();
    if (Math.abs(v.dx) >= LEJOS || (Math.abs(v.dx) > 28 && Math.abs(v.dx) / Math.max(1, e.timeStamp - v.t) > .45)) suelta(v); else vuelve(v.el, v.dx);
  };
  const corta = () => { const v = g; g = null; dice(null); if (v?.va) vuelve(v.el, v.dx); };
  const clic = (e: MouseEvent) => { if (performance.now() - movio < 350) { e.preventDefault(); e.stopPropagation(); } };
  document.addEventListener("touchstart", baja, { passive: true }); document.addEventListener("touchmove", mueve, { passive: false }); document.addEventListener("touchend", sube, { passive: false }); document.addEventListener("touchcancel", corta); document.addEventListener("click", clic, true);
  return () => { document.removeEventListener("touchstart", baja); document.removeEventListener("touchmove", mueve); document.removeEventListener("touchend", sube); document.removeEventListener("touchcancel", corta); document.removeEventListener("click", clic, true); dice(null); };
}
