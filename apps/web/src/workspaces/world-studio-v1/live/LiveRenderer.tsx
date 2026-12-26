// MUNDO_3D_V1 - la ventana al mundo en 3D: monta el motor, le pasa los dedos y pinta encima nombres y viñetas.
import { useContext, useEffect, useRef, useState } from "react";
import type { RendererProps } from "../contracts";
import { GROUND, paint, WORLD_SIZE } from "./doc";
import { Engine } from "./engine";
import { LiveContext } from "./live-context";

interface Touch { x: number; y: number }

export function LiveRenderer(props: RendererProps) {
  const live = useContext(LiveContext)!, { store } = live;
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), engine = useRef<Engine | null>(null), over = useRef<HTMLDivElement>(null), bubble = useRef<HTMLDivElement>(null);
  const now = useRef(props); now.current = props; const host = useRef(live); host.current = live;
  const [said, setSaid] = useState<{ id: string; text: string; who: string; n: number } | null>(null);
  const word = props.dialogue ? { id: props.dialogue.entityId, text: props.dialogue.text, who: props.dialogue.speaker } : said, wordRef = useRef(word); wordRef.current = word;
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(null), 3400); return () => clearTimeout(t); }, [said]);

  useEffect(() => {
    let made: Engine | null = null;
    const view = () => { const p = now.current; return { mode: p.mode, tool: p.tool, selected: p.selectedId, settings: p.settings, camera: p.camera }; };
    try {
      made = new Engine(canvas.current!, store, view(), {
        select: (id) => now.current.onSelect(id), camera: (c) => now.current.onCamera(c), problem: (t) => host.current.onProblem(t), drive: (on) => host.current.onDrive(on),
        said: (id, text) => { const p = store.piece(id); setSaid((v) => ({ id, text, who: p?.who?.name || p?.name || "", n: (v?.n ?? 0) + 1 })); },
        frame: () => {
          if (!canvas.current) return; // la pantalla ya se ha ido
          const w = canvas.current.clientWidth;
          for (const el of over.current?.children ?? []) { const tag = el as HTMLElement, at = made?.above(tag.dataset.id!); tag.style.display = at && !at.behind ? "" : "none"; if (at) { tag.style.left = `${Math.min(w - 60, Math.max(60, at.x))}px`; tag.style.top = `${Math.max(62, at.y)}px`; } }
          const b = bubble.current, at = b && wordRef.current ? made?.above(wordRef.current.id) : null;
          if (b && at) { const x = Math.min(w - 118, Math.max(118, at.x)); b.style.left = `${x}px`; b.style.top = `${Math.max(90, at.y - 6)}px`; b.style.setProperty("--tip", `${at.x - x}px`); }
        },
      });
    } catch (error) { console.error("El motor 3D no ha arrancado", error); host.current.onFail(); return; }
    engine.current = made; host.current.onReady(made);
    const lost = (ev: Event) => { ev.preventDefault(); host.current.onProblem("El móvil ha cerrado el 3D. Sal de Gaming y vuelve a entrar."); }, el = canvas.current!;
    el.addEventListener("webglcontextlost", lost);
    return () => { el.removeEventListener("webglcontextlost", lost); engine.current = null; host.current.onReady(null); made?.destroy(); };
  }, [store]);
  const { mode, tool, selectedId, settings, camera } = props;
  useEffect(() => { engine.current?.look({ mode, tool, selected: selectedId, settings, camera }); }, [mode, tool, selectedId, settings, camera]);
  useEffect(() => { engine.current?.poke(); });

  const touches = useRef(new Map<number, Touch>()), deed = useRef<{ kind: "wait" | "camera" | "piece" | "paint"; x: number; y: number; id: string | null; from?: { x: number; z: number; ry: number; s: number; gx: number; gz: number }; moved: boolean } | null>(null);
  const at = (ev: { clientX: number; clientY: number }): Touch => { const r = root.current!.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  const brush = (p: Touch) => { const e = engine.current, b = store.brush, f = e?.floorAt(p.x, p.y); if (!f || !b || Math.abs(f.x) > WORLD_SIZE / 2 || Math.abs(f.z) > WORLD_SIZE / 2) return; store.edit((d) => { const ground = paint(d.ground, b, f.x, f.z); return ground === d.ground ? d : { ...d, ground }; }, "pincel"); };
  const end = (id: number, tap: boolean) => {
    if (!touches.current.delete(id)) return; const d = deed.current, e = engine.current;
    if (touches.current.size) { if (d) d.kind = "camera"; return; }
    deed.current = null; store.settle(); if (!d || !e) return;
    if (tap && !d.moved && mode === "editor" && d.kind !== "paint") props.onSelect(e.pieceAt(d.x, d.y) ?? (e.floorAt(d.x, d.y) ? GROUND : null));
    else if (d.kind === "camera") e.dragged();
  };
  return (
    <div ref={root} className="ws-photo ws-live" role="application" tabIndex={0} aria-label={`${props.world.name} en 3D. ${mode === "editor" ? "Toca una pieza para elegirla; arrastra para mirar alrededor" : "Usa el joystick para moverte"}`}
      onPointerDown={(ev) => {
        const e = engine.current; if (!e || ev.button !== 0 || touches.current.size > 1) return;
        // La franja del borde izquierdo es del menú de la app.
        if (mode === "editor" && ev.pointerType !== "mouse" && ev.clientX < 32 && !touches.current.size) return;
        ev.currentTarget.setPointerCapture?.(ev.pointerId); const p = at(ev); touches.current.set(ev.pointerId, p);
        if (touches.current.size === 2) { if (deed.current) { deed.current.kind = "camera"; deed.current.moved = true; } return; }
        const painting = mode === "editor" && store.brush; deed.current = { kind: painting ? "paint" : "wait", ...p, id: null, moved: false };
        if (painting) brush(p); else if (mode === "editor" && tool && ["mover", "rotar", "escalar"].includes(tool)) deed.current.id = e.pieceAt(p.x, p.y);
      }}
      onPointerMove={(ev) => {
        const e = engine.current, d = deed.current, before = touches.current.get(ev.pointerId); if (!e || !d || !before) return; const p = at(ev), all = [...touches.current.values()];
        if (all.length === 2) { const other = all.find((x) => x !== before)!, g0 = Math.hypot(before.x - other.x, before.y - other.y), g1 = Math.hypot(p.x - other.x, p.y - other.y), a0 = Math.atan2(before.y - other.y, before.x - other.x), a1 = Math.atan2(p.y - other.y, p.x - other.x); touches.current.set(ev.pointerId, p); let turn = (a1 - a0) * 57.3; if (turn > 180) turn -= 360; if (turn < -180) turn += 360; if (g0 > 10) e.pinch(g1 / g0, turn); e.drag((p.x - before.x) / 2, (p.y - before.y) / 2, 2); return; }
        touches.current.set(ev.pointerId, p);
        if (!d.moved) { if (Math.hypot(p.x - d.x, p.y - d.y) < 8) return; d.moved = true;
          const piece = d.kind === "wait" && d.id && d.id === selectedId ? store.piece(d.id) : undefined, f = piece && e.floorAt(d.x, d.y);
          if (piece && f) { d.kind = "piece"; d.from = { x: piece.x, z: piece.z, ry: piece.ry, s: piece.s, gx: f.x, gz: f.z }; } else if (d.kind === "wait") d.kind = "camera"; }
        if (d.kind === "paint") brush(p);
        else if (d.kind === "piece" && d.from && d.id) {
          const o = d.from, snap = settings.snap, to = (v: number, k: number) => (snap ? Math.round(v / k) * k : v);
          if (tool === "mover") { const f = e.floorAt(p.x, p.y); if (f) store.update(d.id, { x: to(o.x + f.x - o.gx, 0.5), z: to(o.z + f.z - o.gz, 0.5) }, `mover-${d.id}`); }
          else if (tool === "rotar") store.update(d.id, { ry: to(o.ry + (p.x - d.x) * 0.8, 15) }, `rotar-${d.id}`);
          else store.update(d.id, { s: to(o.s * Math.exp((d.y - p.y) * 0.006), 0.1) }, `escalar-${d.id}`);
        } else if (d.kind === "camera") e.drag(p.x - before.x, p.y - before.y, 1);
      }}
      onPointerUp={(ev) => end(ev.pointerId, true)} onPointerCancel={(ev) => end(ev.pointerId, false)} onContextMenu={(ev) => ev.preventDefault()}
      onWheel={(ev) => { engine.current?.pinch(ev.deltaY < 0 ? 1.1 : 0.9, 0); engine.current?.dragged(); }}
      onKeyDown={(ev) => { const k = ({ ArrowLeft: [18, 0], ArrowRight: [-18, 0], ArrowUp: [0, 18], ArrowDown: [0, -18] } as Record<string, [number, number]>)[ev.key]; if (k && mode === "editor") { ev.preventDefault(); engine.current?.drag(...k, 2); engine.current?.dragged(); } if (ev.key === "Escape") props.onSelect(null); if ((ev.key === "Delete" || ev.key === "Backspace") && selectedId && mode === "editor") store.remove(selectedId); }}>
      <canvas ref={canvas} />
      {settings.weather === "Lluvia" && <span className="ws-weather" data-kind="Lluvia" />}
      <div ref={over} aria-hidden="true">{mode === "editor" && props.scene.entities.filter((x) => x.kind !== "terreno" && (settings.names || x.id === selectedId)).map((x) => <span key={x.id} data-id={x.id} data-on={x.id === selectedId || undefined} className="ws-tag">{x.name}</span>)}</div>
      {word && <div ref={bubble} key={`${word.id}${word.text}`} className="ws-bubble" role="status"><b>{word.who}</b>{word.text}</div>}
    </div>
  );
}
