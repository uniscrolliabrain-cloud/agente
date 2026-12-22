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

type VTDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void>; ready?: Promise<void> } };
let scene = 0;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Cambio de pantalla: la escena actual se aleja y se desenfoca mientras entra la nueva. */
export function withSceneTransition(apply: () => void): void {
  const doc = document as VTDoc;
  if (!doc.startViewTransition || reduced() || document.documentElement.classList.contains("mo-theme-switch")) { apply(); return; }
  const root = document.documentElement;
  const turn = ++scene;
  root.classList.add("mo-nav");
  // Si se cambia de pantalla muy rápido, la última transición es la que cierra.
  const done = () => { if (turn === scene) root.classList.remove("mo-nav"); };
  const vt = doc.startViewTransition(apply);
  vt.ready?.catch(() => {});
  vt.finished.then(done, done);
}

// Lo que se cierra (ventanas, menús, hojas, fondos) no desaparece de golpe: se deja
// una copia visual inerte en su sitio que se aleja, se desenfoca y se borra.
const EXIT = '[role="dialog"], [aria-modal="true"], [role="menu"], [role="listbox"], [role="tooltip"], .mt-sheet, [class*="scrim"]';
const FLOATING = new Set(["fixed", "absolute", "sticky"]);

export function installExitGhosts(): () => void {
  if (typeof MutationObserver === "undefined" || reduced()) return () => {};
  const ghost = (node: Element, parent: Node, next: Node | null) => {
    if (!(parent as Element).isConnected || node.closest?.(".agcode-shell") || (parent as Element).closest?.(".agcode-shell")) return;
    if (!(node.matches(EXIT) || node.querySelector(EXIT))) return;
    const copy = node.cloneNode(true) as HTMLElement;
    copy.setAttribute("data-mo-ghost", "");
    copy.setAttribute("aria-hidden", "true");
    copy.setAttribute("inert", "");
    copy.removeAttribute("id");
    copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    try { parent.insertBefore(copy, next && next.parentNode === parent ? next : null); } catch { return; }
    // Solo capas flotantes: si la copia ocuparía sitio en la página, se retira ya.
    const target = copy.matches(EXIT) ? copy : (copy.querySelector(EXIT) as HTMLElement | null);
    const pos = target ? getComputedStyle(target).position : "static";
    const own = getComputedStyle(copy).position;
    if (!FLOATING.has(own) && !FLOATING.has(pos)) { copy.remove(); return; }
    const done = () => copy.remove();
    copy.addEventListener("animationend", done, { once: true });
    window.setTimeout(done, 700);
  };
  const obs = new MutationObserver((records) => {
    for (const r of records) {
      r.removedNodes.forEach((n) => {
        if (n.nodeType === 1 && !(n as Element).hasAttribute("data-mo-ghost")) ghost(n as Element, r.target, r.nextSibling);
      });
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });
  return () => obs.disconnect();
}
