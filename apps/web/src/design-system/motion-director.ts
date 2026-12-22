// MOTION_V3 - dirección de escena. En vez de animar por nombre de clase, lee la
// pantalla tal como ha quedado y decide el orden de la mirada: título, protagonista
// y, después, lo que acompaña. Solo el título y el protagonista llevan desenfoque.
// No cambia la estructura de React: anima, y al terminar no deja rastro.
import { bootRemaining } from "./motion-boot";

const CINE = "cubic-bezier(.16,1,.3,1)";
const OUT = "cubic-bezier(.22,1,.36,1)";
const STAGE = ".v2-content";
const SKIP = '.agcode-shell, .chat-ux-v2, .ctv, [data-mo-ghost], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [role="tooltip"], [hidden], script, style, [class*="skeleton"], [class*="spinner"]';
const LEAF = new Set(["BUTTON", "A", "P", "IMG", "SVG", "INPUT", "SELECT", "TEXTAREA", "LABEL", "H2", "H3", "H4", "VIDEO", "CANVAS", "TABLE", "SMALL"]);
const STEP = 45;
const MAX_STEPS = 11;
const OPENING_MS = 1600;

type Beat = { el: HTMLElement; rect: DOMRect; card: boolean };

function isCard(cs: CSSStyleDeclaration): boolean {
  const filled = cs.backgroundImage !== "none" || !/^(transparent|rgba\(.*, 0\))$/.test(cs.backgroundColor);
  return parseFloat(cs.borderTopLeftRadius) >= 8 && (filled || parseFloat(cs.borderTopWidth) > 0);
}

/** Descompone la pantalla en golpes de vista: lo más grande que se lee de una vez. */
function collect(el: Element, beats: Beat[], titles: HTMLElement[]): void {
  if (beats.length > 70 || el.matches(SKIP)) return;
  if (el.tagName === "H1") { titles.push(el as HTMLElement); return; }
  const cs = getComputedStyle(el);
  if (cs.position === "fixed" || cs.display === "none" || cs.visibility === "hidden") return;
  const rect = el.getBoundingClientRect();
  const into = () => { for (const child of Array.from(el.children)) collect(child, beats, titles); };
  if (cs.display === "contents" || rect.height < 2) { into(); return; }
  if (rect.width < 2 || rect.bottom < 0) return;
  if (el.querySelector("h1")) { into(); return; }
  const card = isCard(cs);
  const kids = Array.from(el.children);
  const ownText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.nodeValue!.trim());
  const leaf = LEAF.has(el.tagName.toUpperCase()) || !kids.length || ownText;
  // Una rejilla o lista de piezas grandes no es un golpe: lo es cada pieza.
  const pieces = !card && kids.length > 1 && kids[0].getBoundingClientRect().height >= 56;
  if (leaf || (card && rect.height <= innerHeight) || (!pieces && rect.height <= innerHeight * 0.34)) {
    beats.push({ el: el as HTMLElement, rect, card });
    return;
  }
  into();
}

function protagonist(beats: Beat[]): Beat | null {
  let best: Beat | null = null;
  let score = 0;
  for (const b of beats) {
    if (!b.card || b.rect.top > innerHeight * 0.72) continue;
    const visible = Math.min(b.rect.bottom, innerHeight) - Math.max(b.rect.top, 0);
    const share = (visible * b.rect.width) / (innerHeight * innerWidth);
    // Una barra de búsqueda o de filtros nunca es la protagonista.
    if (b.rect.height < 84 || share < 0.05) continue;
    const s = share * (goldButton(b.el) ? 2.4 : 1) * (1.4 - b.rect.top / innerHeight);
    if (s > score * 1.05) { best = b; score = s; }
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
  if (typeof MutationObserver === "undefined" || typeof IntersectionObserver === "undefined") return () => {};
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  let openedAt = -Infinity;
  let heroPlayed = false;
  let running: Animation[] = [];
  const play = (el: Element, frames: Keyframe[] | PropertyIndexedKeyframes, options: KeyframeAnimationOptions) => {
    const a = el.animate(frames, { fill: "backwards", ...options });
    running.push(a);
    a.finished.then(() => { running = running.filter((x) => x !== a); }, () => {});
  };
  const settle = (el: Element, delay: number, duration = 560) =>
    play(el, { opacity: [0, 1], translate: ["0 10px", "0 0"] }, { duration, delay, easing: OUT });

  // Lo que queda más abajo aparece al llegar a ello, una vez.
  const below = new IntersectionObserver((entries) => {
    let i = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      below.unobserve(e.target);
      settle(e.target, Math.min(i++, 5) * STEP, 480);
      countUp(e.target as HTMLElement, 0);
    }
  }, { rootMargin: "0px 0px 24px 0px" });

  const direct = (nodes: Element[], opening: boolean, fresh: boolean) => {
    const beats: Beat[] = [];
    const titles: HTMLElement[] = [];
    nodes.forEach((n) => collect(n, beats, titles));
    if (!beats.length && !titles.length) return;
    if (!opening) {
      // Fuera de la apertura solo se acompaña lo que llega; sin protagonistas.
      beats.filter((b) => b.rect.top < innerHeight).slice(0, 10).forEach((b, i) => settle(b.el, i * 30, 320));
      return;
    }
    const base = bootRemaining() + (document.getElementById("mo-boot") ? 300 : document.documentElement.classList.contains("mo-nav") ? 120 : 0);
    titles.forEach((h) => {
      const words = h.querySelectorAll(".ink-t");
      const parts: Element[] = words.length ? Array.from(words) : [h];
      const gap = Math.min(85, 560 / parts.length);
      parts.forEach((w, i) => play(
        w,
        { opacity: [0, 1], translate: ["0 .28em", "0 0"], filter: ["blur(8px)", "blur(0px)"] },
        { duration: 820, delay: base + 40 + i * gap, easing: OUT },
      ));
    });
    if (fresh) atmosphere(titles[0], base + 60);

    beats.sort((a, b) => Math.round((a.rect.top - b.rect.top) / 20) || a.rect.left - b.rect.left);
    const seen = beats.filter((b) => b.rect.top < innerHeight - 8);
    const hero = heroPlayed ? null : protagonist(seen);
    if (hero) heroPlayed = true;
    let i = 0;
    for (const b of beats) {
      if (!seen.includes(b)) { below.observe(b.el); continue; }
      if (b === hero) continue;
      // El protagonista llega primero; lo que tiene debajo espera a que se pose.
      const after = hero && b.rect.top >= hero.rect.top ? 170 : 0;
      const delay = base + 130 + after + Math.min(i++, MAX_STEPS) * STEP;
      settle(b.el, delay);
      countUp(b.el, delay);
    }
    if (hero) {
      const delay = base + 190;
      play(hero.el, [
        { opacity: 0, scale: ".94", translate: "0 14px", filter: "blur(14px)", easing: CINE },
        { opacity: 1, scale: "1.006", translate: "0 0", filter: "blur(0px)", offset: 0.72, easing: "ease-in-out" },
        { opacity: 1, scale: "1", translate: "0 0", filter: "blur(0px)" },
      ], { duration: 1050, delay });
      countUp(hero.el, delay + 120);
    }
    const action = seen.map((b) => goldButton(b.el)).find(Boolean);
    if (action && fresh) sheen(action, base + 900);
  };

  const observer = new MutationObserver((records) => {
    const added = new Set<Element>();
    let fresh = false;
    for (const r of records) {
      r.addedNodes.forEach((n) => {
        if (!(n instanceof Element) || !n.isConnected || n.matches(".mo-atmos, [data-mo-ghost]")) return;
        const stage = n.closest(STAGE) ? n : n.querySelector(STAGE);
        if (!stage || n.closest(SKIP)) return;
        if (stage !== n || n.parentElement?.matches(`${STAGE}, .v2-pane`)) fresh = true;
        added.add(stage);
      });
    }
    if (!added.size) return;
    const tops = Array.from(added).filter((n) => { for (let p = n.parentElement; p; p = p.parentElement) if (added.has(p)) return false; return true; });
    if (fresh) { openedAt = performance.now() + bootRemaining(); heroPlayed = false; below.disconnect(); }
    direct(tops, performance.now() - openedAt < OPENING_MS, fresh);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Quien usa la aplicación manda: al tocar o desplazar, la escena termina enseguida.
  const hurry = () => { running.forEach((a) => { a.playbackRate = 3.5; }); };
  const passive = { passive: true } as const;
  for (const type of ["pointerdown", "wheel", "keydown"] as const) window.addEventListener(type, hurry, passive);
  return () => {
    observer.disconnect();
    below.disconnect();
    for (const type of ["pointerdown", "wheel", "keydown"] as const) window.removeEventListener(type, hurry);
  };
}
