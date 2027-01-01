// WORLD_STUDIO_V1 - un botón que es varias herramientas.
// Tocar: usa la que se ve. Mantener: pasa a la siguiente. Deslizar: las recorre. Flechas: igual con teclado.
import { txt } from "../../i18n";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { nudge } from "./motion";
import { createMorphGesture, HOLD_MS, wrap } from "./gestures";

export const LABEL_MS = 1500;

export interface MorphItem { id: string; label: string; icon: LucideIcon; hint?: string }
interface Props {
  name: string; items: readonly MorphItem[]; index: number; active?: boolean; side?: "left" | "right"; /** Tocar pasa al siguiente: para lo que se elige, no para lo que se usa. */ cycle?: boolean;
  onIndex: (index: number) => void; onUse: (item: MorphItem) => void; onGesture?: () => void;
}

export function MorphingToolButton({ name, items, index, active = false, side = "left", cycle = false, onIndex, onUse, onGesture }: Props) {
  const at = wrap(index, items.length), item = items[at]!;
  const [label, setLabel] = useState<{ text: string; n: number } | null>(null);
  const [turn, setTurn] = useState<{ n: number; dir: 1 | -1 }>({ n: 0, dir: 1 });
  const [used, setUsed] = useState(0);
  const [holding, setHolding] = useState(false);
  const hide = useRef<ReturnType<typeof setTimeout>>(), pointer = useRef(false), id = useId(), box = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(hide.current), []);

  const say = (text: string) => {
    clearTimeout(hide.current);
    setLabel((l) => ({ text, n: (l?.n ?? 0) + 1 }));
    hide.current = setTimeout(() => setLabel(null), LABEL_MS);
  };
  // Durante un deslizamiento rápido llegan varios pasos antes de pintar: cuenta la posición real.
  const live = useRef(at); live.current = at;
  const step = (dir: 1 | -1) => {
    const next = wrap(live.current + dir, items.length);
    live.current = next;
    setTurn((v) => ({ n: v.n + 1, dir }));
    say(items[next]!.label);
    navigator.vibrate?.(10);
    nudge(box.current);
    onIndex(next);
  };
  const latest = useRef({ step, use: () => {}, onGesture }); latest.current = { step, use: () => { if (cycle) { setUsed((n) => n + 1); step(1); return; } say(item.label); setUsed((n) => n + 1); onUse(item); }, onGesture };
  const gesture = useMemo(() => createMorphGesture(() => ({
    onTap: () => latest.current.use(),
    onHold: () => { latest.current.step(1); latest.current.onGesture?.(); },
    onStep: (d) => { setHolding(false); latest.current.step(d); latest.current.onGesture?.(); },
    onHoldStart: () => setHolding(true),
    onEnd: () => setHolding(false),
  })), []);
  useEffect(() => () => gesture.cancel(), [gesture]);

  const Icon = item.icon;
  return (
    <div ref={box} className="ws-morph" data-side={side}>
      <button
        type="button" className="ws-tool" aria-pressed={active} data-holding={holding || undefined}
        aria-label={`${item.label}. ${name}, ${at + 1} de ${items.length}`} aria-describedby={id} aria-keyshortcuts="ArrowLeft ArrowRight"
        style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}
        // El gesto vive en el botón: no abre el menú de la app, ni mueve la cámara, ni cambia de pantalla.
        onPointerDown={(ev) => {
          ev.stopPropagation();
          if (ev.button !== 0) return;
          pointer.current = true;
          if (gesture.down(ev.pointerId, ev.clientX, ev.clientY)) ev.currentTarget.setPointerCapture?.(ev.pointerId);
        }}
        onPointerMove={(ev) => { ev.stopPropagation(); gesture.move(ev.pointerId, ev.clientX, ev.clientY); }}
        onPointerUp={(ev) => { ev.stopPropagation(); gesture.up(ev.pointerId); }}
        onPointerCancel={(ev) => gesture.cancel(ev.pointerId)}
        onLostPointerCapture={(ev) => gesture.cancel(ev.pointerId)}
        onContextMenu={(ev) => ev.preventDefault()}
        // El clic que sigue a un gesto ya está resuelto; el del teclado o un lector de pantalla, no.
        onClick={() => { if (pointer.current) { pointer.current = false; return; } latest.current.use(); }}
        onKeyDown={(ev) => {
          pointer.current = false;
          const dir = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
          if (dir) { ev.preventDefault(); step(dir); }
        }}
      >
        <span className="ws-tool-icon" key={turn.n} data-dir={turn.n ? turn.dir : undefined}><Icon size={23} strokeWidth={1.9} aria-hidden="true" /></span>
        {used > 0 && <span className="ws-pulse" key={`u${used}`} aria-hidden="true" />}
        <span className="ws-dots" aria-hidden="true">{items.map((x, i) => <i key={x.id} data-on={i === at || undefined} />)}</span>
      </button>
      <span id={id} hidden>{txt("Mantén pulsado o desliza para cambiar de herramienta.")}</span>
      {label && <span className="ws-label" key={label.n} aria-hidden="true">{label.text}</span>}
    </div>
  );
}
