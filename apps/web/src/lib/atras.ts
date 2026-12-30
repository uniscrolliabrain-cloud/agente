// El botón Atrás del móvil: cierra lo que esté delante, vuelve dentro de la pantalla o va a la anterior. Sin React.
//
// ATRAS_V1 - no sabe qué hay abierto: busca la salida que ya tiene cada ventana y la pulsa. Así vale también para las que vengan.
const SALIDA = /^(volver|cerrar|salir|cancelar|atrás|ahora no|no, )/i;
const dicho = (b: Element) => (b.getAttribute("aria-label") ?? b.textContent ?? "").trim();
/** Lo que se está cerrando deja una copia quieta un momento (motion-light): no cuenta. */
const YENDOSE = "[inert], [data-mo-ghost], [data-mo-leaving]";
const seVe = (e: Element) => { if (e.closest(YENDOSE)) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
/** Colgar una llamada no es «volver»: se cuelga con su botón. */
const CAPAS = "[role=dialog], dialog[open], .snc--overlay, .agcode-shell, .conv-menu";
export type Paso = "capa" | "dentro" | "llamada" | null;

export function salida(capa: Element): HTMLButtonElement | null {
  const todos = [...capa.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")].filter(seVe);
  const de = (r: RegExp) => todos.find((b) => r.test(dicho(b)));
  // Dentro de una ventana con páginas, primero se vuelve; después se cierra.
  return de(/^volver$/i) ?? de(/^cerrar/i) ?? de(SALIDA) ?? null;
}
export function sal(doc: Document = document): Paso {
  const capas = [...doc.querySelectorAll<HTMLElement>(CAPAS)].filter(seVe).filter((c) => !c.closest(".cookie-consent, .cookie-banner"));
  if (capas.some((c) => c.matches(".live-call"))) return "llamada";
  const capa = capas.at(-1);
  if (capa) {
    const fuera = capa.matches(".conv-menu") ? doc.querySelector<HTMLButtonElement>(".conv-menu-backdrop") : salida(capa);
    if (fuera) fuera.click();
    else if (capa.matches("dialog")) capa.dispatchEvent(new Event("cancel", { cancelable: true }));
    else capa.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    return "capa";
  }
  const menu = doc.querySelector<HTMLButtonElement>('.shell[data-mobile-open="true"] .shell__backdrop');
  if (menu) { menu.click(); return "capa"; }
  const volver = [...doc.querySelectorAll<HTMLButtonElement>(".v2-content button:not(:disabled), .ws-exit")].filter(seVe).find((b) => /^volver$/i.test(dicho(b)) || b.matches(".ws-exit"));
  if (volver) { volver.click(); return "dentro"; }
  return null;
}
/** El camino recorrido. Volver a un sitio por el que ya se pasó borra lo de después: nunca da vueltas. */
export function anda<T>(camino: readonly T[], a: T): T[] {
  const ya = camino.indexOf(a);
  return ya >= 0 ? camino.slice(0, ya + 1) : [...camino, a].slice(-30);
}
