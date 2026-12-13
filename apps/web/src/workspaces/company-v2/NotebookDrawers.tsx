import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ChevronDown, ChevronUp, GripHorizontal } from "lucide-react";

type Drawer = { id: string; label: string; content: ReactNode; initialRise?: number };
type Drag = { pointer: number; x: number; y: number; range: number; rise: number; moved: boolean };

const clamp = (rise: number) => Math.min(1, Math.max(0, rise));

function NotebookDrawer({ drawer, above, hasDrawerAbove }: { drawer: Drawer; above: ReactNode; hasDrawerAbove: boolean }) {
  const contentId = useId();
  const panel = useRef<HTMLElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const tapTimer = useRef<number>();
  const lastOpen = useRef(drawer.initialRise || 1);
  const [rise, setRise] = useState(drawer.initialRise ?? 0);

  function settle(next: number) {
    if (next > 0) lastOpen.current = next;
    setRise(next);
  }

  function toggle() {
    settle(rise > 0 ? 0 : lastOpen.current);
  }

  function cancelTap() {
    window.clearTimeout(tapTimer.current);
  }
  useEffect(() => () => window.clearTimeout(tapTimer.current), []);

  function down(event: PointerEvent<HTMLButtonElement>) {
    cancelTap();
    suppressClick.current = false;
    if (event.button !== 0 || !event.isPrimary || drag.current || !panel.current) return;
    const range = panel.current.clientHeight - event.currentTarget.offsetHeight;
    if (range <= 0) return;
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, range, rise, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const delta = gesture.y - event.clientY;
    if (!gesture.moved && Math.abs(delta) < 5) return;
    gesture.moved = true;
    suppressClick.current = true;
    setRise(clamp(gesture.rise + delta / gesture.range));
  }

  function end(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    if (cancelled) {
      setRise(gesture.rise);
      return;
    }
    if (gesture.moved) {
      const pixels = gesture.rise * gesture.range + gesture.y - event.clientY;
      settle(pixels <= 2 ? 0 : pixels >= gesture.range - 2 ? 1 : clamp(pixels / gesture.range));
    } else if (event.pointerType === "touch" && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 5) {
      // Let the click hit this divider before moving it. Some taps after a swipe have no click.
      tapTimer.current = window.setTimeout(toggle, 130);
    }
  }

  return (
    <section ref={panel} className="cn-drawer" data-notebook-drawer={drawer.id} data-rise={rise}
      style={{ "--cn-drawer-rise": rise } as CSSProperties}>
      <div className="cn-drawer-above" hidden={rise === 1}>
        <div className="cn-drawer-stack" data-has-drawer={hasDrawerAbove}>{above}</div>
      </div>
      <button type="button" className="cn-drawer-tab" aria-expanded={rise > 0} aria-controls={contentId}
        title="Arrastra para ajustar la altura. También puedes usar las flechas, Inicio y Fin."
        onPointerDown={down} onPointerMove={move}
        onPointerUp={event => end(event)} onPointerCancel={event => end(event, true)} onLostPointerCapture={event => end(event, true)}
        onClick={event => {
          cancelTap();
          if (event.detail && suppressClick.current) { suppressClick.current = false; return; }
          toggle();
        }}
        onKeyDown={event => {
          if (!["Home", "End", "ArrowUp", "ArrowDown"].includes(event.key)) return;
          event.preventDefault();
          cancelTap();
          const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : clamp(Math.round(rise * 10 + (event.key === "ArrowUp" ? 1 : -1)) / 10);
          settle(next);
        }}>
        <GripHorizontal size={16} aria-hidden="true"/>
        <span>{drawer.label}</span>
        {rise > 0 ? <ChevronDown size={15} aria-hidden="true"/> : <ChevronUp size={15} aria-hidden="true"/>}
      </button>
      <div className="cn-drawer-content" id={contentId} hidden={rise === 0}>{drawer.content}</div>
    </section>
  );
}

export default function NotebookDrawers({ children, drawers }: { children: ReactNode; drawers: readonly Drawer[] }) {
  // A lower drawer takes space from the stack above while keeping each drawer's chosen fraction.
  const stack = drawers.reduce<ReactNode>((above, drawer, index) =>
    <NotebookDrawer key={drawer.id} drawer={drawer} above={above} hasDrawerAbove={index > 0}/>,
  <div className="cn-drawer-base">{children}</div>);

  return <div className="cn-drawers">{stack}</div>;
}
