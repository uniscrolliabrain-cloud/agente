// RAIL_SWIPE_V1 - un solo gesto para abrir y cerrar los menús laterales.
// Deslizar desde el borde izquierdo hacia el centro abre el menú; deslizar hacia
// el borde lo cierra. Escucha en window para que cada app no tenga que cablear
// su raíz, y solo atiende gestos de dedo o lápiz: con ratón el menú se sigue
// abriendo por su botón. No cancela el evento, así que el desplazamiento
// vertical de una lista sigue igual: el gesto solo se resuelve al soltar y solo
// cuenta cuando el recorrido es más horizontal que vertical.
import { useEffect, useRef } from "react";

type Options = {
  /** El menú lateral está abierto. */
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** false desactiva el gesto (por ejemplo, en escritorio). */
  enabled?: boolean;
  /** Franja desde el borde izquierdo donde puede nacer la apertura. */
  edge?: number;
  /** Ancho del panel abierto: el cierre tiene que empezar dentro de él. */
  panelWidth?: number;
  /** Recorrido horizontal mínimo, en píxeles, para que el gesto cuente. */
  threshold?: number;
};

export function useRailSwipe({
  open,
  onOpen,
  onClose,
  enabled = true,
  edge = 32,
  panelWidth = 340,
  threshold = 56,
}: Options): void {
  const latest = useRef({ open, onOpen, onClose });
  latest.current = { open, onOpen, onClose };

  useEffect(() => {
    if (!enabled) return;
    let from: { x: number; y: number } | null = null;

    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      const state = latest.current;
      // Cerrado, el gesto nace pegado al borde; abierto, dentro del panel.
      const limit = state.open ? Math.max(edge, panelWidth) : edge;
      if (event.clientX > limit) return;
      from = { x: event.clientX, y: event.clientY };
    };

    const up = (event: PointerEvent) => {
      const start = from;
      from = null;
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) < threshold) return;
      // Más vertical que horizontal es scroll, no gesto de menú.
      if (Math.abs(dy) > Math.abs(dx) * 0.8) return;
      const state = latest.current;
      if (dx > 0 && !state.open) state.onOpen();
      if (dx < 0 && state.open) state.onClose();
    };

    const cancel = () => {
      from = null;
    };

    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", cancel, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [enabled, edge, panelWidth, threshold]);
}
