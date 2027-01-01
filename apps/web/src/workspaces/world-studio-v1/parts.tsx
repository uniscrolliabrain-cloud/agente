// WORLD_STUDIO_V1 - piezas pequeñas que comparten los paneles del estudio.
import { txt, txtDato } from "../../i18n";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { X } from "lucide-react";
import { useCascade } from "./motion";
import { useSheet } from "../agenda-v1/useSheet";

export function Sheet({ title, note, step, onClose, children }: { title: string; note?: string; /** Al cambiar, el contenido vuelve a entrar en cascada. */ step?: string; onClose: () => void; children: ReactNode }) {
  const touched = useRef(false), panel = useRef<HTMLDivElement>(null), from = useRef<{ id: number; y: number } | null>(null);
  useSheet(panel, onClose);
  useCascade(panel, ".ws-sheet-head h2, .ws-sheet-head p, .ws-seg, .ws-asset-hero, .ws-field > span, .ws-chips > *, .ws-swatches > *, .ws-list > li, .ws-actions > *, .ws-soft-btn, .ws-main-btn, .ws-tiles > *", "open", { first: true, base: 110 });
  useCascade(panel, ".ws-tiles > *, .ws-swatches > *", step);
  return (
    // Si la hoja aparece bajo un dedo que ya estaba puesto, al soltarlo no se pulsa nada.
    <div className="ws-scrim" onPointerDownCapture={() => { touched.current = true; }} onClickCapture={(ev) => { if (!touched.current && ev.detail > 0) { ev.preventDefault(); ev.stopPropagation(); } }} onPointerDown={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
      <div ref={panel} className="ws-sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <div className="ws-sheet-head"
          onPointerDown={(ev) => { if ((ev.target as Element).closest("button")) return; ev.currentTarget.setPointerCapture?.(ev.pointerId); from.current = { id: ev.pointerId, y: ev.clientY }; panel.current!.style.transition = "none"; }}
          onPointerMove={(ev) => { if (from.current?.id === ev.pointerId) panel.current!.style.transform = `translateY(${Math.max(0, ev.clientY - from.current.y)}px)`; }}
          onPointerUp={(ev) => { if (from.current?.id !== ev.pointerId) return; const far = ev.clientY - from.current.y > 90; from.current = null; if (far) onClose(); else { panel.current!.style.transition = ""; panel.current!.style.transform = ""; } }}
          onPointerCancel={() => { from.current = null; panel.current!.style.transition = ""; panel.current!.style.transform = ""; }}>
          <div><h2>{title}</h2>{note && <p>{note}</p>}</div>
          <button type="button" className="ws-round" aria-label={txt("Cerrar")} onClick={onClose}><X size={19} /></button>
        </div>
        <div className="ws-sheet-body">{children}</div>
      </div>
    </div>
  );
}
export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return <div className="ws-seg" role="group" aria-label={label}>{options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>{txtDato(o)}</button>)}</div>;
}
export function Chips<T extends string>({ label, options, value, onChange, pinta = txtDato }: { pinta?: (v: string) => string; label: string; options: readonly T[]; value: T | null; onChange: (v: T) => void }) {
  return <div className="ws-chips" data-noswipe role="group" aria-label={label}>{options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>{pinta(o)}</button>)}</div>;
}
export function Swatches({ label, colors, value, onChange }: { label: string; colors: readonly string[]; value: string | undefined; onChange: (c: string) => void }) {
  return (
    <div className="ws-field"><span>{label}</span><div className="ws-swatches" data-noswipe role="group" aria-label={label}>
      {colors.map((c, i) => <button key={c} type="button" aria-label={`${label} ${i + 1}`} aria-pressed={c === value} style={{ "--c": c } as CSSProperties} onClick={() => onChange(c)} />)}
      <label className="ws-any" data-on={(value && !colors.includes(value)) || undefined}><span className="ws-sr">{label}{txt(": otro color")}</span><input type="color" value={value ?? "#7a3fd0"} onChange={(ev) => onChange(ev.target.value)} /></label>
    </div></div>
  );
}
export function Slider({ label, value, min = 0, max = 100, unit = "", onChange }: { label: string; value: number; min?: number; max?: number; unit?: string; onChange: (v: number) => void }) {
  return <label className="ws-slider" data-noswipe><span>{label}<output>{value}{unit}</output></span><input type="range" min={min} max={max} value={value} style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as CSSProperties} onChange={(ev) => onChange(Number(ev.target.value))} /></label>;
}
export function Toggle({ label, note, value, onChange }: { label: string; note?: string; value: boolean; onChange: (v: boolean) => void }) {
  return <button type="button" className="ws-toggle" role="switch" aria-checked={value} onClick={() => onChange(!value)}><span>{label}{note && <small>{note}</small>}</span><i /></button>;
}
