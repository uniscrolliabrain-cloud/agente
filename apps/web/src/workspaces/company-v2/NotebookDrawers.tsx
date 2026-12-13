import { useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ChevronDown, ChevronUp, GripHorizontal } from "lucide-react";

type Drawer = { id: string; label: string; content: ReactNode };
type Drag = { id: string; pointer: number; y: number; range: number; size: number; previous: number; front: string | null; moved: boolean };
const initialSize = .34;
const clamp = (size: number) => Math.min(1, Math.max(0, size));

/** Fixed tabs stay reachable at the foot of the rail while a drawer covers it. */
export default function NotebookDrawers({ children, drawers }: { children: ReactNode; drawers: readonly Drawer[] }) {
  const instance = useId();
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [front, setFront] = useState<string | null>(drawers[0]?.id ?? null);
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const [dragging, setDragging] = useState(false);
  const shown = drawers.find(drawer => drawer.id === front)?.id;
  const sizeOf = (id: string) => sizes[id] ?? initialSize;
  const rise = shown ? sizeOf(shown) : 0;
  const moveTo = (id: string, value: number) => setSizes(previous => ({ ...previous, [id]: clamp(value) }));

  function toggle(id: string) {
    setFront(shown === id ? null : id);
  }

  function down(event: PointerEvent<HTMLButtonElement>, id: string) {
    suppressClick.current = false;
    if (event.button !== 0 || !event.isPrimary || drag.current || !stage.current) return;
    const tabHeight = Number.parseFloat(getComputedStyle(stage.current).getPropertyValue("--cn-tab-height"));
    const height = stage.current.clientHeight - tabHeight * drawers.length;
    const previous = sizeOf(id);
    drag.current = { id, pointer: event.pointerId, y: event.clientY, range: Math.max(1, height),
      size: id === shown ? previous : 0, previous, front, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const delta = gesture.y - event.clientY;
    if (!gesture.moved && Math.abs(delta) < 5) return;
    gesture.moved = true;
    suppressClick.current = true;
    setDragging(true);
    setFront(gesture.id);
    moveTo(gesture.id, gesture.size + delta / gesture.range);
  }

  function end(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (!gesture.moved) {
      // A quick tap after a swipe can end without a synthesized click.
      if (!cancelled && event.pointerType === "touch") {
        suppressClick.current = true;
        toggle(gesture.id);
      }
      return;
    }
    if (cancelled || gesture.size + (gesture.y - event.clientY) / gesture.range <= .015) {
      moveTo(gesture.id, gesture.previous || initialSize);
      setFront(cancelled ? gesture.front : null);
    } else moveTo(gesture.id, gesture.size + (gesture.y - event.clientY) / gesture.range);
  }

  let parked = drawers.length - (shown ? 1 : 0);
  return (
    <div ref={stage} className="cn-drawers" data-dragging={dragging}
      style={{ "--cn-drawer-count": drawers.length, "--cn-drawer-rise": rise } as CSSProperties}>
      <div className="cn-drawer-base" hidden={rise === 1}>{children}</div>
      {drawers.map(drawer => {
        const foreground = shown === drawer.id;
        const expanded = foreground && rise > 0;
        const offset = foreground ? drawers.length - 1 : --parked;
        const contentId = `${instance}-${drawer.id}`;
        return (
          <section key={drawer.id} className="cn-drawer" data-notebook-drawer={drawer.id} data-foreground={foreground}
            style={{ "--cn-drawer-offset": offset } as CSSProperties}>
            <button type="button" className="cn-drawer-tab" aria-expanded={expanded} aria-controls={contentId}
              title="Arrastra para ajustar la altura. También puedes usar las flechas, Inicio y Fin."
              onPointerDown={event => down(event, drawer.id)} onPointerMove={move}
              onPointerUp={event => end(event)} onPointerCancel={event => end(event, true)} onLostPointerCapture={event => end(event, true)}
              onClick={event => {
                if (event.detail && suppressClick.current) { suppressClick.current = false; return; }
                toggle(drawer.id);
              }}
              onKeyDown={event => {
                if (!["Home", "End", "ArrowUp", "ArrowDown"].includes(event.key)) return;
                event.preventDefault();
                const current = foreground ? rise : 0;
                const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : clamp(current + (event.key === "ArrowUp" ? .1 : -.1));
                if (!next) { setFront(null); return; }
                moveTo(drawer.id, next);
                setFront(drawer.id);
              }}>
              <GripHorizontal size={16} aria-hidden="true"/>
              <span>{drawer.label}</span>
              {expanded ? <ChevronDown size={15} aria-hidden="true"/> : <ChevronUp size={15} aria-hidden="true"/>}
            </button>
            <div className="cn-drawer-content" id={contentId} hidden={!expanded}>{drawer.content}</div>
          </section>
        );
      })}
    </div>
  );
}
