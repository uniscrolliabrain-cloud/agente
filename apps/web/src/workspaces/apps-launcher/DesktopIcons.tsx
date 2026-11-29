import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, SlidersHorizontal, X } from "lucide-react";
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
  const hold = useRef<number | undefined>();
  const suppressClick = useRef(false);
  const press = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ id: string; pointer: number } | null>(null);
  const clearHold = () => { window.clearTimeout(hold.current); press.current = null; };
  const hit = (x: number, y: number) =>
    document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-desktop-icon]")?.dataset.desktopIcon;
  useEffect(() => () => window.clearTimeout(hold.current), []);

  return (
    <section className="alp-favorites" aria-label="Aplicaciones favoritas">
      <div className="alp-edit-bar">
        <span>{editing ? "Arrastra los iconos o usa las flechas para moverlos." : "Mis aplicaciones"}</span>
        <button type="button" className="alp-tool" onClick={() => { suppressClick.current = false; setEditing(!editing); }}>
          {editing ? <Check size={15} aria-hidden="true" /> : <SlidersHorizontal size={15} aria-hidden="true" />}
          {editing ? "Listo" : "Organizar iconos"}
        </button>
      </div>
      <div className="alp-fav-grid">
        {apps.map((app, index) => <div className="alp-desktop-entry" key={app.id} data-desktop-icon={app.id}
          data-editing={editing || undefined} data-dragged={source === app.id || undefined} data-drop-target={target === app.id || undefined}
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary || !(event.target instanceof Element) || !event.target.closest(".alp-app")) return;
            suppressClick.current = false;
            const element = event.currentTarget;
            const pointer = event.pointerId;
            if (editing) {
              drag.current = { id: app.id, pointer };
              element.setPointerCapture(pointer);
              setSource(app.id);
            } else {
              clearHold();
              press.current = { x: event.clientX, y: event.clientY };
              hold.current = window.setTimeout(() => {
                suppressClick.current = true;
                setEditing(true);
              }, 450);
            }
          }}
          onContextMenu={event => {
            if (!(event.target instanceof Element) || !event.target.closest(".alp-app")) return;
            event.preventDefault();
            clearHold();
            setEditing(true);
          }}
          onPointerLeave={clearHold}
          onPointerMove={event => {
            if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 10) clearHold();
            if (drag.current?.pointer !== event.pointerId) return;
            setTarget(hit(event.clientX, event.clientY) ?? null);
          }}
          onPointerCancel={() => { clearHold(); drag.current = null; setSource(null); setTarget(null); }}
          onPointerUp={event => {
            clearHold();
            if (drag.current?.pointer !== event.pointerId) return;
            const destination = hit(event.clientX, event.clientY);
            if (destination && destination !== drag.current.id) onMove(drag.current.id, destination);
            drag.current = null;
            setSource(null);
            setTarget(null);
          }}>
          <AppIcon app={app} selected={selectedId === app.id} onActivate={(entry, element) => {
            if (!editing && !suppressClick.current) onActivate(entry, element);
            suppressClick.current = false;
          }} onHoverChange={onHover} />
          {editing && <div className="alp-edit-controls">
            <button type="button" disabled={!index} aria-label={`Mover ${app.name} antes`} onClick={() => onMove(app.id, apps[index - 1].id)}><ArrowLeft size={15} aria-hidden="true" /></button>
            <button type="button" disabled={index === apps.length - 1} aria-label={`Mover ${app.name} después`} onClick={() => onMove(app.id, apps[index + 1].id)}><ArrowRight size={15} aria-hidden="true" /></button>
            <button type="button" aria-label={`Quitar del escritorio: ${app.name}`} onClick={() => onRemove(app.id)}><X size={15} aria-hidden="true" /></button>
          </div>}
        </div>)}
      </div>
      {!apps.length && <p className="alp-home-meta">Fija aplicaciones desde el cajón para añadirlas al escritorio.</p>}
    </section>
  );
}
