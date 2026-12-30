// CHARLA_V2 - la charla del juego: sale por la izquierda con el botón de escribir. Es la misma hoja clara que los demás paneles.
import { useEffect, useRef, useState } from "react";
import { SendHorizontal, X } from "lucide-react";

export interface Dicho { n: number; quien: string; texto: string; mio: boolean }
/** Lo que dices y lo que te dicen, para leerlo con calma. */
export function Charla({ open, dichos, viva, onSay, onClose }: { open: boolean; dichos: readonly Dicho[]; /** Lo que estás diciendo ahora mismo. */ viva: string; onSay: (text: string) => void; onClose: () => void }) {
  const [text, setText] = useState(""), list = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [dichos.length, viva, open]);
  return (
    <section className="gm-charla" data-open={open} aria-label="Charla" aria-hidden={!open}>
      <header><h2>Charla</h2><button type="button" onClick={onClose} aria-label="Cerrar la charla"><X size={20} /></button></header>
      <div className="gm-charla-list" ref={list} role="log" aria-label="Conversación">
        {!dichos.length && !viva && <p>Aquí queda escrito lo que habláis. Acércate a alguien y dile algo.</p>}
        {dichos.map((d) => <div key={d.n} data-mio={d.mio}><b>{d.quien}</b>{d.texto}</div>)}
        {viva && <div data-mio="true" data-viva="true"><b>Tú</b>{viva}<span className="stream-cursor" aria-hidden="true" /></div>}
      </div>
      <form onSubmit={(ev) => { ev.preventDefault(); const t = text.trim(); if (!t) return; onSay(t); setText(""); }}>
        <input value={text} maxLength={1500} aria-label="Escribe a quien tienes cerca" placeholder="Escribe aquí…" enterKeyHint="send" onChange={(ev) => setText(ev.target.value)} />
        <button type="submit" aria-label="Enviar" disabled={!text.trim()}><SendHorizontal size={18} /></button>
      </form>
    </section>
  );
}
