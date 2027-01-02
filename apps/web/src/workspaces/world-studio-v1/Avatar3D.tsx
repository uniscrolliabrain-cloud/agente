// WORLD_STUDIO_V1 - muñeco de bloques hecho solo con CSS: enseña al momento los colores y la ropa elegidos.
// Es una vista previa ligera; el modelo de verdad lo pondrá el renderer.
import { txt, txtDato } from "../../i18n";
import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { CharacterDraft } from "./contracts";
import { hop } from "./motion";
import { figuraDe } from "./personas";

function Block({ w, h, d, x = 0, y = 0, z = 0, c, className = "", front, children }: { w: number; h: number; d: number; x?: number; y?: number; z?: number; c: string; className?: string; front?: ReactNode; children?: ReactNode }) {
  return (
    <div className={`ws-block ${className}`} style={{ "--w": `${w}px`, "--h": `${h}px`, "--d": `${d}px`, "--c": c, "--x": `${x}px`, "--y": `${y}px`, "--z": `${z}px` } as CSSProperties}>
      <i data-f="back" /><i data-f="left" /><i data-f="right" /><i data-f="top" /><i data-f="bottom" /><i data-f="front">{front}</i>{children}
    </div>
  );
}
/** Rizos: bolas de pelo por toda la cabeza. Las usan esta ficha y el muñeco del mundo. */
export const CURLS: readonly (readonly [number, number, number])[] = [[-19, -27, 14], [-6, -31, 16], [8, -29, 15], [20, -25, 12], [-21, -29, -2], [-7, -35, 0], [8, -34, -3], [21, -28, -2], [-17, -28, -17], [0, -31, -18], [17, -27, -17], [-24, -14, 4], [24, -14, 4], [-24, -10, -12], [24, -10, -12], [-13, -17, 24], [1, -19, 25], [14, -17, 24]];
export const MOUTH: Record<string, string> = { Risa: "M15 29q9 2 18 0q-2 9-9 9t-9-9z", Alegre: "M17 31q7 7 14 0", Tranquilo: "M18 32h12", Sorpresa: "M24 34m-3.4 0a3.4 4 0 1 0 6.8 0a3.4 4 0 1 0-6.8 0", Travieso: "M18 32q8 4 13-3", Serio: "M18 34q6-4 12 0" };
const Face = ({ kind, glasses, eyes = "#2b1c1a", beard }: { kind: string; glasses: boolean; eyes?: string; beard?: string | undefined }) => (
  <svg viewBox="0 0 48 46" aria-hidden="true">
    {beard && <path d="M0 22q3 6 10 5q14-6 28 0q7 1 10-5v24H0z" fill={beard} />}<ellipse cx="16" cy="20" rx="3" ry="4.4" fill={eyes} /><ellipse cx="32" cy="20" rx="3" ry="4.4" fill={eyes} /><circle cx="17" cy="18.4" r="1.1" fill="#fff" /><circle cx="33" cy="18.4" r="1.1" fill="#fff" />
    <path d={kind === "Travieso" || kind === "Serio" ? "M11 12l9 2M37 12l-9 2" : "M11 13q5-3 9 0M28 13q5-3 9 0"} stroke="#4a2c20" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d={MOUTH[kind] ?? MOUTH.Alegre} stroke="#6b2a2a" strokeWidth="2.4" fill={kind === "Sorpresa" || kind === "Risa" ? "#6b2a2a" : "none"} strokeLinecap="round" />
    {glasses && <g fill="rgba(130,200,255,.28)" stroke="#20182b" strokeWidth="2.2"><rect x="8" y="14" width="14" height="12" rx="4" /><rect x="26" y="14" width="14" height="12" rx="4" /><path d="M22 19h4" /></g>}
  </svg>
);

function Hair({ kind, c }: { kind: string; c: string }) {
  if (kind === "Rizado") return <><Block w={52} h={14} d={50} y={-22} z={-1} c={c} /><Block w={52} h={28} d={12} y={-8} z={-20} c={c} />{CURLS.map(([x, y, z], i) => <Block key={i} w={15} h={14} d={15} x={x} y={y} z={z} c={c} />)}</>;
  if (kind === "Rapado") return <Block w={50} h={10} d={48} y={-22} c={c} />;
  return <>
    <Block w={53} h={16} d={51} y={-23} z={-1} c={c} />
    <Block w={53} h={kind === "Largo" ? 62 : 30} d={12} y={kind === "Largo" ? 6 : -8} z={-21} c={c} />
    {kind === "Despeinado" && <><Block w={18} h={13} d={12} x={-15} y={-15} z={24} c={c} /><Block w={16} h={10} d={12} x={3} y={-17} z={25} c={c} /><Block w={16} h={15} d={14} x={-8} y={-33} z={6} c={c} /><Block w={15} h={12} d={14} x={13} y={-32} z={-4} c={c} /></>}
    {kind === "Flequillo" && <Block w={52} h={12} d={9} y={-13} z={24} c={c} />}
    {kind === "Largo" && <><Block w={9} h={48} d={34} x={-25} y={0} z={-4} c={c} /><Block w={9} h={48} d={34} x={25} y={0} z={-4} c={c} /></>}
    {kind === "Moño" && <Block w={22} h={20} d={22} y={-38} z={-8} c={c} />}
  </>;
}

export const Avatar3D = memo(function Avatar3D({ who }: { who: CharacterDraft }) {
  const [spin, setSpin] = useState(-24);
  const drag = useRef<{ id: number; x: number; from: number } | null>(null);
  // La parte que cambias da un salto: se ve enseguida qué has tocado.
  const body = useRef<HTMLDivElement>(null), before = useRef(who);
  useEffect(() => {
    const old = before.current; before.current = who;
    const moved = (keys: (keyof CharacterDraft)[]) => keys.some((k) => old[k] !== who[k]);
    if (moved(["top", "topColor", "bottomColor", "shoeColor", "skin", "animation"])) hop(body.current, 15);
    else if (moved(["hair", "hairColor", "face", "accessory"])) hop(body.current?.querySelector(".ws-head"), 13);
  }, [who]);
  const sleeve = who.top === "Camiseta" ? who.skin : who.topColor;
  const arm = (side: -1 | 1) => (
    <div className={`ws-limb ws-arm ${side < 0 ? "ws-l" : "ws-r"}`} style={{ "--px": `${side * 39}px`, "--py": "-26px" } as CSSProperties}>
      <Block w={20} h={24} d={24} y={10} c={who.topColor} /><Block w={19} h={24} d={23} y={33} c={sleeve} /><Block w={18} h={13} d={21} y={51} c={who.skin} />
    </div>
  );
  const leg = (side: -1 | 1) => (
    <div className={`ws-limb ws-leg ${side < 0 ? "ws-l" : "ws-r"}`} style={{ "--px": `${side * 14}px`, "--py": "34px" } as CSSProperties}>
      <Block w={26} h={46} d={28} y={22} c={who.bottomColor} /><Block w={28} h={14} d={36} y={51} z={3} c={who.shoeColor} />
    </div>
  );
  const hecha = figuraDe(who.modelo); if (hecha) return <div className="ws-figura"><img src={hecha.foto} alt="" draggable={false} /></div>;
  return (
    <div className="ws-avatar" data-noswipe data-move={who.animation} role="img" aria-label={txt("{quien}: {ropa}, pelo {pelo}, {cara}", { quien: who.name || txt("Personaje"), ropa: txtDato(who.top).toLowerCase(), pelo: txtDato(who.hair).toLowerCase(), cara: txtDato(who.face).toLowerCase() })}
      onPointerDown={(ev) => { ev.currentTarget.setPointerCapture?.(ev.pointerId); drag.current = { id: ev.pointerId, x: ev.clientX, from: spin }; }}
      onPointerMove={(ev) => { if (drag.current?.id === ev.pointerId) setSpin(drag.current.from + (ev.clientX - drag.current.x) * 0.7); }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <div className="ws-floor" />
      <div className="ws-doll" style={{ "--spin": `${spin}deg` } as CSSProperties}><div className="ws-body" ref={body}>
        <div className="ws-limb ws-head" style={{ "--px": "0px", "--py": "-54px" } as CSSProperties}>
          <Block w={48} h={46} d={46} c={who.skin} front={<Face kind={who.face} glasses={who.accessory === "Gafas"} {...(who.eyes ? { eyes: who.eyes } : {})} beard={who.beard && who.beard !== "Sin barba" ? who.hairColor : undefined} />} />
          {who.accessory === "Gorra" ? <><Block w={53} h={17} d={51} y={-22} c={who.topColor} /><Block w={48} h={5} d={24} y={-15} z={33} c={who.topColor} /><Block w={52} h={18} d={12} y={-6} z={-20} c={who.hairColor} /></> : <Hair kind={who.hair} c={who.hairColor} />}
          {who.beard === "Larga" && <Block w={42} h={24} d={14} y={30} z={20} c={who.hairColor} />}{who.beard === "Corta" && <Block w={46} h={7} d={12} y={24} z={18} c={who.hairColor} />}
          {who.accessory === "Cascos" && <><Block w={9} h={24} d={24} x={-30} y={0} c="#e5b94c" /><Block w={9} h={24} d={24} x={30} y={0} c="#e5b94c" /><Block w={64} h={6} d={12} y={-35} c="#2b2734" /></>}
        </div>
        <Block w={57} h={62} d={31} y={2} c={who.topColor} front={who.top === "Sudadera" ? <b className="ws-pocket" /> : who.top === "Chaqueta" ? <b className="ws-zip" /> : who.top === "Camisa con corbata" ? <b className="ws-tie" /> : null} />
        {who.top === "Sudadera" && <Block w={46} h={12} d={34} y={-31} z={-3} c={who.topColor} />}
        {who.accessory === "Mochila" && <Block w={44} h={46} d={18} y={0} z={-25} c="#e5b94c" />}
        {arm(-1)}{arm(1)}{leg(-1)}{leg(1)}
      </div></div>
    </div>
  );
});
