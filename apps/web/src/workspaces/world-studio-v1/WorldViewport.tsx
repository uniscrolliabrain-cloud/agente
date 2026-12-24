// WORLD_STUDIO_V1 - ventana al mundo. `PhotoRenderer` es una vista previa: enseña la foto de referencia y
// permite ampliarla, moverla y tocar lo que hay. No mueve objetos. Se cambia por el motor con `renderer`.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Ptr } from "react";
import photo from "./assets/plaza-del-lago.webp";
import type { CameraState, RendererProps, WorldEntity } from "./contracts";

const RATIO = 1638 / 2007;
/** En la foto de referencia la cafetería ya lleva pintados su contorno y sus ejes. */
const DRAWN_IN_PHOTO = "cafeteria-01";
export const MIN_ZOOM = 1, MAX_ZOOM = 3.2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function limits(cam: CameraState, w: number, h: number) {
  const base = Math.max(w, h * RATIO), iw = base * cam.zoom, ih = iw / RATIO;
  const mx = w / iw / 2, my = h / ih / 2;
  return { iw, ih, x: clamp(cam.x, mx, 1 - mx), y: clamp(cam.y, my, 1 - my) };
}
export function entityAt(entities: WorldEntity[], x: number, y: number): WorldEntity | null {
  return [...entities].reverse().find((en) => x >= en.box.x && x <= en.box.x + en.box.w && y >= en.box.y && y <= en.box.y + en.box.h) ?? null;
}
const nightOf = (hour: number) => (hour < 6 || hour >= 21 ? 0.62 : hour < 8 ? 0.62 - (hour - 6) * 0.31 : hour >= 18 ? (hour - 18) * 0.2 : 0);

export function PhotoRenderer({ world, scene, camera, selectedId, mode, settings, dialogue, onSelect, onCamera, onSpareDrag }: RendererProps) {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [cam, setCam] = useState(camera);
  const [dragging, setDragging] = useState(false);
  const [wave, setWave] = useState<{ x: number; y: number; n: number } | null>(null);
  const now = useRef(cam); now.current = cam;
  useEffect(() => { setCam(camera); }, [camera]);
  useLayoutEffect(() => {
    const el = root.current!; const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read(); const ro = new ResizeObserver(read); ro.observe(el); return () => ro.disconnect();
  }, []);

  // La primera medida coloca la foto sin animarla.
  const [settled, setSettled] = useState(false);
  useEffect(() => { if (!size.w || settled) return; const t = setTimeout(() => setSettled(true), 60); return () => clearTimeout(t); }, [size.w, settled]);

  const pts = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ x: number; y: number; cam: CameraState; moved: boolean; spare: number; gap: number; pinched: boolean } | null>(null);
  const begin = () => {
    const [a, b] = [...pts.current.values()];
    const lim = limits(now.current, size.w, size.h);
    start.current = { x: b ? (a!.x + b.x) / 2 : a!.x, y: b ? (a!.y + b.y) / 2 : a!.y, cam: { ...now.current, x: lim.x, y: lim.y }, moved: start.current?.moved ?? false, spare: 0, gap: b ? Math.hypot(a!.x - b.x, a!.y - b.y) : 0, pinched: Boolean(b) || (start.current?.pinched ?? false) };
  };
  const down = (ev: Ptr) => {
    if (ev.button !== 0 || pts.current.size > 1) return;
    // La franja del borde izquierdo es del menú de la app.
    if (mode === "editor" && ev.pointerType !== "mouse" && ev.clientX < 32 && !pts.current.size) return;
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    if (pts.current.size === 0) start.current = null; else if (start.current?.spare) onSpareDrag?.(0, true);
    pts.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); begin();
  };
  const move = (ev: Ptr) => {
    if (!pts.current.has(ev.pointerId) || !start.current) return;
    pts.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    const s = start.current, [a, b] = [...pts.current.values()];
    const x = b ? (a!.x + b.x) / 2 : a!.x, y = b ? (a!.y + b.y) / 2 : a!.y, dx = x - s.x, dy = y - s.y;
    if (!s.moved && Math.hypot(dx, dy) < 8 && !b) return;
    s.moved = true; setDragging(true);
    const zoom = b && s.gap ? clamp(s.cam.zoom * Math.hypot(a!.x - b.x, a!.y - b.y) / s.gap, MIN_ZOOM, MAX_ZOOM) : s.cam.zoom;
    const { iw, ih } = limits({ ...s.cam, zoom }, size.w, size.h);
    const want = { ...s.cam, zoom, x: s.cam.x - dx / iw, y: s.cam.y - dy / ih };
    const got = limits(want, size.w, size.h);
    setCam({ ...want, x: got.x, y: got.y });
    // Lo que sobra al llegar al borde sirve para pasar a la pantalla de al lado.
    if (!s.pinched && mode === "editor" && Math.abs(dx) > Math.abs(dy)) { s.spare = (got.x - want.x) * iw; onSpareDrag?.(s.spare, false); }
    else if (s.spare) { s.spare = 0; onSpareDrag?.(0, false); }
  };
  const end = (ev: Ptr, cancelled = false) => {
    if (!pts.current.delete(ev.pointerId) || !start.current) return;
    const s = start.current;
    if (pts.current.size) { begin(); return; }
    start.current = null; setDragging(false);
    if (s.spare) onSpareDrag?.(cancelled ? 0 : s.spare, true);
    if (s.moved) { onCamera(now.current); return; }
    if (cancelled) return;
    const r = root.current!.getBoundingClientRect(), lim = limits(now.current, size.w, size.h);
    if (mode === "editor") setWave((v) => ({ x: ev.clientX - r.left, y: ev.clientY - r.top, n: (v?.n ?? 0) + 1 }));
    onSelect(entityAt(scene.entities, lim.x + (ev.clientX - r.left - size.w / 2) / lim.iw, lim.y + (ev.clientY - r.top - size.h / 2) / lim.ih)?.id ?? null);
  };

  const lim = limits(cam, size.w || 1, size.h || 1);
  const left = size.w / 2 - lim.x * lim.iw, top = size.h / 2 - lim.y * lim.ih;
  const place = (en: WorldEntity) => ({ x: left + en.box.x * lim.iw, y: top + en.box.y * lim.ih, w: en.box.w * lim.iw, h: en.box.h * lim.ih });
  const picked = mode === "editor" ? scene.entities.find((x) => x.id === selectedId) : undefined;
  const speaker = dialogue && scene.entities.find((x) => x.id === dialogue.entityId);
  const tags = mode === "editor" ? (settings.names ? scene.entities.filter((x) => x.kind !== "terreno" || x === picked) : picked ? [picked] : []) : [];
  const night = nightOf(settings.hour);

  return (
    <div ref={root} className="ws-photo" data-dragging={dragging || !settled || undefined} role="application" aria-label={`Vista previa de ${world.name}`} tabIndex={0}
      onPointerDown={down} onPointerMove={move} onPointerUp={(ev) => end(ev)} onPointerCancel={(ev) => end(ev, true)}
      onWheel={(ev) => onCamera({ ...now.current, zoom: clamp(now.current.zoom * (ev.deltaY < 0 ? 1.1 : 0.9), MIN_ZOOM, MAX_ZOOM) })}
      onKeyDown={(ev) => {
        const d = ({ ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] } as Record<string, [number, number]>)[ev.key];
        if (d) { ev.preventDefault(); const c = limits({ ...now.current, x: lim.x + d[0], y: lim.y + d[1] }, size.w, size.h); onCamera({ ...now.current, x: c.x, y: c.y }); }
        if (ev.key === "Escape") onSelect(null);
      }}>
      <img src={photo} alt="" draggable={false} style={{ width: lim.iw, height: lim.ih, transform: `translate3d(${left}px,${top}px,0)`, filter: settings.light === 70 ? undefined : `brightness(${0.65 + settings.light / 200})` }} />
      {night > 0 && <span className="ws-night" style={{ opacity: night }} />}
      {settings.weather !== "Sol" && <span className="ws-weather" data-kind={settings.weather} />}
      {wave && <span className="ws-wave" key={wave.n} style={{ left: wave.x, top: wave.y }} />}
      {picked && picked.id !== DRAWN_IN_PHOTO && (() => { const b = place(picked); const w = Math.max(44, b.w * 1.12); return <span className="ws-ring" key={picked.id} style={{ width: w, height: w * 0.42, left: b.x + b.w / 2 - w / 2, top: b.y + b.h - w * 0.3 }} />; })()}
      {size.w > 0 && tags.map((en) => { const b = place(en); return (
        <span key={en.id} className="ws-tag" data-on={en === picked || undefined} style={{ left: clamp(b.x + b.w / 2, 60, Math.max(60, size.w - 60)), top: Math.max(62, b.y - 8) }}>{en.name}</span>); })}
      {dialogue && speaker && (() => { const b = place(speaker), x = b.x + b.w / 2, at = clamp(x, 118, Math.max(118, size.w - 118)); return (
        <div className="ws-bubble" key={dialogue.id} role="status" style={{ left: at, top: b.y - 14, "--tip": `${x - at}px` } as CSSProperties}><b>{dialogue.speaker}</b>{dialogue.text}</div>); })()}
    </div>
  );
}
