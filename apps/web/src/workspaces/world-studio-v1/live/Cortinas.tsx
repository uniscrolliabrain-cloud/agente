// Las dos cortinas de cristal del juego: se abren con el dedo hasta donde quieras, su borde curvo lleva una rueda de botones y dentro va una aplicación.
//
// CORTINAS_V1 - el mundo se ve en un marco que no cambia de tamaño; las cortinas pasan por encima, en una capa superior, y los mandos se apartan. Detrás del cristal va una copia pequeña y borrosa del mismo dibujo, que no cuesta nada.
// Aquí no se decide qué se abre ni qué hace un botón: eso lo pone GranMundo. Todo se coloca a mano, sin volver a pintar React al arrastrar.
import { txt } from "../../../i18n";
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, type PointerEvent as Ptr, type ReactNode, type RefObject } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { abertura, apunta, CERCA, curva, HUECO, mete, puesto, radio, recuerda, reparte, SAG, type Lado } from "./cortinas";
import { TOPE_RUEDA } from "./Pistas";
import "./cortinas.css";

export interface MandoCortinas { /** Abre a ese tanto por ciento. */ pon(l: Lado, abierta: number): void; /** Abre si está cerrada; si ya se ve, no la mueve. */ asoma(l: Lado): void; /** Lo abierta que se ve. */ cuanto(l: Lado): number; /** Ancho de lo que queda libre entre las dos. */ marco(): number }
interface Motor { ponLente(c: number): void; alPintar(fn: () => void): () => void }
interface Cara { nombre: string; /** Un botón que se transforma por cada puesto de la rueda. */ botones: readonly ReactNode[]; /** Lo que hay dentro. */ ventana: ReactNode }
interface Props {
  mundo: string; motor: Motor | null; lienzo: RefObject<HTMLCanvasElement>; vaho: RefObject<HTMLCanvasElement>;
  /** Construyendo: las cortinas están quietas y los botones los pone el estudio. */ fija?: boolean;
  /** Solo el juego: las cortinas se van del todo. */ fuera?: boolean;
  iz?: Cara; de?: Cara; /** Los mandos de jugar: van en lo que queda libre entre las dos. */ children?: ReactNode;
  /** Se ve o deja de verse lo de dentro. */ onVe?: (l: Lado, ve: boolean) => void;
}
interface Estado { quiere: number; o: number; vel: number; giro: number; meta: number; gv: number; cogida: boolean; w: number; pw: number; ve: boolean; pct: number }
const nuevo = (o: number): Estado => ({ quiere: o, o, vel: 0, giro: 0, meta: 0, gv: 0, cogida: false, w: 0, pw: 0, ve: false, pct: -1 });
const LADOS = ["iz", "de"] as const, HALO = [[30, 0.035], [25, 0.045], [20, 0.055], [15, 0.07], [11, 0.1], [8, 0.14], [5, 0.24]] as const;
/** Lo que se abre al tocar un botón si la cortina estaba cerrada. */
const ASOMA = 42;

export const Cortinas = forwardRef<MandoCortinas, Props>(function Cortinas({ mundo, motor, lienzo, vaho, fija = false, fuera = false, iz, de, children, onVe }, ref) {
  const caja = useRef<HTMLDivElement>(null), centro = useRef<HTMLDivElement>(null), aro = useRef<SVGSVGElement>(null), lados = useRef<Record<Lado, HTMLDivElement | null>>({ iz: null, de: null });
  const est = useRef<Record<Lado, Estado> | null>(null); if (!est.current) { const g = recuerda(mundo, window.innerWidth < 560 ? 0 : 38); est.current = { iz: nuevo(g.iz), de: nuevo(g.de) }; }
  const manda = useRef<Lado>("de"), tira = useRef<{ l: Lado; x: number; o: number } | null>(null), ido = useRef(0), vivo = useRef(0), raf = useRef(0), F = useRef({ x: 0, w: 0 });
  const p = useRef({ fija, fuera, onVe, motor }); p.current = { fija, fuera, onVe, motor };
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const coloca = () => {
    const el = caja.current, E = est.current!; if (!el) return; const W = el.clientWidth, H = el.clientHeight, ox = el.offsetLeft, todo = lienzo.current?.parentElement?.clientWidth || W; if (!W || !H) return;
    const { fija, onVe, motor } = p.current, k = 1 - ido.current, r = fija ? { iz: CERCA, de: CERCA } : reparte(W, manda.current, { iz: E.iz.o, de: E.de.o });
    for (const l of LADOS) {
      const e = E[l], c = lados.current[l], s = l === "iz" ? 1 : -1; if (!c) continue; const w = e.w = r[l] * k - (1 - k) * 20;
      c.style.transform = `translateX(${s > 0 ? w : W - w}px)`;
      const y = H * 0.76, pct = Math.round(abertura(w, W)), pildora = c.querySelector<HTMLElement>(".cz-pildora");
      if (pildora) { const corta = w < 116, m = corta ? 35 : 49, dentro = s * (curva(y, H) - (corta ? 33 : 14)); pildora.toggleAttribute("data-corta", corta); pildora.style.visibility = w < CERCA - 6 ? "hidden" : ""; pildora.style.transform = `translate(${s > 0 ? mete(dentro, m - w, W - w - m) : mete(dentro, m - (W - w), w - m)}px, ${y}px)`; if (e.pct !== pct) { e.pct = pct; pildora.querySelector("b")!.textContent = `${pct}%`; pildora.setAttribute("aria-valuenow", String(pct)); } }
      const botones = c.querySelectorAll<HTMLElement>(".cz-puesto"), n = botones.length, cy = H * 0.39, abajo = H * 0.76 - 24, caben = Math.min(n, Math.max(1, Math.floor((abajo - 14) / HUECO)));
      botones.forEach((b, i) => {
        const d = puesto(i, n, e.giro, (Math.min(caben, 4) - 1) / 2), by = cy + d * HUECO, a = Math.asin(mete((by - H / 2) / radio(H), -0.9, 0.9)) * s, ve = mete(Math.min((by - 16) / 22, (abajo - by) / 16 + 0.3), 0, 1);
        b.style.transform = `translate(${s * (curva(by, H) - 23)}px, ${by}px) rotate(${a * 108}deg) scale(${0.6 + ve * 0.4})`; b.style.setProperty("--recto", `${-a * 108}deg`); b.style.opacity = String(ve); b.style.visibility = ve < 0.05 ? "hidden" : "";
      });
      // La ventana ocupa todo lo abierto; estrecha, se inclina un poco hacia dentro.
      const v = c.querySelector<HTMLElement>(".cz-ventana"); if (!v) continue;
      const hueco = w - 60 - 9, pw = Math.round(Math.max(170, hueco)), ve = mete((w - CERCA - 8) / 40, 0, 1), ang = quieto() ? 0 : mete((250 - hueco) * 0.05, 0, 9);
      if (e.pw !== pw) { e.pw = pw; v.style.width = `${pw}px`; }
      v.style.left = s > 0 ? `${-60 - pw}px` : "60px"; v.style.transformOrigin = s > 0 ? "100% 50%" : "0 50%"; v.style.opacity = String(ve); v.style.visibility = ve < 0.02 ? "hidden" : "";
      v.style.transform = ang ? `perspective(900px) translateX(${-s * (1 - ve) * 30}px) translateZ(${-Math.sin(ang / 57.3) * pw - 6}px) rotateY(${s * ang}deg)` : "";
      const abierta = ve > 0.5; if (abierta !== e.ve) { e.ve = abierta; onVe?.(l, abierta); }
    }
    // El marco del mundo no se mueve ni encoge: las cortinas lo tapan. Del dibujo se quita lo tapado y ahí asoma el vaho, que hace de cristal.
    const mx = 9 + CERCA * k, mw = Math.max(0, W - mx * 2);
    if (lienzo.current) {
      const R = 28, arriba = 9, bajo = H - 9, izq: string[] = [], der: string[] = [];
      for (let i = 0; i <= 40; i++) {
        // Más puntos en las esquinas, para que salgan redondas.
        const t = i < 9 ? (R * i) / 8 : i > 31 ? bajo - arriba - (R * (40 - i)) / 8 : R + ((bajo - arriba - 2 * R) * (i - 8)) / 24, y = arriba + t, d = Math.max(0, R - Math.min(t, bajo - arriba - t)), esquina = R - Math.sqrt(Math.max(0, R * R - d * d)), c = curva(y, H);
        const a = Math.max(mx + esquina, E.iz.w + c), b = Math.max(a, Math.min(mx + mw - esquina, W - E.de.w - c)); izq.push(`${(ox + a).toFixed(1)}px ${y.toFixed(1)}px`); der.push(`${(ox + b).toFixed(1)}px ${y.toFixed(1)}px`);
      }
      lienzo.current.style.clipPath = `polygon(${izq.join(",")},${der.reverse().join(",")})`;
    }
    const x = Math.max(9, E.iz.w + 9), fin = Math.min(W - 9, W - E.de.w - 9), w = Math.max(0, fin - x), h = H - 18; F.current = { x, w };
    const c = centro.current; if (c) { c.style.left = `${x}px`; c.style.width = `${w}px`; c.style.visibility = w < 96 ? "hidden" : ""; }
    if (aro.current) { for (const q of aro.current.querySelectorAll("rect")) { q.setAttribute("x", String(mx)); q.setAttribute("width", String(mw)); q.setAttribute("height", String(h)); } const g = aro.current.querySelector("linearGradient")!; g.setAttribute("x1", String(mx)); g.setAttribute("x2", String(mx + mw)); g.setAttribute("y2", String(h)); }
    motor?.ponLente(((ox + W / 2) / todo) * 2 - 1);
  };
  const anima = (t: number) => {
    const dt = mete((t - vivo.current) / 1000, 0.001, 0.2), E = est.current!, ya = quieto(); vivo.current = t; let sigue = false;
    const meta = p.current.fuera ? 1 : 0; if (Math.abs(meta - ido.current) > 0.004 && !ya) { ido.current += (meta - ido.current) * Math.min(1, dt * 11); sigue = true; } else ido.current = meta;
    for (const l of LADOS) {
      const e = E[l];
      if (tira.current?.l !== l) { const d = e.quiere - e.o; if (!ya && (Math.abs(d) > 0.05 || Math.abs(e.vel) > 0.5)) { for (let queda = dt; queda > 0; queda -= 0.012) { const h = Math.min(0.012, queda); e.vel += ((e.quiere - e.o) * 190 - e.vel * 26) * h; e.o = mete(e.o + e.vel * h, 0, 100); } sigue = true; } else { e.o = e.quiere; e.vel = 0; } }
      if (e.cogida) continue; const d = e.meta - e.giro; if (!ya && Math.abs(d) > 0.002) { e.giro += d * Math.min(1, dt * 11); sigue = true; } else e.giro = e.meta;
    }
    coloca(); raf.current = sigue ? requestAnimationFrame(anima) : 0;
  };
  const despierta = () => { if (raf.current) return; vivo.current = performance.now(); raf.current = requestAnimationFrame(anima); };
  const guarda = () => { const E = est.current!; apunta(mundo, { iz: Math.round(E.iz.quiere * 10) / 10, de: Math.round(E.de.quiere * 10) / 10 }); };
  const pon = (l: Lado, o: number) => { manda.current = l; est.current![l].quiere = mete(o, 0, 100); guarda(); despierta(); };
  useImperativeHandle(ref, () => ({ pon, asoma: (l) => { const e = est.current![l]; if (e.ve) return; const W = caja.current?.clientWidth ?? 844, estrecha = W < 560, cabe = abertura(W - est.current![l === "iz" ? "de" : "iz"].w - 208, W); pon(l, Math.max(e.quiere, estrecha ? 66 : mete(cabe, 26, ASOMA))); if (estrecha) pon(l === "iz" ? "de" : "iz", 0); }, cuanto: (l) => (est.current![l].ve ? est.current![l].pct : 0), marco: () => F.current.w })); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(coloca);
  useEffect(despierta, [fuera, fija]);
  useEffect(() => {
    const el = caja.current, tela = lienzo.current; if (!el) return;
    const mide = () => {
      const H = el.clientHeight, R = radio(H); if (!H) return;
      for (const l of LADOS) {
        const s = l === "iz" ? 1 : -1, borde = `M${-SAG * s} -2 A${R} ${R} 0 0 ${s > 0 ? 1 : 0} ${-SAG * s} ${H + 2}`;
        const propio = lados.current[l]!.querySelector<SVGSVGElement>(":scope > svg");
        for (const q of propio?.querySelectorAll<SVGPathElement>("path") ?? []) q.setAttribute("d", q.dataset.q === "cristal" ? `${borde} L${-4000 * s} ${H + 2} L${-4000 * s} -2Z` : borde);
        propio?.querySelector("linearGradient")?.setAttribute("y2", String(H));
      }
      coloca();
    };
    const ro = new ResizeObserver(mide); ro.observe(el); mide();
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; if (tela) tela.style.clipPath = ""; p.current.motor?.ponLente(0); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // El vaho: el mundo en pequeño, repetido unas cuantas veces corrido, sale desenfocado. Se hace de cada tres cuadros uno.
  useEffect(() => {
    const el = vaho.current, tela = lienzo.current, g = el?.getContext("2d", { alpha: false }); if (!motor || !el || !tela || !g) return; coloca();
    const chico = document.createElement("canvas"), c = chico.getContext("2d", { alpha: false }); if (!c) return; chico.width = 128; chico.height = 64; el.width = 256; el.height = 128; let n = 0;
    return motor.alPintar(() => {
      if (n++ % 3 || ido.current > 0.98) return;
      c.globalAlpha = n < 5 ? 1 : 0.5; c.drawImage(tela, 0, 0, 128, 64);
      for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 3 + i * 1.1; g.globalAlpha = 1 / (i + 1); g.drawImage(chico, Math.cos(a) * r - 8, Math.sin(a) * r - 6, 272, 140); }
    });
  }, [motor]); // eslint-disable-line react-hooks/exhaustive-deps

  // ───────── Los gestos. De lado, la cortina va pegada al dedo y se queda donde se suelta. De arriba abajo, gira la rueda. ─────────
  const empieza = (l: Lado, x: number) => { manda.current = l; const e = est.current![l]; e.o = e.quiere = mete(abertura(e.w, caja.current!.clientWidth), 0, 100); e.vel = 0; tira.current = { l, x, o: e.o }; };
  const lleva = (l: Lado, x: number) => { const g = tira.current; if (g?.l !== l) return; const e = est.current![l]; e.o = e.quiere = mete(g.o + ((l === "iz" ? 1 : -1) * (x - g.x) * 100) / Math.max(1, caja.current!.clientWidth - CERCA), 0, 100); coloca(); };
  const deja = () => { if (tira.current) { tira.current = null; guarda(); } };
  const rueda = { coge: (l: Lado) => { const e = est.current![l]; e.cogida = true; e.gv = 0; }, gira: (l: Lado, dy: number) => { const e = est.current![l], antes = Math.round(e.giro); e.giro += dy / HUECO; e.gv = e.gv * 0.6 + (dy / HUECO) * 0.4; if (Math.round(e.giro) !== antes) navigator.vibrate?.(5); coloca(); }, suelta: (l: Lado) => { const e = est.current![l]; if (!e.cogida) return; e.cogida = false; e.meta = Math.round(e.giro + e.gv * 7); despierta(); } };
  const dedo = useRef<{ id: number; x: number; y: number; u: number; es: "" | "rueda" | "tira" | "nada"; botones: boolean } | null>(null);
  /** El borde y los botones comparten gestos. Lo que hace un botón de lado, al tocarlo o al mantenerlo lo sigue decidiendo él. */
  const agarra = (l: Lado, botones: boolean) => ({
    onPointerDownCapture: (ev: Ptr<HTMLElement>) => { if (dedo.current || ev.button) return; dedo.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, u: ev.clientY, es: "", botones }; if (!botones) { ev.stopPropagation(); ev.currentTarget.setPointerCapture?.(ev.pointerId); } },
    onPointerMoveCapture: (ev: Ptr<HTMLElement>) => {
      const g = dedo.current; if (g?.id !== ev.pointerId || g.es === "nada") return; const dx = ev.clientX - g.x, dy = ev.clientY - g.y;
      if (!g.es) { if (Math.hypot(dx, dy) < 9) return; if (g.botones && (ev.target as Element).closest?.("[data-explica]")) { g.es = "nada"; return; } if (g.botones && dy < 0 && dy > -TOPE_RUEDA && -dy > Math.abs(dx)) return; g.es = Math.abs(dy) > Math.abs(dx) ? "rueda" : g.botones ? "nada" : "tira"; if (g.es === "rueda") { g.u = ev.clientY; rueda.coge(l); } else if (g.es === "tira") empieza(l, ev.clientX); }
      if (g.es === "rueda") { rueda.gira(l, ev.clientY - g.u); g.u = ev.clientY; } else if (g.es === "tira") lleva(l, ev.clientX);
    },
    onPointerUpCapture: (ev: Ptr<HTMLElement>) => { if (dedo.current?.id !== ev.pointerId) return; dedo.current = null; rueda.suelta(l); deja(); },
    onPointerCancelCapture: () => { dedo.current = null; rueda.suelta(l); deja(); },
  });
  const toque = useRef<{ id: number; x: number; movido: boolean } | null>(null);
  const cara = (l: Lado, c: Cara | undefined) => {
    const s = l === "iz" ? 1 : -1;
    return (
      <div key={l} ref={(el) => { lados.current[l] = el; }} className="cz-cortina" data-lado={l}>
        <svg aria-hidden="true"><defs><linearGradient id={`cz-${l}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={60 * s} y2="390"><stop offset="0" className="cz-g1" /><stop offset=".34" className="cz-g2" /><stop offset=".5" className="cz-g3" /><stop offset=".66" className="cz-g4" /><stop offset="1" className="cz-g5" /></linearGradient>
          <linearGradient id={`cz-${l}-v`} gradientUnits="userSpaceOnUse" x1="0" x2={-420 * s} y1="0" y2="0"><stop offset="0" className="cz-v1" /><stop offset=".22" className="cz-v2" /><stop offset="1" className="cz-v3" /></linearGradient></defs>
          <path stroke="#1a0828" strokeWidth="34" opacity=".09" fill="none" /><path data-q="cristal" fill={`url(#cz-${l}-v)`} /><g fill="none" stroke={`url(#cz-${l})`}>{HALO.map(([w, o]) => <path key={w} strokeWidth={w} opacity={o} />)}<path strokeWidth="2.6" /></g></svg>
        {c && <>
          <div className="cz-ventana" role="region" aria-label={c.nombre}><div className="cz-cuerpo">{c.ventana}</div></div>
          <div className="cz-borde" {...agarra(l, false)} />
          <div className="cz-rueda" role="toolbar" aria-orientation="vertical" aria-label={txt("Botones de {tolowercase}", { tolowercase: c.nombre.toLowerCase() })} {...agarra(l, true)}>{c.botones.map((b, i) => <div key={i} className="cz-puesto" onFocus={() => { const e = est.current![l], d = puesto(i, c.botones.length, e.meta); if (Math.abs(d) > 1.6 && !dedo.current) { e.meta -= Math.round(d); despierta(); } }}>{b}</div>)}</div>
          <div className="cz-pildora" role="slider" tabIndex={0} aria-label={txt("Abrir la cortina de {tolowercase}", { tolowercase: c.nombre.toLowerCase() })} aria-valuemin={0} aria-valuemax={100} aria-orientation="horizontal"
            onPointerDown={(ev) => { ev.stopPropagation(); if (ev.button) return; ev.currentTarget.setPointerCapture?.(ev.pointerId); toque.current = { id: ev.pointerId, x: ev.clientX, movido: false }; empieza(l, ev.clientX); }}
            onPointerMove={(ev) => { const g = toque.current; if (g?.id !== ev.pointerId) return; if (!g.movido && Math.abs(ev.clientX - g.x) < 4) return; g.movido = true; lleva(l, ev.clientX); }}
            // Un toque en una flecha la mueve un poco hacia ese lado.
            onPointerUp={(ev) => { const g = toque.current; toque.current = null; if (g?.id !== ev.pointerId) return; deja(); if (g.movido) return; const q = ev.currentTarget.getBoundingClientRect(); pon(l, est.current![l].o + (ev.clientX > q.left + q.width / 2 ? 1 : -1) * s * 12); }}
            onPointerCancel={() => { toque.current = null; deja(); }}
            onKeyDown={(ev) => { const e = est.current![l].quiere, n = ({ ArrowRight: e + 5 * s, ArrowLeft: e - 5 * s, ArrowUp: e + 5, ArrowDown: e - 5, Home: 0, End: 100 } as Record<string, number>)[ev.key]; if (n === undefined) return; ev.preventDefault(); ev.stopPropagation(); pon(l, n); }}>
            {s > 0 ? <ChevronsLeft size={16} aria-hidden="true" /> : <ChevronLeft size={16} aria-hidden="true" />}<b />{s > 0 ? <ChevronRight size={16} aria-hidden="true" /> : <ChevronsRight size={16} aria-hidden="true" />}
          </div></>}
      </div>
    );
  };
  return (
    <div ref={caja} className="cz" data-fija={fija || undefined} data-fuera={fuera || undefined}>
      <svg ref={aro} className="cz-aro" aria-hidden="true"><defs><linearGradient id="cz-aro" gradientUnits="userSpaceOnUse" y1="0"><stop offset="0" className="cz-g1" /><stop offset=".3" className="cz-g2" /><stop offset=".52" className="cz-g3" /><stop offset=".72" className="cz-g4" /><stop offset="1" className="cz-g5" /></linearGradient></defs>
        <g fill="none" stroke="url(#cz-aro)">{[[21, 0.05], [15, 0.07], [10, 0.1], [6, 0.18]].map(([w, o]) => <rect key={w} y="9" rx="28" strokeWidth={w} opacity={o} />)}<rect y="9" rx="28" strokeWidth="3" /></g></svg>
      <div ref={centro} className="cz-centro">{children}</div>
      {cara("iz", iz)}{cara("de", de)}
    </div>
  );
});
