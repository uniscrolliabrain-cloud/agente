// CODE_VIDEO_V1 - reproductor instantaneo: dos <video> con las copias ligeras se alternan sobre un unico reloj,
// con los mismos efectos, titulos y subtitulos que pondra el motor al exportar, y una linea de tiempo que se edita con el dedo.
import { txt } from "../../../i18n";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
import { AudioLines, Contrast, Film, Gauge, LoaderCircle, Minus, Music, Pause, Play, Plus, Scissors, Subtitles, SunDim, Trash2, Type, ZoomIn } from "lucide-react";
import { captionEmoji, clock, cutsLength, cutStarts, mediaUrl, waveBytes, type VideoCut, type VideoOverlay, type VideoPlan, type VideoProject } from "../adapters/CodeVideo";
import { changeCut, changeOverlay, changeSubtitle, clamp, cutAt, FONT_RATIO, lookAt, moveCut, newOverlay, overlayOpacity, removeCut, round, splitAt, trimEdge, type ReplayFrame } from "../adapters/video-edit";
import { projectSubtitles, segmentLength, toSource } from "../adapters/video-timing";

export type Selection = { type: "cut"; index: number; sheet?: "speed" | "zoom" | "color" | "fade" | "transition" } | { type: "sub"; id: string } | { type: "overlay"; id: string } | null;
const DEFAULT_STYLE = { template: "clean" as const, color: "#ffffff", size: 44, position: "bottom" as const, emoji: false };
const SWATCHES = ["#ffffff", "#ffd166", "#ff7a9c", "#7ee0c3", "#a77cf5", "#111111"];
const VIDEO_LANE = 46;

export function Swatches({ value, disabled, onPick }: { value: string; disabled: boolean; onPick: (color: string) => void }) {
  return <>{SWATCHES.map((color) => <button key={color} type="button" className="agvid-swatch" aria-label={txt("Color {color}", { color })} aria-pressed={value.toLowerCase() === color} disabled={disabled} style={{ "--swatch": color } as CSSProperties} onClick={() => onPick(color)}/>)}</>;
}
export function Slider({ label, value, min, max, step, disabled, onDraft, onSave }: { label: string; value: number; min: number; max: number; step: number; disabled: boolean; onDraft: (value: number) => void; onSave: () => void }) {
  return <label className="agvid-slider"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} disabled={disabled}
    onChange={(event) => onDraft(Number(event.target.value))} onPointerUp={onSave} onKeyUp={onSave}/></label>;
}

export interface VideoPlayerProps {
  project: VideoProject; canEdit: boolean; mediaReady: boolean; frame: ReplayFrame | null; time: MutableRefObject<number>;
  selection: Selection; onSelect: (selection: Selection) => void;
  /** Peticion de salto: al cambiar `seq`, el cabezal va a `at` (pestaña Texto). */
  jump?: { at: number; seq: number } | null;
  /** Cambio a medias (dedo todavia en la pantalla): se ve ya, no se guarda. */
  onDraft: (plan: VideoPlan) => void; onSave: (plan: VideoPlan) => void; onError: (message: string) => void;
}
export default function VideoPlayer({ project, canEdit, mediaReady, frame, time, selection, onSelect, jump, onDraft, onSave, onError }: VideoPlayerProps) {
  const { plan, settings = {} } = project, cuts = plan.segments, overlays = plan.overlays ?? [];
  const starts = useMemo(() => cutStarts(cuts), [cuts]), total = useMemo(() => cutsLength(cuts), [cuts]);
  const cues = useMemo(() => projectSubtitles(plan, plan.subtitles ?? []), [plan]);
  const style = settings.caption_style ?? DEFAULT_STYLE, shownCues = settings.subtitles !== "off";
  const asset = (id: string | null | undefined) => project.assets.find((item) => item.id === id);
  const first = cuts.map((cut) => asset(cut.asset_id)).find((item) => item?.has_video);
  const vertical = settings.format === "vertical" || (settings.format === "auto" && (first?.height ?? 0) > (first?.width ?? 0));
  const music = asset(settings.music?.asset_id);
  const proxies = project.assets.map((item) => `${item.id}:${item.prepared?.proxy ?? "pending"}`).join();

  const videos = useRef<(HTMLVideoElement | null)[]>([null, null]), voice = useRef<HTMLAudioElement>(null), song = useRef<HTMLAudioElement>(null);
  const veil = useRef<HTMLDivElement>(null), caption = useRef<HTMLDivElement>(null), titles = useRef(new Map<string, HTMLElement>());
  const head = useRef<HTMLDivElement>(null), label = useRef<HTMLSpanElement>(null), scroller = useRef<HTMLDivElement>(null), wave = useRef<HTMLCanvasElement>(null), area = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false), [waiting, setWaiting] = useState<"" | "pending" | "error">(""), [retry, setRetry] = useState(0);
  const [box, setBox] = useState({ width: 160, height: 90 }), [view, setView] = useState({ left: 0, width: 320 }), [zoom, setZoom] = useState(1);
  const [frozen, setFrozen] = useState<number | null>(null), [reorder, setReorder] = useState<{ from: number; to: number } | null>(null);
  const [waves, setWaves] = useState<Record<string, Uint8Array>>({});
  const pxs = frozen ?? Math.max(0.5, (view.width - 8) / Math.max(0.5, total)) * zoom;
  /** Reloj: corte y <video> activos. Se mueve fuera de React para no repintar todo en cada fotograma. */
  const run = useRef({ playing: false, slot: 0, index: 0, url: ["", ""], raf: 0, cue: "" });
  const now = useRef({ plan, cuts, starts, total, cues, overlays, style, shownCues, pxs, project, music, mediaReady });
  now.current = { plan, cuts, starts, total, cues, overlays, style, shownCues, pxs, project, music, mediaReady };

  const paint = useCallback((at: number) => {
    const { cuts, starts, total, cues, overlays, style, shownCues, pxs } = now.current, state = run.current;
    time.current = at = clamp(at, 0, total);
    if (head.current) head.current.style.transform = `translateX(${at * pxs}px)`;
    if (label.current) label.current.textContent = `${clock(at)} / ${clock(total)}`;
    const cut = cuts[state.index], el = videos.current[state.slot];
    if (cut && el) {
      const look = lookAt(cut, at - starts[state.index]!);
      el.style.transform = look.transform; el.style.transformOrigin = look.origin; el.style.filter = look.filter;
      if (veil.current) { veil.current.style.opacity = String(look.veil); veil.current.style.background = look.veilColor; }
    }
    for (const item of overlays) { const node = titles.current.get(item.id); if (node) node.style.opacity = String(overlayOpacity(item, at)); }
    const cue = shownCues ? cues.find((item) => at >= item.start && at < item.end) : undefined, box = caption.current;
    const sung = cue && style.template === "word" ? cue.words.filter((word) => at >= word.start).length : 0;
    const emoji = cue ? captionEmoji(cue.text, style.emoji) : "";
    const key = cue ? `${cue.id}:${cue.start}:${sung}:${cue.text}:${style.template}:${emoji}` : "";
    if (box && key !== state.cue) {
      state.cue = key;
      box.replaceChildren(...(!cue ? [] : [...(style.template === "word" && cue.words.length ? cue.words.flatMap((word, index) => {
        const node = document.createElement("span");
        node.textContent = word.text; node.dataset.sung = String(index < sung);
        return [node, " "];
      }) : [cue.text]), ...(emoji ? [" " + emoji] : [])]));
      box.hidden = !cue;
    }
  }, [time]);

  const urlOf = (cut: VideoCut | undefined) => {
    const { project, mediaReady } = now.current, item = project.assets.find((value) => value.id === cut?.asset_id);
    return cut && mediaReady && item?.prepared?.proxy === "ready" ? mediaUrl(project.id, cut.asset_id, "proxy") ?? "" : "";
  };
  /** Deja un <video> colocado en `offset` segundos del corte. Sin copia lista no pide nada: ya se intentara cuando este. */
  const place = useCallback((slot: number, cut: VideoCut | undefined, offset: number, play: boolean) => {
    const el = videos.current[slot], url = urlOf(cut);
    if (!el) return;
    if (!cut || !url) { el.pause(); return; }
    const begin = () => {
      const target = clamp(cut.start + offset * (cut.speed || 1), cut.start, cut.end - 0.02);
      el.playbackRate = cut.speed || 1; el.muted = Boolean(cut.audio_id);
      if (Math.abs(el.currentTime - target) > 0.01) el.currentTime = target;
      if (play && run.current.playing) void el.play().catch(() => undefined);
    };
    el.onloadedmetadata = null;
    if (run.current.url[slot] !== url) { run.current.url[slot] = url; el.onloadedmetadata = begin; el.src = url; el.load(); }
    else if (el.readyState < 1) el.onloadedmetadata = begin;
    else begin();
  }, []);
  const sounds = useCallback((at: number, play: boolean) => {
    const { cuts, starts, project, music, mediaReady } = now.current, cut = cuts[run.current.index];
    const put = (el: HTMLAudioElement | null, id: string | null | undefined, second: number, volume: number, rate = 1) => {
      const ready = mediaReady && project.assets.find((item) => item.id === id)?.prepared?.proxy === "ready", url = id && ready ? mediaUrl(project.id, id, "proxy") : null;
      if (!el) return;
      if (!url) { el.pause(); return; }
      if (el.dataset.url !== url) { el.dataset.url = url; el.src = url; }
      el.volume = volume; el.playbackRate = rate; el.currentTime = second;
      if (play) void el.play().catch(() => undefined); else el.pause();
    };
    const speed = cut?.speed || 1;
    put(voice.current, cut?.audio_id, cut ? (cut.audio_start ?? cut.start) + (at - starts[run.current.index]!) * speed : 0, 1, speed);
    const setup = project.settings?.music, from = (setup?.start ?? 0) + at, over = music && setup?.loop === false && from >= music.duration;
    put(song.current, over ? null : music?.id, music ? from % music.duration : 0, clamp(setup?.volume ?? 0.15, 0, 1));
  }, []);
  const show = (slot: number) => videos.current.forEach((el, index) => { if (el) el.style.visibility = index === slot ? "visible" : "hidden"; });

  const seek = useCallback((target: number) => {
    const { cuts, starts, total, project } = now.current, state = run.current;
    const at = clamp(target, 0, Math.max(0, total - 0.02)), index = cutAt(cuts, starts, at), cut = cuts[index];
    if (!cut) return;
    // Si uno de los dos ya tiene ese archivo, se usa ese: buscar dentro es mucho mas rapido que cargar.
    const url = urlOf(cut);
    if (url && state.url[state.slot] !== url && state.url[1 - state.slot] === url) state.slot = 1 - state.slot;
    state.index = index;
    const prepared = project.assets.find((item) => item.id === cut.asset_id)?.prepared?.proxy;
    setWaiting(url ? "" : prepared === "error" ? "error" : "pending");
    show(state.slot);
    place(state.slot, cut, at - starts[index]!, true);
    place(1 - state.slot, cuts[index + 1], 0, false);
    videos.current[1 - state.slot]?.pause();
    sounds(at, state.playing);
    paint(at);
  }, [paint, place, sounds]);

  const pause = useCallback(() => {
    run.current.playing = false; setPlaying(false); cancelAnimationFrame(run.current.raf);
    videos.current.forEach((el) => el?.pause()); voice.current?.pause(); song.current?.pause();
  }, []);
  const tick = useCallback(() => {
    const state = run.current;
    if (!state.playing) return;
    const { cuts, starts, total } = now.current, cut = cuts[state.index], el = videos.current[state.slot];
    if (!cut || !el) { pause(); return; }
    if (el.readyState >= 2 && !el.seeking) {
      if (el.currentTime >= cut.end - 0.02 || el.ended) {
        const next = cuts[state.index + 1];
        if (!next) { pause(); paint(total); return; }
        // Dos cortes seguidos del mismo archivo (al partir) no necesitan cambiar de <video>.
        const flows = next.asset_id === cut.asset_id && Math.abs(next.start - cut.end) < 0.03 && !next.audio_id && !cut.audio_id && !el.ended;
        state.index += 1;
        if (flows) el.playbackRate = next.speed || 1;
        else {
          el.pause(); state.slot = 1 - state.slot;
          place(state.slot, next, 0, true); show(state.slot);
          if (cut.audio_id || next.audio_id) sounds(starts[state.index]!, true);
          // Transicion hacia este corte: el mismo tipo que exporta el motor, en el reproductor.
          const move = next.transition;
          if (move) {
            const ms = Math.max(100, move.seconds * 1000);
            const steps = move.type === "slide" ? [{ transform: "translateX(18%)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }]
              : move.type === "zoom" ? [{ transform: "scale(1.14)", opacity: 0.35 }, { transform: "scale(1)", opacity: 1 }]
              : [{ opacity: 0 }, { opacity: 1 }];
            videos.current[state.slot]?.animate(steps, { duration: ms, easing: "ease-out" });
          }
        }
        place(1 - state.slot, cuts[state.index + 1], 0, false);
        if (!urlOf(next)) { const at = starts[state.index]!; pause(); seek(at); return; }
        paint(starts[state.index]!);
      } else paint(starts[state.index]! + (el.currentTime - cut.start) / (cut.speed || 1));
      const view = scroller.current, x = time.current * now.current.pxs;
      if (view && view.scrollWidth > view.clientWidth + 2) view.scrollLeft = x - view.clientWidth / 2;
    }
    state.raf = requestAnimationFrame(tick);
  }, [paint, pause, place, seek, sounds, time]);
  const toggle = () => {
    const state = run.current;
    if (state.playing) { pause(); return; }
    if (waiting) return;
    state.playing = true; setPlaying(true);
    seek(time.current >= total - 0.05 ? 0 : time.current);
    videos.current[state.slot]?.play().catch((cause: DOMException) => { if (cause.name === "NotAllowedError") { pause(); onError(txt("El navegador no ha dejado reproducir. Toca otra vez.")); } });
    state.raf = requestAnimationFrame(tick);
  };
  const seekTo = (at: number) => { pause(); seek(at); };
  useEffect(() => { if (jump) seekTo(jump.at); }, [jump?.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  // Montaje nuevo, copia lista o sesion renovada: se recoloca sin perder el punto.
  const shape = useMemo(() => JSON.stringify(cuts.map((cut) => [cut.asset_id, cut.start, cut.end, cut.speed, cut.audio_id, cut.audio_start])), [cuts]);
  useEffect(() => { if (frame) return; if (run.current.playing) cancelAnimationFrame(run.current.raf); seek(time.current); if (run.current.playing) run.current.raf = requestAnimationFrame(tick); },
    [shape, proxies, mediaReady, retry, project.id, Boolean(frame), settings.music?.asset_id, seek, tick, time]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { run.current.cue = "-"; paint(time.current); }, [project, pxs, paint, time]);
  useEffect(() => { if (frame) { pause(); seek(frame.from); const view = scroller.current; if (view) view.scrollLeft = frame.from * now.current.pxs - view.clientWidth / 2; } }, [frame, pause, seek]);
  // Al acabar la repeticion, al principio: asi Reproducir enseña el resultado entero.
  const replaying = useRef(false);
  useEffect(() => { if (replaying.current && !frame) { if (scroller.current) scroller.current.scrollLeft = 0; seek(0); } replaying.current = Boolean(frame); }, [frame, seek]);
  useEffect(() => () => { run.current.playing = false; cancelAnimationFrame(run.current.raf); }, []);
  const broken = (slot: number) => { if (run.current.url[slot]) { run.current.url[slot] = ""; window.setTimeout(() => setRetry((value) => value + 1), 2000); } };

  // El video ocupa lo que dejan libre la linea de tiempo y los botones, sin deformarse.
  useLayoutEffect(() => {
    const stage = area.current, line = scroller.current;
    if (!stage || !line) return;
    const fit = () => {
      const ratio = vertical ? 9 / 16 : 16 / 9, height = Math.min(stage.clientHeight, stage.clientWidth / ratio);
      setBox({ width: Math.round(height * ratio), height: Math.round(height) });
      setView({ left: line.scrollLeft, width: line.clientWidth });
    };
    fit();
    const watch = new ResizeObserver(fit); watch.observe(stage); watch.observe(line);
    return () => watch.disconnect();
  }, [vertical]);

  // Onda: solo los archivos que suenan, y solo cuando estan listos.
  useEffect(() => {
    if (!mediaReady) return;
    let gone = false;
    for (const id of new Set(cuts.map((cut) => cut.audio_id ?? cut.asset_id))) {
      if (waves[id] || asset(id)?.prepared?.wave !== "ready") continue;
      void waveBytes(project.id, id).then((bytes) => { if (bytes && !gone) setWaves((previous) => ({ ...previous, [id]: bytes })); });
    }
    return () => { gone = true; };
  }, [cuts, mediaReady, project.id, project.assets, waves]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const canvas = wave.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const height = 22, dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(view.width * dpr); canvas.height = height * dpr;
    ctx.scale(dpr, dpr); ctx.fillStyle = "#b89af0";
    cuts.forEach((cut, index) => {
      const bytes = waves[cut.audio_id ?? cut.asset_id], x0 = starts[index]! * pxs - view.left, x1 = x0 + segmentLength(cut) * pxs;
      if (!bytes?.length || x1 < 0 || x0 > view.width) return;
      const base = cut.audio_id ? cut.audio_start ?? cut.start : cut.start, rate = 50 * (cut.speed || 1) / pxs;
      for (let x = Math.max(0, Math.ceil(x0)); x < Math.min(view.width, x1 - 1); x += 2) {
        const from = Math.floor(base * 50 + (x - x0) * rate), to = Math.max(from + 1, Math.floor(from + 2 * rate));
        let peak = 0;
        for (let i = from; i < to && i < bytes.length; i++) peak = Math.max(peak, bytes[i]!);
        const tall = Math.max(1, peak / 255 * height);
        ctx.fillRect(x, (height - tall) / 2, 1.4, tall);
      }
    });
  }, [cuts, starts, view, pxs, waves]);

  // Gestos de la linea de tiempo. Con un dedo se desplaza; al mantener pulsado un corte, se mueve de sitio.
  const base = useRef(plan), draft = useRef<VideoPlan | null>(null), holding = useRef(false);
  useEffect(() => {
    const line = scroller.current;
    if (!line) return;
    const hold = (event: TouchEvent) => { if (holding.current && event.cancelable) event.preventDefault(); };
    line.addEventListener("touchmove", hold, { passive: false });
    return () => line.removeEventListener("touchmove", hold);
  }, []);
  const timeAt = (clientX: number) => { const line = scroller.current!; return clamp((clientX - line.getBoundingClientRect().left + line.scrollLeft) / pxs, 0, total); };
  const change = (next: VideoPlan) => { draft.current = next; onDraft(next); };
  const save = () => { if (draft.current) onSave(draft.current); draft.current = null; };
  /** Arrastre generico: sigue al dedo hasta soltar. */
  const drag = (event: ReactPointerEvent, move: (dx: number, dy: number, event: PointerEvent) => void, end: () => void) => {
    event.preventDefault(); event.stopPropagation();
    const target = event.currentTarget as HTMLElement, x = event.clientX, y = event.clientY;
    target.setPointerCapture(event.pointerId);
    const onMove = (next: PointerEvent) => move(next.clientX - x, next.clientY - y, next);
    const stop = () => { target.removeEventListener("pointermove", onMove); target.removeEventListener("pointerup", stop); target.removeEventListener("pointercancel", stop); end(); };
    target.addEventListener("pointermove", onMove); target.addEventListener("pointerup", stop); target.addEventListener("pointercancel", stop);
  };
  const dragEdge = (event: ReactPointerEvent, index: number, edge: "left" | "right") => {
    if (!canEdit) return;
    pause(); base.current = plan; setFrozen(pxs);
    const limit = asset(cuts[index]!.asset_id)?.duration ?? cuts[index]!.end;
    drag(event, (dx) => { change(trimEdge(base.current, index, edge, dx / pxs, limit)); time.current = edge === "left" ? starts[index]! : starts[index]! + Math.max(0, segmentLength(draft.current!.segments[index]!) - 0.05); }, () => { setFrozen(null); save(); });
  };
  const press = useRef<{ x: number; y: number; timer: number } | null>(null);
  const cutDown = (event: ReactPointerEvent, index: number) => {
    const target = event.currentTarget as HTMLElement, pointer = event.pointerId;
    press.current = { x: event.clientX, y: event.clientY, timer: canEdit && cuts.length > 1 ? window.setTimeout(() => { holding.current = true; target.setPointerCapture(pointer); navigator.vibrate?.(15); pause(); setReorder({ from: index, to: index }); }, 450) : 0 };
  };
  const cutMove = (event: ReactPointerEvent) => {
    if (reorder) { const to = cutAt(cuts, starts, timeAt(event.clientX)); if (to !== reorder.to) setReorder({ ...reorder, to }); return; }
    if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 8) { window.clearTimeout(press.current.timer); press.current = null; }
  };
  const cutUp = (index: number, cancelled: boolean, clientX = 0) => {
    const tapped = press.current && !reorder && !cancelled;
    window.clearTimeout(press.current?.timer); press.current = null; holding.current = false;
    if (reorder) { setReorder(null); if (!cancelled && reorder.from !== reorder.to) { onSelect({ type: "cut", index: reorder.to }); onSave(moveCut(plan, reorder.from, reorder.to)); } return; }
    if (tapped) { const at = timeAt(clientX); onSelect(cutIndex === index && Math.abs(at - time.current) * pxs < 24 ? null : { type: "cut", index }); seekTo(at); }
  };
  const dragTitle = (event: ReactPointerEvent, item: VideoOverlay) => {
    onSelect({ type: "overlay", id: item.id });
    if (!canEdit) return;
    pause(); base.current = plan;
    drag(event, (dx, dy) => { if (Math.hypot(dx, dy) > 4 || draft.current) change(changeOverlay(base.current, item.id, { x: round(clamp(item.x + dx / box.width, 0, 1)), y: round(clamp(item.y + dy / box.height, 0, 1)) })); }, save);
  };
  const tapStage = (event: ReactPointerEvent) => {
    if (selection?.type === "cut" && selection.sheet === "zoom" && canEdit) {
      const cut = cuts[selection.index], rect = event.currentTarget.getBoundingClientRect();
      if (cut?.zoom) onSave(changeCut(plan, selection.index, { zoom: { ...cut.zoom, x: round(clamp((event.clientX - rect.left) / rect.width, 0, 1)), y: round(clamp((event.clientY - rect.top) / rect.height, 0, 1)) } }));
      return;
    }
    toggle();
  };

  /** Los titulos que coinciden en el tiempo van en filas distintas: si no, uno taparia al otro. */
  const rows = useMemo(() => { const ends: number[] = [], row = new Map<string, number>(); for (const item of [...overlays].sort((a, b) => a.start - b.start)) { const free = ends.findIndex((end) => end <= item.start + 0.01), at = free < 0 ? Math.min(ends.length, 3) : free; ends[at] = item.end; row.set(item.id, at); } return { row, height: Math.max(1, ends.length) * 22 }; }, [overlays]);
  const visible = (from: number, length: number) => (from + length) * pxs > view.left - 80 && from * pxs < view.left + view.width + 80;
  const step = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find((value) => value * pxs >= 46) ?? 1200, ticks: number[] = [];
  for (let at = Math.floor(view.left / pxs / step) * step; at <= total && at * pxs < view.left + view.width; at += step) ticks.push(at);
  const thumbs = (cut: VideoCut) => {
    const source = asset(cut.asset_id), meta = source?.prepared?.strip_meta, url = mediaReady && source?.prepared?.strip === "ready" ? mediaUrl(project.id, cut.asset_id, "strip") : null;
    if (!meta || !url || !source?.has_video) return null;
    const scale = VIDEO_LANE / meta.frame_height, wide = meta.frame_width * scale, count = Math.min(200, Math.ceil(segmentLength(cut) * pxs / wide));
    return Array.from({ length: count }, (_, i) => {
      const second = cut.start + (i + 0.5) * wide / pxs * (cut.speed || 1), at = clamp(Math.floor(second / meta.step), 0, meta.count - 1);
      return <i key={i} className="agvid-thumb" style={{ left: i * wide, width: wide, backgroundImage: `url(${url})`, backgroundSize: `${meta.cols * wide}px ${meta.rows * VIDEO_LANE}px`, backgroundPosition: `${-(at % meta.cols) * wide}px ${-Math.floor(at / meta.cols) * VIDEO_LANE}px` }}/>;
    });
  };

  const cutIndex = selection?.type === "cut" && cuts[selection.index] ? selection.index : -1, cut = cuts[cutIndex], sheet = selection?.type === "cut" ? selection.sheet : undefined;
  const sub = selection?.type === "sub" ? plan.subtitles?.find((item) => item.id === selection.id) : undefined;
  const title = selection?.type === "overlay" ? overlays.find((item) => item.id === selection.id) : undefined;
  const patchCut = (patch: Partial<VideoCut>) => onSave(changeCut(plan, cutIndex, patch));
  const chip = (text: string, on: boolean, patch: Partial<VideoCut>) => <button key={text} type="button" aria-pressed={on} disabled={!canEdit} onClick={() => patchCut(patch)}>{text}</button>;
  const color = cut?.color ?? { brightness: 1, contrast: 1, saturation: 1 };
  const sameColor = (a: number, b: number, c: number) => color.brightness === a && color.contrast === b && color.saturation === c;
  const moment = () => clamp(time.current, 0, total);
  /** El cabezal, en segundos del archivo de este subtitulo. */
  const sourceMoment = (id: string) => { const at = toSource(plan, moment()); return at?.asset_id === id ? at.source_time : at?.audio_id === id ? at.audio_time : null; };
  const subEdge = (edge: "start" | "end") => {
    const at = sub && sourceMoment(sub.asset_id);
    if (!sub || at === null || at === undefined || (edge === "start" ? sub.end - at : at - sub.start) < 0.1) { onError(txt("Mueve antes la línea rosa al momento que quieres.")); return; }
    onSave(changeSubtitle(plan, sub.id, { [edge]: round(at) }));
  };
  const titleEdge = (edge: "start" | "end") => {
    const at = moment();
    if (!title || (edge === "start" ? title.end - at : at - title.start) < 0.1) { onError(txt("Mueve antes la línea rosa al momento que quieres.")); return; }
    onSave(changeOverlay(plan, title.id, { [edge]: round(at) }));
  };
  const split = () => { const next = splitAt(plan, moment()); if (next) onSave(next); else onError(txt("Mueve la línea rosa dentro del corte para partirlo.")); };
  const addTitle = () => { const item = newOverlay(moment(), total, { text: txt("Tu título") }); onSave({ ...plan, overlays: [...overlays, item] }); onSelect({ type: "overlay", id: item.id }); seekTo(item.start + 0.3); };

  return <div className="agvid-player">
    <div ref={area} className="agvid-area">
      <div className="agvid-stage" style={{ width: box.width, height: box.height, "--u": `${box.height / 1080}px` } as CSSProperties} onClick={(event) => tapStage(event as unknown as ReactPointerEvent)}>
        {[0, 1].map((slot) => <video key={slot} ref={(el) => { videos.current[slot] = el; }} data-slot={slot} playsInline preload="auto" onError={() => broken(slot)} style={{ objectFit: settings.fit === "crop" ? "cover" : "contain" }}/>)}
        <audio ref={voice} preload="auto"/><audio ref={song} preload="auto" loop={settings.music?.loop !== false}/>
        <div ref={veil} className="agvid-veil"/>
        {overlays.map((item) => <div key={item.id} ref={(el) => { if (el) titles.current.set(item.id, el); else titles.current.delete(item.id); }} className="agvid-title" data-box={item.box || undefined} data-selected={title?.id === item.id || undefined}
          style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%`, opacity: 0, color: item.color, ...(item.kind === "image" ? { width: `${item.size}%` } : { fontSize: `calc(var(--u) * ${item.size / FONT_RATIO})` }) }}
          onPointerDown={(event) => { if (overlayOpacity(item, time.current)) dragTitle(event, item); }} onClick={(event) => { if (overlayOpacity(item, time.current)) event.stopPropagation(); }}>
          {item.kind === "text" ? <span>{item.text}</span> : asset(item.asset_id)?.prepared?.image === "ready" && mediaReady ? <img src={mediaUrl(project.id, item.asset_id!, "image") ?? ""} alt="" draggable={false}/> : null}</div>)}
        <div ref={caption} className="agvid-caption" data-template={style.template} data-position={style.position} hidden style={{ "--caption": style.color, fontSize: `calc(var(--u) * ${style.size / FONT_RATIO})` } as CSSProperties}/>
        {waiting && <div className="agvid-wait">{waiting === "pending" ? <><LoaderCircle size={24} className="agvid-spin"/>{txt("Preparando el vídeo")}</> : txt("Este vídeo no se ha podido preparar")}</div>}
        {!playing && !waiting && !frame && <button type="button" className="agvid-playbtn" aria-label={txt("Reproducir")} onClick={(event) => { event.stopPropagation(); toggle(); }}><Play size={22}/></button>}
      </div>
    </div>

    <div className="agvid-timeline" data-locked={!canEdit || undefined}>
      <div className="agvid-labels" aria-hidden="true"><span/><span><Film size={13}/></span><span><AudioLines size={13}/></span>{cues.length > 0 && <span><Subtitles size={13}/></span>}{overlays.length > 0 && <span style={{ height: rows.height + 2 }}><Type size={13}/></span>}{music && <span><Music size={13}/></span>}</div>
      <div ref={scroller} className="agvid-scroll" onScroll={(event) => { const { scrollLeft, clientWidth } = event.currentTarget; setView((old) => old.left === scrollLeft ? old : { left: scrollLeft, width: clientWidth }); }}>
        <div className="agvid-content" style={{ width: Math.max(view.width, total * pxs + 4) }}>
          <div className="agvid-ruler" onPointerDown={(event) => { const from = event.clientX; seekTo(timeAt(from)); drag(event, (dx) => seekTo(timeAt(from + dx)), () => undefined); }}>{ticks.map((at) => <span key={at} style={{ left: at * pxs }}>{step < 1 ? at.toFixed(1) : clock(at)}</span>)}</div>
          <div className="agvid-track" data-track="video">{cuts.map((item, index) => visible(starts[index]!, segmentLength(item)) && <div key={index} role="button" tabIndex={0} className="agvid-cut"
            aria-label={txt("Corte {valor}, {segmentlength}", { valor: index + 1, segmentlength: clock(segmentLength(item)) })} aria-pressed={cutIndex === index} data-moving={reorder?.from === index || undefined} data-target={(reorder && reorder.to === index && reorder.from !== index) || undefined}
            style={{ left: starts[index]! * pxs, width: Math.max(3, segmentLength(item) * pxs - 2) }}
            onPointerDown={(event) => cutDown(event, index)} onPointerMove={cutMove} onPointerUp={(event) => cutUp(index, false, event.clientX)} onPointerCancel={() => cutUp(index, true)} onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect({ type: "cut", index }); seekTo(starts[index]! + 0.01); } }}>
            <div className="agvid-thumbs">{thumbs(item)}</div><b>{index + 1}{item.speed && item.speed !== 1 ? ` · ${item.speed}×` : ""}</b>
            {cutIndex === index && canEdit && <><span className="agvid-edge" data-edge="left" role="slider" aria-label={txt("Recortar el principio")} aria-valuenow={round(item.start)} onPointerDown={(event) => dragEdge(event, index, "left")}/>
              <span className="agvid-edge" data-edge="right" role="slider" aria-label={txt("Recortar el final")} aria-valuenow={round(item.end)} onPointerDown={(event) => dragEdge(event, index, "right")}/></>}
          </div>)}</div>
          <div className="agvid-track" data-track="audio" onClick={(event) => { onSelect(null); seekTo(timeAt(event.clientX)); }}><canvas ref={wave} style={{ width: view.width }} aria-label={txt("Onda de la voz")}/></div>
          {cues.length > 0 && <div className="agvid-track" data-track="subs" data-off={!shownCues || undefined}>{cues.map((cue, index) => visible(cue.start, cue.end - cue.start) && <button key={cue.id + index} type="button" aria-pressed={sub?.id === cue.id} style={{ left: cue.start * pxs, width: Math.max(4, (cue.end - cue.start) * pxs - 1) }}
            onClick={() => { onSelect({ type: "sub", id: cue.id }); seekTo(cue.start + 0.02); }}>{cue.text}</button>)}</div>}
          {overlays.length > 0 && <div className="agvid-track" data-track="titles" style={{ height: rows.height }}>{overlays.map((item) => <button key={item.id} type="button" aria-pressed={title?.id === item.id} style={{ top: rows.row.get(item.id)! * 22 + 1, left: item.start * pxs, width: Math.max(6, (item.end - item.start) * pxs - 1) }}
            onClick={() => { onSelect({ type: "overlay", id: item.id }); seekTo(Math.min(item.start + 0.3, (item.start + item.end) / 2)); }}>{item.kind === "text" ? item.text : txt("Imagen")}</button>)}</div>}
          {music && <div className="agvid-track" data-track="music"><span style={{ width: total * pxs }}>{music.name}</span></div>}
          {frame && <div className="agvid-region" data-tone={frame.tone} style={{ left: frame.from * pxs, width: Math.max(3, (frame.to - frame.from) * pxs) }}/>}
          <div ref={head} className="agvid-head"/>
        </div>
      </div>
    </div>

    <div className="agvid-tools" role="toolbar" aria-label={txt("Editar")}>
      <button type="button" aria-label={playing ? txt("Pausar") : txt("Reproducir")} disabled={Boolean(waiting || frame)} onClick={toggle}>{playing ? <Pause size={17}/> : <Play size={17}/>}</button>
      <span ref={label} className="agvid-time"/>
      <button type="button" disabled={!canEdit} onClick={split}><Scissors size={15}/>{txt("Partir")}</button>
      {cut ? <>
        <button type="button" disabled={!canEdit || cuts.length < 2} onClick={() => { onSelect(null); onSave(removeCut(plan, cutIndex)); }}><Trash2 size={15}/>{txt("Borrar")}</button>
        {([["speed", txt("Velocidad"), Gauge], ["zoom", txt("Zoom"), ZoomIn], ["color", txt("Color"), Contrast], ["fade", txt("Fundido"), SunDim], ["transition", txt("Transición"), Film]] as const).map(([key, text, Icon]) =>
          <button key={key} type="button" aria-expanded={sheet === key} disabled={!canEdit} onClick={() => onSelect({ type: "cut", index: cutIndex, ...(sheet === key ? {} : { sheet: key }) })}><Icon size={15}/>{text}</button>)}
      </> : null}
      <button type="button" disabled={!canEdit} onClick={addTitle}><Type size={15}/>{txt("Título")}</button>
      <button type="button" aria-label={txt("Alejar la línea de tiempo")} disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value / 1.7))}><Minus size={15}/></button>
      <button type="button" aria-label={txt("Acercar la línea de tiempo")} disabled={pxs >= 120} onClick={() => setZoom((value) => value * 1.7)}><Plus size={15}/></button>
    </div>

    {cut && sheet === "speed" && <div className="agvid-sheet">{[0.5, 0.75, 1, 1.25, 1.5, 2].map((value) => chip(`${value}×`, (cut.speed || 1) === value, { speed: value }))}</div>}
    {cut && sheet === "zoom" && <div className="agvid-sheet">{chip(txt("Sin zoom"), !cut.zoom, { zoom: null })}
      {([[txt("Acercar"), 1, 1.25], [txt("Alejar"), 1.25, 1], [txt("Cerca"), 1.3, 1.3], [txt("Muy cerca"), 1.7, 1.7]] as const).map(([text, from, to]) => chip(text, cut.zoom?.start === from && cut.zoom.end === to, { zoom: { x: 0.5, y: 0.5, ...cut.zoom, start: from, end: to } }))}
      {cut.zoom && <small>{txt("Toca el vídeo para elegir a dónde se acerca.")}</small>}</div>}
    {cut && sheet === "color" && <div className="agvid-sheet">{([[txt("Normal"), 1, 1, 1], [txt("Vivo"), 1.05, 1.1, 1.35], [txt("Suave"), 1.08, 0.9, 0.85], [txt("Blanco y negro"), 1, 1.1, 0]] as const).map(([text, b, c, s]) => chip(text, sameColor(b, c, s), { color: b === 1 && c === 1 && s === 1 ? null : { brightness: b, contrast: c, saturation: s } }))}
      {([[txt("Brillo"), "brightness", 0.5, 1.5], [txt("Contraste"), "contrast", 0.5, 1.5], [txt("Color"), "saturation", 0, 2]] as const).map(([text, key, min, max]) => <Slider key={key} label={text} value={color[key]} min={min} max={max} step={0.05} disabled={!canEdit} onDraft={(value) => change(changeCut(plan, cutIndex, { color: { ...color, [key]: value } }))} onSave={save}/>)}</div>}
    {cut && sheet === "fade" && <div className="agvid-sheet">{chip(txt("Al empezar"), Boolean(cut.fade_in), { fade_in: cut.fade_in ? 0 : 0.6 })}{chip(txt("Al acabar"), Boolean(cut.fade_out), { fade_out: cut.fade_out ? 0 : 0.6 })}
      {chip(txt("A negro"), cut.fade_color !== "white", { fade_color: "black" })}{chip(txt("A blanco"), cut.fade_color === "white", { fade_color: "white" })}</div>}
    {cut && sheet === "transition" && <div className="agvid-sheet">
      {([["mix", txt("Mezcla")], ["slide", txt("Deslizar")], ["zoom", txt("Zoom")], ["fade", txt("Fundido")]] as const).map(([key, text]) => <button key={key} type="button" aria-pressed={cut.transition?.type === key} disabled={!canEdit || cutIndex === 0}
        onClick={() => patchCut({ transition: { type: key, seconds: cut.transition?.seconds ?? 0.35 } })}>{text}</button>)}
      {chip(txt("Sin transición"), !cut.transition, { transition: null })}
      <small>{cutIndex === 0 ? txt("El primer corte no entra desde otro.") : txt("Entra desde el corte anterior. El montaje se acorta lo que dura.")}</small></div>}
    {sub && <div className="agvid-sheet"><TextField key={sub.id} label={txt("Texto del subtítulo")} value={sub.text} max={300} disabled={!canEdit} onSave={(text) => onSave(changeSubtitle(plan, sub.id, { text }))}/>
      <button type="button" disabled={!canEdit} onClick={() => subEdge("start")}>{txt("Empieza aquí")}</button><button type="button" disabled={!canEdit} onClick={() => subEdge("end")}>{txt("Termina aquí")}</button>
      <button type="button" disabled={!canEdit} onClick={() => { onSelect(null); onSave(changeSubtitle(plan, sub.id, null)); }}><Trash2 size={14}/>{txt("Quitar")}</button></div>}
    {title && <div className="agvid-sheet">{title.kind === "text" && <TextField key={title.id} label={txt("Texto del título")} value={title.text ?? ""} max={200} disabled={!canEdit} onSave={(text) => onSave(changeOverlay(plan, title.id, { text }))}/>}
      <button type="button" disabled={!canEdit} onClick={() => titleEdge("start")}>{txt("Empieza aquí")}</button><button type="button" disabled={!canEdit} onClick={() => titleEdge("end")}>{txt("Termina aquí")}</button>
      <button type="button" disabled={!canEdit} onClick={() => { onSelect(null); onSave(changeOverlay(plan, title.id, null)); }}><Trash2 size={14}/>{txt("Quitar")}</button>
      <Slider label={txt("Tamaño")} value={title.size} min={title.kind === "text" ? 30 : 5} max={title.kind === "text" ? 200 : 100} step={1} disabled={!canEdit} onDraft={(size) => change(changeOverlay(plan, title.id, { size }))} onSave={save}/>
      {title.kind === "text" && <><button type="button" aria-pressed={title.box} disabled={!canEdit} onClick={() => onSave(changeOverlay(plan, title.id, { box: !title.box }))}>{txt("Caja")}</button>
        <Swatches value={title.color} disabled={!canEdit} onPick={(value) => onSave(changeOverlay(plan, title.id, { color: value }))}/></>}</div>}
  </div>;
}

function TextField({ label, value, max, disabled, onSave }: { label: string; value: string; max: number; disabled: boolean; onSave: (text: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const save = () => { const next = text.trim(); if (!next) setText(value); else if (next !== value) onSave(next); };
  return <input className="agvid-text" aria-label={label} value={text} maxLength={max} disabled={disabled} enterKeyHint="done" onFocus={(event) => event.currentTarget.select()} onChange={(event) => setText(event.target.value)} onBlur={save}
    onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}/>;
}
