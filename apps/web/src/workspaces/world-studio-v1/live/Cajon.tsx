// CAJON_V1 - los dos cajones del juego: la charla sale de izquierda a derecha y los mandos, de derecha a izquierda.
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Ear, EarOff, Mic, SendHorizontal, Trees } from "lucide-react";

const KEY = "agntia_gaming_cajones_v1";
type Abiertos = { charla: boolean; mandos: boolean };
/** Recuerda en este móvil qué cajones se dejaron abiertos. */
export function useCajones(): [Abiertos, (which: keyof Abiertos, open?: boolean) => void] {
  const [open, setOpen] = useState<Abiertos>(() => { try { return { charla: false, mandos: true, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Abiertos> }; } catch { return { charla: false, mandos: true }; } });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(open)); } catch { /* sin memoria */ } }, [open]);
  // Con el móvil de pie no caben los dos: abrir uno cierra el otro.
  return [open, (which, now) => setOpen((v) => { const on = now ?? !v[which], next = { ...v, [which]: on }; if (on && typeof matchMedia !== "undefined" && matchMedia("(max-width: 640px)").matches) next[which === "charla" ? "mandos" : "charla"] = false; return next; })];
}

/** Se abre y se cierra tocando la pestaña o arrastrándola. */
export function Cajon({ side, name, open, onToggle, mark, children }: { side: "left" | "right"; name: string; open: boolean; onToggle: (open: boolean) => void; /** Hay algo nuevo dentro. */ mark?: boolean; children: ReactNode }) {
  const from = useRef<number | null>(null), Arrow = (side === "left") === open ? ChevronLeft : ChevronRight;
  return (
    <aside className="gm-cajon" data-side={side} data-open={open} aria-label={name}>
      <div className="gm-cajon-body">{children}</div>
      <button type="button" className="gm-cajon-tab" aria-expanded={open} aria-label={open ? `Cerrar ${name}` : `Abrir ${name}`}
        onPointerDown={(ev) => { from.current = ev.clientX; ev.currentTarget.setPointerCapture?.(ev.pointerId); }}
        onPointerUp={(ev) => { const dx = ev.clientX - (from.current ?? ev.clientX); from.current = null; if (Math.abs(dx) > 24) onToggle(side === "left" ? dx > 0 : dx < 0); else onToggle(!open); }}
        onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onToggle(!open); } }}>
        <Arrow size={20} aria-hidden="true" />{mark && !open && <i aria-hidden="true" />}
      </button>
    </aside>
  );
}

export interface Dicho { n: number; quien: string; texto: string; mio: boolean }
/** La charla entera: lo que dices y lo que te dicen, para leerlo con calma. */
export function Charla({ dichos, viva, listening, oirme, fuera, onSay, onMic, onOirme, onFuera }: { dichos: readonly Dicho[]; /** Lo que estás diciendo ahora mismo. */ viva: string; listening: boolean; oirme: boolean; fuera: boolean; onSay: (text: string) => void; onMic: () => void; onOirme: () => void; onFuera: () => void }) {
  const [text, setText] = useState(""), end = useRef<HTMLDivElement>(null);
  useEffect(() => { const list = end.current; if (list) list.scrollTop = list.scrollHeight; }, [dichos.length, viva]);
  return (
    <div className="gm-charla">
      <div className="gm-charla-list" ref={end} role="log" aria-label="Conversación">
        {!dichos.length && !viva && <p>Aquí queda escrito lo que habláis. Acércate a alguien y dile algo.</p>}
        {dichos.map((d) => <div key={d.n} data-mio={d.mio}><b>{d.quien}</b>{d.texto}</div>)}
        {viva && <div data-mio="true" data-viva="true"><b>Tú</b>{viva}<span className="stream-cursor" aria-hidden="true" /></div>}
      </div>
      <form onSubmit={(ev) => { ev.preventDefault(); const t = text.trim(); if (!t) return; onSay(t); setText(""); }}>
        <input value={text} maxLength={300} aria-label="Escribe a quien tienes cerca" placeholder="Escribe aquí…" enterKeyHint="send" onChange={(ev) => setText(ev.target.value)} />
        <button type="submit" aria-label="Enviar" disabled={!text.trim()}><SendHorizontal size={18} /></button>
      </form>
      <div className="gm-charla-mic" role="group" aria-label="Micrófono">
        <button type="button" aria-pressed={listening} onClick={onMic}><Mic size={18} />{listening ? "Te escucho" : "Hablar"}</button>
        <button type="button" aria-pressed={oirme} aria-label="Oírme por los cascos" onClick={onOirme}>{oirme ? <Ear size={18} /> : <EarOff size={18} />}Oírme</button>
        <button type="button" aria-pressed={fuera} aria-label="Oír también lo que me rodea" onClick={onFuera}><Trees size={18} />Fuera</button>
      </div>
    </div>
  );
}
