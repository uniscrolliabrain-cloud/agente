// RODAJE_V1 - los mandos del plató dentro del juego: cámaras, quién las lleva, acción, tomas y paso al editor.
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type RefObject } from "react";
import { ArrowDown, ArrowUp, Camera, Clapperboard, Eye, EyeOff, Hand, Mic, Plus, Settings2, Sparkles, X } from "lucide-react";
import { GameJoystick } from "../PlayMode";
import type { CoopRoom } from "./coop";
import { newId } from "./doc";
import { Film, type FilmState } from "./film";
import type { BigEngine } from "./open-engine";
import { aspectOf, clipsOf, FORMATS, KIND_NAMES, LENSES, MAKERS, MAX_TAKE_SECONDS, MOVE_NAMES, orderOf, readStage, scriptOf, type Format, type Move, type Operator, type RigKind, type Take } from "./rodaje";
import { CanvasRecorder, download, dropTake, extensionOf, fileName, inOrder, keepTake, listTakes, MAX_TAKES, toEditor, type SavedTake } from "./rodaje-salida";
import type { GameAudio } from "./sound";

export interface StageHandle { /** Devuelve true si era una orden de rodaje. */ say(text: string): boolean; remote(id: string, data: unknown): void; drag(dx: number, dy: number): boolean; zoom(k: number): boolean }
interface Props { engine: BigEngine; audio: RefObject<GameAudio | null>; coop: RefObject<CoopRoom | null>; handle: MutableRefObject<StageHandle | null>; place: string; listening: boolean; onMic: () => void; onNotice: (t: string) => void; onExit: () => void }
const KINDS: [RigKind, string][] = [["fija", "Quieta, sobre tres patas"], ["grua", "Sube, baja y vuela por encima"], ["carril", "Se desliza de lado a lado"], ["seguir", "Va contigo a donde vayas"], ["mano", "Temblor leve, como un reportero"], ["dron", "Desde el aire"]];
const WHO: Record<Operator, string> = { yo: "Yo", agente: "Un operador", companero: "Mi compañero", nadie: "Nadie" };
const PIXELS = { alta: 1920, media: 1280, baja: 960 } as const;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function RodajePanel({ engine, audio, coop, handle, place, listening, onMic, onNotice, onExit }: Props) {
  const [state, setState] = useState<FilmState | null>(null), [sheet, setSheet] = useState<"montar" | "ajustes" | "tomas" | null>(null), [picked, setPicked] = useState<string | null>(null);
  const [takes, setTakes] = useState<SavedTake[]>([]), [opened, setOpened] = useState<string | null>(null), [busy, setBusy] = useState<string | null>(null), [voice, setVoice] = useState(false), [order, setOrder] = useState("");
  const recorder = useRef<CanvasRecorder | null>(null), closing = useRef(false), sound = useRef<{ stream: MediaStream; close(): void } | null>(null), mic = useRef<MediaStream | null>(null), placeRef = useRef(place), ending = useRef<() => void>(() => undefined);
  const notice = useRef(onNotice); notice.current = onNotice; placeRef.current = place;
  const film = useMemo(() => new Film(setState, () => ending.current()), []);

  useEffect(() => {
    engine.setFilm(film); engine.setFrame(aspectOf(film.format)); setState(film.state());
    void listTakes().then(setTakes).catch(() => undefined);
    const send = window.setInterval(() => { const out = coop.current?.joined ? film.outbox(Date.now()) : null; if (out) coop.current?.sendStage(out); }, 120);
    return () => { window.clearInterval(send); void recorder.current?.stop(); recorder.current = null; sound.current?.close(); for (const t of mic.current?.getTracks() ?? []) t.stop(); engine.setFilm(null); };
  }, [engine, film, coop]);
  const format = state?.format ?? "vertical";
  useEffect(() => { if (!recorder.current) engine.setFrame(aspectOf(format)); }, [engine, format]);

  const store = useCallback(async (item: SavedTake) => {
    setTakes((all) => [item, ...all].slice(0, MAX_TAKES));
    try { await keepTake(item); for (const old of (await listTakes()).slice(MAX_TAKES)) await dropTake(old.id); notice.current(`${item.take.name} guardada en este móvil`); }
    catch { notice.current("La toma no cabe en este móvil. Descárgala antes de salir."); }
  }, []);
  const stop = useCallback(async () => {
    if (closing.current || !film.recording) return; closing.current = true;
    const take = film.stop(), running = recorder.current;
    try {
      const video = await running?.stop() ?? null; film.endReplay();
      if (take) { await store({ id: take.id, at: take.at, take, video }); setOpened(take.id); setSheet("tomas"); } else notice.current("La toma era demasiado corta");
    } finally { recorder.current = null; sound.current?.close(); sound.current = null; for (const t of mic.current?.getTracks() ?? []) t.stop(); mic.current = null; engine.setFrame(aspectOf(film.format)); closing.current = false; }
  }, [engine, film, store]);
  ending.current = () => void stop();
  const action = useCallback(async () => {
    if (closing.current || film.recording) return; closing.current = true; setSheet(null);
    try {
      if (voice) { try { mic.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch { notice.current("Sin permiso de micrófono: se graba sin tu voz"); } }
      await audio.current?.unlock(); sound.current = audio.current?.tap(mic.current) ?? null;
      engine.setFrame(aspectOf(film.format), PIXELS[engine.quality]);
      const next = new CanvasRecorder(); next.start(engine.canvas, sound.current?.stream ?? null); recorder.current = next;
      const at = Date.now(); film.start({ id: newId(), name: `Toma del ${new Date(at).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`, at, place: placeRef.current });
    } catch (e) { recorder.current = null; sound.current?.close(); sound.current = null; for (const t of mic.current?.getTracks() ?? []) t.stop(); mic.current = null; engine.setFrame(aspectOf(film.format)); notice.current(e instanceof Error ? e.message : "No se ha podido grabar"); }
    finally { closing.current = false; }
  }, [audio, engine, film, voice]);
  const photo = useCallback(async () => { const blob = await engine.photo(); if (!blob) { notice.current("No ha salido la foto"); return; } await download(blob, `agntia-world-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.jpg`); notice.current("Foto guardada en Descargas"); }, [engine]);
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
    try { const made = await toEditor(name, files, setBusy, take.format === "vertical" ? "vertical" : "horizontal"); onNotice(`Listo: abre «${made}» en Vídeo, dentro de Agentia Code`); }
    catch (e) { onNotice(e instanceof Error && e.message && e.message.length < 120 ? e.message : "No se ha podido enviar al editor"); } finally { setBusy(null); }
  };
  return (
    <div className="gr" data-rec={rec}>
      <div className="gr-top">
        {!rec && <button type="button" className="gr-chip" onClick={onExit}><X size={17} />Salir</button>}
        <span className="gr-air" data-on={rec} role="status">{state.replay ? `${state.replay.own ? "Viendo la toma" : "Repite la toma"} ${clock(state.replay.t)}` : rec ? `Grabando ${clock(state.recording!)}` : !state.look && !driving ? "Plató" : driving ? `Llevas ${driving.name}` : air?.name ?? "Cámara del juego"}</span>
        {!rec && !state.replay && <button type="button" className="gr-chip" onClick={() => film.setFormat((Object.keys(FORMATS) as Format[])[(Object.keys(FORMATS).indexOf(format) + 1) % 3]!)} aria-label="Cambiar formato">{FORMATS[format].name}</button>}
        {!rec && !state.replay && <button type="button" className="gr-chip" aria-label={state.look ? "Ver el plató" : "Mirar por la cámara"} disabled={Boolean(driving)} onClick={() => film.setLook(!state.look)}>{state.look ? <Eye size={18} /> : <EyeOff size={18} />}</button>}
      </div>

      {!state.replay && <GameJoystick key={driving?.id ?? "actor"} onMove={move} />}
      <div className="gr-side">
        {driving ? <><button type="button" aria-label="Subir la cámara" {...lift(1)}><ArrowUp size={24} /></button><button type="button" aria-label="Bajar la cámara" {...lift(-1)}><ArrowDown size={24} /></button><button type="button" className="gr-word" onClick={() => film.drive(null)}>Soltar</button></>
          : !state.replay && <button type="button" aria-label="Usar o saltar" onClick={() => engine.use()}><Hand size={24} /></button>}
      </div>

      <div className="gr-bar">
        <div className="gr-cams" role="group" aria-label="Cámaras">
          {!state.replay?.own && <><button type="button" aria-pressed={state.air === "juego"} onClick={() => film.cut("juego")}>Juego</button>
          {state.rigs.map((r) => <button key={r.id} type="button" aria-pressed={state.air === r.id} aria-label={`${r.name}, ${KIND_NAMES[r.kind]}`} data-mine={state.driving === r.id} onClick={() => { film.cut(r.id); setPicked(r.id); }}><b>{r.id.slice(3)}</b>{KIND_NAMES[r.kind]}</button>)}
          {!rec && state.rigs.length < 6 && <button type="button" aria-label="Montar otra cámara" onClick={() => setSheet("montar")}><Plus size={18} /></button>}</>}
        </div>
        <div className="gr-main">
          <button type="button" aria-label="Ajustes de la cámara" disabled={!rig || Boolean(state.replay?.own)} onClick={() => setSheet(sheet === "ajustes" ? null : "ajustes")}><Settings2 size={21} /></button>
          <button type="button" aria-label="Hacer una foto" onClick={() => void photo()}><Camera size={21} /></button>
          <button type="button" className="gr-rec" aria-label={rec ? "Corten" : "Acción"} onClick={() => void (rec ? stop() : action())}><span /></button>
          <button type="button" aria-label="Realizador automático" aria-pressed={state.auto} disabled={state.rigs.length < 2} onClick={() => { film.setAuto(!state.auto); onNotice(state.auto ? "Eliges tú la cámara" : "El realizador cambia de cámara solo"); }}><Sparkles size={21} /></button>
          {state.replay && !rec ? <button type="button" aria-label="Dejar de repetir" onClick={() => film.endReplay()}><X size={21} /></button> : <button type="button" aria-label={`Tomas (${takes.length})`} disabled={rec} onClick={() => setSheet(sheet === "tomas" ? null : "tomas")}><Clapperboard size={21} /></button>}
        </div>
      </div>

      {sheet === "montar" && <section className="gm-panel gr-sheet" aria-label="Montar una cámara"><header><h2>Montar una cámara</h2><button type="button" onClick={() => setSheet(null)} aria-label="Cerrar">✕</button></header>
        <div className="gr-kinds">{KINDS.map(([k, text]) => <button key={k} type="button" onClick={() => { const r = film.add(k); if (r) { setPicked(r.id); setSheet("ajustes"); } }}><b>{KIND_NAMES[k]}</b><small>{text}</small></button>)}</div></section>}

      {sheet === "ajustes" && rig && <section className="gm-panel gr-sheet" aria-label={`Ajustes de ${rig.name}`}><header><h2>{rig.name} · {KIND_NAMES[rig.kind]}</h2><button type="button" onClick={() => setSheet(null)} aria-label="Cerrar">✕</button></header>
        <h3>Quién la lleva</h3><div className="gm-row">{(["yo", "agente", ...(coop.current?.joined ? ["companero"] : [])] as Operator[]).map((o) => <button key={o} type="button" aria-pressed={rig.op === o} onClick={() => { film.edit(rig.id, { op: o }); if (o === "yo") setSheet(null); }}>{WHO[o]}</button>)}</div>
        {rig.op === "agente" && <><h3>Qué hace</h3><div className="gm-row">{(Object.keys(MOVE_NAMES) as Move[]).map((m) => <button key={m} type="button" aria-pressed={rig.move === m} onClick={() => film.edit(rig.id, { move: m })}>{MOVE_NAMES[m]}</button>)}</div></>}
        <h3>Lente</h3><div className="gm-row">{LENSES.map((l) => <button key={l} type="button" aria-pressed={Math.round(rig.lens) === l} onClick={() => film.edit(rig.id, { lens: l })}>{l} mm</button>)}</div>
        <h3>A quién mira</h3><div className="gm-row">{state.actors.slice(0, 8).map((a) => <button key={a.id} type="button" aria-pressed={rig.aim === a.id} onClick={() => film.edit(rig.id, { aim: a.id })}>{a.name}</button>)}{rig.kind !== "seguir" && <button type="button" aria-pressed={rig.aim === null} onClick={() => film.edit(rig.id, { aim: null })}>A nadie</button>}</div>
        {!rec && <button type="button" className="gm-soft" onClick={() => { film.remove(rig.id); setPicked(null); setSheet(null); }}>Quitar esta cámara</button>}</section>}

      {sheet === "tomas" && !rec && <section className="gm-panel gr-sheet" aria-label="Tomas"><header><h2>Tomas</h2><button type="button" onClick={() => setSheet(null)} aria-label="Cerrar">✕</button></header>
        <label className="gm-check"><input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} /><span>Grabar también mi voz</span></label>
        <form className="gr-order" onSubmit={(e) => { e.preventDefault(); if (order.trim() && !say(order)) onNotice("No la entiendo. Prueba «grúa 2 sube» o «corta a la 1»"); setOrder(""); }}><input value={order} maxLength={80} aria-label="Orden de rodaje" placeholder="Grúa 2 sube, corta a la 1…" onChange={(e) => setOrder(e.target.value)} /><button type="button" aria-label="Dar órdenes con la voz" aria-pressed={listening} onClick={onMic}><Mic size={18} /></button></form>
        {!takes.length && <p className="gm-hint">Aún no hay tomas. Pulsa el botón rojo para grabar. Máximo {MAX_TAKE_SECONDS / 60} minutos por toma.</p>}
        <ul className="gr-takes">{takes.map((t) => <li key={t.id}><button type="button" className="gr-take" aria-expanded={opened === t.id} onClick={() => setOpened(opened === t.id ? null : t.id)}><b>{t.take.name}</b><small>{clock(t.take.seconds)} · {t.take.cuts.length} {t.take.cuts.length === 1 ? "plano" : "planos"}</small></button>
          {opened === t.id && <TakeView item={t} busy={busy} onNotice={onNotice} onDeliver={deliver} onReplay={(own) => { film.replay(t.take, own); setSheet(null); if (!own) onNotice("Los actores repiten. Monta tus cámaras y pulsa el botón rojo"); }}
            onDrop={() => { void dropTake(t.id).then(() => { setTakes((all) => all.filter((x) => x.id !== t.id)); setOpened(null); }, () => onNotice("No se ha podido borrar")); }} />}</li>)}</ul></section>}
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
      {video && <button type="button" className="gm-main" disabled={busy !== null} onClick={() => void onDeliver(take, take.name, [new File([video], `${base}.${ext}`, { type: video.type })])}>{busy ?? "Llevar al editor"}</button>}
      <button type="button" onClick={() => onReplay(false)}>Repetir con otras cámaras</button>
      <button type="button" onClick={() => onReplay(true)}>Ver en el mundo</button>
      {video && <button type="button" onClick={() => void download(video, `${base}.${ext}`)}>Descargar</button>}
      <button type="button" aria-expanded={script} onClick={() => setScript(!script)}>Hacerla realista</button>
      <button type="button" onClick={() => (sure ? onDrop() : setSure(true))}>{sure ? "Sí, borrar" : "Borrar"}</button>
    </div>
    {script && <Script take={take} base={base} onNotice={onNotice} />}
    {script && <><h3>Cuando tengas los clips</h3><p className="gm-hint">Elígelos todos a la vez. Se montan por su número: 01, 02, 03…</p>
      <button type="button" className="gm-main" disabled={busy !== null} onClick={() => clips.current?.click()}>{busy ?? "Montar la película"}</button>
      <input ref={clips} type="file" accept="video/*" multiple hidden aria-label="Clips generados" onChange={(e) => { const files = inOrder([...(e.target.files ?? [])]); e.target.value = ""; if (files.length) void onDeliver(take, `Película · ${take.name}`, files); }} /></>}
  </div>;
}
function Script({ take, base, onNotice }: { take: Take; base: string; onNotice: (t: string) => void }) {
  const [maker, setMaker] = useState(MAKERS[0]!), [style, setStyle] = useState("Cine realista, luz natural de atardecer, grano fino de película."), clips = useMemo(() => clipsOf(take, maker, style), [take, maker, style]);
  const copy = (text: string, done: string) => void navigator.clipboard.writeText(text).then(() => onNotice(done), () => onNotice("El navegador no deja copiar"));
  return <div className="gr-script">
    <label className="gm-field"><span>Duración de cada clip</span><select value={maker.id} onChange={(e) => setMaker(MAKERS.find((m) => m.id === e.target.value)!)}>{MAKERS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label className="gm-field"><span>Estilo</span><textarea rows={2} maxLength={300} value={style} onChange={(e) => setStyle(e.target.value)} /></label>
    <div className="gm-row"><button type="button" className="gm-main" onClick={() => copy(scriptOf(take, clips), "Guion copiado")}>Copiar todo</button><button type="button" onClick={() => void download(new Blob([scriptOf(take, clips)], { type: "text/markdown" }), `${base}-guion.md`)}>Descargar guion</button></div>
    <ol>{clips.map((c) => <li key={c.n}><div><b>{c.file}</b><small>{c.seconds.toFixed(1).replace(".", ",")} s</small><button type="button" onClick={() => copy(c.prompt, `Clip ${c.n} copiado`)}>Copiar</button></div><p>{c.prompt}</p></li>)}</ol>
  </div>;
}
