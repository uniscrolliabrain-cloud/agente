// El aviso de tumbar el móvil: jugar y construir solo van en horizontal. En ordenador no sale nunca.
//
// SOLO_TUMBADO_V1 - tapa lo que haya debajo sin quitarlo: al tumbar el móvil se sigue donde se estaba.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { txt } from "../../../i18n";
import { girar } from "./girar";
import "./tumba.css";

const DE_PIE = "(pointer: coarse) and (orientation: portrait)";

export default function Tumba({ salir }: { salir: () => void }) {
  const [dePie, setDePie] = useState(() => matchMedia(DE_PIE).matches), boton = useRef<HTMLButtonElement>(null);
  useEffect(() => { const q = matchMedia(DE_PIE), mira = () => setDePie(q.matches); mira(); q.addEventListener("change", mira); return () => q.removeEventListener("change", mira); }, []);
  useEffect(() => { if (!dePie) return; (document.activeElement as HTMLElement | null)?.blur?.(); boton.current?.focus(); }, [dePie]);
  if (!dePie) return null;
  return createPortal(<div className="tumba" role="alertdialog" aria-modal="true" aria-label={txt("Tumba el móvil para jugar")}>
    <i aria-hidden="true" /><b>{txt("Tumba el móvil para jugar")}</b><p>{txt("Si no gira solo, quita el bloqueo de giro.")}</p>
    <button ref={boton} type="button" onClick={() => void girar("landscape")}>{txt("Girar la pantalla")}</button>
    <button type="button" data-salir onClick={salir}>{txt("Volver")}</button>
  </div>, document.body);
}
