// CONSTRUIR_V2 - la ventana del estudio al gran mundo: no pinta nada, pasa los dedos al motor que ya está debajo.
import { nombrePieza } from "./nombre-pieza";
import { txt } from "../../../i18n";
import { createContext, useContext, useEffect, useRef } from "react";
import { BIG_SIZE, type BigPiece } from "../../../../../../packages/domain/src/world-doc";
import type { CameraState, RendererProps } from "../contracts";
import type { BigEngine } from "./open-engine";

export interface Obra {
  engine: BigEngine;
  find(id: string): Pick<BigPiece, "x" | "z" | "ry" | "s"> | null;
  /** `group` junta en un solo «deshacer» todo un arrastre. */
  update(id: string, change: Partial<Pick<BigPiece, "x" | "y" | "z" | "ry" | "s">>, group: string): void;
  settle(): void; remove(id: string): void;
}
export const ObraContext = createContext<Obra | null>(null);
const FAR = 62;
export const spotOf = (x: number, z: number) => ({ x: x / BIG_SIZE + 0.5, y: z / BIG_SIZE + 0.5, w: 0, h: 0 });
export const cameraAt = (x: number, z: number, dist = 34): CameraState => ({ view: "orbital", zoom: FAR / dist, x: x / BIG_SIZE + 0.5, y: z / BIG_SIZE + 0.5 });

export function GranVista({ world, scene, camera, selectedId, tool, settings, onSelect, onCamera }: RendererProps) {
  const obra = useContext(ObraContext)!, { engine } = obra, root = useRef<HTMLDivElement>(null), over = useRef<HTMLDivElement>(null);
  useEffect(() => { engine.aim({ x: (camera.x - 0.5) * BIG_SIZE, z: (camera.y - 0.5) * BIG_SIZE, dist: FAR / camera.zoom, view: camera.view }); }, [engine, camera]);
  useEffect(() => { engine.choose(selectedId); }, [engine, selectedId]);
  const tell = () => { const c = engine.center; onCamera({ ...cameraAt(c.x, c.z, engine.distance), view: camera.view }); };
  // Los nombres se pegan a su pieza en cada cuadro.
  const tags = scene.entities.filter((x) => x.kind !== "terreno" && (settings.names || x.id === selectedId)).slice(0, 80);
  useEffect(() => {
    if (!tags.length) return; let raf = 0;
    const loop = () => { const w = root.current?.clientWidth ?? 0; for (const el of over.current?.children ?? []) { const tag = el as HTMLElement, at = engine.aboveBuilt(tag.dataset.id!), on = at && !at.behind && at.x > -40 && at.x < w + 40; tag.style.display = on ? "" : "none"; if (on) { tag.style.left = `${Math.min(w - 60, Math.max(60, at.x))}px`; tag.style.top = `${Math.max(62, at.y)}px`; } } raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [engine, tags.length]);

  const touches = useRef(new Map<number, { x: number; y: number }>()), deed = useRef<{ kind: "wait" | "camera" | "piece"; x: number; y: number; id: string | null; from?: { x: number; z: number; ry: number; s: number; gx: number; gz: number }; moved: boolean } | null>(null);
  const at = (ev: { clientX: number; clientY: number }) => { const r = root.current!.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  const end = (id: number, tap: boolean) => {
    if (!touches.current.delete(id)) return; const d = deed.current;
    if (touches.current.size) { if (d) d.kind = "camera"; return; }
    deed.current = null; obra.settle(); if (!d) return;
    if (tap && !d.moved) onSelect(engine.pieceAt(d.x, d.y)); else if (d.kind === "camera") tell();
  };
  return (
    <div ref={root} className="ws-photo ws-live" role="application" tabIndex={0} aria-label={txt("{name} en 3D. Toca una pieza para elegirla; arrastra para mirar alrededor", { name: world.name })}
      onPointerDown={(ev) => {
        if (ev.button !== 0 || touches.current.size > 1) return;
        // La franja del borde izquierdo es del menú de la app.
        if (ev.pointerType !== "mouse" && ev.clientX < 32 && !touches.current.size) return;
        ev.currentTarget.setPointerCapture?.(ev.pointerId); const p = at(ev); touches.current.set(ev.pointerId, p);
        if (touches.current.size === 2) { if (deed.current) { deed.current.kind = "camera"; deed.current.moved = true; } return; }
        deed.current = { kind: "wait", ...p, id: tool && ["mover", "rotar", "escalar"].includes(tool) ? engine.pieceAt(p.x, p.y) : null, moved: false };
      }}
      onPointerMove={(ev) => {
        const d = deed.current, before = touches.current.get(ev.pointerId); if (!d || !before) return; const p = at(ev), all = [...touches.current.values()];
        if (all.length === 2) {
          const other = all.find((x) => x !== before)!, g0 = Math.hypot(before.x - other.x, before.y - other.y), g1 = Math.hypot(p.x - other.x, p.y - other.y); let turn = (Math.atan2(p.y - other.y, p.x - other.x) - Math.atan2(before.y - other.y, before.x - other.x)) * 57.3;
          touches.current.set(ev.pointerId, p); if (turn > 180) turn -= 360; if (turn < -180) turn += 360; if (g0 > 10) engine.pinchBuild(g1 / g0, turn); engine.dragBuild((p.x - before.x) / 2, (p.y - before.y) / 2, 2); return;
        }
        touches.current.set(ev.pointerId, p);
        if (!d.moved) {
          if (Math.hypot(p.x - d.x, p.y - d.y) < 8) return; d.moved = true;
          const piece = d.kind === "wait" && d.id && d.id === selectedId ? obra.find(d.id) : null, f = piece && engine.floorAt(d.x, d.y);
          if (piece && f) { d.kind = "piece"; d.from = { x: piece.x, z: piece.z, ry: piece.ry, s: piece.s, gx: f.x, gz: f.z }; } else if (d.kind === "wait") d.kind = "camera";
        }
        if (d.kind === "piece" && d.from && d.id) {
          const o = d.from, to = (v: number, k: number) => (settings.snap ? Math.round(v / k) * k : v);
          if (tool === "mover") { const f = engine.floorAt(p.x, p.y); if (f && f.t < 400) { const x = to(o.x + f.x - o.gx, 0.5), z = to(o.z + f.z - o.gz, 0.5); obra.update(d.id, { x, z, y: engine.restAt(x, z, f.y + 0.4) }, `mover-${d.id}`); } }
          else if (tool === "rotar") obra.update(d.id, { ry: to(o.ry + (p.x - d.x) * 0.8, 15) }, `rotar-${d.id}`);
          else obra.update(d.id, { s: to(o.s * Math.exp((d.y - p.y) * 0.006), 0.05) }, `escalar-${d.id}`);
        } else if (d.kind === "camera") engine.dragBuild(p.x - before.x, p.y - before.y, 1);
      }}
      onPointerUp={(ev) => end(ev.pointerId, true)} onPointerCancel={(ev) => end(ev.pointerId, false)} onContextMenu={(ev) => ev.preventDefault()}
      onWheel={(ev) => { engine.pinchBuild(ev.deltaY < 0 ? 1.1 : 0.9, 0); tell(); }}
      onKeyDown={(ev) => { const k = ({ ArrowLeft: [18, 0], ArrowRight: [-18, 0], ArrowUp: [0, 18], ArrowDown: [0, -18] } as Record<string, [number, number]>)[ev.key]; if (k) { ev.preventDefault(); ev.stopPropagation(); engine.dragBuild(...k, 2); tell(); } if (ev.key === "Escape") onSelect(null); if ((ev.key === "Delete" || ev.key === "Backspace") && selectedId) obra.remove(selectedId); }}>
      {settings.weather === "Lluvia" && <span className="ws-weather" data-kind="Lluvia" />}
      <div ref={over} aria-hidden="true">{tags.map((x) => <span key={x.id} data-id={x.id} data-on={x.id === selectedId || undefined} className="ws-tag">{nombrePieza(x.name)}</span>)}</div>
    </div>
  );
}
