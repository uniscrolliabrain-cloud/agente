// Cambio de pantalla en el móvil: la que estaba se cierra hacia abajo y la nueva sube por delante.
const QUIETO = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden;

/** `apply` pinta la pantalla nueva en el acto. La vieja se va en una copia que no se puede tocar. */
export function cambiaHoja(apply: () => void): void {
  const hoja = document.querySelector<HTMLElement>(".shell__main > .v2-content:not([data-mo-leaving])"), casa = hoja?.parentElement;
  if (!hoja || !casa || QUIETO() || hoja.getElementsByTagName("*").length > 3500) { queueMicrotask(apply); return; }
  casa.querySelectorAll("[data-mo-leaving]").forEach((n) => n.remove());
  const a = hoja.getBoundingClientRect(), b = casa.getBoundingClientRect(), copia = hoja.cloneNode(true) as HTMLElement, alto = hoja.scrollTop;
  copia.setAttribute("data-mo-leaving", ""); copia.setAttribute("aria-hidden", "true"); copia.setAttribute("inert", "");
  Object.assign(copia.style, { position: "absolute", left: `${a.left - b.left}px`, top: `${a.top - b.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: "0" });
  queueMicrotask(() => {
    apply();
    hoja.scrollTop = 0; hoja.before(copia); copia.scrollTop = alto;
    const vete = copia.animate([{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 300, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" });
    const quita = () => copia.remove(); vete.finished.then(quita, quita);
    hoja.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" });
  });
}
