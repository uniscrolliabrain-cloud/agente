// DATOS_VIVOS_V1 - vuelve a leer mientras la pantalla está a la vista y al regresar a ella.
// Reutiliza el sondeo existente; la primera lectura la hace cada pantalla al abrirse.
import { useEffect, useRef } from "react";
import { startVisiblePolling } from "./visiblePolling";

export function useLiveRefresh(refresh: () => unknown, interval = 30_000): void {
  const latest = useRef(refresh);
  latest.current = refresh;
  useEffect(() => {
    let opened = false;
    const loop = startVisiblePolling(async () => {
      if (opened) await latest.current();
      opened = true;
    }, interval);
    return () => loop.stop();
  }, [interval]);
}
