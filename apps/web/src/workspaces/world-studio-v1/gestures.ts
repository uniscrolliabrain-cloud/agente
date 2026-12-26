// WORLD_STUDIO_V1 - un botón, tres gestos: tocar, mantener pulsado y deslizar.
// Lógica pura, sin React ni DOM, para poder probarla. Un gesto resuelve una sola cosa.
export const HOLD_MS = 450;
export const STEP_PX = 26;
export const SLOP_PX = 9;

export interface MorphCallbacks { onTap: () => void; onHold: () => void; onStep: (direction: 1 | -1) => void; onHoldStart?: () => void; onEnd?: () => void }
type Timers = { set: (fn: () => void, ms: number) => unknown; clear: (id: unknown) => void };
const realTimers: Timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>) };

export function createMorphGesture(cb: () => MorphCallbacks, timers: Timers = realTimers) {
  let g: { id: number; x: number; y: number; anchor: number; phase: "press" | "slide" | "spent" } | null = null;
  let timer: unknown = null;
  const stopTimer = () => { if (timer !== null) timers.clear(timer); timer = null; };
  const finish = () => { stopTimer(); if (g) cb().onEnd?.(); g = null; };
  return {
    down(id: number, x: number, y: number) {
      // Un segundo dedo anula el gesto: ni toca ni cambia nada.
      if (g) { stopTimer(); g.phase = "spent"; return false; }
      g = { id, x, y, anchor: x, phase: "press" };
      cb().onHoldStart?.();
      timer = timers.set(() => { timer = null; if (g?.phase === "press") { g.phase = "spent"; cb().onHold(); } }, HOLD_MS);
      return true;
    },
    move(id: number, x: number, y: number) {
      if (!g || g.id !== id || g.phase === "spent") return;
      const dx = x - g.x, dy = y - g.y;
      if (g.phase === "press") {
        if (Math.hypot(dx, dy) < SLOP_PX) return;
        stopTimer();
        // Hacia arriba o abajo no es para este botón.
        if (Math.abs(dy) > Math.abs(dx)) { g.phase = "spent"; return; }
        g.phase = "slide";
      }
      while (Math.abs(x - g.anchor) >= STEP_PX) {
        const direction = x > g.anchor ? 1 : -1;
        g.anchor += direction * STEP_PX;
        cb().onStep(direction);
      }
    },
    up(id: number) {
      if (!g || g.id !== id) return;
      const tap = g.phase === "press";
      finish();
      if (tap) cb().onTap();
    },
    cancel(id?: number) { if (!g || (id !== undefined && g.id !== id)) return; finish(); },
    active: () => g !== null,
  };
}

/** Recorrido circular: tras la última vuelve la primera. */
export const wrap = (index: number, size: number) => ((index % size) + size) % size;

/** A qué pantalla se va al soltar un deslizamiento. */
export function settlePage(page: number, dx: number, width: number, pages: number, velocity = 0): number {
  const far = Math.abs(dx) > width * 0.22 || (Math.abs(velocity) > 0.45 && Math.abs(dx) > 24);
  if (!far) return page;
  return Math.max(0, Math.min(pages - 1, page + (dx < 0 ? 1 : -1)));
}
