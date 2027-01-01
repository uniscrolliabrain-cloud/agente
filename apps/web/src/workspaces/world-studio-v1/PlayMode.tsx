// WORLD_STUDIO_V1 - mandos del modo jugador: joystick, hablar, usar y volver a construir.
import { txt } from "../../i18n";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BrandMark } from "../../components/BrandMark";
import { createMorphGesture, HOLD_MS } from "./gestures";
import { useCascade } from "./motion";
import { Hand, Hammer, LogOut, MessageCircle, Mic, SendHorizontal } from "lucide-react";

const R = 38;
export function GameJoystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const knob = useRef<HTMLSpanElement>(null), at = useRef<{ id: number; x: number; y: number } | null>(null);
  const put = (x: number, y: number) => { if (knob.current) knob.current.style.transform = `translate(${x * R}px,${y * R}px)`; onMove(x, y); };
  const stop = () => { at.current = null; put(0, 0); };
  return (
    <div className="ws-joy" role="application" aria-label={txt("Joystick: arrastra o usa las flechas")} tabIndex={0}
      onPointerDown={(ev) => { if (at.current) return; ev.stopPropagation(); ev.currentTarget.setPointerCapture?.(ev.pointerId); const r = ev.currentTarget.getBoundingClientRect(); at.current = { id: ev.pointerId, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }}
      onPointerMove={(ev) => { const s = at.current; if (s?.id !== ev.pointerId) return; const dx = (ev.clientX - s.x) / R, dy = (ev.clientY - s.y) / R, k = Math.max(1, Math.hypot(dx, dy)); put(dx / k, dy / k); }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={() => { if (at.current) stop(); }}
      onKeyDown={(ev) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[ev.key]; if (d) { ev.preventDefault(); put(...d); } }} onKeyUp={() => put(0, 0)} onBlur={() => { if (!at.current) put(0, 0); }}>
      <span ref={knob} />
    </div>
  );
}
/** DOS_MICROS_V1 - tocar: escucha siempre hasta que se toca otra vez. Mantener: sale el teclado, que se enfoca al levantar el dedo (antes el móvil no lo abre). */
function Micro({ empresa = false, encendido, onVoz, onTeclado }: { empresa?: boolean; encendido: boolean; onVoz: () => void; onTeclado: (enfoca: boolean) => void }) {
  const [holding, setHolding] = useState(false), dedo = useRef(false), escribir = useRef(false), ultimo = useRef({ onVoz, onTeclado }); ultimo.current = { onVoz, onTeclado };
  const gesto = useMemo(() => createMorphGesture(() => ({ onTap: () => ultimo.current.onVoz(), onHold: () => { setHolding(false); escribir.current = true; navigator.vibrate?.(12); ultimo.current.onTeclado(false); }, onStep: () => setHolding(false), onHoldStart: () => setHolding(true), onEnd: () => setHolding(false) })), []);
  useEffect(() => () => gesto.cancel(), [gesto]);
  const suelta = () => { if (!escribir.current) return; escribir.current = false; ultimo.current.onTeclado(true); };
  return <button type="button" className="ws-micro" data-empresa={empresa || undefined} data-holding={holding || undefined} aria-pressed={encendido} style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}
    aria-label={empresa ? txt("Micro de la empresa: hablar con tus agentes") : txt("Hablar por el micrófono")} aria-description="Mantén pulsado para escribir" aria-keyshortcuts="T"
    onPointerDown={(ev) => { ev.stopPropagation(); if (ev.button !== 0) return; ev.preventDefault(); /* si no, al levantar el dedo el foco se va del teclado */ dedo.current = true; escribir.current = false; if (gesto.down(ev.pointerId, ev.clientX, ev.clientY)) ev.currentTarget.setPointerCapture?.(ev.pointerId); }}
    onPointerMove={(ev) => { ev.stopPropagation(); gesto.move(ev.pointerId, ev.clientX, ev.clientY); }} onPointerUp={(ev) => { ev.stopPropagation(); gesto.up(ev.pointerId); suelta(); }}
    onPointerCancel={(ev) => gesto.cancel(ev.pointerId)} onLostPointerCapture={(ev) => gesto.cancel(ev.pointerId)} onContextMenu={(ev) => ev.preventDefault()}
    onClick={() => { if (dedo.current) { dedo.current = false; return; } onVoz(); }} onKeyDown={(ev) => { dedo.current = false; if (ev.key.toLowerCase() === "t") { ev.preventDefault(); ev.stopPropagation(); onTeclado(true); } }}>
    <Mic size={22} />{empresa && <i aria-hidden="true"><BrandMark /></i>}</button>;
}
export interface Micros { abierto: "juego" | "empresa" | null; /** Hay agentes de verdad con quienes hablar. */ empresa: boolean; onVoz: (cual: "juego" | "empresa") => void; onTeclado: (cual: "juego" | "empresa", enfoca: boolean) => void }
export function PlayControls({ driving = false, exitLabel = txt("Construir"), talk = true, listening = false, micros, onMove, onExit, onUse, onSay, onVoice }: { driving?: boolean; listening?: boolean; exitLabel?: string; talk?: boolean; /** Con charla propia: un micro para el juego y otro para la empresa. Al mantenerlos se escribe. */ micros?: Micros; onMove: (x: number, y: number) => void; onExit: () => void; onUse: () => void; onSay: (t: string) => void; onVoice: () => void }) {
  const [writing, setWriting] = useState(false), [text, setText] = useState("");
  const root = useRef<HTMLDivElement>(null);
  useCascade(root, ".ws-exit, .ws-joy, .ws-pads > *", "open", { first: true, from: "bottom", base: 260 });
  return (
    <div ref={root} className="ws-play">
      <button type="button" className="ws-exit" onClick={onExit}><Hammer size={18} />{exitLabel}</button>
      <GameJoystick onMove={onMove} />
      <div className="ws-pads">
        {micros && (["empresa", "juego"] as const).map((cual) => (cual === "juego" || micros.empresa) && <Micro key={cual} empresa={cual === "empresa"} encendido={micros.abierto === cual} onVoz={() => micros.onVoz(cual)} onTeclado={(f) => micros.onTeclado(cual, f)} />)}
        {talk && !micros && <button type="button" aria-label={txt("Hablar por el micrófono")} aria-pressed={listening} onClick={onVoice}><Mic size={22} /></button>}
        {talk && !micros && <button type="button" aria-label={txt("Escribir un mensaje")} aria-expanded={writing} onClick={() => setWriting((v) => !v)}><MessageCircle size={22} /></button>}
        <button type="button" className="ws-pad-main" aria-label={driving ? txt("Bajar del coche") : txt("Usar o saltar")} onClick={onUse}>{driving ? <LogOut size={26} /> : <Hand size={28} />}</button>
      </div>
      {talk && writing && <form className="ws-say" onSubmit={(ev) => { ev.preventDefault(); const t = text.trim(); if (!t) return; onSay(t); setText(""); setWriting(false); }}>
        <input autoFocus value={text} maxLength={140} aria-label={txt("Qué dice tu personaje")} placeholder={txt("Di algo en el juego…")} onChange={(ev) => setText(ev.target.value)} /><button type="submit" aria-label={txt("Decir")} disabled={!text.trim()}><SendHorizontal size={20} /></button></form>}
    </div>
  );
}
