// WORLD_STUDIO_V1 - cuando la hoja del chat tapa la parte de abajo, el estudio se queda con el hueco libre.
// Solo mira la hoja: no la cambia. Escribe una variable CSS, sin volver a pintar React mientras se arrastra.
import { useLayoutEffect, type RefObject } from "react";

/** Píxeles tapados: lo que va desde el borde superior de la hoja hasta el final del estudio. */
export const coveredBy = (bottom: number, height: number, sheetTop: number | null) =>
  sheetTop === null ? 0 : Math.max(0, Math.min(height, Math.round(bottom - sheetTop)));

export function useCovered(root: RefObject<HTMLElement | null>, on: boolean): void {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !on || typeof ResizeObserver === "undefined") return;
    let sheet: HTMLElement | null = null, frame = 0;
    const read = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      // offsetTop no cuenta las animaciones de entrada: es donde la hoja va a quedarse.
      el.style.setProperty("--ws-covered", `${coveredBy(box.bottom, box.height, sheet?.isConnected ? sheet.offsetTop : null)}px`);
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    const size = new ResizeObserver(ask);
    const find = () => {
      const next = document.querySelector<HTMLElement>(".mobile-chat-sheet:not([data-mo-ghost])");
      if (next === sheet) return;
      if (sheet) size.unobserve(sheet);
      sheet = next;
      if (sheet) size.observe(sheet);
      ask();
    };
    const house = el.closest(".shell")?.parentElement ?? document.body;
    const doors = new MutationObserver(find);
    doors.observe(house, { childList: true });
    size.observe(el);
    const view = window.visualViewport;
    view?.addEventListener("resize", ask); view?.addEventListener("scroll", ask);
    find();
    return () => {
      cancelAnimationFrame(frame); doors.disconnect(); size.disconnect();
      view?.removeEventListener("resize", ask); view?.removeEventListener("scroll", ask);
      el.style.removeProperty("--ws-covered");
    };
  }, [root, on]);
}
