// CODE_TERMINALS_V1 - reglas de los gestos y la seleccion tactil, sin navegador: asi se prueban solas.

export const EDGE = 24; // Android usa los bordes laterales para «atras».
export type Gesture = "wait" | "scroll" | "swipe";
export function classifyGesture(dx: number, dy: number, startX: number, width: number, selecting: boolean): Gesture {
  const x = Math.abs(dx), y = Math.abs(dy);
  if (x > 14 && x > y * 1.6) return selecting || startX < EDGE || startX > width - EDGE ? "wait" : "swipe";
  return y > 8 && y >= x ? "scroll" : "wait";
}
export type SwipeResult = { kind: "go"; index: number } | { kind: "create" } | { kind: "stay"; why?: "unused" | "limit" };
/** Izquierda: siguiente, y en el ultimo uno nuevo. Derecha: anterior. Solo al pasar un tercio del ancho. */
export function swipeResult(dx: number, width: number, index: number, terminals: readonly { used: boolean }[], max: number): SwipeResult {
  if (Math.abs(dx) < width / 3) return { kind: "stay" };
  if (dx > 0) return index > 0 ? { kind: "go", index: index - 1 } : { kind: "stay" };
  if (index < terminals.length - 1) return { kind: "go", index: index + 1 };
  if (terminals[index]?.used === false) return { kind: "stay", why: "unused" };
  return terminals.length >= max ? { kind: "stay", why: "limit" } : { kind: "create" };
}
/** En el primero hacia la derecha solo rebota. */
export const swipeOffset = (dx: number, index: number) => dx > 0 && index === 0 ? dx * 0.2 : dx;

/** Tras un arrastre rapido Chrome sigue «deslizando» y se come el toque siguiente. Sin gesto suyo, no pasa. */
export function ownTouches(element: HTMLElement) {
  const own = (event: Event) => { if (event.cancelable) event.preventDefault(); };
  element.addEventListener("touchstart", own, { passive: false });
  return () => element.removeEventListener("touchstart", own);
}
export const MIN_PANEL = 132;
export const HIDE_BELOW = 84;
/** Siempre quedan a la vista el campo de texto y unas lineas del terminal. */
export function panelHeight(ratio: number, available: number, composer: number) {
  return Math.round(Math.max(MIN_PANEL, Math.min(ratio * available, available - composer - 64)));
}

export interface CellGrid { cols: number; rows: number; cell: (x: number, y: number) => { chars: string; width: number } | undefined; wrapped: (y: number) => boolean }
export interface CellRange { start: number; end: number }
const separators = /[\s"'`()<>{}[\]|]/;
/** Palabra bajo el dedo, en posiciones y*cols+x. Un enlace partido por el ancho se coge entero. */
export function wordAt(grid: CellGrid, x: number, y: number): CellRange | null {
  const part = (at: number) => {
    const cell = grid.cell(at % grid.cols, Math.floor(at / grid.cols));
    return Boolean(cell) && (cell!.width === 0 || (cell!.chars !== "" && !separators.test(cell!.chars)));
  };
  let start = y * grid.cols + x, end = start + 1;
  if (!part(start)) return null;
  while (start > 0 && (start % grid.cols !== 0 || grid.wrapped(start / grid.cols)) && part(start - 1)) start -= 1;
  while (end < grid.rows * grid.cols && (end % grid.cols !== 0 || grid.wrapped(end / grid.cols)) && part(end)) end += 1;
  return { start, end };
}
/** Mueve un tirador sin que los dos se crucen ni la seleccion quede vacia. */
export const moveHandle = (range: CellRange, which: "start" | "end", at: number): CellRange =>
  which === "start" ? { start: Math.min(at, range.end - 1), end: range.end } : { start: range.start, end: Math.max(at + 1, range.start + 1) };

/** Lo que cambio en el campo oculto del teclado del movil, dicho en teclas. */
export function typedDiff(before: string, after: string) {
  const a = Array.from(before), b = Array.from(after);
  let same = 0;
  while (same < a.length && same < b.length && a[same] === b[same]) same += 1;
  return "\x7f".repeat(a.length - same) + b.slice(same).join("").replace(/\r?\n/g, "\r");
}
export const controlKey = (char: string) => /^[a-zA-Z@[\\\]^_ ]$/.test(char) ? String.fromCharCode(char.toUpperCase().charCodeAt(0) & 31) : char;
export type TerminalKeyName = "Escape" | "Tab" | "Enter" | "Backspace" | "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Home" | "End" | "Delete" | "PageUp" | "PageDown";
export function keySequence(key: string, application = false): string | undefined {
  const arrow = { ArrowUp: "A", ArrowDown: "B", ArrowRight: "C", ArrowLeft: "D", Home: "H", End: "F" }[key];
  if (arrow) return (application ? "\x1bO" : "\x1b[") + arrow;
  return { Escape: "\x1b", Tab: "\t", Enter: "\r", Backspace: "\x7f", Delete: "\x1b[3~", PageUp: "\x1b[5~", PageDown: "\x1b[6~" }[key];
}
