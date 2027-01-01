// Conecta el botón Atrás del móvil y del navegador con la app, en vez de salirse de ella.
import { txt } from "../i18n";
import { useEffect, useRef } from "react";
import { anda, sal } from "../lib/atras";

const MARCA = "agntia-dentro";
/** Cuántos «Atrás» seguidos se atienden sin tocar la pantalla. El navegador no deja reponerlos si nadie la toca. */
export const PASOS = 8;
const quedan = () => { const s = history.state as { de?: string; n?: number } | null; return s?.de === MARCA ? s.n ?? 0 : 0; };
export function useAtras<T>({ activo, vista, inicio, ir, avisa }: { activo: boolean; vista: T; inicio: T; ir: (v: T) => void; avisa: (texto: string) => void }) {
  const camino = useRef<T[]>([inicio]), vivo = useRef({ ir, avisa }); vivo.current = { ir, avisa };
  useEffect(() => { camino.current = anda(camino.current, vista); }, [vista]);
  useEffect(() => {
    if (!activo) return;
    let ultimo = quedan();
    const pon = () => { for (let n = quedan() + 1; n <= PASOS; n++) history.pushState({ de: MARCA, n }, ""); ultimo = PASOS; };
    const atras = () => {
      const ahora = quedan(), vuelve = ahora < ultimo; ultimo = ahora;
      if (!vuelve) return;
      if (!sal()) {
        const antes = camino.current.at(-2);
        // En Inicio y sin nada abierto: se avisa y el siguiente «Atrás» sale de verdad.
        if (antes === undefined) { vivo.current.avisa(txt("Toca Atrás otra vez para salir")); if (ahora) { ultimo = 0; history.go(-ahora); } return; }
        vivo.current.ir(antes);
      }
      if (!ahora) pon();
    };
    window.addEventListener("pointerdown", pon, { capture: true, passive: true });
    window.addEventListener("keydown", pon, true);
    window.addEventListener("popstate", atras);
    return () => { window.removeEventListener("pointerdown", pon, true); window.removeEventListener("keydown", pon, true); window.removeEventListener("popstate", atras); };
  }, [activo]);
}
