// WORLD_STUDIO_V1 - menú lateral derecho para construir. Se abre y se cierra con el botón de abajo a la derecha.
import { nombrePieza } from "./live/nombre-pieza";
import { txt } from "../../i18n";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Package, PersonStanding } from "lucide-react";
import type { SceneSettings, ToolId, WorldEntity, WorldScene } from "./contracts";
import { ALL_FAMILIES, type Tool } from "./tools";
import { cascade } from "./motion";
import { Thumb } from "./AssetViews";
import { Chips, Segments, Slider, Toggle } from "./parts";

const TABS = ["Construir", "Escena", "Juego"] as const;
export type SideTab = (typeof TABS)[number];
const KIND: Record<WorldEntity["kind"], string> = { edificio: txt("Edificio"), personaje: txt("Personaje"), vehiculo: txt("Vehículo"), naturaleza: txt("Naturaleza"), objeto: txt("Objeto"), terreno: txt("Terreno") };

const without_ = (ids: readonly ToolId[]) => ALL_FAMILIES.map((f) => ({ ...f, tools: f.tools.filter((t) => !ids.includes(t.id)) })).filter((f) => f.tools.length);
export function SidePanel({ without = [], extra, world, onPage, open, tab, onTab, onClose, scene, selectedId, onFocus, tool, onTool, settings, onSettings }: {
  without?: readonly ToolId[]; extra?: ReactNode; world: ReactNode; onPage: (page: "Personajes" | "Recursos") => void; open: boolean; tab: SideTab; onTab: (t: SideTab) => void; onClose: () => void; scene: WorldScene; selectedId: string | null; onFocus: (id: string) => void;
  tool: ToolId | null; onTool: (t: Tool, family: string) => void; settings: SceneSettings; onSettings: (s: SceneSettings) => void;
}) {
  const el = useRef<HTMLDivElement>(null), from = useRef<{ id: number; x: number; y: number; go: boolean } | null>(null);
  const [q, setQ] = useState("");
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (open) cascade(el.current, (wasOpen.current ? "" : ".ws-seg button, ") + ".ws-side-body :is(.ws-doors > *, .ws-world, h3, .ws-toolgrid > *, .ws-search, .ws-tree > li, .ws-slider, .ws-field, .ws-toggle)", { from: "right", base: wasOpen.current ? 0 : 90 });
    wasOpen.current = open;
  }, [open, tab]);
  const set = <K extends keyof SceneSettings>(k: K) => (v: SceneSettings[K]) => onSettings({ ...settings, [k]: v });
  const end = (dx: number) => { from.current = null; if (el.current) { el.current.style.transition = ""; el.current.style.transform = ""; } if (dx > 70) onClose(); };
  const list = scene.entities.filter((x) => x.name.toLocaleLowerCase("es").includes(q.trim().toLocaleLowerCase("es")));
  return (
    <div role="complementary" ref={el} id="ws-side" className="ws-side" data-open={open || undefined} aria-label={txt("Menú de construcción")} {...(open ? {} : { inert: "" })}
      onKeyDown={(ev) => { if (ev.key === "Escape") { ev.stopPropagation(); onClose(); } }}
      // Deslizar hacia la derecha lo guarda.
      onPointerDown={(ev) => { ev.stopPropagation(); if (!(ev.target as Element).closest("input,[data-noswipe]")) from.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, go: false }; }}
      onPointerMove={(ev) => {
        const f = from.current; if (f?.id !== ev.pointerId) return;
        const dx = ev.clientX - f.x, dy = ev.clientY - f.y;
        if (!f.go) { if (Math.hypot(dx, dy) < 10) return; if (Math.abs(dy) > Math.abs(dx)) { from.current = null; return; } f.go = true; el.current!.setPointerCapture?.(ev.pointerId); el.current!.style.transition = "none"; }
        el.current!.style.transform = `translateX(${Math.max(0, dx)}px)`;
      }}
      onPointerUp={(ev) => { if (from.current?.go) end(ev.clientX - from.current.x); else from.current = null; }} onPointerCancel={() => { if (from.current) end(0); }}>
      <Segments label={txt("Sección del menú")} options={TABS} value={tab} onChange={onTab} />
      <div className="ws-side-body" key={tab}>
        {tab === "Construir" && <div className="ws-doors"><button type="button" onClick={() => onPage("Personajes")}><PersonStanding size={26} />{"Personajes"}</button><button type="button" onClick={() => onPage("Recursos")}><Package size={26} />{"Recursos"}</button></div>}
        {tab === "Construir" && without_(without).map((f) => <div role="group" aria-label={f.label} key={f.id}><h3>{f.label}</h3><div className="ws-toolgrid">{f.tools.map((t) => { const Icon = t.icon; return <button key={t.id} type="button" aria-pressed={t.id === tool} onClick={() => onTool(t, f.id)}><Icon size={21} strokeWidth={1.9} /><span>{t.label}</span></button>; })}</div></div>)}
        {tab === "Escena" && <><label className="ws-search"><span className="ws-sr">{txt("Buscar en la escena")}</span><input type="search" value={q} placeholder={txt("Buscar en la escena")} onChange={(ev) => setQ(ev.target.value)} /></label>
          <ul className="ws-tree">{list.slice(0, 200).map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === selectedId} onClick={() => onFocus(x.id)}>{x.thumb && <Thumb asset={x} />}<span><b>{nombrePieza(x.name)}</b><small>{KIND[x.kind]}</small></span></button></li>)}</ul>{!list.length && <p className="ws-hint">{txt("No hay nada con ese nombre.")}</p>}</>}
        {tab === "Juego" && <>{world}<Slider label={txt("Hora del día")} value={settings.hour} max={23} unit=":00" onChange={set("hour")} />
          <div className="ws-field"><span>{txt("Clima")}</span><Chips label={txt("Clima")} options={[txt("Sol"), txt("Nublado"), txt("Lluvia"), txt("Niebla")]} value={settings.weather} onChange={set("weather")} /></div>
          <Slider label={txt("Luz")} value={settings.light} unit=" %" onChange={set("light")} /><Slider label={txt("Gravedad")} value={settings.gravity} unit=" %" onChange={set("gravity")} />{extra === undefined && <Slider label={txt("Jugadores")} value={settings.players} min={1} max={30} onChange={set("players")} />}
          <Toggle label={txt("Encajar en la cuadrícula")} value={settings.snap} onChange={set("snap")} /><Toggle label={txt("Ver los nombres")} value={settings.names} onChange={set("names")} />{extra}</>}
      </div>
    </div>
  );
}
