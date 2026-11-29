import { useEffect, useRef, useState } from "react";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { AppIcon } from "./AppIcon";
import type { LauncherApp } from "./launcher-catalog";

interface Props {
  apps: LauncherApp[];
  selectedId: string | null;
  onActivate: (app: LauncherApp, element: HTMLButtonElement) => void;
  onHover: (id: string | null) => void;
  onMove: (id: string, targetId: string) => void;
  onRemove: (id: string) => void;
}

export function DesktopIcons({ apps, selectedId, onActivate, onHover, onMove, onRemove }: Props) {
  const [editing, setEditing] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const hold = useRef<number | undefined>();
  const suppressClick = useRef(false);
  const press = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ id: string; pointer: number } | null>(null);
  const clearHold = () => { window.clearTimeout(hold.current); press.current = null; };
  const finish = () => { clearHold(); drag.current = null; setSource(null); setTarget(null); setPosition(null); };
  const hit = (x: number, y: number) =>
    document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-desktop-icon]")?.dataset.desktopIcon;
  useEffect(() => () => window.clearTimeout(hold.current), []);
  useEffect(() => {
    if (!editing) return;
    const back = (event: Event) => { event.preventDefault(); setEditing(false); finish(); };
    window.addEventListener("launcher-back", back);
    return () => window.removeEventListener("launcher-back", back);
  }, [editing]);
  const lifted = apps.find(app => app.id === source);

  return (
    <section className="alp-favorites" aria-label="Aplicaciones favoritas">
      <div className="alp-edit-bar">
        <span>{editing ? "Arrastra una aplicación a su nueva posición" : "Mis aplicaciones"}</span>
        <button type="button" className="alp-tool" onClick={() => { suppressClick.current = false; finish(); setEditing(!editing); }}>
          {editing ? <Check size={15} aria-hidden="true" /> : <SlidersHorizontal size={15} aria-hidden="true" />}
          {editing ? "Listo" : "Organizar iconos"}
        </button>
      </div>
      <p id="alp-arrange-help" className="alp-visually-hidden">Mantén pulsado y arrastra para mover. Con teclado, activa Organizar iconos y usa las teclas de dirección; Escape termina.</p>
      <div className="alp-fav-grid">
        {apps.map((app, index) => <div className="alp-desktop-entry" key={app.id} data-desktop-icon={app.id}
          data-editing={editing || undefined} data-dragged={source === app.id || undefined} data-drop-target={target === app.id || undefined}
          aria-describedby={editing ? "alp-arrange-help" : undefined}
          onKeyDown={event => {
            if (!editing || !(event.target instanceof Element) || !event.target.closest(".alp-app")) return;
            const columns = getComputedStyle(event.currentTarget.parentElement!).gridTemplateColumns.split(" ").length;
            const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
            if (!(event.key in offsets)) return;
            event.preventDefault();
            const next = apps[index + offsets[event.key]];
            if (next) { onMove(app.id, next.id); setAnnouncement(`${app.name}, posición ${index + offsets[event.key] + 1}`); }
          }}
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary || !(event.target instanceof Element) || !event.target.closest(".alp-app")) return;
            suppressClick.current = false;
            clearHold();
            const element = event.currentTarget;
            const pointer = event.pointerId;
            const start = { x: event.clientX, y: event.clientY };
            press.current = start;
            const lift = () => {
              suppressClick.current = true;
              setEditing(true);
              drag.current = { id: app.id, pointer };
              element.setPointerCapture(pointer);
              setSource(app.id);
              setPosition(start);
              setAnnouncement(`Moviendo ${app.name}`);
            };
            if (editing) lift();
            else hold.current = window.setTimeout(lift, 450);
          }}
          onContextMenu={event => {
            if (!(event.target instanceof Element) || !event.target.closest(".alp-app")) return;
            event.preventDefault();
            setEditing(true);
            suppressClick.current = true;
          }}
          onPointerLeave={() => { if (!drag.current) clearHold(); }}
          onPointerMove={event => {
            if (drag.current?.pointer === event.pointerId) {
              setPosition({ x: event.clientX, y: event.clientY });
              setTarget(hit(event.clientX, event.clientY) ?? null);
              const scroller = event.currentTarget.closest<HTMLElement>(".alp-home-body");
              if (scroller) {
                const rect = scroller.getBoundingClientRect();
                if (event.clientY > rect.bottom - 60) scroller.scrollTop += 12;
                if (event.clientY < rect.top + 60) scroller.scrollTop -= 12;
              }
            } else if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 10) clearHold();
          }}
          onPointerCancel={finish}
          onLostPointerCapture={finish}
          onPointerUp={event => {
            if (drag.current?.pointer === event.pointerId) {
              const destination = hit(event.clientX, event.clientY);
              if (destination && destination !== drag.current.id) {
                onMove(drag.current.id, destination);
                setAnnouncement(`${app.name}, posición ${apps.findIndex(item => item.id === destination) + 1}`);
              }
            }
            finish();
          }}>
          <AppIcon app={app} selected={selectedId === app.id} onActivate={(entry, element) => {
            if (!editing && !suppressClick.current) onActivate(entry, element);
            suppressClick.current = false;
          }} onHoverChange={onHover} />
          {editing && <button className="alp-remove-icon" type="button" aria-label={`Quitar del escritorio: ${app.name}`} onClick={() => onRemove(app.id)}><X size={14} aria-hidden="true" /></button>}
        </div>)}
      </div>
      {lifted && position && <div className="alp-drag-preview" style={{ left: position.x, top: position.y }} aria-hidden="true"><img src={lifted.icon} alt="" /><span>{lifted.name}</span></div>}
      <span role="status" className="alp-visually-hidden">{announcement}</span>
      {!apps.length && <p className="alp-home-meta">Fija aplicaciones desde el cajón para añadirlas al escritorio.</p>}
    </section>
  );
}
