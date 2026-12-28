// WORLD_STUDIO_V1 - mandos del modo jugador: joystick, hablar, usar y volver a construir.
import { useRef, useState } from "react";
import { useCascade } from "./motion";
import { Hand, Hammer, LogOut, MessageCircle, Mic, SendHorizontal } from "lucide-react";

const R = 38;
export function GameJoystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const knob = useRef<HTMLSpanElement>(null), at = useRef<{ id: number; x: number; y: number } | null>(null);
  const put = (x: number, y: number) => { if (knob.current) knob.current.style.transform = `translate(${x * R}px,${y * R}px)`; onMove(x, y); };
  const stop = () => { at.current = null; put(0, 0); };
  return (
    <div className="ws-joy" role="application" aria-label="Joystick: arrastra o usa las flechas" tabIndex={0}
      onPointerDown={(ev) => { if (at.current) return; ev.stopPropagation(); ev.currentTarget.setPointerCapture?.(ev.pointerId); const r = ev.currentTarget.getBoundingClientRect(); at.current = { id: ev.pointerId, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }}
      onPointerMove={(ev) => { const s = at.current; if (s?.id !== ev.pointerId) return; const dx = (ev.clientX - s.x) / R, dy = (ev.clientY - s.y) / R, k = Math.max(1, Math.hypot(dx, dy)); put(dx / k, dy / k); }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={() => { if (at.current) stop(); }}
      onKeyDown={(ev) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[ev.key]; if (d) { ev.preventDefault(); put(...d); } }} onKeyUp={() => put(0, 0)} onBlur={() => { if (!at.current) put(0, 0); }}>
      <span ref={knob} />
    </div>
  );
}
export function PlayControls({ driving = false, exitLabel = "Construir", talk = true, listening = false, chat, onMove, onExit, onUse, onSay, onVoice }: { driving?: boolean; listening?: boolean; exitLabel?: string; talk?: boolean; /** Con charla propia, el botón de escribir la abre. */ chat?: { open: boolean; toggle: () => void }; onMove: (x: number, y: number) => void; onExit: () => void; onUse: () => void; onSay: (t: string) => void; onVoice: () => void }) {
  const [writing, setWriting] = useState(false), [text, setText] = useState("");
  const root = useRef<HTMLDivElement>(null);
  useCascade(root, ".ws-exit, .ws-joy, .ws-pads > *", "open", { first: true, from: "bottom", base: 260 });
  return (
    <div ref={root} className="ws-play">
      <button type="button" className="ws-exit" onClick={onExit}><Hammer size={18} />{exitLabel}</button>
      <GameJoystick onMove={onMove} />
      <div className="ws-pads">
        {talk && <button type="button" aria-label="Hablar por el micrófono" aria-pressed={listening} onClick={onVoice}><Mic size={22} /></button>}
        {talk && <button type="button" aria-label="Escribir un mensaje" aria-expanded={chat?.open ?? writing} onClick={() => (chat ? chat.toggle() : setWriting((v) => !v))}><MessageCircle size={22} /></button>}
        <button type="button" className="ws-pad-main" aria-label={driving ? "Bajar del coche" : "Usar o saltar"} onClick={onUse}>{driving ? <LogOut size={26} /> : <Hand size={28} />}</button>
      </div>
      {talk && writing && <form className="ws-say" onSubmit={(ev) => { ev.preventDefault(); const t = text.trim(); if (!t) return; onSay(t); setText(""); setWriting(false); }}>
        <input autoFocus value={text} maxLength={140} aria-label="Qué dice tu personaje" placeholder="Di algo en el juego…" onChange={(ev) => setText(ev.target.value)} /><button type="submit" aria-label="Decir" disabled={!text.trim()}><SendHorizontal size={20} /></button></form>}
    </div>
  );
}
