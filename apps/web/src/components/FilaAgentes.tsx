// «Chat» y «Equipo» en el menú: al deslizarlos pasan por los nombres de tus agentes y tocar abre su chat.
//
// MENU_AGENTES_V1 - el gesto es corto y de lado; subir y bajar sigue moviendo el menú, y mantener pulsado sigue ordenándolo.
import { useMemo, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { createMorphGesture, wrap } from "../workspaces/world-studio-v1/gestures";
import { Foto } from "../workspaces/piel-v1/Piel";
import "./fila-agentes.css";
import { txt } from "../i18n";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Lo que se ve sin deslizar. */
  propio: ReactNode;
  agentes: readonly { id: string; title: string }[];
  onAgente: (id: string) => void;
  /** Se está ordenando el menú: aquí no se desliza. */
  quieto: boolean;
  fila: (el: HTMLButtonElement | null) => void;
}
export default function FilaAgentes({ propio, agentes, onAgente, quieto, fila, onClick, onPointerDown, onPointerMove, onKeyDown, ...resto }: Props) {
  const [at, setAt] = useState(0), [giro, setGiro] = useState({ n: 0, dir: 1 }), corrido = useRef(false), aqui = useRef(at), quien = at ? agentes[at - 1] : undefined;
  aqui.current = quien ? at : 0;
  const paso = (dir: 1 | -1) => { const n = wrap(aqui.current + dir, agentes.length + 1); aqui.current = n; setAt(n); setGiro((g) => ({ n: g.n + 1, dir })); navigator.vibrate?.(8); };
  const vivo = useRef({ paso, quieto }); vivo.current = { paso, quieto };
  // Aquí mantener pulsado es ordenar el menú: de este gesto solo se usa deslizar.
  const gesto = useMemo(() => createMorphGesture(() => ({ onTap: () => undefined, onHold: () => undefined, onStep: (d) => { if (vivo.current.quieto) return; corrido.current = true; vivo.current.paso(d > 0 ? -1 : 1); } })), []);
  return <button {...resto} type="button" ref={fila} data-agentes="" data-quien={quien?.id}
    aria-label={quien ? txt("Hablar con {nombre}. Desliza para cambiar", { nombre: quien.title }) : undefined} aria-keyshortcuts="ArrowLeft ArrowRight"
    onPointerDown={(e) => { corrido.current = false; onPointerDown?.(e); if (e.button !== 0) return; e.stopPropagation(); gesto.cancel(); gesto.down(e.pointerId, e.clientX, e.clientY); }}
    onPointerMove={(e) => { onPointerMove?.(e); gesto.move(e.pointerId, e.clientX, e.clientY); }}
    onPointerUp={(e) => gesto.up(e.pointerId)} onPointerCancel={() => gesto.cancel()}
    onClick={(e) => { if (corrido.current) { corrido.current = false; return; } if (quien && !quieto) { setAt(0); onAgente(quien.id); } else onClick?.(e); }}
    onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d && !e.altKey) { e.preventDefault(); paso(d as 1 | -1); } else if (!quien || !["Enter", " "].includes(e.key)) onKeyDown?.(e); }}>
    <span className="v2-nav-main fa-cara" key={giro.n} data-dir={giro.n ? giro.dir : undefined}>{quien ? <><Foto agent={quien.id} name={quien.title} size={26} /><span className="v2-nav-label">{quien.title}</span></> : propio}</span>
    <ChevronsLeftRight className="fa-pista" size={16} aria-hidden="true" />
  </button>;
}
