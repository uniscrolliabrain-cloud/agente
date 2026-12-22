// MOTION_V1 - luz que sigue al puntero sobre la acción principal (canon IAMotion:
// «glow localizado»). Un solo oyente delegado; solo escribe dos variables CSS.
const SELECTOR = ".mt-upload, .cux-send, .v2-send, [data-light]";

export function installPointerLight(): () => void {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let lit: HTMLElement | null = null;
  const move = (e: PointerEvent) => {
    const el = (e.target as Element | null)?.closest?.(SELECTOR) as HTMLElement | null;
    if (lit && lit !== el) { lit.style.setProperty("--mo-glow", "0"); lit = null; }
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mo-x", `${e.clientX - r.left}px`);
    el.style.setProperty("--mo-y", `${e.clientY - r.top}px`);
    el.style.setProperty("--mo-glow", "1");
    lit = el;
  };
  const leave = () => { lit?.style.setProperty("--mo-glow", "0"); lit = null; };
  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerdown", move, { passive: true });
  document.addEventListener("pointerup", leave, { passive: true });
  document.addEventListener("pointercancel", leave, { passive: true });
  return () => {
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerdown", move);
    document.removeEventListener("pointerup", leave);
    document.removeEventListener("pointercancel", leave);
  };
}

/** Cambio de tema con un círculo de luz que se abre desde `origin` (View Transitions). */
export function withThemeTransition(apply: () => void, origin?: { x: number; y: number }): void {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(); return; }
  const root = document.documentElement;
  if (origin) { root.style.setProperty("--mo-origin-x", `${origin.x}px`); root.style.setProperty("--mo-origin-y", `${origin.y}px`); }
  root.classList.add("mo-theme-switch");
  doc.startViewTransition(apply).finished.finally(() => root.classList.remove("mo-theme-switch"));
}
