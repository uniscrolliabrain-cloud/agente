// MESA_DJ_V1 - los mandos de la mesa: ruedecilla, deslizador, disco, vúmetro y ondas. Valen para la sencilla y para la pro.
import { txt } from "../i18n";
import { memo, useEffect, useRef, type CSSProperties, type PointerEvent as Toque } from "react";
import { golpeEn, PARTES, segDe, type Ondas } from "../../../../packages/domain/src/dj/analiza";
import type { Lado, Mesa } from "./motor";

const tope = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), GRADOS = 200; // 33 vueltas y un tercio por minuto
export const COLOR: Record<Lado, string> = { a: "#F5B942", b: "#2DD4BF" }, PUNTO = ["#F0569B", "#F5B942", "#4C9BF5", "#9B6BF2"];
/** Dos toques seguidos devuelven el mando a su sitio. */
export const Rueda = memo(function Rueda({ nombre, valor, color, pon }: { nombre: string; valor: number; color: string; pon: (v: number) => void }) {
  const de = useRef<{ y: number; v: number } | null>(null), antes = useRef(0), g = valor * 135, r = 17, arco = (a: number) => { const t = (a - 90) * Math.PI / 180; return `${20 + r * Math.cos(t)} ${20 + r * Math.sin(t)}`; };
  return <div className="dj-rueda"><div role="slider" tabIndex={0} aria-label={nombre} aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(valor * 100)}
    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const t = Date.now(); if (t - antes.current < 280) { pon(0); de.current = null; antes.current = 0; return; } antes.current = t; de.current = { y: e.clientY - e.clientX, v: valor }; }}
    onPointerMove={(e) => { if (!de.current) return; const v = de.current.v + (de.current.y - (e.clientY - e.clientX)) / 85; pon(tope(Math.abs(v) < 0.05 ? 0 : v, -1, 1)); }} onPointerUp={() => { de.current = null; }} onPointerCancel={() => { de.current = null; }}
    onKeyDown={(e) => { const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 0.1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -0.1 : 0; if (d) { e.preventDefault(); pon(tope(valor + d, -1, 1)); } }}>
    <svg viewBox="0 0 40 40" aria-hidden="true"><path d={`M ${arco(-135)} A ${r} ${r} 0 1 1 ${arco(135)}`} className="dj-via"/>{Math.abs(g) > 2 && <path d={`M ${arco(Math.min(0, g))} A ${r} ${r} 0 0 1 ${arco(Math.max(0, g))}`} stroke={color}/>}<circle cx="20" cy="20" r="12.5"/><line x1="20" y1="19" x2="20" y2="9.5" transform={`rotate(${g} 20 20)`}/></svg></div><span>{nombre}</span></div>;
});
/** Deslizador. Se arrastra desde donde está: tocar no lo hace saltar. `centro`: donde se queda pegado y vuelve con dos toques. */
export const Fader = memo(function Fader({ nombre, valor, min, max, color, tumbado, centro, dice, pon, children }: { nombre: string; valor: number; min: number; max: number; color: string; tumbado?: boolean; centro?: number; dice?: string; pon: (v: number) => void; children?: React.ReactNode }) {
  const de = useRef<{ p: number; v: number; l: number } | null>(null), antes = useRef(0), k = (valor - min) / (max - min);
  return <div className="dj-fader" data-tumbado={tumbado || undefined} style={{ "--k": k, "--c": color } as CSSProperties} role="slider" tabIndex={0} aria-label={nombre} aria-orientation={tumbado ? "horizontal" : "vertical"} aria-valuemin={min} aria-valuemax={max} aria-valuenow={Number(valor.toFixed(3))} {...(dice ? { "aria-valuetext": dice } : {})}
    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const t = Date.now(); if (centro !== undefined && t - antes.current < 280) { pon(centro); de.current = null; antes.current = 0; return; } antes.current = t; const c = e.currentTarget.getBoundingClientRect(); de.current = { p: tumbado ? e.clientX : -e.clientY, v: valor, l: Math.max(30, (tumbado ? c.width : c.height) - 26) }; }}
    onPointerMove={(e) => { const d = de.current; if (!d) return; let v = d.v + ((tumbado ? e.clientX : -e.clientY) - d.p) / d.l * (max - min); if (centro !== undefined && Math.abs(v - centro) < (max - min) * 0.012) v = centro; pon(tope(v, min, max)); }} onPointerUp={() => { de.current = null; }} onPointerCancel={() => { de.current = null; }}
    onKeyDown={(e) => { const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); pon(tope(valor + d * (max - min) / 40, min, max)); } }}><i/>{children}<b/></div>;
});
const cada = (f: () => void) => { let id = 0; const g = () => { f(); id = requestAnimationFrame(g); }; id = requestAnimationFrame(g); return () => cancelAnimationFrame(id); };
export function Vumetro({ mesa, lado }: { mesa: Mesa; lado: Lado }) { const el = useRef<HTMLElement>(null); useEffect(() => { let v = 0; return cada(() => { v = Math.max(mesa.nivel(lado), v * 0.92); el.current?.style.setProperty("--n", String(Math.min(1, v))); }); }, [mesa, lado]); return <em ref={el} className="dj-vu" aria-hidden="true"/>; }

/** El disco. En el centro mandas tú, como con un vinilo; el borde solo empuja o frena un poco. */
export function Disco({ mesa, lado, toque }: { mesa: Mesa; lado: Lado; toque: () => void }) {
  const gira = useRef<HTMLDivElement>(null), aro = useRef<SVGCircleElement>(null), de = useRef<{ x: number; y: number; ang: number; pos: number; borde: boolean; suelta: number } | null>(null);
  useEffect(() => cada(() => { const p = mesa.donde(lado), t = mesa.estado[lado].cancion?.analisis.segundos ?? 0; if (gira.current) gira.current.style.transform = `rotate(${(p * GRADOS) % 360}deg)`; aro.current?.setAttribute("stroke-dashoffset", String(100 - (t ? p / t * 100 : 0))); }), [mesa, lado]);
  const angulo = (e: Toque) => Math.atan2(e.clientY - de.current!.y, e.clientX - de.current!.x) * 180 / Math.PI;
  const fuera = () => { const d = de.current; if (!d) return; window.clearTimeout(d.suelta); de.current = null; if (d.borde) mesa.empuja(lado, 0); else mesa.dedo(lado, null); };
  return <div className="dj-disco" style={{ "--c": COLOR[lado] } as CSSProperties} role="application" aria-label={txt("Disco {touppercase}. El centro mueve la canción; el borde la empuja o la frena", { touppercase: lado.toUpperCase() })}
    onPointerDown={(e) => { if (!mesa.estado[lado].cancion || de.current) return; toque(); e.currentTarget.setPointerCapture(e.pointerId); const c = e.currentTarget.getBoundingClientRect(), x = c.left + c.width / 2, y = c.top + c.height / 2; de.current = { x, y, ang: 0, pos: mesa.donde(lado), borde: mesa.estado[lado].toca && Math.hypot(e.clientX - x, e.clientY - y) > c.width * 0.385, suelta: 0 }; de.current.ang = angulo(e); if (!de.current.borde) mesa.dedo(lado, de.current.pos); }}
    onPointerMove={(e) => { const d = de.current; if (!d) return; const a = angulo(e), da = ((a - d.ang + 540) % 360) - 180; d.ang = a; if (d.borde) { mesa.empuja(lado, tope(da * 0.012, -0.08, 0.08)); window.clearTimeout(d.suelta); d.suelta = window.setTimeout(() => mesa.empuja(lado, 0), 90); } else { d.pos = Math.max(0, d.pos + da / GRADOS); mesa.dedo(lado, d.pos); } }} onPointerUp={fuera} onPointerCancel={fuera}>
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" pathLength="100" className="dj-via"/><circle ref={aro} cx="50" cy="50" r="47" pathLength="100" strokeDasharray="100" strokeDashoffset="100" transform="rotate(-90 50 50)" stroke="var(--c)"/></svg>
    <div ref={gira}><span/><b>{lado.toUpperCase()}</b></div></div>;
}
/** Las dos ondas, una encima de otra, con la misma línea en medio. Si los golpes caen en línea, van a la vez. */
export function DosOndas({ mesa, ondas, toque }: { mesa: Mesa; ondas: Record<Lado, Ondas | null>; toque: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), arrastra = useRef<{ l: Lado; x: number; pos: number; esc: number } | null>(null), dim = useRef({ w: 0, h: 0 });
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!, mira = new ResizeObserver(() => { const k = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect(); dim.current = { w: r.width, h: r.height }; c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); g.setTransform(k, 0, 0, k, 0, 0); }); mira.observe(c);
    const para = cada(() => {
      const { w, h } = dim.current; g.clearRect(0, 0, w, h); const alto = (h - 2) / 2, porSeg = Math.max(56, w / 9), medio = w / 2;
      (["a", "b"] as const).forEach((l, fila) => {
        const s = mesa.estado[l], o = ondas[l], y0 = fila * (alto + 2), pos = mesa.donde(l), esc = porSeg / mesa.vel(l); g.fillStyle = "#130c22"; g.fillRect(0, y0, w, alto); if (!s.cancion || !o) { g.fillStyle = "#8f83ab"; g.font = "600 12px system-ui"; g.textAlign = "center"; g.fillText(s.cargando ? txt("Preparando la canción…") : txt("Plato {touppercase}: elige una canción", { touppercase: l.toUpperCase() }), medio, y0 + alto / 2 + 4); return; }
        const an = s.cancion.analisis, sx = (seg: number) => medio + (seg - pos) * esc, iz = pos - medio / esc, de = pos + medio / esc;
        if (s.bucle) { g.fillStyle = "rgba(155,107,242,.42)"; g.fillRect(sx(s.bucle.a), y0, (s.bucle.b - s.bucle.a) * esc, alto); }
        const base = l === "a" ? 0 : 1, cy = l === "a" ? y0 + alto : y0, dir = base ? 1 : -1, H = alto - 11; for (let x = 0; x < w; x += 2) { const k0 = Math.floor((pos + (x - medio) / esc) * o.porSegundo), k1 = Math.max(k0 + 1, Math.floor((pos + (x + 2 - medio) / esc) * o.porSegundo)); if (k0 < 0 || k0 >= o.graves.length) continue; let a = 0, b = 0, d = 0; for (let k = k0; k < k1; k++) { a = Math.max(a, o.graves[k] ?? 0); b = Math.max(b, o.medios[k] ?? 0); d = Math.max(d, o.agudos[k] ?? 0); } const raya = (v: number, col: string) => { const q = v / 255 * H; g.fillStyle = col; g.fillRect(x, dir > 0 ? cy : cy - q, 1.5, q); }; raya(a, l === "a" ? "#d97a1c" : "#0f9d8f"); raya(b * 0.8, l === "a" ? "#F5B942" : "#2DD4BF"); raya(d * 0.6, "#fff6dd"); }
        for (let k = Math.max(0, Math.ceil(golpeEn(iz, an))); segDe(k, an) < Math.min(de, an.segundos); k++) { const x = sx(segDe(k, an)), uno = k % 4 === 0; g.fillStyle = uno ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.28)"; g.fillRect(x, base ? y0 : y0 + alto - (uno ? alto : 9), 1, uno ? alto : 9); }
        g.font = "700 9px system-ui"; g.textAlign = "left"; an.partes.forEach((p, i) => { const x = sx(p.en), fin = sx(an.partes[i + 1]?.en ?? an.segundos); if (fin < 0 || x > w) return; const y = base ? y0 + alto - 11 : y0; g.fillStyle = "rgba(255,255,255,.09)"; g.fillRect(Math.max(0, x), y, Math.min(w, fin) - Math.max(0, x) - 1, 11); g.fillStyle = "#d9cff0"; g.fillText(PARTES[p.que].toUpperCase(), Math.max(4, x + 4), y + 8.5); });
        s.cancion.puntos.forEach((p, i) => { if (p === null || p < iz || p > de) return; const x = sx(p); g.fillStyle = PUNTO[i]!; g.fillRect(x - 1, y0, 2, alto); g.fillRect(x - 1, base ? y0 + alto - 24 : y0 + 12, 12, 12); g.fillStyle = "#130c22"; g.font = "800 9px system-ui"; g.fillText(String(i + 1), x + 2, base ? y0 + alto - 14.5 : y0 + 21.5); });
      });
      g.fillStyle = "#fff"; g.fillRect(medio - 1, 0, 2, h);
    }); return () => { para(); mira.disconnect(); };
  }, [mesa, ondas]);
  const fuera = () => { if (arrastra.current) mesa.dedo(arrastra.current.l, null); arrastra.current = null; };
  return <canvas ref={ref} className="dj-ondas" role="img" aria-label={txt("Las ondas de las dos canciones")} onPointerDown={(e) => { const c = e.currentTarget.getBoundingClientRect(), l: Lado = e.clientY - c.top < c.height / 2 ? "a" : "b"; if (!mesa.estado[l].cancion || arrastra.current) return; toque(); e.currentTarget.setPointerCapture(e.pointerId); arrastra.current = { l, x: e.clientX, pos: mesa.donde(l), esc: Math.max(56, c.width / 9) / mesa.vel(l) }; mesa.dedo(l, arrastra.current.pos); }}
    onPointerMove={(e) => { const a = arrastra.current; if (a) mesa.dedo(a.l, Math.max(0, a.pos - (e.clientX - a.x) / a.esc)); }} onPointerUp={fuera} onPointerCancel={fuera}/>;
}
/** La canción entera en pequeño. Tocar salta ahí. */
export function Entera({ mesa, lado, ondas, toque }: { mesa: Mesa; lado: Lado; ondas: Ondas | null; toque: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), aguja = useRef<HTMLElement>(null), total = mesa.estado[lado].cancion?.analisis.segundos ?? 0;
  useEffect(() => { const c = ref.current!, g = c.getContext("2d")!; c.width = 300; c.height = 24; g.clearRect(0, 0, 300, 24); if (!ondas) return; const n = ondas.graves.length; g.fillStyle = COLOR[lado]; for (let x = 0; x < 300; x++) { let m = 0; for (let k = Math.floor(x / 300 * n); k < (x + 1) / 300 * n; k += 3) m = Math.max(m, ondas.graves[k]! * 0.7 + ondas.medios[k]! * 0.5); const q = Math.min(24, m / 255 * 24); g.fillRect(x, 12 - q / 2, 1, q); } }, [ondas, lado]);
  useEffect(() => cada(() => { if (aguja.current) aguja.current.style.left = `${total ? Math.min(100, mesa.donde(lado) / total * 100) : 0}%`; }), [mesa, lado, total]);
  return <button type="button" className="dj-entera" aria-label={txt("Saltar a otro punto de la canción {touppercase}", { touppercase: lado.toUpperCase() })} onClick={(e) => { if (!total) return; toque(); const c = e.currentTarget.getBoundingClientRect(); mesa.salta(lado, mesa.cuadra(lado, (e.clientX - c.left) / c.width * total)); }}><canvas ref={ref}/><i ref={aguja}/></button>;
}
