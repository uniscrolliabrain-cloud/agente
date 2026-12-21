import { Component, Suspense, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { previews } from "./registry";
import "./claude-gallery.css";

// One source of truth: new registered Claude fixtures appear automatically.
const screens = previews.filter(p => p.category === "AgntiaPro V2" && p.status === "fixture");
export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
  return Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.35 ? (dx < 0 ? 1 : -1) : 0;
}
class ScreenBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div role="status">No se pudo cargar esta pantalla.</div> : this.props.children; }
}
export default function ClaudeGallery() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const suppressClick = useRef(false);
  const item = screens[index];
  function begin(e: TouchEvent) {
    suppressClick.current = false;
    if (e.touches.length !== 1 || (e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable=true],video"))) {
      start.current = null; return;
    }
    const t = e.touches[0];
    start.current = { x: t.clientX, y: t.clientY, id: t.identifier };
  }
  function finish(e: TouchEvent) {
    const s = start.current;
    start.current = null;
    if (!s || e.touches.length) return;
    const t = Array.from(e.changedTouches).find(t => t.identifier === s.id);
    if (!t) return;
    const step = swipeStep(t.clientX - s.x, t.clientY - s.y);
    if (!step || screens.length < 2) return;
    suppressClick.current = true;
    setDirection(step);
    setIndex(i => (i + step + screens.length) % screens.length);
  }
  if (!item) return <div role="status">Todavía no hay pantallas registradas.</div>;
  const Preview = item.Component;
  return <main className="wl-claude-gallery" data-screen-count={screens.length} aria-label="Galería Claude, desliza horizontalmente para cambiar de pantalla"
    onTouchStart={begin} onTouchEnd={finish} onTouchCancel={() => { start.current = null; }}
    onClickCapture={e => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false; } }}>
    <div key={item.id} data-screen-id={item.id} className={"wl-claude-screen " + (direction === 1 ? "from-right" : "from-left")}>
      <ScreenBoundary><Suspense fallback={null}><Preview /></Suspense></ScreenBoundary>
    </div>
  </main>;
}
