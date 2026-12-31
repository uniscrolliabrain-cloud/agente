// En el móvil baja lo que envuelve (pestañas o botones) a la barra del pulgar; en el ordenador lo deja en su sitio.
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHueco } from "../../lib/pulgar-sitio";

export function Abajo({ en = "pestanas", children }: { en?: "pestanas" | "acciones"; children: ReactNode }) {
  const hueco = useHueco(en);
  return hueco ? createPortal(children, hueco) : <>{children}</>;
}
