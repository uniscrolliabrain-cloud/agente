// MOTION_V3 - apertura de marca. El emblema vive en index.html (se ve antes de
// que cargue la aplicación). Al estar todo listo, viaja hasta su sitio en la
// pantalla (el emblema de LAIA del chat o el de la barra inferior) y la aplicación
// aparece debajo; si no hay sitio, se aleja y se disuelve.
const MIN_VISIBLE = 1150;
const boot = () => document.getElementById("mo-boot");
let released = false;

/** Milisegundos que faltan para que la apertura deje ver la aplicación. */
export function bootRemaining(): number {
  return boot() && !released ? Math.max(0, MIN_VISIBLE - performance.now()) : 0;
}

const visibleRect = (el: Element | null) => {
  const r = el?.getBoundingClientRect();
  return r && r.width > 4 && r.top < innerHeight && r.bottom > 0 ? r : null;
};

export function dismissBoot({ immediate = false } = {}): void {
  const el = boot();
  if (!el || el.dataset.leaving) return;
  el.dataset.leaving = "true";
  const root = document.documentElement;
  const gone = () => { released = true; root.classList.remove("mo-boot"); el.remove(); };
  if (immediate || matchMedia("(prefers-reduced-motion: reduce)").matches) { gone(); return; }

  window.setTimeout(() => {
    released = true;
    root.classList.remove("mo-boot");
    const mark = el.querySelector<SVGElement>("svg")!;
    const veil = el.querySelector<HTMLElement>("i")!;
    const place = [".cux-home > svg", ".side-chat-empty > svg"].map((s) => document.querySelector<SVGElement>(s)).find((n) => visibleRect(n)) ?? null;
    place?.getAnimations().forEach((a) => a.finish());
    const to = visibleRect(place);
    const from = mark.getBoundingClientRect();
    veil.animate({ opacity: [1, 0] }, { duration: 640, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    let flight: Animation;
    if (place && to) {
      place.style.visibility = "hidden";
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      flight = mark.animate(
        { translate: ["0 0", `${dx}px ${dy}px`], scale: ["1", String(to.width / from.width)] },
        { duration: 820, easing: "cubic-bezier(.65,0,.15,1)", fill: "forwards" },
      );
    } else {
      flight = mark.animate(
        { opacity: [1, 0], scale: ["1", ".9"], filter: ["blur(0px)", "blur(14px)"] },
        { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" },
      );
    }
    let ended = false;
    const land = () => { if (ended) return; ended = true; if (place) place.style.visibility = ""; gone(); };
    flight.finished.then(land, land);
    window.setTimeout(land, 1400);
  }, Math.max(0, MIN_VISIBLE - performance.now()));
}
