// El tablero de ajedrez y sus piezas, dibujadas aquí. Se toca una pieza, salen sus casillas y se toca dónde va.
import { txt } from "../i18n";
import type { ReactNode } from "react";
import { di } from "../../../../packages/domain/src/ajedrez/habla";
import { casilla, NOMBRE, type Posicion } from "../../../../packages/domain/src/ajedrez/reglas";
import "./ajedrez.css";

const PIE = <path d="M11.5 40.5v-2.2c0-1.6 1.2-2.6 2.8-2.6h16.4c1.6 0 2.8 1 2.8 2.6v2.2z" />;
const FORMA: Record<number, ReactNode> = {
  1: <><path d="M16 36c.4-6 2-9.6 4.2-13h4.6C27 26.4 28.6 30 29 36z" /><path d="M16.5 22.8h12" /><circle cx="22.5" cy="15.8" r="6" />{PIE}</>,
  2: <><path d="M14 36c-.5-6.5 6.2-9 6.8-14.3-2.3 2-5 1.6-6.6 3.2-1.5 1.5-3.9 1.1-4.6-.8-.5-1.5.2-2.9 1.1-4.2l4.3-6.6c.3-2.5.2-4.8 1.6-7l3.5 3.3C28.5 9.5 33.5 17 32 36z" /><path d="M25 14.5c2.8 3.3 3.8 8 3.5 14" fill="none" /><circle className="aj-ojo" cx="17.6" cy="15.2" r="1.3" />{PIE}</>,
  3: <><path d="M17 36c.3-4 1.5-6 2.5-8.5h6c1 2.5 2.2 4.5 2.5 8.5z" /><path d="M22.5 9.5c6 4.5 8.3 9 6.3 14-.7 1.7-1.8 3-3.3 4h-6c-1.5-1-2.6-2.3-3.3-4-2-5 .3-9.5 6.3-14z" /><path d="M25.8 14.5l-4 5" fill="none" /><circle cx="22.5" cy="7.5" r="2.3" />{PIE}</>,
  4: <><path d="M15.5 36l1.3-14.5h11.4L29.5 36z" /><path d="M12.5 8.5h4.6v3.6h3.2V8.5h4.4v3.6h3.2V8.5h4.6v9.3l-3.3 3.7H15.8l-3.3-3.7z" />{PIE}</>,
  5: <><path d="M15 36c.8-3 .6-5-.4-7.5h15.8c-1 2.5-1.2 4.5-.4 7.5z" /><path d="M14.6 28.5L8.5 14l7 6.5 1.7-10.5 5.3 9.5 5.3-9.5 1.7 10.5 7-6.5-6.1 14.5z" /><circle cx="8.3" cy="12.7" r="2" /><circle cx="17" cy="8.5" r="2" /><circle cx="28" cy="8.5" r="2" /><circle cx="36.7" cy="12.7" r="2" />{PIE}</>,
  6: <><path d="M15 36c.8-3 .6-4.5-.4-7h15.8c-1 2.5-1.2 4-.4 7z" /><path d="M14.6 29c-3.7-2.3-5.6-5-5-8.4.9-5 8.6-6.3 12.9-.4 4.3-5.9 12-4.6 12.9.4.6 3.4-1.3 6.1-5 8.4z" /><path d="M21.1 4h2.8v3h3v2.8h-3v6.5h-2.8V9.8h-3V7h3z" />{PIE}</>,
};
export const Pieza = ({ x }: { x: number }) => <svg className="aj-pieza" viewBox="0 0 45 45" data-negra={x < 0 || undefined} aria-hidden="true">{FORMA[Math.abs(x)]}</svg>;

export interface Marcas { elegida?: number | null; van?: readonly number[]; ultima?: readonly number[]; jaque?: number | null; duda?: readonly number[] }
export default function Tablero({ p, blancas = true, marcas = {}, toca, quieto = false }: { p: Posicion; blancas?: boolean; marcas?: Marcas; toca?: (c: number) => void; quieto?: boolean }) {
  const todas = Array.from({ length: 64 }, (_, i) => { const f = i >> 3, x = i & 7; return blancas ? (7 - f) * 16 + x : f * 16 + 7 - x; }), { elegida, van, ultima, jaque, duda } = marcas;
  return <div className="aj-tablero" role={toca ? "group" : undefined} aria-label={toca ? txt("Tablero", undefined, "juego") : undefined} aria-hidden={toca ? undefined : true}>{todas.map((c, i) => {
    const x = p.t[c]!, letra = i > 55 ? casilla(c)[0] : null, fila = i % 8 === 0 ? casilla(c)[1] : null;
    const datos = { "data-oscura": ((c >> 4) + (c & 7)) % 2 === 0 || undefined, "data-elegida": elegida === c || undefined, "data-ultima": ultima?.includes(c) || undefined, "data-jaque": jaque === c || undefined, "data-duda": duda?.includes(c) || undefined, "data-va": van?.includes(c) ? (x ? "come" : "anda") : undefined };
    const dentro = <>{x !== 0 && <Pieza x={x} />}{toca && fila && <i data-de="fila">{fila}</i>}{toca && letra && <i data-de="letra">{letra}</i>}</>;
    return toca ? <button key={c} type="button" {...datos} aria-label={`${casilla(c)}${x ? `, ${x > 0 ? txt("{pieza} blanco", { pieza: di(NOMBRE[Math.abs(x)]!) }, "juego") : txt("{pieza} negro", { pieza: di(NOMBRE[Math.abs(x)]!) }, "juego")}` : ""}${van?.includes(c) ? txt(", puedes ir", undefined, "juego") : ""}`} aria-pressed={elegida === c} aria-disabled={quieto || undefined} onClick={() => { if (!quieto) toca(c); }}>{dentro}</button> : <span key={c} {...datos}>{dentro}</span>;
  })}</div>;
}
