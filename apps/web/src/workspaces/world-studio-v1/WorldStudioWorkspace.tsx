// WORLD_STUDIO_V1 - Agntia World Studio, la pantalla de Gonzo. Es una pieza suelta: no crea chat, no guarda
// y no mueve el mundo por su cuenta. Todo lo que hace el usuario sale por `onAction` (ver contracts.ts).
import { nombrePieza } from "./live/nombre-pieza";
import { txt } from "../../i18n";
import { flushSync } from "react-dom";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as Ptr } from "react";
import { ArrowLeft, Check, ChevronRight, CloudOff, Copy, Focus, LoaderCircle, Minus, Palette, PanelRightOpen, Play, Plus, Trash2, TriangleAlert, Undo2, Wrench, X } from "lucide-react";
import type { ActionStatus, AssetCategory, CameraState, CharacterDraft, DialogueMessage, MaterialRef, PersistenceState, SceneSettings, StudioMode, ToolId, WorldAction, WorldEntity, WorldStudioProps } from "./contracts";
import { ASSETS, COLORS, LEO, MATERIALS, SCENE, SETTINGS, TEXTURES, WORLDS } from "./fixtures";
import { settlePage } from "./gestures";
import { CAMERA_TOOLS, familiesFor, findTool, type Tool } from "./tools";
import { withSceneTransition } from "../../design-system/motion-director";
import { cascade, trail, useCascade } from "./motion";
import { useCovered } from "./useCovered";
import { MorphingToolButton } from "./MorphingToolButton";
import { MAX_ZOOM, MIN_ZOOM, PhotoRenderer } from "./WorldViewport";
import { CharacterPage, SECTIONS, type Section } from "./CharacterPage";
import { AssetCarousel, AssetLibrary, AssetSheet, Thumb } from "./AssetViews";
import { SidePanel, type SideTab } from "./SidePanel";
import { PlayControls } from "./PlayMode";
import { Segments, Sheet, Swatches } from "./parts";
import "./world-studio.css";

const PAGES = ["Personajes", "Mundo", "Recursos"] as const;
const WORLD = 1;
/** Las piezas que se mueven en cada pantalla, en orden de lectura. */
const PIECES = ".ws-stage-doll, .ws-sections > *, .ws-options .ws-field > *, .ws-brains > *, .ws-custom > .ws-main-btn, .ws-search, .ws-library > .ws-chips > *, .ws-piece, .ws-rail > *, .ws-cam > *, .ws-card, .ws-side-btn, .ws-carousel > *, .ws-back";
type LookTab = "color" | "material" | "textura";
type Panel = { kind: "look"; tab: LookTab } | { kind: "entity" } | { kind: "asset"; id: string } | { kind: "worlds" } | null;

const SAVE: Record<PersistenceState, { text: string; icon: typeof Check }> = {
  guardado: { text: txt("Guardado"), icon: Check }, pendiente: { text: txt("Cambios sin guardar"), icon: CloudOff }, guardando: { text: txt("Guardando"), icon: LoaderCircle },
  error: { text: txt("No se ha guardado"), icon: TriangleAlert }, "sin-conectar": { text: txt("Guardado sin conectar"), icon: CloudOff },
};
const OUTCOME: Record<ActionStatus, string> = { solicitada: "pedido", pendiente: txt("en cola"), "en-ejecucion": txt("en marcha"), hecha: "hecho", error: txt("no ha salido"), cancelada: "cancelado", "sin-conectar": txt("falta conectar el motor") };

interface Saved {
  page: number; selected: string | null; tool: ToolId | null; index: Record<string, number>; camera: CameraState; settings: SceneSettings;
  looks: Record<string, MaterialRef>; who: CharacterDraft; section: Section; asset: string | null; category: AssetCategory | null; worldId: string; sideTab: SideTab; learnt: boolean;
}
const FIRST: Saved = { page: WORLD, selected: "cafeteria-01", tool: "mover", index: {}, camera: { view: "orbital", zoom: 1, x: 0.54, y: 0.58 }, settings: SETTINGS, looks: {}, who: LEO, section: "Cuerpo", asset: "cafeteria", category: null, worldId: "", sideTab: "Construir", learnt: false };
// Ir a la conversación y volver no pierde dónde estabas. Dura lo que dura la sesión de la pestaña.
let remembered: Saved = FIRST;

export default function WorldStudioWorkspace({ worlds = WORLDS, scene = SCENE, assets = ASSETS, renderer: Renderer = PhotoRenderer, rendererState = "preview", persistence = "sin-conectar", live = false, carousel, settings: worldSettings, shared = false, canUndo = false, driving = false, notice: outside = null, without, start, extra, brainExtra, onPage, onAction, onVoice }: WorldStudioProps) {
  const [s, setS] = useState<Saved>(() => (start ? { ...remembered, page: WORLD, selected: null, camera: start } : remembered));
  const patch = useCallback((p: Partial<Saved>) => setS((v) => ({ ...v, ...p })), []);
  useEffect(() => { remembered = s; }, [s]);
  const [mode, setMode] = useState<StudioMode>("editor");
  const [side, setSide] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, setNotice] = useState<{ text: string; n: number } | null>(null);
  const [dialogue, setDialogue] = useState<DialogueMessage | null>(null);

  const world = worlds.find((w) => w.id === s.worldId) ?? worlds[0] ?? WORLDS[0]!;
  const entity = scene.entities.find((x) => x.id === s.selected) ?? null;
  const offer = (kind: WorldEntity["kind"] | null) => (without ? familiesFor(kind).map((f) => ({ ...f, tools: f.tools.filter((t) => !without.includes(t.id)) })).filter((f) => f.tools.length) : familiesFor(kind));
  const families = offer(entity?.kind ?? null);
  useEffect(() => { const t = setTimeout(() => onPage?.(s.page === WORLD), s.page === WORLD ? 0 : 450); return () => clearTimeout(t); }, [s.page, onPage]);

  const settings = worldSettings ?? s.settings;
  const say = useCallback((text: string) => setNotice((v) => ({ text, n: (v?.n ?? 0) + 1 })), []);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(null), 2600); return () => clearTimeout(t); }, [notice]);
  useEffect(() => { if (outside) say(outside.text); }, [outside, say]);
  useEffect(() => { if (!dialogue) return; const t = setTimeout(() => setDialogue(null), 2600 + dialogue.text.length * 55); return () => clearTimeout(t); }, [dialogue]);

  /** Única salida de acciones. Con `title` cuenta el resultado real; sin conexión, lo dice. */
  const act = useCallback(async (action: WorldAction, title?: string) => {
    try {
      const result = onAction ? await onAction(action) : { status: "sin-conectar" as const, message: undefined };
      if (result?.select !== undefined) patch({ selected: result.select, ...(result.select ? { tool: "mover" } : {}) });
      if (title) say(result ? (result.message ?? `${title}: ${OUTCOME[result.status]}`) : title);
      else if (live && result?.message) say(result.message);
    } catch (e) { say(`${title ?? txt("Acción")}: ${e instanceof Error && e.message ? e.message : txt("no ha salido")}`); }
  }, [onAction, say, live, patch]);

  const camera = useCallback((next: CameraState) => { patch({ camera: next }); void act({ type: "camera.set", camera: next }); }, [act, patch]);
  const select = useCallback((id: string | null) => { const next = live ? scene.entities.find((x) => x.id === id) : undefined; patch({ selected: id, ...(next?.who ? { who: next.who } : {}), ...(live && next?.kind !== "terreno" && !["mover", "rotar", "escalar"].includes(s.tool ?? "") ? { tool: "mover" } : {}) }); void act({ type: "entity.select", entityId: id }); }, [act, patch, live, scene, s.tool]);
  const focusOn = (en: WorldEntity, zoom = 1.7) => camera({ ...s.camera, zoom, x: en.box.x + en.box.w / 2, y: en.box.y + en.box.h / 2 });
  // Al pulsar una pestaña, la pantalla se desmonta y la siguiente cae pieza a pieza, como en el resto de la app.
  const root = useRef<HTMLDivElement>(null), pages = useRef<HTMLDivElement>(null);
  useCovered(root, mode === "editor");
  const goTo = (page: number, more: Partial<Saved> = {}) => {
    setSide(false);
    if (page === s.page) { patch(more); return; }
    withSceneTransition(() => {
      const el = track.current; if (el) el.style.transition = "none";
      flushSync(() => patch({ ...more, page }));
      if (el) { void el.offsetWidth; el.style.transition = ""; }
      cascade(el?.children[page], PIECES, { base: 150 });
    }, pages.current);
  };

  /** De quién es la ficha de Personajes: del elegido o, si no, del que llevas tú. */
  const mine = (): Partial<Saved> => { const who = entity?.who ?? scene.entities.find((x) => x.who?.brain.kind === "jugador")?.who ?? scene.entities.find((x) => x.who)?.who; return live && who ? { who } : {}; };
  const runTool = (tool: Tool) => {
    const fx = tool.effect;
    patch({ tool: tool.id });
    if (fx.do === "duplicate") { if (entity) void act({ type: "entity.duplicate", entityId: entity.id }, txt("Duplicar {name}", { name: entity.name })); else say(txt("Toca antes lo que quieres duplicar")); }
    else if (fx.do === "look") { if (entity) setPanel({ kind: "look", tab: fx.tab }); else say(txt("Toca antes lo que quieres cambiar")); }
    else if (fx.do === "library") goTo(2, { tool: tool.id, category: fx.category });
    else if (fx.do === "character") goTo(0, { ...(live && tool.id === "crear-personaje" ? { who: { ...LEO, id: crypto.randomUUID(), name: "", role: "Vecino", brain: { ...LEO.brain, kind: "script" as const } } } : mine()), tool: tool.id, section: SECTIONS.find((x) => x === fx.section) ?? "Cuerpo" });
    else if (fx.do === "scene") { patch({ tool: tool.id, page: WORLD, sideTab: "Juego" }); setSide(true); return; }
    else if (["mover", "rotar", "escalar"].includes(tool.id)) { if (entity) void act({ type: "entity.transform", entityId: entity.id, tool: tool.id as "mover" }); else say(txt("Toca antes una pieza del mundo")); }
    else if (tool.id === "fisica" && entity) void act({ type: "vehicle.speed", entityId: entity.id });
    else void act({ type: "terrain.edit", tool: tool.id });
    setSide(false);
  };

  // Pantallas principales: se pasan deslizando.
  const track = useRef<HTMLDivElement>(null), swipe = useRef<{ id: number; x: number; y: number; t: number; go: boolean } | null>(null);
  const drift = useCallback((dx: number, animate: boolean) => { const el = track.current; if (el) { el.style.transition = animate ? "" : "none"; el.style.setProperty("--drift", `${dx}px`); } }, []);
  const at = useRef(s.page); at.current = s.page;
  const release = useCallback((dx: number, velocity = 0) => {
    drift(0, true);
    const page = settlePage(at.current, dx, track.current?.clientWidth ?? 1, PAGES.length, velocity);
    if (page === at.current) return;
    trail(track.current?.children[page], PIECES, page > at.current ? 1 : -1);
    patch({ page });
  }, [drift, patch]);
  const spare = useCallback((dx: number, done: boolean) => { if (done) release(dx); else drift(dx, false); }, [drift, release]);
  const swipeHandlers = {
    onPointerDown: (ev: Ptr) => { swipe.current = ev.button === 0 && (ev.pointerType === "mouse" || ev.clientX >= 32) && !(ev.target as Element).closest("[data-noswipe],input,textarea,.ws-photo,.ws-float") ? { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: ev.timeStamp, go: false } : null; },
    onPointerMove: (ev: Ptr) => {
      const w = swipe.current; if (w?.id !== ev.pointerId) return;
      const dx = ev.clientX - w.x, dy = ev.clientY - w.y;
      if (!w.go) { if (Math.hypot(dx, dy) < 10) return; if (Math.abs(dy) > Math.abs(dx)) { swipe.current = null; return; } w.go = true; track.current?.setPointerCapture?.(ev.pointerId); }
      const edge = (s.page === 0 && dx > 0) || (s.page === PAGES.length - 1 && dx < 0);
      drift(edge ? dx * 0.25 : dx, false);
    },
    onPointerUp: (ev: Ptr) => { const w = swipe.current; swipe.current = null; if (w?.go) { const dx = ev.clientX - w.x; release(dx, dx / Math.max(1, ev.timeStamp - w.t)); } },
    onPointerCancel: () => { if (swipe.current?.go) release(0); swipe.current = null; },
  };

  // La columna de herramientas enseña las que caben; el resto sigue en el menú derecho.
  const rail = useRef<HTMLDivElement>(null), [fits, setFits] = useState(6);
  // Otra selección, otras herramientas: la columna se rehace en dominó.
  useCascade(rail, ".ws-morph", entity?.kind ?? "nada", { from: "left" });
  useEffect(() => { const el = rail.current; if (!el) return; const ro = new ResizeObserver(() => setFits(Math.max(2, Math.floor((el.clientHeight + 8) / 60)))); ro.observe(el); return () => ro.disconnect(); }, []);

  const play = (on: boolean) => withSceneTransition(() => {
    const next: StudioMode = on ? "jugador" : "editor", slider = track.current;
    if (slider) slider.style.transition = "none";
    flushSync(() => {
    setSide(false); setPanel(null); setDialogue(null); setMode(next);
    const me = scene.entities.find((x) => x.kind === "personaje");
    if (on) { before.current = s.camera; patch({ page: WORLD, ...(me ? { camera: { ...s.camera, zoom: 2.1, x: me.box.x + me.box.w / 2, y: me.box.y + me.box.h / 2 } } : {}) }); }
    else if (before.current) patch({ camera: before.current });
    });
    if (slider) { void slider.offsetWidth; slider.style.transition = ""; }
    if (!on) cascade(root.current, `.ws-page:not([inert]) :is(${PIECES})`, { base: 150, spread: 620 });
    void act({ type: "mode.set", mode: next });
  }, root.current);
  const before = useRef<CameraState | null>(null);
  // En la vista previa el joystick solo pasea la cámara por la foto.
  const push = useRef({ x: 0, y: 0 }), loop = useRef(0);
  const steer = useCallback((x: number, y: number) => {
    push.current = { x, y }; void act({ type: "player.move", x, y });
    if (live || loop.current || (!x && !y)) return;
    let last = performance.now();
    const tick = (t: number) => {
      const p = push.current, dt = Math.min(50, t - last) / 1000; last = t;
      if (!p.x && !p.y) { loop.current = 0; return; }
      setS((v) => ({ ...v, camera: { ...v.camera, x: Math.min(0.9, Math.max(0.1, v.camera.x + p.x * dt * 0.28)), y: Math.min(0.9, Math.max(0.1, v.camera.y + p.y * dt * 0.24)) } }));
      loop.current = requestAnimationFrame(tick);
    };
    loop.current = requestAnimationFrame(tick);
  }, [act, live]);
  useEffect(() => () => cancelAnimationFrame(loop.current), []);

  const zoomBy = (k: number) => camera({ ...s.camera, zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s.camera.zoom * k)) });
  useEffect(() => { if (s.learnt) return; const t = setTimeout(() => patch({ learnt: true }), 7000); return () => clearTimeout(t); }, [s.learnt, patch]);
  const learn = () => { if (!s.learnt) patch({ learnt: true }); };
  const save = SAVE[persistence], SaveIcon = save.icon, editing = mode === "editor";
  const look = entity ? s.looks[entity.id] ?? entity.look : undefined;
  const asset = panel?.kind === "asset" ? assets.find((a) => a.id === panel.id) : undefined;
  const camIndex = Math.max(0, CAMERA_TOOLS.findIndex((c) => c.id === s.camera.view));

  return (
    <div ref={root} className="ws-root" data-mo-own data-mode={mode} data-page={PAGES[s.page]}>
      <div ref={pages} className="ws-pages">
        <div ref={track} className="ws-track" style={{ "--at": s.page } as CSSProperties} {...(editing ? swipeHandlers : {})}>
          <div role="region" className="ws-page" aria-label={txt("Personajes")} {...(s.page === 0 ? {} : { inert: "" })}>
            {editing && <button type="button" className="ws-back" aria-label={txt("Volver al mundo")} onClick={() => goTo(WORLD)}><ArrowLeft size={22} /></button>}
            <CharacterPage extra={brainExtra} who={s.who} section={s.section} onSection={(section) => patch({ section })} onChange={(who) => patch({ who })} onSave={() => void act({ type: "character.save", character: s.who }, txt("Guardar a {personaje}", { personaje: s.who.name || "tu personaje" }))} />
          </div>

          <div role="region" className="ws-page ws-worldpage" aria-label={txt("Mundo")} {...(s.page === WORLD ? {} : { inert: "" })}>
            <div className="ws-viewport" data-renderer={rendererState}>
              <Renderer world={world} scene={scene} camera={s.camera} selectedId={s.selected} tool={s.tool} mode={mode} settings={settings} dialogue={dialogue} onSelect={(id) => { if (editing) { select(id); setSide(false); } }} onCamera={camera} onSpareDrag={spare} />
              {rendererState !== "listo" && rendererState !== "preview" && <div className="ws-state" role="status">{rendererState === "cargando" ? txt("Cargando el mundo…") : txt("El mundo no ha podido cargarse")}</div>}

              {editing && <>
                <div ref={rail} className="ws-rail ws-float" role="toolbar" aria-orientation="vertical" aria-label={txt("Herramientas")}>
                  {families.slice(0, fits).map((f) => {
                    const active = f.tools.some((t) => t.id === s.tool);
                    return <MorphingToolButton key={f.id} name={f.label} items={f.tools} index={s.index[f.id] ?? 0} active={active} onGesture={learn}
                      onIndex={(i) => setS((v) => ({ ...v, index: { ...v.index, [f.id]: i }, ...(active && f.tools[i]!.effect.do === "mode" ? { tool: f.tools[i]!.id } : active ? { tool: null } : {}) }))}
                      onUse={(item) => { const t = findTool(item.id); if (t) runTool(t); }} />;
                  })}
                </div>
                <div className="ws-cam ws-float" role="toolbar" aria-orientation="vertical" aria-label={txt("Jugar y cámara")}>
                  <button type="button" className="ws-go" data-light aria-label={txt("Jugar")} onClick={() => play(true)}><Play size={24} fill="currentColor" /></button>
                  <MorphingToolButton name={txt("Cámara")} side="right" items={CAMERA_TOOLS} index={camIndex} onGesture={learn} onIndex={(i) => camera({ ...s.camera, view: CAMERA_TOOLS[i]!.id })} onUse={(c) => void act({ type: "camera.set", camera: s.camera }, txt("Vista {tolowercase}", { tolowercase: c.label.toLowerCase() }))} />
                  <button type="button" className="ws-tool ws-mouse" aria-label={txt("Acercar")} disabled={s.camera.zoom >= MAX_ZOOM} onClick={() => zoomBy(1.3)}><Plus size={22} /></button>
                  <button type="button" className="ws-tool ws-mouse" aria-label={txt("Alejar")} disabled={s.camera.zoom <= MIN_ZOOM} onClick={() => zoomBy(1 / 1.3)}><Minus size={22} /></button>
                  <button type="button" className="ws-tool" aria-label={txt("Centrar lo seleccionado")} disabled={!entity} onClick={() => entity && focusOn(entity)}><Focus size={21} /></button>
                  {live && <button type="button" className="ws-tool" aria-label={txt("Deshacer")} disabled={!canUndo} onClick={() => void act({ type: "edit.undo" })}><Undo2 size={21} /></button>}
                </div>
                {!s.learnt && <p className="ws-coach ws-float"><span>{txt("Mantén o desliza un botón para cambiarlo")}</span><button type="button" aria-label={txt("Entendido")} onClick={learn}><X size={17} /></button></p>}
                {entity && !side && <div className="ws-card ws-float" key={entity.id}>
                  <button type="button" className="ws-card-main" onClick={() => setPanel({ kind: "entity" })}>{entity.thumb && <Thumb asset={entity} />}<span><b>{entity.name}</b></span><ChevronRight size={18} aria-hidden="true" /></button>
                </div>}
                <AssetCarousel assets={carousel ?? assets} picked={live ? null : s.asset} onPick={(id) => { patch({ asset: id }); if (live) void act({ type: "asset.place", assetId: id }); }} onOpen={(id) => { patch({ asset: id }); setPanel({ kind: "asset", id }); }} onAll={() => goTo(2, { category: null })} />
                <SidePanel {...(without ? { without } : {})} extra={extra} open={side} onPage={(p) => p === "Personajes" ? goTo(0, mine()) : goTo(2)} world={
                  <div className="ws-world"><button type="button" aria-haspopup="dialog" onClick={() => setPanel({ kind: "worlds" })}><span><b>{world.name}</b><small data-state={persistence}><SaveIcon size={14} aria-hidden="true" />{save.text}</small></span><ChevronRight size={19} aria-hidden="true" /></button>
                    <div><button type="button" onClick={() => void act({ type: "world.save" }, txt("Guardar mundo"))}>{txt("Guardar")}</button><button type="button" onClick={() => void act({ type: "world.share" }, txt("Compartir"))}>{shared ? txt("Dejar de compartir") : txt("Compartir")}</button></div></div>} tab={s.sideTab} onTab={(sideTab) => patch({ sideTab })} onClose={() => setSide(false)} scene={scene} selectedId={s.selected} onFocus={(id) => { const en = scene.entities.find((x) => x.id === id); if (en) { setS((v) => ({ ...v, selected: id })); void act({ type: "entity.select", entityId: id }); focusOn(en); } }}
                  tool={s.tool} onTool={(t, fam) => { const f = offer(null).find((x) => x.id === fam); if (f) patch({ index: { ...s.index, [fam]: f.tools.indexOf(t) } }); runTool(t); }}
                  settings={settings} onSettings={(next) => { patch({ settings: next }); void act({ type: "scene.settings", settings: next }); }} />
                <button type="button" className="ws-side-btn ws-float" aria-label={side ? txt("Cerrar el menú de construcción") : txt("Abrir el menú de construcción")} aria-expanded={side} aria-controls="ws-side" onClick={() => setSide((v) => !v)}>{side ? <X size={24} /> : <PanelRightOpen size={24} />}</button>
              </>}
              {!editing && <PlayControls driving={driving} onMove={steer} onExit={() => play(false)} onUse={() => void act({ type: "player.interact" }, live ? undefined : txt("Usar"))} onVoice={() => (onVoice ? onVoice() : say(txt("El micrófono aún no está conectado")))}
                onSay={(text) => { const me = scene.entities.find((x) => x.kind === "personaje"); if (me) setDialogue({ id: String(Date.now()), entityId: me.id, speaker: s.who.name || me.name, text }); void act({ type: "player.say", text }); }} />}
            </div>
          </div>

          <div role="region" className="ws-page" aria-label={txt("Recursos")} {...(s.page === 2 ? {} : { inert: "" })}>
            {editing && <button type="button" className="ws-back" aria-label={txt("Volver al mundo")} onClick={() => goTo(WORLD)}><ArrowLeft size={22} /></button>}
            <AssetLibrary assets={assets} category={s.category} onCategory={(category) => patch({ category })} picked={s.asset} onOpen={(id) => { patch({ asset: id }); setPanel({ kind: "asset", id }); }} />
          </div>
        </div>
        {notice && <p className="ws-notice" role="status" key={notice.n}>{notice.text}</p>}
      </div>

      {panel?.kind === "worlds" && <Sheet title={txt("Tus mundos")} onClose={() => setPanel(null)}>
        {live && <label className="ws-field"><span>{txt("Nombre de este mundo")}</span><input value={world.name} maxLength={40} onChange={(ev) => void act({ type: "world.rename", name: ev.target.value })} /></label>}
        <ul className="ws-list">{worlds.map((w) => <li key={w.id}><button type="button" aria-pressed={w.id === world.id} onClick={() => { patch({ worldId: w.id }); setPanel(null); void act({ type: "world.open", worldId: w.id }); }}><b>{w.name}</b>{w.id === world.id && <Check size={19} />}</button></li>)}</ul>
        <button type="button" className="ws-soft-btn" onClick={() => { setPanel(null); void act({ type: live ? "world.createOpen" : "world.create" }, txt("Crear mundo")); }}><Plus size={18} />{txt("Crear mundo")}</button>
        {live && worlds.length > 1 && <button type="button" className="ws-soft-btn ws-danger" onClick={() => { if (!window.confirm(txt("¿Borrar «{name}»? No se puede recuperar.", { name: world.name }))) return; setPanel(null); void act({ type: "world.delete" }); }}><Trash2 size={18} />{txt("Borrar este mundo")}</button>}</Sheet>}
      {panel?.kind === "entity" && entity && <Sheet title={entity.name} note={entity.role ?? txt("Pieza del mundo")} onClose={() => setPanel(null)}>
        <div className="ws-actions">
          {entity.kind === "personaje" ? <button type="button" onClick={() => { setPanel(null); goTo(0, mine()); }}><Wrench size={21} />{txt("Personalizar")}</button> : <button type="button" onClick={() => setPanel({ kind: "look", tab: "color" })}><Palette size={21} />{txt("Aspecto")}</button>}
          <button type="button" onClick={() => { setPanel(null); focusOn(entity); }}><Focus size={21} />{txt("Centrar")}</button>
          <button type="button" onClick={() => { setPanel(null); void act({ type: "entity.duplicate", entityId: entity.id }, txt("Duplicar {name}", { name: entity.name })); }}><Copy size={21} />{txt("Duplicar")}</button>
          <button type="button" className="ws-danger" onClick={() => { setPanel(null); void act({ type: "entity.delete", entityId: entity.id }, txt("Eliminar {name}", { name: entity.name })); }}><Trash2 size={21} />{txt("Eliminar")}</button>
        </div></Sheet>}
      {panel?.kind === "look" && entity && <LookSheet live={live} entity={entity} tab={panel.tab} look={look ?? {}} onTab={(tab) => setPanel({ kind: "look", tab })} onLook={(next) => patch({ looks: { ...s.looks, [entity.id]: next } })} onClose={() => setPanel(null)}
        same={scene.entities.filter((x) => x.kind === entity.kind)} onApply={(ids) => { setPanel(null); void act({ type: "entity.look", entityIds: ids, look: look ?? {} }, ids.length > 1 ? txt("Cambiar {length} piezas", { length: ids.length }) : txt("Cambiar {name}", { name: entity.name })); }} />}
      {asset && <AssetSheet asset={asset} onClose={() => setPanel(null)} onImport={() => { setPanel(null); void act({ type: "asset.import", assetId: asset.id }, txt("Importar {name}", { name: nombrePieza(asset.name) })); }} onPlace={(variant) => { setPanel(null); goTo(WORLD); void act({ type: "asset.place", assetId: asset.id, ...(variant ? { variant } : {}) }, txt("Colocar {name}", { name: nombrePieza(asset.name) })); }} />}
    </div>
  );
}

const TAB_NAMES = { color: "Color", material: "Material", textura: txt("Textura") } as const;
function LookSheet({ live, entity, tab, look, same, onTab, onLook, onApply, onClose }: { live: boolean; entity: WorldEntity; tab: LookTab; look: MaterialRef; same: WorldEntity[]; onTab: (t: LookTab) => void; onLook: (l: MaterialRef) => void; onApply: (ids: string[]) => void; onClose: () => void }) {
  const [all, setAll] = useState(false);
  const tiles = (list: { id: string; css: string }[], key: "material" | "texture") => <div className="ws-tiles" role="group" aria-label={TAB_NAMES[tab]}>{list.map((m) => <button key={m.id} type="button" aria-pressed={look[key] === m.id} onClick={() => onLook(live ? { [key]: m.id } : { ...look, [key]: m.id })}><i style={{ background: m.css }} /><span>{m.id}</span></button>)}</div>;
  return (
    <Sheet title={entity.name} step={tab} {...(live ? {} : { note: txt("Se verá en el mundo cuando conectes el motor") })} onClose={onClose}>
      <Segments label={txt("Qué cambiar")} options={[txt("Color"), txt("Material"), txt("Textura")] as const} value={TAB_NAMES[tab]} onChange={(v) => onTab(v.toLowerCase() as LookTab)} />
      {tab === "color" && <Swatches label={txt("Color")} colors={COLORS} value={look.color} onChange={(color) => onLook({ ...look, color })} />}
      {tab === "material" && tiles(MATERIALS, "material")}
      {tab === "textura" && tiles(TEXTURES, "texture")}
      {same.length > 1 && <Segments label={txt("Dónde se aplica")} options={[txt("Solo esta pieza"), txt("Las {n} parecidas", { n: same.length })]} value={all ? txt("Las {n} parecidas", { n: same.length }) : txt("Solo esta pieza")} onChange={(v) => setAll(v !== txt("Solo esta pieza"))} />}
      <button type="button" className="ws-main-btn" disabled={!look.color && !look.material && !look.texture} onClick={() => onApply(all ? same.map((x) => x.id) : [entity.id])}>{txt("Aplicar")}</button>
    </Sheet>
  );
}
