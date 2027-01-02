import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Search } from "lucide-react";
import { txt } from "../i18n";

export const SIDEBAR_LIST_MIN_HEIGHT = 52;

type ResizeOptions = {
  storageKey: string;
  initialHeight?: number;
  reservedHeight?: number;
  measureMax?: (parent: HTMLElement, panel: HTMLElement) => number;
  onStart?: () => void;
};

export default function SidebarListPanel({ label, search, children, resize }: {
  label: string;
  search?: boolean;
  children: ReactNode;
  resize?: ResizeOptions;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const endDrag = useRef<() => void>(() => {});
  const storageKey = resize?.storageKey;
  const initialHeight = resize?.initialHeight ?? 232;
  const [height, setHeight] = useState(() => {
    try {
      const stored = storageKey ? Number(localStorage.getItem(storageKey)) : 0;
      if (Number.isFinite(stored) && stored >= SIDEBAR_LIST_MIN_HEIGHT) return stored;
    } catch {
      // The panel still works with storage disabled.
    }
    return initialHeight;
  });

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, String(Math.round(height)));
    } catch {
      // Keep the new height for the current session.
    }
  }, [storageKey, height]);

  useEffect(() => () => endDrag.current(), []);

  function maxHeight() {
    const node = panel.current;
    const parent = node?.parentElement;
    if (!node || !parent) return SIDEBAR_LIST_MIN_HEIGHT;
    const limit = resize?.measureMax?.(parent, node) ?? parent.clientHeight - (resize?.reservedHeight ?? 0);
    return Math.max(SIDEBAR_LIST_MIN_HEIGHT, limit);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    endDrag.current();
    const startY = event.clientY;
    const startHeight = panel.current?.getBoundingClientRect().height ?? height;
    if (resize?.onStart) {
      setHeight(startHeight);
      resize.onStart();
    }
    const pointerId = event.pointerId;
    const max = maxHeight();
    function move(pointer: globalThis.PointerEvent) {
      if (pointer.pointerId === pointerId) setHeight(Math.min(max, Math.max(SIDEBAR_LIST_MIN_HEIGHT, startHeight + startY - pointer.clientY)));
    }
    function finish(pointer: globalThis.PointerEvent) {
      if (pointer.pointerId === pointerId) endDrag.current();
    }
    function stop() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("blur", stop);
    }
    endDrag.current = stop;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    window.addEventListener("blur", stop);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const max = maxHeight();
    const current = panel.current?.getBoundingClientRect().height ?? height;
    resize?.onStart?.();
    if (event.key === "Home") setHeight(SIDEBAR_LIST_MIN_HEIGHT);
    else if (event.key === "End") setHeight(max);
    else setHeight(Math.min(max, Math.max(SIDEBAR_LIST_MIN_HEIGHT, current + (event.key === "ArrowUp" ? 24 : -24))));
  }

  return (
    <div className="v2-sidebar-recent-block" ref={panel} data-resizable={resize ? "true" : undefined} style={resize ? { height } : undefined}>
      {resize && (
        <div className="v2-chats-handle" role="separator" aria-orientation="horizontal"
          aria-label={txt("Altura de {nombre}", { nombre: label })} aria-valuemin={SIDEBAR_LIST_MIN_HEIGHT} aria-valuenow={Math.round(height)}
          tabIndex={0} onPointerDown={startDrag} onKeyDown={onKeyDown}>
          <span aria-hidden="true" />
        </div>
      )}
      <div className="v2-sidebar-recent-title">
        <span className="v2-sidebar-label" style={{ padding: 0, margin: 0 }}>{label}</span>
        {search && <Search size={14} style={{ color: "var(--v2-text-3)" }} />}
      </div>
      <div className="v2-sidebar-recent-list">{children}</div>
    </div>
  );
}
