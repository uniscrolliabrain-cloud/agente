// Una ventanita del espacio de juegos: se abre encima de lo que haya, se cierra con la equis, con Escape o tocando fuera.
import { txt } from "../i18n";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Ventana({ titulo, cierra, children }: { titulo: string; cierra: () => void; children: ReactNode }) {
  const caja = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = caja.current; if (d && !d.open) d.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={caja} className="jg-ventana" aria-label={titulo} onCancel={(e) => { /* Salir del selector de fotos sin elegir también avisa aquí: eso no cierra la ventanita. */ if (e.target !== caja.current) return; e.preventDefault(); cierra(); }} onClick={(e) => { if (e.target === caja.current) cierra(); }}>
      <div><header><h2>{titulo}</h2><button type="button" className="jg-icono" aria-label={txt("Cerrar", undefined, "juego")} onClick={cierra}><X size={20} /></button></header>{children}</div>
    </dialog>);
}
