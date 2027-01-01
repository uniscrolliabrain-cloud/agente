// ESTUDIO_V1 - lista que se reordena arrastrando el asa con el dedo, o con las flechas del teclado.
import { txt } from "../../../i18n";
import { useRef, useState } from "react";
import { GripVertical, Trash2 } from "lucide-react";
import { arrastra } from "./piezas";

export function Ordena({ lista, elegido, elige, mueve, quita, que }: { lista: { id: string; texto: string }[]; elegido?: string | null; elige?: (id: string) => void; mueve: (id: string, puesto: number) => void; quita?: (id: string) => void; que: string }) {
  const caja = useRef<HTMLUListElement>(null), [va, setVa] = useState<{ de: number; a: number } | null>(null);
  const sitio = (y: number) => { const filas = [...caja.current!.children], i = filas.findIndex((f) => { const r = f.getBoundingClientRect(); return y < r.top + r.height / 2; }); return i < 0 ? filas.length : i; };
  return <ul ref={caja} className="agest-orden" aria-label={que}>{lista.map((x, i) => <li key={x.id} data-va={va?.de === i || undefined} data-aqui={va && va.a === i && va.a !== va.de || undefined}>
    <button type="button" className="agest-asa" aria-label={txt("Mover {texto}. Usa arriba y abajo", { texto: x.texto })} onKeyDown={(ev) => { const n = { ArrowUp: i - 1, ArrowDown: i + 1 }[ev.key]; if (n !== undefined && n >= 0 && n < lista.length) { ev.preventDefault(); mueve(x.id, n); } }}
      onPointerDown={(ev) => { const y = ev.clientY; arrastra(ev, (_dx, dy) => setVa({ de: i, a: sitio(y + dy) }), (_dx, dy, movido) => { setVa(null); if (!movido) return; const a = sitio(y + dy), n = a > i ? a - 1 : a; if (n !== i) mueve(x.id, n); }); }}><GripVertical size={18}/></button>
    <button type="button" className="agest-uno" aria-pressed={elegido === x.id} onClick={() => elige?.(x.id)}><span>{x.texto}</span></button>
    {quita && <button type="button" className="agest-fuera" aria-label={txt("Quitar {texto}", { texto: x.texto })} onClick={() => quita(x.id)}><Trash2 size={17}/></button>}</li>)}</ul>;
}
