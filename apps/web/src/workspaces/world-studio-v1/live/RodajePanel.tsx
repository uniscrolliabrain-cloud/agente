// RODAJE_V1 - los mandos del plató dentro del juego: cámaras, quién las lleva, acción, tomas y paso al editor.
import { txt } from "../../../i18n";
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type RefObject } from "react";
import { Aperture, ArrowDown, ArrowUp, Bot, Camera, CircleDot, Construction, Eye, EyeOff, Footprints, Gamepad2, Hand, LogOut, Mic, MoveHorizontal, PanelRightOpen, Plane, RectangleEllipsis, RectangleHorizontal, RectangleVertical, RotateCw, Smartphone, Sparkles, TrainTrack, Users, Vibrate, Video, X, ZoomIn, ZoomOut, type LucideIcon } from "lucide-react";
import { MorphingToolButton, type MorphItem } from "../MorphingToolButton";
import { useCascade } from "../motion";
import { Segments } from "../parts";
import { GameJoystick } from "../PlayMode";
import type { CoopRoom } from "./coop";
import { newId } from "./doc";
import { Film, type FilmState } from "./film";
import { alGirar, girar, tumbado } from "./girar";
import type { BigEngine } from "./open-engine";
import { aspectOf, clipsOf, FORMATS, KIND_NAMES, LENSES, MAKERS, MAX_TAKE_SECONDS, MOVE_NAMES, orderOf, readStage, scriptOf, type Format, type Move, type Operator, type RigKind, type Take } from "./rodaje";
import { CanvasRecorder, download, dropTake, extensionOf, fileName, inOrder, keepTake, listTakes, MAX_TAKES, toEditor, type SavedTake } from "./rodaje-salida";
import type { GameAudio } from "./sound";

export interface StageHandle { /** Devuelve true si era una orden de rodaje. */ say(text: string): boolean; remote(id: string, data: unknown): void; drag(dx: number, dy: number): boolean; zoom(k: number): boolean }
interface Props { engine: BigEngine; audio: RefObject<GameAudio | null>; coop: RefObject<CoopRoom | null>; handle: MutableRefObject<StageHandle | null>; place: string; listening: boolean; onMic: () => void; onNotice: (t: string) => void; onExit: () => void }
const KINDS: [RigKind, string][] = [["fija", txt("Quieta, sobre tres patas")], ["grua", txt("Sube, baja y vuela por encima")], ["carril", txt("Se desliza de lado a lado")], ["seguir", txt("Va contigo a donde vayas")], ["mano", txt("Temblor leve, como un reportero")], ["dron", txt("Desde el aire")]];
const WHO: Record<Operator, string> = { yo: txt("Yo"), agente: txt("Un operador"), companero: txt("Mi compañero"), nadie: txt("Nadie") };
const KIND_ICONS: Record<RigKind, LucideIcon> = { fija: Video, grua: Construction, carril: TrainTrack, seguir: Footprints, mano: Vibrate, dron: Plane };
const MOVE_ICONS: Record<Move, LucideIcon> = { quieta: CircleDot, acercar: ZoomIn, alejar: ZoomOut, subir: ArrowUp, bajar: ArrowDown, rodear: RotateCw, deslizar: MoveHorizontal };
const FORMAT_ICONS: Record<Format, LucideIcon> = { horizontal: RectangleHorizontal, vertical: RectangleVertical, cine: RectangleEllipsis };
const RIGS: MorphItem[] = KINDS.map(([id]) => ({ id, label: txt("Montar {tolocalelowercase}", { tolocalelowercase: KIND_NAMES[id].toLocaleLowerCase("es") }), icon: KIND_ICONS[id] }));
const MOVES: MorphItem[] = (Object.keys(MOVE_NAMES) as Move[]).map((id) => ({ id, label: MOVE_NAMES[id], icon: MOVE_ICONS[id] }));
const GLASS: MorphItem[] = LENSES.map((mm) => ({ id: String(mm), label: txt("Lente {mm} mm", { mm }), icon: Aperture }));
const SHAPES: MorphItem[] = (Object.keys(FORMATS) as Format[]).map((id) => ({ id, label: FORMATS[id].name, icon: FORMAT_ICONS[id] }));
const PIXELS = { alta: 1920, media: 1280, baja: 960 } as const;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function RodajePanel({ engine, audio, coop, handle, place, listening, onMic, onNotice, onExit }: Props) {
  const [state, setState] = useState<FilmState | null>(null), [sheet, setSheet] = useState<"ajustes" | "tomas" | null>(null), [kindAt, setKindAt] = useState(0), [picked, setPicked] = useState<string | null>(null);
  const [takes, setTakes] = useState<SavedTake[]>([]), [opened, setOpened] = useState<string | null>(null), [busy, setBusy] = useState<string | null>(null), [voice, setVoice] = useState(false), [order, setOrder] = useState("");
  const recorder = useRef<CanvasRecorder | null>(null), closing = useRef(false), sound = useRef<{ stream: MediaStream; close(): void } | null>(null), mic = useRef<MediaStream | null>(null), placeRef = useRef(place), ending = useRef<() => void>(() => undefined);
  const notice = useRef(onNotice); notice.current = onNotice; placeRef.current = place;
  const film = useMemo(() => new Film(setState, () => ending.current()), []), rail = useRef<HTMLDivElement>(null);
  useCascade(rail, ".ws-morph", "rodaje", { first: true, from: "left" });

  useEffect(() => {
    // El cuadro sigue al móvil: tumbado se rueda en horizontal y de pie, en vertical.
    film.setFormat(tumbado() ? "horizontal" : "vertical"); const off = alGirar((wide) => { if (film.format !== "cine" || !wide) film.setFormat(wide ? "horizontal" : "vertical"); });
    engine.setFilm(film); engine.setFrame(aspectOf(film.format)); setState(film.state());
    void listTakes().then(setTakes).catch(() => undefined);
    const send = window.setInterval(() => { const out = coop.current?.joined ? film.outbox(Date.now()) : null; if (out) coop.current?.sendStage(out); }, 120);
    return () => { off(); window.clearInterval(send); void recorder.current?.stop(); recorder.current = null; sound.current?.close(); for (const t of mic.current?.getTracks() ?? []) t.stop(); engine.setFilm(null); };
  }, [engine, film, coop]);
  const format = state?.format ?? "vertical";
  useEffect(() => { if (!recorder.current) engine.setFrame(aspectOf(format)); }, [engine, format]);

  const store = useCallback(async (item: SavedTake) => {
    setTakes((all) => [item, ...all].slice(0, MAX_TAKES));
    try { await keepTake(item); for (const old of (await listTakes()).slice(MAX_TAKES)) await dropTake(old.id); notice.current(txt("{name} guardada en este móvil", { name: item.take.name })); }
    catch { notice.current(txt("La toma no cabe en este móvil. Descárgala antes de salir.")); }
  }, []);
  const stop = useCallback(async () => {
    if (closing.current || !film.recording) return; closing.current = true;
    const take = film.stop(), running = recorder.current;
    try {
      const video = await running?.stop() ?? null; film.endReplay();
      if (take) { await store({ id: take.id, at: take.at, take, video }); setOpened(take.id); setSheet("tomas"); } else notice.current(txt("La toma era demasiado corta"));
    } finally { recorder.current = null; sound.current?.close(); sound.current = null; for (const t of mic.current?.getTracks() ?? []) t.stop(); mic.current = null; engine.setFrame(aspectOf(film.format)); closing.current = false; }
  }, [engine, film, store]);
  ending.current = () => void stop();
  const action = useCallback(async () => {
    if (closing.current || film.recording) return; closing.current = true; setSheet(null);
    try {
      if (voice) { try { mic.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch { notice.current(txt("Sin permiso de micrófono: se graba sin tu voz")); } }
      await audio.current?.unlock(); sound.current = audio.current?.tap(mic.current) ?? null;
      engine.setFrame(aspectOf(film.format), PIXELS[engine.quality]);
      const next = new CanvasRecorder(); next.start(engine.canvas, sound.current?.stream ?? null); recorder.current = next;
      const at = Date.now(); film.start({ id: newId(), name: txt("Toma del {tolocalestring}", { tolocalestring: new Date(at).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) }), at, place: placeRef.current });
    } catch (e) { recorder.current = null; sound.current?.close(); sound.current = null; for (const t of mic.current?.getTracks() ?? []) t.stop(); mic.current = null; engine.setFrame(aspectOf(film.format)); notice.current(e instanceof Error ? e.message : txt("No se ha podido grabar")); }
    finally { closing.current = false; }
  }, [audio, engine, film, voice]);
  const photo = useCallback(async () => { const blob = await engine.photo(); if (!blob) { notice.current(txt("No ha salido la foto")); return; } await download(blob, `agntia-world-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.jpg`); notice.current(txt("Foto guardada en Descargas")); }, [engine]);
  const say = useCallback((text: string) => {
    const o = orderOf(text, film.state().actors.map((a) => a.name)); if (!o) return false;
    if (o.type === "accion") void action(); else if (o.type === "corten") void stop(); else if (o.type === "foto") void photo(); else { const answer = film.obey(o); if (answer) notice.current(answer); }
    return true;
  }, [action, film, photo, stop]);
  useEffect(() => {
    handle.current = { say, remote: (id, data) => { const m = readStage(data); if (m) film.remote(m, id); }, drag: (dx, dy) => { if (film.replaying) return true; if (!film.driving) return false; film.drag(dx, dy); return true; }, zoom: (k) => { if (!film.driving) return film.replaying; film.zoom(k); return true; } };
    return () => { handle.current = null; };
  }, [film, handle, say]);

  if (!state) return null;
  const rig = state.rigs.find((r) => r.id === (picked ?? state.air)) ?? null, driving = state.rigs.find((r) => r.id === state.driving) ?? null, rec = state.recording !== null, air = state.rigs.find((r) => r.id === state.air);
  const move = (x: number, y: number) => { if (driving) { film.input.x = x; film.input.y = y; engine.move(0, 0); } else { film.input.x = film.input.y = 0; engine.move(x, y); } };
  const lift = (v: number) => ({ onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture?.(e.pointerId); film.input.lift = v; }, onPointerUp: () => { film.input.lift = 0; }, onPointerCancel: () => { film.input.lift = 0; }, onLostPointerCapture: () => { film.input.lift = 0; }, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); film.input.lift = v; } }, onKeyUp: () => { film.input.lift = 0; }, onBlur: () => { film.input.lift = 0; } });
  const deliver = async (take: Take, name: string, files: File[]) => {
    if (busy || !files.length) return; setBusy("Preparando…");
    try { const made = await toEditor(name, files, setBusy, take.format === "vertical" ? "vertical" : "horizontal"); onNotice(txt("Listo: abre «{made}» en Vídeo, dentro de Agentia Code", { made })); }
    catch (e) { onNotice(e instanceof Error && e.message && e.message.length < 120 ? e.message : txt("No se ha podido enviar al editor")); } finally { setBusy(null); }
  };
  const turn = async () => { if (!(await girar(tumbado() ? "portrait" : "landscape"))) onNotice(txt("Quita el bloqueo de giro del móvil y túmbalo")); };
  const crew: MorphItem[] = [{ id: "agente", label: txt("La lleva un operador"), icon: Bot }, { id: "yo", label: txt("La llevo yo"), icon: Gamepad2 }, ...(coop.current?.joined ? [{ id: "companero", label: txt("La lleva mi compañero"), icon: Users }] : [])];
  const mount = (id: string) => { const made = film.add(id as RigKind); if (made) { setPicked(made.id); onNotice(`${made.name} montada`); } else onNotice(txt("Ya hay seis cámaras. Quita una para montar otra")); };
  const tab = rec || (sheet === "ajustes" && rig) ? "Cámara" : "Tomas";
  return (
    <div className="gr" data-rec={rec} data-sheet={sheet !== null || undefined}>
      {!rec && <button type="button" className="ws-exit" onClick={onExit}><LogOut size={18} />{txt("Salir")}</button>}
      <span className="gr-air" data-on={rec} role="status">{state.replay ? `${state.replay.own ? txt("Viendo la toma") : txt("Repite la toma")} ${clock(state.replay.t)}` : rec ? txt("Grabando {clock}", { clock: clock(state.recording!) }) : !state.look && !driving ? txt("Plató") : driving ? txt("Llevas {name}", { name: driving.name }) : air?.name ?? txt("Cámara del juego")}</span>

      <div ref={rail} className="gm-rail" role="toolbar" aria-label={txt("Cámaras de cine")}>
        {!state.replay?.own && !rec && <MorphingToolButton name={txt("Montar cámara")} items={RIGS} index={kindAt} onIndex={setKindAt} onUse={(x) => mount(x.id)} />}
        {rig && !state.replay?.own && <>
          <MorphingToolButton name={txt("Quién la lleva")} cycle items={crew} index={Math.max(0, crew.findIndex((x) => x.id === rig.op))} active={rig.op === "yo"} onIndex={(i) => film.edit(rig.id, { op: crew[i]!.id as Operator })} onUse={() => undefined} />
          {rig.op === "agente" && <MorphingToolButton name={txt("Movimiento")} cycle items={MOVES} index={Math.max(0, MOVES.findIndex((x) => x.id === rig.move))} active={rig.move !== "quieta"} onIndex={(i) => film.edit(rig.id, { move: MOVES[i]!.id as Move })} onUse={() => undefined} />}
          <MorphingToolButton name={txt("Lente")} cycle items={GLASS} index={LENSES.reduce((best, mm, i) => (Math.abs(mm - rig.lens) < Math.abs(LENSES[best]! - rig.lens) ? i : best), 0)} onIndex={(i) => film.edit(rig.id, { lens: LENSES[i]! })} onUse={() => undefined} />
        </>}
        {!rec && !state.replay && <MorphingToolButton name={txt("Formato")} cycle items={SHAPES} index={SHAPES.findIndex((x) => x.id === format)} onIndex={(i) => film.setFormat(SHAPES[i]!.id as Format)} onUse={() => undefined} />}
      </div>
      <div className="gm-corner">
        <button type="button" className="gm-violet" aria-label={sheet ? txt("Cerrar el panel") : txt("Abrir ajustes y tomas")} aria-expanded={sheet !== null} onClick={() => setSheet(sheet ? null : rec ? (rig ? "ajustes" : null) : takes.length || !rig ? "tomas" : "ajustes")}>{sheet ? <X size={24} /> : <PanelRightOpen size={24} />}</button>
        <button type="button" className="ws-tool" aria-label={txt("Hacer una foto")} onClick={() => void photo()}><Camera size={21} /></button>
        {state.rigs.length > 1 && <button type="button" className="ws-tool" aria-label={txt("Realizador automático")} aria-pressed={state.auto} onClick={() => { film.setAuto(!state.auto); onNotice(state.auto ? txt("Eliges tú la cámara") : txt("El realizador cambia de cámara solo")); }}><Sparkles size={21} /></button>}
        {!rec && !state.replay && state.rigs.length > 0 && <button type="button" className="ws-tool" aria-label={state.look ? txt("Ver el plató") : txt("Mirar por la cámara")} aria-pressed={!state.look} disabled={Boolean(driving)} onClick={() => film.setLook(!state.look)}>{state.look ? <Eye size={21} /> : <EyeOff size={21} />}</button>}
        {!rec && <button type="button" className="ws-tool" aria-label={txt("Girar el móvil")} onClick={() => void turn()}><Smartphone size={21} /></button>}
      </div>

      {!state.replay && <GameJoystick key={driving?.id ?? "actor"} onMove={move} />}
      <div className="gr-side">
        {driving ? <><button type="button" aria-label={txt("Subir la cámara")} {...lift(1)}><ArrowUp size={24} /></button><button type="button" aria-label={txt("Bajar la cámara")} {...lift(-1)}><ArrowDown size={24} /></button><button type="button" className="gr-word" onClick={() => film.drive(null)}>{txt("Soltar")}</button></>
          : !state.replay && <button type="button" aria-label={txt("Usar o saltar")} onClick={() => engine.use()}><Hand size={24} /></button>}
      </div>
      <div className="gr-cams" role="group" aria-label={txt("Cámaras")}>
        {!state.replay?.own && state.rigs.length > 0 && <><button type="button" className="ws-asset" aria-pressed={state.air === "juego"} onClick={() => film.cut("juego")}><span className="ws-nothumb"><Gamepad2 size={22} /></span><span>{txt("Juego")}</span></button>
        {state.rigs.map((r) => { const Icon = KIND_ICONS[r.kind]; return <button key={r.id} type="button" className="ws-asset" aria-pressed={state.air === r.id} aria-label={`${r.name}, ${KIND_NAMES[r.kind]}`} data-mine={state.driving === r.id} onClick={() => { film.cut(r.id); setPicked(r.id); }}><span className="ws-nothumb"><Icon size={22} /><i>{r.id.slice(3)}</i></span><span>{KIND_NAMES[r.kind]}</span></button>; })}</>}
        {!state.rigs.length && !state.replay && !rec && <p>{txt("Toca el primer botón para montar una cámara. Mantenlo o deslízalo para cambiar de tipo.")}</p>}
        {state.replay && !rec && <button type="button" className="gr-word" onClick={() => film.endReplay()}><X size={18} />{txt("Dejar de repetir")}</button>}
      </div>
      <button type="button" className="gr-rec" aria-label={rec ? txt("Corten") : txt("Acción")} onClick={() => void (rec ? stop() : action())}><span /></button>

      {sheet && <section className="gm-panel gr-sheet" aria-label={tab === "Cámara" && rig ? txt("Ajustes de {name}", { name: rig.name }) : txt("Tomas")}><header><h2>{tab === "Cámara" && rig ? `${rig.name} · ${KIND_NAMES[rig.kind]}` : txt("Tomas")}</h2><button type="button" onClick={() => setSheet(null)} aria-label={txt("Cerrar")}><X size={20} /></button></header>
        {rig && !rec && <Segments label={txt("Qué se ve")} options={["Cámara", "Tomas"] as const} value={tab} onChange={(v) => setSheet(v === "Cámara" ? "ajustes" : "tomas")} />}
        {tab === "Cámara" && rig && <>
          <h3>{txt("Quién la lleva")}</h3><div className="gm-row">{(["yo", "agente", ...(coop.current?.joined ? ["companero"] : [])] as Operator[]).map((o) => <button key={o} type="button" aria-pressed={rig.op === o} onClick={() => { film.edit(rig.id, { op: o }); if (o === "yo") setSheet(null); }}>{WHO[o]}</button>)}</div>
          {rig.op === "agente" && <><h3>{txt("Qué hace")}</h3><div className="gm-row">{(Object.keys(MOVE_NAMES) as Move[]).map((m) => <button key={m} type="button" aria-pressed={rig.move === m} onClick={() => film.edit(rig.id, { move: m })}>{MOVE_NAMES[m]}</button>)}</div></>}
          <h3>{txt("Lente")}</h3><div className="gm-row">{LENSES.map((l) => <button key={l} type="button" aria-pressed={Math.round(rig.lens) === l} onClick={() => film.edit(rig.id, { lens: l })}>{l}{" "}{txt("mm")}</button>)}</div>
          <h3>{txt("A quién mira")}</h3><div className="gm-row">{state.actors.slice(0, 8).map((a) => <button key={a.id} type="button" aria-pressed={rig.aim === a.id} onClick={() => film.edit(rig.id, { aim: a.id })}>{a.name}</button>)}{rig.kind !== "seguir" && <button type="button" aria-pressed={rig.aim === null} onClick={() => film.edit(rig.id, { aim: null })}>{txt("A nadie")}</button>}</div>
          {!rec && <button type="button" className="gm-soft" onClick={() => { film.remove(rig.id); setPicked(null); setSheet(null); }}>{txt("Quitar esta cámara")}</button>}</>}
        {tab === "Tomas" && !rec && <>
        <label className="gm-check"><input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} /><span>{txt("Grabar también mi voz")}</span></label>
        <form className="gr-order" onSubmit={(e) => { e.preventDefault(); if (order.trim() && !say(order)) onNotice(txt("No la entiendo. Prueba «grúa 2 sube» o «corta a la 1»")); setOrder(""); }}><input value={order} maxLength={80} aria-label={txt("Orden de rodaje")} placeholder={txt("Grúa 2 sube, corta a la 1…")} onChange={(e) => setOrder(e.target.value)} /><button type="button" aria-label={txt("Dar órdenes con la voz")} aria-pressed={listening} onClick={onMic}><Mic size={18} /></button></form>
        {!takes.length && <p className="gm-hint">{txt("Aún no hay tomas. Pulsa el botón rojo para grabar. Máximo")}{" "}{MAX_TAKE_SECONDS / 60}{" "}{txt("minutos por toma.")}</p>}
        <ul className="gr-takes">{takes.map((t) => <li key={t.id}><button type="button" className="gr-take" aria-expanded={opened === t.id} onClick={() => setOpened(opened === t.id ? null : t.id)}><b>{t.take.name}</b><small>{clock(t.take.seconds)} · {t.take.cuts.length} {t.take.cuts.length === 1 ? "plano" : "planos"}</small></button>
          {opened === t.id && <TakeView item={t} busy={busy} onNotice={onNotice} onDeliver={deliver} onReplay={(own) => { film.replay(t.take, own); setSheet(null); if (!own) onNotice(txt("Los actores repiten. Monta tus cámaras y pulsa el botón rojo")); }}
            onDrop={() => { void dropTake(t.id).then(() => { setTakes((all) => all.filter((x) => x.id !== t.id)); setOpened(null); }, () => onNotice(txt("No se ha podido borrar"))); }} />}</li>)}</ul></>}</section>}
    </div>
  );
}

function TakeView({ item, busy, onNotice, onDeliver, onReplay, onDrop }: { item: SavedTake; busy: string | null; onNotice: (t: string) => void; onDeliver: (take: Take, name: string, files: File[]) => Promise<void>; onReplay: (own: boolean) => void; onDrop: () => void }) {
  const { take, video } = item, url = useMemo(() => (video ? URL.createObjectURL(video) : null), [video]), [script, setScript] = useState(false), [sure, setSure] = useState(false), clips = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const ext = extensionOf(video?.type ?? ""), base = fileName(take.name);
  return <div className="gr-open">
    {url && <video src={url} controls playsInline preload="metadata" />}
    <div className="gm-row">
      {video && <button type="button" className="gm-main" disabled={busy !== null} onClick={() => void onDeliver(take, take.name, [new File([video], `${base}.${ext}`, { type: video.type })])}>{busy ?? txt("Llevar al editor")}</button>}
      <button type="button" onClick={() => onReplay(false)}>{txt("Repetir con otras cámaras")}</button>
      <button type="button" onClick={() => onReplay(true)}>{txt("Ver en el mundo")}</button>
      {video && <button type="button" onClick={() => void download(video, `${base}.${ext}`)}>{txt("Descargar")}</button>}
      <button type="button" aria-expanded={script} onClick={() => setScript(!script)}>{txt("Hacerla realista")}</button>
      <button type="button" onClick={() => (sure ? onDrop() : setSure(true))}>{sure ? txt("Sí, borrar") : txt("Borrar")}</button>
    </div>
    {script && <Script take={take} base={base} onNotice={onNotice} />}
    {script && <><h3>{txt("Cuando tengas los clips")}</h3><p className="gm-hint">{txt("Elígelos todos a la vez. Se montan por su número: 01, 02, 03…")}</p>
      <button type="button" className="gm-main" disabled={busy !== null} onClick={() => clips.current?.click()}>{busy ?? txt("Montar la película")}</button>
      <input ref={clips} type="file" accept="video/*" multiple hidden aria-label={txt("Clips generados")} onChange={(e) => { const files = inOrder([...(e.target.files ?? [])]); e.target.value = ""; if (files.length) void onDeliver(take, txt("Película · {name}", { name: take.name }), files); }} /></>}
  </div>;
}
function Script({ take, base, onNotice }: { take: Take; base: string; onNotice: (t: string) => void }) {
  const [maker, setMaker] = useState(MAKERS[0]!), [style, setStyle] = useState(txt("Cine realista, luz natural de atardecer, grano fino de película.")), clips = useMemo(() => clipsOf(take, maker, style), [take, maker, style]);
  const copy = (text: string, done: string) => void navigator.clipboard.writeText(text).then(() => onNotice(done), () => onNotice(txt("El navegador no deja copiar")));
  return <div className="gr-script">
    <label className="gm-field"><span>{txt("Duración de cada clip")}</span><select value={maker.id} onChange={(e) => setMaker(MAKERS.find((m) => m.id === e.target.value)!)}>{MAKERS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label className="gm-field"><span>{txt("Estilo")}</span><textarea rows={2} maxLength={300} value={style} onChange={(e) => setStyle(e.target.value)} /></label>
    <div className="gm-row"><button type="button" className="gm-main" onClick={() => copy(scriptOf(take, clips), txt("Guion copiado"))}>{txt("Copiar todo")}</button><button type="button" onClick={() => void download(new Blob([scriptOf(take, clips)], { type: "text/markdown" }), `${base}-guion.md`)}>{txt("Descargar guion")}</button></div>
    <ol>{clips.map((c) => <li key={c.n}><div><b>{c.file}</b><small>{c.seconds.toFixed(1).replace(".", ",")} s</small><button type="button" onClick={() => copy(c.prompt, txt("Clip {n} copiado", { n: c.n }))}>{txt("Copiar")}</button></div><p>{c.prompt}</p></li>)}</ol>
  </div>;
}
