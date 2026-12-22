// MOTION_V5 - dirección de escena en dominó. Lee la pantalla tal como ha quedado,
// la descompone en microelementos y los mueve con un solo reloj:
//  · entrar: de arriba abajo, cada pieza cae desde arriba y pasa de borrosa a nítida;
//  · pop: cuando un bloque ya está completo da un paso hacia fuera y vuelve, uno tras
//    otro en orden de lectura, para que la mirada los registre;
//  · salir: el mismo recorrido al revés (la última pieza primero), hacia abajo y de
//    sólida a borrosa. La pantalla nueva empieza justo cuando la anterior se vacía.
// No cambia la estructura de React: la salida se hace sobre una copia inerte.
import { bootRemaining } from "./motion-boot";

const OUT = "cubic-bezier(.22,1,.36,1)";
const LEAVE = "cubic-bezier(.45,0,.75,.3)";
const STAGE = ".v2-content:not([data-mo-leaving])";
const LAYER = '[role="dialog"], [role="alertdialog"], .mt-sheet';
const NEVER = '.agcode-shell, [data-mo-ghost], [data-mo-leaving], [hidden], script, style, [class*="skeleton"], [class*="spinner"], [class*="cursor"]';
const LEAF = new Set(["BUTTON", "A", "P", "IMG", "SVG", "INPUT", "SELECT", "TEXTAREA", "LABEL", "H2", "H3", "H4", "VIDEO", "CANVAS", "TR", "SMALL", "SUMMARY"]);
const OPENING_MS = 1600;
/** Reloj: separación entre piezas y duración total máxima de cada cascada. */
const IN = { step: 42, word: 70, spread: 760, time: 620 };
const EXIT = { step: 20, spread: 230, time: 250 };
const MAX_PIECES = 80;
/** Pop: cuántos píxeles crece un bloque en total, compás entre bloques y lo que dura cada uno. */
const POP = { grow: 15, max: 0.07, beat: 130, spread: 1100, time: 560, settle: 260 };

/** shell: el cuerpo de una tarjeta, que llega con su primera pieza y se va con ella. */
type Piece = { el: HTMLElement; rect: DOMRect; kind: "word" | "leaf" | "shell"; inner: number; block?: boolean };

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let running: Animation[] = [];
let exitUntil = 0;

function play(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions): Animation {
  const a = el.animate(frames, options);
  running.push(a);
  const done = () => { running = running.filter((x) => x !== a); };
  a.finished.then(done, done);
  return a;
}

/** Superficie visible: algo redondeado con fondo o borde, o una franja que no ocupa todo el ancho. */
function isCard(cs: CSSStyleDeclaration, width: number): boolean {
  const filled = cs.backgroundImage !== "none" || !/^(transparent|rgba\(.*, 0\))$/.test(cs.backgroundColor);
  const round = parseFloat(cs.borderTopLeftRadius) >= 8;
  return (round && (filled || parseFloat(cs.borderTopWidth) > 0)) || (filled && width < innerWidth * 0.7);
}

/** Descompone una parte de la pantalla en piezas: tarjetas (cuerpo) y microelementos. */
function collect(el: Element, out: Piece[]): void {
  if (out.length > 160 || el.matches(NEVER)) return;
  const cs = getComputedStyle(el);
  if (cs.position === "fixed" || cs.display === "none" || cs.visibility === "hidden") return;
  const html = el as HTMLElement;
  if (el.tagName === "H1") {
    const words = el.querySelectorAll<HTMLElement>(".ink-t");
    for (const w of words.length ? Array.from(words) : [html]) out.push({ el: w, rect: w.getBoundingClientRect(), kind: "word", inner: 0 });
    return;
  }
  const rect = el.getBoundingClientRect();
  const kids = Array.from(el.children);
  const into = () => kids.forEach((child) => collect(child, out));
  if (cs.display === "contents" || rect.height < 2) { into(); return; }
  if (rect.width < 2 || rect.bottom < 0 || rect.left > innerWidth || rect.right < 0) return;
  const text = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.nodeValue!.trim());
  // Una portada con fotografía es un bloque aunque llegue de borde a borde.
  const card = isCard(cs, rect.width) || (cs.backgroundImage.includes("url(") && rect.height >= 120);
  const chips = kids.length > 1 && kids.every((k) => /^(BUTTON|A|SELECT|INPUT|LABEL|LI)$/.test(k.tagName));
  if (card && kids.length && !text && (rect.height >= 76 || chips)) {
    const shell: Piece = { el: html, rect, kind: "shell", inner: 0, block: true };
    const at = out.length;
    // Un cuerpo más alto que la pantalla no se mueve entero: solo sus piezas.
    if (rect.height <= innerHeight * 1.2) out.push(shell);
    into();
    shell.inner = out.length - at - 1;
    if (shell.inner === 0) shell.kind = "leaf";
    return;
  }
  if (LEAF.has(el.tagName.toUpperCase()) || !kids.length || text || (rect.height <= 60 && !chips)) {
    out.push({ el: html, rect, kind: "leaf", inner: 0, block: rect.width >= 88 && (card || (rect.height >= 64 && /^(BUTTON|A)$/.test(el.tagName))) && !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) });
    return;
  }
  into();
}

/** Orden de lectura: de arriba abajo y de izquierda a derecha. El cuerpo va con lo suyo. */
function order(pieces: Piece[]): Piece[] {
  return [...pieces].sort((a, b) => {
    const row = Math.round((a.rect.top - b.rect.top) / 14);
    return row || a.rect.left - b.rect.left;
  });
}

/** Los bloques que se presentan: si una tarjeta agrupa varias, se presentan las de dentro. */
function blocksOf(pieces: Piece[]): Piece[] {
  const all = pieces.filter((p) => p.block && p.rect.height >= 56 && p.rect.height <= innerHeight * 0.75 && !p.el.closest(".chat-ux-v2, .ctv"));
  const inside = (p: Piece) => all.filter((q) => q !== p && p.el.contains(q.el) && q.rect.height >= 60 && q.rect.width >= p.rect.width * 0.25);
  const groups = new Set(all.filter((p) => inside(p).length > 1));
  return all.filter((p) => !groups.has(p) && !all.some((q) => q !== p && !groups.has(q) && q.el.contains(p.el)));
}

const inView = (p: Piece) => p.rect.top < innerHeight - 4 && p.rect.bottom > 0;

// Móviles justos: si la primera escena no va fluida, las siguientes conservan la cascada
// y dejan el desenfoque solo en el título y las piezas sueltas más visibles.
let light = false;
try { light = sessionStorage.getItem("agntia_motion") === "light"; } catch { /* sin memoria de sesión */ }
function watchFluency(): void {
  let frames = 0;
  const start = performance.now();
  const tick = (now: number) => {
    frames++;
    if (now - start < 700) { requestAnimationFrame(tick); return; }
    if (light || document.hidden || (frames * 1000) / (now - start) >= 34) return;
    try {
      if (localStorage.getItem("agntia_motion") === "full") return;
      sessionStorage.setItem("agntia_motion", "light");
    } catch { /* sin memoria de sesión */ }
    light = true;
  };
  requestAnimationFrame(tick);
}

/** Desmonta en dominó inverso las piezas de una copia inerte. Devuelve cuánto dura. */
function cascadeOut(pieces: Piece[]): number {
  const leaving = order(pieces.filter(inView)).reverse();
  const movers = leaving.filter((p) => p.kind !== "shell");
  const step = Math.min(EXIT.step, EXIT.spread / Math.max(1, movers.length));
  const at = new Map<Piece, number>();
  movers.forEach((p, i) => at.set(p, i * step));
  const total = Math.max(0, movers.length - 1) * step;
  for (const p of leaving) {
    if (p.kind === "shell") {
      // El cuerpo se va cuando ya no le queda nada dentro.
      const last = Math.max(0, ...movers.filter((m) => p.el.contains(m.el)).map((m) => at.get(m)!));
      play(p.el, [{ opacity: 0, translate: "0 18px", offset: 1 }], { duration: EXIT.time, delay: last, easing: LEAVE, fill: "forwards" });
      continue;
    }
    const blur = light && p.kind === "leaf" ? {} : { filter: "blur(7px)" };
    play(p.el, [{ opacity: 0, translate: "0 24px", scale: ".985", ...blur, offset: 1 }], { duration: EXIT.time, delay: at.get(p)!, easing: LEAVE, fill: "forwards" });
  }
  return total + EXIT.time;
}

/** Cambio de pantalla: la actual se desmonta pieza a pieza sobre la nueva, que espera. */
export function withSceneTransition(apply: () => void): void {
  const stage = document.querySelector<HTMLElement>(STAGE);
  const parent = stage?.parentElement;
  if (!stage || !parent || reduced() || document.hidden) { queueMicrotask(apply); return; }
  document.querySelectorAll("[data-mo-leaving]").forEach((n) => n.remove());

  const live = [stage, ...Array.from(stage.querySelectorAll<HTMLElement>("*"))];
  if (live.length > 3500) { queueMicrotask(apply); return; }
  const pieces: Piece[] = [];
  Array.from(stage.children).forEach((n) => collect(n, pieces));
  const copy = stage.cloneNode(true) as HTMLElement;
  const twins = [copy, ...Array.from(copy.querySelectorAll<HTMLElement>("*"))];
  const index = new Map(live.map((n, i) => [n, i] as const));
  const moving = pieces.map((p) => ({ ...p, el: twins[index.get(p.el)!] }));

  const box = stage.getBoundingClientRect();
  const home = parent.getBoundingClientRect();
  copy.setAttribute("data-mo-leaving", "");
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("inert", "");
  Object.assign(copy.style, { position: "absolute", left: `${box.left - home.left}px`, top: `${box.top - home.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  // Los fondos de página no viajan: debajo ya está el de la pantalla nueva.
  const solid = new Set<Element>(moving.map((p) => p.el));
  const stripped = new Set<Element>();
  for (const p of moving) {
    for (let n: HTMLElement | null = p.el.parentElement; n && !stripped.has(n); n = n.parentElement) {
      if (solid.has(n)) continue;
      stripped.add(n);
      n.style.setProperty("background", "transparent", "important");
      n.style.setProperty("border-color", "transparent", "important");
      n.style.setProperty("box-shadow", "none", "important");
      if (n === copy) break;
    }
  }
  const scrolled = live.map((n, i) => [i, n.scrollTop, n.scrollLeft] as const).filter(([, y, x]) => y || x);

  queueMicrotask(() => {
    exitUntil = performance.now() + EXIT.spread + EXIT.time;
    apply();
    parent.append(copy);
    for (const [i, y, x] of scrolled) { twins[i].scrollTop = y; twins[i].scrollLeft = x; }
    const time = cascadeOut(moving);
    window.setTimeout(() => copy.remove(), time + 60);
  });
}

/** Mientras una pantalla se desmonta, sus ventanas internas ya van en la copia. */
export const sceneLeaving = () => performance.now() < exitUntil;

/** Ventanas y menús que se cierran: primero se vacían en dominó y luego se disuelven. */
export function leaveLayer(copy: HTMLElement): void {
  const layer = copy.matches(LAYER) ? copy : copy.querySelector<HTMLElement>(LAYER);
  if (!layer) return;
  const pieces: Piece[] = [];
  Array.from(layer.children).forEach((n) => collect(n, pieces));
  if (pieces.length) cascadeOut(pieces);
}

function protagonist(pieces: Piece[]): Piece | null {
  let best: Piece | null = null;
  let score = 0;
  for (const p of pieces) {
    if (p.kind !== "shell" || p.rect.top > innerHeight * 0.72 || p.rect.height < 84) continue;
    const visible = Math.min(p.rect.bottom, innerHeight) - Math.max(p.rect.top, 0);
    const s = ((visible * p.rect.width) / (innerHeight * innerWidth)) * (goldButton(p.el) ? 2.4 : 1) * (1.4 - p.rect.top / innerHeight);
    if (s > Math.max(0.04, score * 1.05)) { best = p; score = s; }
  }
  return best;
}

/** La acción principal es la única con el degradado que acaba en dorado. */
function goldButton(scope: HTMLElement): HTMLElement | null {
  const options = scope.matches("button, a") ? [scope] : Array.from(scope.querySelectorAll<HTMLElement>("button, a")).slice(0, 8);
  return options.find((b) => b.offsetWidth > 72 && /233, 197, 126|236, 201, 131/.test(getComputedStyle(b).backgroundImage)) ?? null;
}

function sheen(button: HTMLElement, delay: number): void {
  button.dataset.moSheen = getComputedStyle(button).position === "static" ? "rel" : "own";
  button.style.setProperty("--mo-sheen-delay", `${Math.round(delay)}ms`);
  window.setTimeout(() => { delete button.dataset.moSheen; button.style.removeProperty("--mo-sheen-delay"); }, delay + 1300);
}

const FIGURE = /^([+\-−]?\s?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(\s?(?:€|%|h|k|M))?$/;

/** Las cifras grandes llegan contando. Al final queda exactamente el texto original. */
function countUp(scope: HTMLElement, delay: number): void {
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  let found = 0;
  for (let n = walker.nextNode() as Text | null; n && found < 6; n = walker.nextNode() as Text | null) {
    const node = n;
    const original = node.nodeValue ?? "";
    const m = FIGURE.exec(original.trim());
    const holder = node.parentElement;
    if (!m || !holder || holder.childNodes.length !== 1 || parseFloat(getComputedStyle(holder).fontSize) < 20) continue;
    const decimals = m[3]?.length ?? 0;
    const value = Number(`${m[2].replace(/\./g, "")}.${m[3] ?? "0"}`);
    if (value < 2) continue;
    found++;
    const format = new Intl.NumberFormat("es-ES", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: m[2].includes(".") });
    const start = performance.now() + delay;
    let last = original;
    const frame = (now: number) => {
      // Si la aplicación ha escrito otro valor entretanto, manda el suyo.
      if (!node.isConnected || node.nodeValue !== last) return;
      const t = Math.min(1, Math.max(0, (now - start) / 780));
      last = t >= 1 ? original : `${m[1]}${format.format(value * (1 - (1 - t) ** 4))}${m[4] ?? ""}`;
      node.nodeValue = last;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}

/** Una luz cruza despacio detrás de la mirada, una sola vez, y se apaga. */
function atmosphere(title: HTMLElement | undefined, delay: number): void {
  const stage = document.querySelector(STAGE)?.getBoundingClientRect();
  if (!stage) return;
  document.querySelector(".mo-atmos")?.remove();
  const box = document.createElement("div");
  box.className = "mo-atmos";
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = `left:${stage.left}px;top:${stage.top}px;width:${stage.width}px;height:${stage.height}px`;
  const light = document.createElement("i");
  const at = title?.getBoundingClientRect();
  light.style.top = `${at ? at.top + at.height / 2 - stage.top : stage.height * 0.25}px`;
  box.append(light);
  document.body.append(box);
  light.animate(
    [
      { opacity: 0, translate: "-34% -50%", scale: ".8" },
      { opacity: 1, offset: 0.42 },
      { opacity: 0, translate: "22% -50%", scale: "1.18" },
    ],
    { duration: 2400, delay, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" },
  ).finished.then(() => box.remove(), () => box.remove());
}

export function installSceneDirector(): () => void {
  if (typeof MutationObserver === "undefined" || typeof IntersectionObserver === "undefined" || reduced()) return () => {};
  let openedAt = -Infinity;
  let heroPlayed = false;

  const land = (el: Element, delay: number, blur: number, fall = 16, time = IN.time) =>
    play(el, [{ opacity: 0, translate: `0 -${fall}px`, ...(blur ? { scale: ".985", filter: `blur(${blur}px)` } : {}), offset: 0 }], { duration: time, delay, easing: OUT, fill: "backwards" });

  // Un solo compás para los pops de toda la escena, aunque los datos lleguen por partes.
  let popAt = -Infinity;
  let typedAt = -Infinity;
  const pop = (p: Piece, ready: number, beat: number): number => {
    const now = performance.now();
    const at = Math.max(now + ready, popAt + beat);
    popAt = at;
    const grow = 1 + Math.min(POP.max, POP.grow / Math.max(p.rect.width, p.rect.height));
    const glow = light ? {} : { boxShadow: "0 16px 38px -14px color-mix(in srgb, var(--cv3-accent) 48%, transparent)" };
    play(p.el, [{ offset: 0, easing: "cubic-bezier(.2,.8,.3,1)" }, { scale: String(grow), ...glow, offset: 0.36, easing: "cubic-bezier(.4,0,.2,1)" }, { offset: 1 }], { duration: POP.time, delay: at - now });
    return at - now;
  };

  // Lo que queda más abajo cae en su sitio al llegar a ello, una vez.
  const later = new WeakMap<Element, Piece>();
  const below = new IntersectionObserver((entries) => {
    let i = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      below.unobserve(e.target);
      const wait = Math.min(i++, 6) * 40;
      land(e.target, wait, light ? 0 : 5, 12, 480);
      const piece = later.get(e.target);
      if (piece) pop(piece, wait + 260, 90);
      countUp(e.target as HTMLElement, 0);
    }
  }, { rootMargin: "0px 0px 24px 0px" });

  const cascadeIn = (nodes: Element[], base: number, scene: boolean, fresh: boolean) => {
    const pieces: Piece[] = [];
    nodes.forEach((n) => collect(n, pieces));
    if (!pieces.length) return;
    const sorted = order(pieces);
    const seen = sorted.filter(inView);
    const shells = pieces.filter((p) => p.kind === "shell");
    const blocks = blocksOf(sorted);
    if (scene) {
      for (const p of sorted) {
        if (!inView(p) && p.rect.top > 0 && !shells.some((s) => s !== p && s.el.contains(p.el))) {
          if (blocks.includes(p)) later.set(p.el, p);
          below.observe(p.el);
        }
      }
    }
    const hero = scene && !heroPlayed ? protagonist(seen) : null;
    if (hero) heroPlayed = true;

    // Un solo reloj para toda la pantalla: cada pieza empuja a la siguiente.
    const movers = seen.filter((p) => p.kind !== "shell");
    const step = Math.min(IN.step, IN.spread / Math.max(1, movers.length));
    const at = new Map<Piece, number>();
    let clock = base;
    movers.forEach((p, i) => { at.set(p, clock); if (i < MAX_PIECES) clock += p.kind === "word" ? Math.max(step, Math.min(IN.word, 420 / movers.filter((m) => m.kind === "word").length)) : step; });

    for (const p of seen) {
      if (p.kind === "shell") {
        const first = Math.min(...movers.filter((m) => p.el.contains(m.el)).map((m) => at.get(m)!), clock);
        const from = Math.max(base, first - 70);
        play(p.el, [{ opacity: 0, translate: `0 -${p === hero ? 26 : 18}px`, scale: p === hero ? ".955" : ".985", offset: 0 }], { duration: p === hero ? 900 : IN.time, delay: from, easing: OUT, fill: "backwards" });
        continue;
      }
      const nested = shells.some((s) => s.el.contains(p.el));
      land(p.el, at.get(p)!, p.kind === "word" ? 9 : light && nested ? 0 : 7, p.kind === "word" ? 20 : 16, p.kind === "word" ? 760 : IN.time);
      countUp(p.el, at.get(p)!);
    }
    // Mientras se escribe en un filtro, los resultados llegan sin presentarse.
    let presented = clock;
    if (performance.now() - typedAt > 700) {
      const shown = blocks.filter(inView);
      const beat = Math.min(POP.beat, POP.spread / Math.max(1, shown.length));
      for (const p of shown) {
        const own = movers.filter((m) => p.el.contains(m.el)).map((m) => at.get(m)!);
        const complete = Math.max(base, ...own);
        presented = pop(p, complete + (p === hero ? POP.settle + 160 : POP.settle), beat);
      }
    }
    if (fresh) {
      const title = pieces.find((p) => p.kind === "word");
      atmosphere(title?.el, base + 40);
      const action = seen.map((p) => goldButton(p.el)).find(Boolean);
      if (action) sheen(action, Math.max(clock, presented) + 420);
      window.setTimeout(watchFluency, base);
    }
  };

  const observer = new MutationObserver((records) => {
    const added = new Set<Element>();
    const layers = new Set<Element>();
    let fresh = false;
    for (const r of records) {
      r.addedNodes.forEach((n) => {
        if (!(n instanceof Element) || !n.isConnected || n.matches(".mo-atmos") || n.closest(NEVER)) return;
        const layer = n.matches(LAYER) ? n : n.querySelector(LAYER);
        if (layer) { layers.add(layer); if (n === layer || !n.querySelector(STAGE)) return; }
        if (n.closest(LAYER)) return;
        const stage = n.closest(STAGE) ? n : n.querySelector(STAGE);
        if (!stage) return;
        const opens = stage !== n || Boolean(n.parentElement?.matches(`${STAGE}, .v2-pane`));
        // Dentro del chat solo se dirige su apertura; después manda su propio ritmo.
        if (!opens && n.closest(".chat-ux-v2, .ctv")) return;
        if (opens) fresh = true;
        added.add(stage);
      });
    }
    layers.forEach((l) => cascadeIn(Array.from(l.children), 150, false, false));
    if (!added.size) return;
    const tops = Array.from(added).filter((n) => { for (let p = n.parentElement; p; p = p.parentElement) if (added.has(p)) return false; return true; });
    const now = performance.now();
    const wait = Math.max(bootRemaining() + (document.getElementById("mo-boot") ? 300 : 0), exitUntil - now - 110, 0);
    if (fresh) { openedAt = now + wait; heroPlayed = false; popAt = -Infinity; below.disconnect(); }
    const opening = now - openedAt < OPENING_MS;
    // La portada del chat tiene su entrada propia, enlazada con el vuelo del emblema.
    const home = tops.some((n) => n.querySelector(".cux-home"));
    if (home) return;
    cascadeIn(tops, wait, opening, fresh);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Quien usa la aplicación manda: al tocar o desplazar, la escena termina enseguida.
  const typing = (e: Event) => { if ((e.target as Element | null)?.matches?.("input, textarea")) typedAt = performance.now(); };
  window.addEventListener("input", typing);
  const hurry = () => { running.forEach((a) => { a.playbackRate = 3; }); };
  const passive = { passive: true } as const;
  const kinds = ["pointerdown", "wheel", "keydown"] as const;
  for (const type of kinds) window.addEventListener(type, hurry, passive);
  return () => {
    observer.disconnect();
    below.disconnect();
    window.removeEventListener("input", typing);
    for (const type of kinds) window.removeEventListener(type, hurry);
  };
}
