// WORLD_STUDIO_V1 - movimiento dentro del estudio, con el reloj del director de escena de la app
// (design-system/motion-director): dominó de piezas, de borrosas a nítidas. Nada infinito, y
// si se toca mientras algo entra, termina enseguida.
import { useLayoutEffect, useRef, type RefObject } from "react";
import { IN, OUT } from "../../design-system/motion-director";

type From = "top" | "left" | "right" | "bottom";
const SHIFT: Record<From, string> = { top: "0 -16px", bottom: "0 18px", left: "-22px 0", right: "26px 0" };
const still = () => typeof matchMedia === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const light = () => { try { return sessionStorage.getItem("agntia_motion") === "light"; } catch { return false; } };

let running: Animation[] = [];
let listening = false;
function play(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions): void {
  if (!listening) { listening = true; addEventListener("pointerdown", () => running.forEach((a) => { a.playbackRate = 3; }), { passive: true, capture: true }); }
  const a = el.animate(frames, options), done = () => { running = running.filter((x) => x !== a); };
  running.push(a); a.finished.then(done, done);
}

/** Tiempo entre piezas: el de la app, apretado para que la última no llegue tarde. */
export const stepFor = (count: number, spread = 420) => Math.min(IN.step, spread / Math.max(1, count));

export interface CascadeOptions { from?: From; base?: number; spread?: number; time?: number }
/** Las piezas visibles entran una tras otra; las de más abajo, al llegar a ellas. */
export function cascade(scope: Element | null | undefined, selector: string, { from = "top", base = 0, spread = 420, time = 520 }: CascadeOptions = {}): void {
  if (!scope || still()) return;
  const all = [...scope.querySelectorAll<HTMLElement>(selector)], floor = Math.min(innerHeight, scope.getBoundingClientRect().bottom);
  const seen = all.filter((el) => el.getBoundingClientRect().top < floor), step = stepFor(seen.length, spread), soft = light();
  const enter = (el: Element, delay: number) => play(el, [{ opacity: 0, translate: SHIFT[from], scale: ".97", ...(soft ? {} : { filter: "blur(7px)" }), offset: 0 }], { duration: time, delay, easing: OUT, fill: "backwards" });
  seen.forEach((el, i) => enter(el, base + i * step));
  const later = all.filter((el) => !seen.includes(el));
  if (!later.length || typeof IntersectionObserver === "undefined") return;
  const below = new IntersectionObserver((entries) => { let i = 0; for (const e of entries) if (e.isIntersecting) { below.unobserve(e.target); enter(e.target, Math.min(i++, 6) * 40); } }, { rootMargin: "0px 0px 24px 0px" });
  later.forEach((el) => below.observe(el));
}

/** Al deslizar entre pantallas las piezas llegan arrastradas, las últimas con más inercia. */
export function trail(scope: Element | null | undefined, selector: string, dir: 1 | -1): void {
  if (!scope || still()) return;
  [...scope.querySelectorAll(selector)].slice(0, 26).forEach((el, i) => play(el, [{ translate: `${dir * Math.min(110, 18 + i * 9)}px 0`, offset: 0 }], { duration: 560 + Math.min(i, 12) * 18, easing: OUT }));
}

/** Una pieza que cambia empuja un poco a sus vecinas, y la onda se apaga. */
export function nudge(el: Element | null | undefined, axis: "x" | "y" = "y"): void {
  const row = el?.parentElement; if (!el || !row || still()) return;
  const all = [...row.children], at = all.indexOf(el);
  all.forEach((n, i) => {
    const far = Math.abs(i - at); if (!far || far > 3) return;
    const px = Math.sign(i - at) * (7 - far * 1.8);
    play(n, [{ translate: "0 0" }, { translate: axis === "y" ? `0 ${px}px` : `${px}px 0`, offset: 0.35 }, { translate: "0 0" }], { duration: 380, delay: far * 38, easing: OUT });
  });
}

/** Saltito de confirmación. */
export function hop(el: Element | null | undefined, height = 12): void {
  if (!el || still()) return;
  play(el, [{ translate: "0 0" }, { translate: `0 -${height}px`, offset: 0.34, easing: "cubic-bezier(.5,0,.75,.4)" }, { translate: "0 0", offset: 0.72 }, { translate: `0 -${height * 0.2}px`, offset: 0.85 }, { translate: "0 0" }], { duration: 520, easing: "cubic-bezier(.2,.8,.3,1)" });
}

/** Cascada cada vez que cambia `key`. La primera vez manda el director de la app, salvo con `first`. */
export function useCascade(scope: RefObject<Element | null>, selector: string, key: unknown, options: CascadeOptions & { first?: boolean; on?: boolean } = {}): void {
  const ready = useRef(Boolean(options.first)), latest = useRef(options); latest.current = options;
  useLayoutEffect(() => {
    if (!ready.current) { ready.current = true; return; }
    if (latest.current.on !== false) cascade(scope.current, selector, latest.current);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}
