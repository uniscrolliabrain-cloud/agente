// CODE_TERMINALS_V1 - un terminal: xterm.js pinta; los dedos, el teclado del movil y la seleccion son nuestros.
import { txt } from "../../../i18n";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import { createTypist, decodeBytes, pasteInTerminal, resizeTerminal, watchTerminal } from "../adapters/CodeTerminals";
import { classifyGesture, controlKey, keySequence, moveHandle, ownTouches, typedDiff, wordAt, type CellGrid, type CellRange } from "../adapters/terminal-touch";

export interface ScreenKeys { press: (key: string) => void; toggleControl: () => void; focus: () => void }
type Mark = { x: number; y: number };
type Menu = { range: CellRange | null; start?: Mark; end?: Mark; top: number };
const SENTINEL = " ";
const theme = { background: "#17111f", foreground: "#efe9f6", cursor: "#c9b2f2", selectionBackground: "#7950c799", black: "#2a2135", brightBlack: "#8b7d9c" };

export default function TerminalScreen({ id, keys, onSwipe, onClosed, onProblem, onControl }: {
  id: string; keys: MutableRefObject<ScreenKeys | null>; onSwipe: (dx: number, done: boolean, width: number) => void;
  onClosed: () => void; onProblem: (text: string) => void; onControl: (on: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const latest = useRef({ onSwipe, onClosed, onProblem, onControl });
  latest.current = { onSwipe, onClosed, onProblem, onControl };
  const api = useRef<{ copy: () => void; paste: () => void; all: () => void; drag: (which: "start" | "end", x: number, y: number) => void; clear: () => void } | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [online, setOnline] = useState(false);
  const [manual, setManual] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 1600); return () => window.clearTimeout(timer); }, [toast]);

  useEffect(() => {
    const box = host.current!, input = field.current!;
    const term = new Terminal({ fontSize: window.innerWidth < 768 ? 12 : 13, fontFamily: "ui-monospace, 'Roboto Mono', Menlo, Consolas, monospace", scrollback: 5000, theme, cursorBlink: false, convertEol: false, allowProposedApi: false });
    term.open(box);
    let disposed = false, range: CellRange | null = null, control = false, applied = "";
    const type = createTypist(id, () => latest.current.onProblem(txt("Sin conexión: lo último que escribiste puede no haber llegado.")));
    // tmux ya contesta a las consultas del programa; una segunda respuesta apareceria escrita.
    const swallow = () => true;
    const parser = term.parser;
    for (const query of [{ final: "c" }, { prefix: ">", final: "c" }, { prefix: "=", final: "c" }, { final: "n" }, { prefix: "?", final: "n" }, { prefix: ">", final: "q" }, { prefix: "?", final: "u" }, { intermediates: "$", final: "p" }, { prefix: "?", intermediates: "$", final: "p" }] as const) parser.registerCsiHandler(query, swallow);
    for (const code of [4, 10, 11, 12]) parser.registerOscHandler(code, (data) => data.includes("?"));
    // El modo raton de un programa se quedaria con los gestos.
    const mouse = new Set([9, 1000, 1001, 1002, 1003, 1005, 1006, 1015, 1016]);
    parser.registerCsiHandler({ prefix: "?", final: "h" }, (params) => params.length > 0 && params.every((value) => typeof value === "number" && mouse.has(value)));
    term.onData(type);

    const buffer = () => term.buffer.active;
    const screen = () => box.querySelector<HTMLElement>(".xterm-screen") ?? box;
    const cellSize = () => { const rect = screen().getBoundingClientRect(); return { rect, w: rect.width / term.cols || 7, h: rect.height / term.rows || 15 }; };
    const cellAt = (clientX: number, clientY: number) => {
      const { rect, w, h } = cellSize();
      const x = Math.max(0, Math.min(term.cols - 1, Math.floor((clientX - rect.left) / w)));
      const y = buffer().viewportY + Math.max(0, Math.min(term.rows - 1, Math.floor((clientY - rect.top) / h)));
      return { x, y, at: y * term.cols + x };
    };
    const grid = (): CellGrid => ({
      cols: term.cols, rows: buffer().length, wrapped: (y) => buffer().getLine(y)?.isWrapped === true,
      cell: (x, y) => { const cell = buffer().getLine(y)?.getCell(x); return cell && { chars: cell.getChars(), width: cell.getWidth() }; },
    });
    const place = () => {
      if (!range) return;
      const { rect, w, h } = cellSize(), base = box.getBoundingClientRect();
      const mark = (at: number, right: boolean): Mark | undefined => {
        const cell = right ? at - 1 : at, row = Math.floor(cell / term.cols) - buffer().viewportY;
        if (row < 0 || row >= term.rows) return undefined;
        return { x: rect.left - base.left + (cell % term.cols + (right ? 1 : 0)) * w, y: rect.top - base.top + (row + 1) * h };
      };
      const start = mark(range.start, false), end = mark(range.end, true);
      const above = (start?.y ?? 0) - h - 52;
      setMenu({ range, ...(start ? { start } : {}), ...(end ? { end } : {}), top: above > 4 ? above : Math.min((end?.y ?? 40) + 34, base.height - 52) });
    };
    const select = (next: CellRange) => { range = next; term.select(next.start % term.cols, Math.floor(next.start / term.cols), next.end - next.start); place(); };
    const clear = () => { range = null; term.clearSelection(); setMenu(null); };
    const copied = async (text: string) => {
      try { await navigator.clipboard.writeText(text); }
      catch {
        const area = document.createElement("textarea");
        area.value = text; area.style.cssText = "position:fixed;opacity:0";
        document.body.append(area); area.select();
        const done = document.execCommand("copy");
        area.remove();
        if (!done) { latest.current.onProblem(txt("El navegador no deja copiar.")); return; }
      }
      setToast("Copiado");
    };
    api.current = {
      copy: () => { const text = term.getSelection().split("\n").map((line) => line.trimEnd()).join("\n"); clear(); if (text) void copied(text); },
      paste: () => {
        clear();
        // Si el navegador niega el portapapeles, se pega a mano en un campo.
        void (navigator.clipboard?.readText?.() ?? Promise.reject(Error())).then((text) => { if (text) return pasteInTerminal(id, text).catch(() => latest.current.onProblem(txt("No se pudo pegar en el terminal."))); setManual(""); }, () => setManual(""));
      },
      all: () => { let last = buffer().length - 1; while (last > 0 && !buffer().getLine(last)?.translateToString(true)) last -= 1; select({ start: 0, end: (last + 1) * term.cols }); },
      drag: (which, x, y) => { if (range) select(moveHandle(range, which, cellAt(x, y).at)); },
      clear,
    };

    // --- Tamano: xterm.js, tmux y el programa siempre con las mismas filas y columnas.
    let sizing: number | undefined;
    const fit = () => {
      if (disposed || range || !box.clientWidth || !box.clientHeight) return;
      const { w, h } = cellSize();
      const cols = Math.max(20, Math.min(400, Math.floor((box.clientWidth - 12) / w))), rows = Math.max(4, Math.min(200, Math.floor((box.clientHeight - 6) / h)));
      if (`${cols}x${rows}` === applied) return;
      applied = `${cols}x${rows}`;
      term.resize(cols, rows);
      term.scrollToBottom();
      void resizeTerminal(id, cols, rows).catch(() => { applied = ""; });
    };
    const observer = new ResizeObserver(() => { window.clearTimeout(sizing); sizing = window.setTimeout(fit, 160); });
    observer.observe(box);

    const stop = watchTerminal(id, {
      online: (value) => { setOnline(value); if (value) { applied = applied && `${term.cols}x${term.rows}`; fit(); } },
      closed: () => latest.current.onClosed(),
      message: (message) => {
        if (message.t === "init") { clear(); term.reset(); term.resize(message.cols, message.rows); term.write(decodeBytes(message.data), () => { term.scrollToBottom(); fit(); }); }
        else if (message.t === "out") term.write(decodeBytes(message.data));
      },
    });
    const scrolled = term.onScroll(() => place());

    // --- Teclado del movil: campo oculto; se envia la diferencia, asi sirven el predictivo y el dictado del teclado.
    let before = SENTINEL, composing = false;
    const rearm = () => { input.value = before = SENTINEL; input.setSelectionRange(1, 1); };
    const release = () => { if (control) { control = false; latest.current.onControl(false); } };
    const send = (data: string) => {
      if (!data) return;
      clear();
      if (control) { type(controlKey(data[0]!) + data.slice(1)); release(); } else type(data);
      term.scrollToBottom();
    };
    const changed = () => { const now = input.value; send(typedDiff(before, now)); before = now; if (!composing) rearm(); };
    const press = (key: string) => {
      const data = key.length === 1 ? key : keySequence(key, term.modes.applicationCursorKeysMode);
      if (data) { if (composing) { input.blur(); input.focus({ preventScroll: true }); } send(data); rearm(); }
    };
    const down = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.ctrlKey && !event.altKey && !event.metaKey && event.key.length === 1) {
        if (event.key.toLowerCase() === "v" || (event.shiftKey && event.key.toLowerCase() === "c")) return;
        event.preventDefault(); send(controlKey(event.key));
      } else if (event.key !== "Backspace" && keySequence(event.key) && !event.metaKey) { event.preventDefault(); press(event.key); }
      else if (event.key === "Backspace") { event.preventDefault(); press("Backspace"); }
    };
    const pasted = (event: ClipboardEvent) => {
      event.preventDefault();
      const text = event.clipboardData?.getData("text/plain");
      if (text) void pasteInTerminal(id, text).catch(() => latest.current.onProblem(txt("No se pudo pegar en el terminal.")));
    };
    const composeStart = () => { composing = true; }, composeEnd = () => { composing = false; changed(); };
    input.addEventListener("input", changed);
    input.addEventListener("keydown", down);
    input.addEventListener("paste", pasted);
    input.addEventListener("compositionstart", composeStart);
    input.addEventListener("compositionend", composeEnd);
    rearm();
    const focus = () => { rearm(); input.focus({ preventScroll: true }); };
    keys.current = { press, focus, toggleControl: () => { control = !control; latest.current.onControl(control); input.focus({ preventScroll: true }); } };

    // --- Dedos: horizontal cambia de terminal, vertical desplaza, quieto selecciona, toque abre el teclado.
    let touch: { id: number; x: number; y: number; at: number; lastY: number; mode: "wait" | "scroll" | "swipe" | "held"; rest: number; speed: number } | null = null;
    let hold: number | undefined, glide = 0;
    const scrollBy = (pixels: number) => {
      const { h } = cellSize(), total = (touch?.rest ?? 0) + pixels, lines = Math.trunc(total / h);
      if (touch) touch.rest = total - lines * h;
      if (!lines) return;
      if (buffer().type === "alternate") type((keySequence(lines > 0 ? "ArrowUp" : "ArrowDown", term.modes.applicationCursorKeysMode) ?? "").repeat(Math.min(5, Math.abs(lines))));
      else { term.scrollLines(-lines); place(); }
    };
    const pointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      event.preventDefault();
      cancelAnimationFrame(glide);
      if (touch || !event.isPrimary) return;
      box.setPointerCapture(event.pointerId);
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY, at: performance.now(), lastY: event.clientY, mode: "wait", rest: 0, speed: 0 };
      hold = window.setTimeout(() => {
        if (!touch || touch.mode !== "wait") return;
        touch.mode = "held";
        navigator.vibrate?.(12);
        const { x, y } = cellAt(touch.x, touch.y), word = wordAt(grid(), x, y);
        if (word) select(word);
        else { clear(); setMenu({ range: null, top: Math.max(4, Math.min(touch.y - box.getBoundingClientRect().top - 60, box.clientHeight - 52)) }); }
      }, 450);
    };
    const pointerMove = (event: PointerEvent) => {
      if (!touch || event.pointerId !== touch.id) return;
      const dx = event.clientX - touch.x, dy = event.clientY - touch.y, bounds = box.getBoundingClientRect();
      if (touch.mode === "wait") {
        touch.mode = classifyGesture(dx, dy, touch.x - bounds.left, bounds.width, Boolean(range));
        if (touch.mode !== "wait" || Math.hypot(dx, dy) > 10) window.clearTimeout(hold);
      }
      if (touch.mode === "swipe") latest.current.onSwipe(dx, false, bounds.width);
      if (touch.mode === "scroll") { const step = event.clientY - touch.lastY; touch.speed = step * 0.6 + touch.speed * 0.4; scrollBy(step); }
      if (touch.mode === "held" && range) { const { at } = cellAt(event.clientX, event.clientY); if (at >= range.end) select(moveHandle(range, "end", at)); else if (at < range.start) select(moveHandle(range, "start", at)); }
      touch.lastY = event.clientY;
    };
    const pointerUp = (event: PointerEvent) => {
      if (!touch || event.pointerId !== touch.id) return;
      window.clearTimeout(hold);
      const { mode, x, at, speed } = touch;
      const cancelled = event.type !== "pointerup";
      touch = null;
      if (mode === "swipe") latest.current.onSwipe(cancelled ? 0 : event.clientX - x, true, box.clientWidth);
      else if (mode === "wait" && !cancelled && performance.now() - at < 450) { if (range) clear(); else { setMenu(null); focus(); } }
      else if (mode === "scroll" && !cancelled && buffer().type !== "alternate") {
        let left = speed, rest = 0;
        const { h } = cellSize();
        const step = () => { left *= 0.94; rest += left; const lines = Math.trunc(rest / h); rest -= lines * h; if (lines) { term.scrollLines(-lines); place(); } if (Math.abs(left) > 0.6 && !disposed) glide = requestAnimationFrame(step); };
        glide = requestAnimationFrame(step);
      }
    };
    const noMenu = (event: Event) => { if (window.matchMedia("(pointer:coarse)").matches) event.preventDefault(); };
    box.addEventListener("pointerdown", pointerDown, { capture: true });
    box.addEventListener("pointermove", pointerMove);
    box.addEventListener("pointerup", pointerUp);
    box.addEventListener("pointercancel", pointerUp);
    box.addEventListener("contextmenu", noMenu);
    const freeTouches = ownTouches(box);
    // Con raton y teclado fisico, xterm.js ya lo hace bien solo.
    box.addEventListener("paste", pasted, { capture: true });
    return () => {
      disposed = true;
      window.clearTimeout(hold); window.clearTimeout(sizing); cancelAnimationFrame(glide);
      observer.disconnect(); freeTouches(); scrolled.dispose(); stop();
      for (const [name, handler] of [["input", changed], ["keydown", down], ["paste", pasted], ["compositionstart", composeStart], ["compositionend", composeEnd]] as const) input.removeEventListener(name, handler as EventListener);
      box.removeEventListener("pointerdown", pointerDown, { capture: true });
      box.removeEventListener("pointermove", pointerMove); box.removeEventListener("pointerup", pointerUp); box.removeEventListener("pointercancel", pointerUp);
      box.removeEventListener("contextmenu", noMenu); box.removeEventListener("paste", pasted, { capture: true });
      keys.current = null; api.current = null;
      term.dispose();
    };
  }, [id, keys]);

  const handle = (which: "start" | "end", mark: Mark | undefined) => mark && <button type="button" className="agterm-handle" data-which={which} style={{ left: mark.x, top: mark.y }}
    aria-label={which === "start" ? txt("Principio de la selección") : txt("Final de la selección")}
    onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); }}
    // El dedo tapa el tirador: la letra que se elige es la de encima.
    onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) api.current?.drag(which, event.clientX, event.clientY - 26); }}/>;
  const keep = (event: { preventDefault: () => void }) => event.preventDefault();
  return <div className="agterm-screen">
    <div ref={host} className="agterm-host" data-online={online}/>
    <textarea ref={field} className="agterm-field" aria-label={txt("Escribir en el terminal")} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} rows={1}/>
    {!online && <p className="agterm-status" role="status">{txt("Conectando con el terminal…")}</p>}
    {menu?.range && handle("start", menu.start)}{menu?.range && handle("end", menu.end)}
    {menu && <div className="agterm-menu" role="menu" style={{ top: menu.top }} onPointerDown={keep}>
      {menu.range && <button type="button" role="menuitem" onClick={() => api.current?.copy()}>{txt("Copiar")}</button>}
      <button type="button" role="menuitem" onClick={() => api.current?.paste()}>{txt("Pegar")}</button>
      <button type="button" role="menuitem" onClick={() => api.current?.all()}>{txt("Seleccionar todo")}</button>
    </div>}
    {toast && <p className="agterm-toast" role="status">{toast}</p>}
    {manual !== null && <form className="agterm-manual" onSubmit={(event) => {
      event.preventDefault();
      if (manual) void pasteInTerminal(id, manual).catch(() => onProblem(txt("No se pudo pegar en el terminal.")));
      setManual(null);
    }}>
      <label>{txt("Pega aquí el texto")}<textarea autoFocus rows={3} value={manual} onChange={(event) => setManual(event.target.value)}/></label>
      <div><button type="button" onClick={() => setManual(null)}>{txt("Cancelar")}</button><button type="submit" disabled={!manual}>{txt("Poner en el terminal")}</button></div>
    </form>}
  </div>;
}
