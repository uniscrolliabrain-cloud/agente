import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { txt } from "../i18n";
const positions = [txt("Estrecho"), txt("Normal"), txt("Amplio"), txt("Máximo")];
const defaultPosition = 1;

function widths(side: "left" | "right") {
  const viewport=document.documentElement.clientWidth;
  const max = side==="right" ? Math.max(280,Math.min(660,viewport-276-340,Math.round(viewport*.48))) : Math.min(660, Math.round(viewport * 0.58));
  if(side==="right")return [0,.25,.6,1].map(f=>Math.round(Math.min(312,max)+(max-Math.min(312,max))*f));
  return [312, 390, 510, 660].map((width) => Math.round(312 + (width - 312) * (max - 312) / 348));
}

export default function DesktopChatDock({ children, side="left" }: { children: ReactNode; side?:"left"|"right" }) {
  const dock = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(defaultPosition);
  const drag = useRef<{ id: number; x: number; width: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  function setWidth(width: number) {
    dock.current?.closest<HTMLElement>(side==="right"?".cn-root":".shell")?.style.setProperty("--desktop-chat-width", `${width}px`);
  }

  useLayoutEffect(() => {
    const shell = dock.current?.closest<HTMLElement>(side==="right"?".cn-root":".shell");
    const fit = () => shell?.style.setProperty("--desktop-chat-width", `${widths(side)[position]}px`);
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      shell?.style.removeProperty("--desktop-chat-width");
    };
  }, [position,side]);

  const settle = (pointerId: number, cancelled: boolean) => {
    const gesture = drag.current;
    const panel = dock.current;
    if (!panel || gesture?.id !== pointerId) return;
    drag.current = null;
    dragged.current = cancelled || gesture.moved;
    if (gesture.moved || cancelled) {
      const stops = widths(side);
      const width = panel.getBoundingClientRect().width;
      const nearest = stops.reduce((best, stop, index) =>
        Math.abs(stop - width) < Math.abs(stops[best] - width) ? index : best, 0);
      const next = cancelled ? position : nearest;
      setWidth(stops[next]);
      setPosition(next);
    }
    panel.closest(side==="right"?".cn-root":".shell")?.classList.remove("desktop-chat-resizing");
  };

  return (
    <div className="desktop-chat-dock" data-side={side} ref={dock}>
      {children}
      <button
        type="button"
        className="desktop-chat-grip"
        role="slider"
        aria-label={txt("Ancho del chat lateral")}
        aria-valuemin={1}
        aria-valuemax={positions.length}
        aria-valuenow={position + 1}
        aria-valuetext={positions[position]}
        title={txt("Haz clic para cambiar el ancho o arrastra")}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || !dock.current) return;
          dragged.current = false;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, width: dock.current.getBoundingClientRect().width, moved: false };
          dock.current.closest(side==="right"?".cn-root":".shell")?.classList.add("desktop-chat-resizing");
        }}
        onPointerMove={(event) => {
          const gesture = drag.current;
          if (gesture?.id !== event.pointerId) return;
          const delta = (event.clientX - gesture.x)*(side==="right"?-1:1);
          gesture.moved ||= Math.abs(delta) >= 5;
          if (!gesture.moved) return;
          const stops = widths(side);
          setWidth(Math.max(stops[0], Math.min(stops[stops.length - 1], gesture.width + delta)));
        }}
        onPointerUp={(event) => settle(event.pointerId, false)}
        onPointerCancel={(event) => settle(event.pointerId, true)}
        onLostPointerCapture={(event) => settle(event.pointerId, true)}
        onClick={(event) => {
          if (!event.detail || !dragged.current) setPosition((current) => (current + 1) % positions.length);
        }}
        onKeyDown={(event) => {
          const delta = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1
            : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1 : 0;
          if (delta) {
            event.preventDefault();
            setPosition((current) => Math.max(0, Math.min(positions.length - 1, current + delta)));
          } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            setPosition(event.key === "Home" ? 0 : positions.length - 1);
          }
        }}
      />
    </div>
  );
}
