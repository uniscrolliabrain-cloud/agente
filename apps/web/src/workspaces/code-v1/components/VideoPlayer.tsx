// CODE_VIDEO_V1 - reproductor instantáneo (sin generar vídeo): dos <video> alternos, reloj único en
// tiempo de montaje, pista de vídeo/audio/subtítulos/música, onda en canvas virtualizada y gestos.
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Film, Music, Subtitles, AudioLines, Scissors, Trash2, Pause, Play } from "lucide-react";
import {
  clock, cutStarts, cutsLength, frameUrl, mediaUrl, waveBytes,
  type VideoAsset, type VideoCaptionStyle, type VideoCut, type VideoPlan, type VideoProject, type VideoSubtitle,
} from "../adapters/CodeVideo";

const FIT_TEXT: Record<string, string> = { contain: "contain", crop: "cover" };
const MIN_CUT = 0.1;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
function styleOf(project: VideoProject | null): VideoCaptionStyle {
  return project?.settings?.caption_style ?? { template: "clean", color: "#ffffff", size: 44, position: "bottom" };
}
function proxyState(asset: VideoAsset | undefined): "ready" | "pending" | "error" {
  if (!asset?.prepared) return "ready";
  return asset.prepared.proxy;
}

export interface VideoPlayerProps {
  project: VideoProject;
  busy: boolean;
  mediaReady: boolean;
  editBlocked?: boolean;
  highlight?: { from: number; to: number } | null;
  label?: string | null;
  onEditPlan: (plan: VideoPlan, note: string) => void;
  onCancel: () => void;
  onError: (message: string) => void;
  onCaptionEdit?: (id: string, text: string) => void;
}

export default function VideoPlayer({ project, busy, mediaReady, editBlocked, highlight, label, onEditPlan, onCancel, onError }: VideoPlayerProps) {
  const cuts = project.plan.segments;
  const starts = useMemo(() => cutStarts(cuts), [cuts]);
  const total = useMemo(() => cutsLength(cuts), [cuts]);
  const subtitles = project.plan.subtitles ?? [];
  const settings = project.settings ?? {};
  const projectId = project.id;
  const stageFormat = settings.format === "vertical" ? "vertical" : settings.format === "horizontal" ? "horizontal"
    : (cuts[0] && (() => { const asset = project.assets.find((item) => item.id === cuts[0]!.asset_id); return asset?.width && asset?.height && asset.height > asset.width ? "vertical" : "horizontal"; })()) || "horizontal";

  const videoA = useRef<HTMLVideoElement>(null), videoB = useRef<HTMLVideoElement>(null), audioRef = useRef<HTMLAudioElement>(null);
  const stage = useRef<HTMLDivElement>(null), head = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null), waveRef = useRef<HTMLCanvasElement>(null), labelRef = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState(0), [playing, setPlaying] = useState(false), [cutIndex, setCutIndex] = useState(0);
  const [subtitle, setSubtitle] = useState<{ text: string; word: string | null } | null>(null);
  const [overlay, setOverlay] = useState<{ url: string | null; text: string } | null>(null);
  const [pxs, setPxs] = useState(12), [view, setView] = useState({ left: 0, width: 320 }), [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ index: number; edge: "left" | "right"; start: number; end: number } | null>(null);
  const [editingSub, setEditingSub] = useState<{ id: string; text: string } | null>(null);
  const [reorder, setReorder] = useState<{ from: number; to: number } | null>(null);
  const [waves, setWaves] = useState<Record<string, Uint8Array | null>>({});
  const posRef = useRef(0), playingRef = useRef(false), cutRef = useRef(0), pxsRef = useRef(12), viewRef = useRef(view);
  const slots = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([null, null]);
  const slotUrl = useRef<[string, string]>(["", ""]);
  const activeSlot = useRef(0), frame = useRef(0), frameKind = useRef<"rvfc" | "raf">("raf");
  const subtitleKey = useRef("");
  const cutsRef = useRef(cuts); cutsRef.current = cuts;
  const startsRef = useRef(starts); startsRef.current = starts;
  const subsRef = useRef(subtitles); subsRef.current = subtitles;
  const styleNow = useRef(styleOf(project)); styleNow.current = styleOf(project);
  const overlayTicket = useRef(0);
  const totalRef = useRef(total); totalRef.current = total;

  const paint = useCallback((time: number) => {
    const t = clamp(time, 0, totalRef.current);
    posRef.current = t;
    if (head.current) head.current.style.left = `${t * pxsRef.current}px`;
    if (labelRef.current) labelRef.current.textContent = clock(t);
  }, []);

  /** Coloca un <video> en el corte indicado; si la URL cambia espera a los metadatos. */
  const arm = useCallback((slot: number, cut: VideoCut | undefined, offset: number, autoplay: boolean, mute: boolean) => {
    const el = slots.current[slot];
    if (!el) return;
    if (!cut) { el.removeAttribute("src"); el.load(); return; }
    const url = mediaUrl(projectId, cut.asset_id, "proxy") ?? "";
    el.muted = mute;
    el.dataset.cut = `${cut.asset_id}:${cut.start}`;
    const begin = () => {
      try { el.currentTime = clamp(cut.start + offset, cut.start, Math.max(cut.start, cut.end - 0.02)); } catch { /* aún sin datos */ }
      if (autoplay) void el.play().catch(() => undefined);
    };
    if (slotUrl.current[slot] !== url) {
      slotUrl.current[slot] = url;
      el.onloadedmetadata = begin;
      el.src = url;
      el.load();
    } else begin();
  }, [projectId]);

  /** Mueve el reloj y los reproductores al segundo del montaje. */
  const seek = useCallback((time: number, autoplay = playingRef.current) => {
    const list = cutsRef.current, startsNow = startsRef.current;
    if (!list.length) { paint(0); setPos(0); return; }
    const t = clamp(time, 0, Math.max(0, totalRef.current - 0.02));
    let index = list.length - 1;
    for (let i = 0; i < list.length; i++) if (t < startsNow[i]! + (list[i]!.end - list[i]!.start) || i === list.length - 1) { index = i; break; }
    const cut = list[index]!, offset = clamp(t - startsNow[index]!, 0, Math.max(0, cut.end - cut.start - 0.02));
    const slot = index % 2;
    activeSlot.current = slot;
    cutRef.current = index;
    setCutIndex(index);
    paint(t);
    arm(slot, cut, offset, autoplay, Boolean(cut.audio_id));
    const next = list[index + 1];
    // El otro <video> deja preparado el corte siguiente.
    arm(1 - slot, next, 0, false, Boolean(next?.audio_id));
    const audio = audioRef.current;
    if (audio) {
      const url = cut.audio_id ? mediaUrl(projectId, cut.audio_id, "proxy") ?? "" : "";
      if (!url) { audio.pause(); audio.removeAttribute("src"); audio.load(); }
      else {
        if (audio.src !== new URL(url, location.origin).href) audio.src = url;
        try { audio.currentTime = cut.audio_start ?? cut.start; } catch { /* aún sin datos */ }
        if (autoplay) void audio.play().catch(() => undefined); else audio.pause();
      }
    }
    // Miniatura y «Preparando» si la copia ligera aún no está.
    const asset = project.assets.find((item) => item.id === cut.asset_id);
    const state = proxyState(asset);
    if (!mediaReady || state !== "ready") {
      overlayTicket.current++;
      const ticket = overlayTicket.current;
      setOverlay({ url: null, text: state === "error" ? "No se pudo preparar la copia ligera" : "Preparando" });
      const at = cut.start + Math.min(1, (cut.end - cut.start) / 2);
      void frameUrl(projectId, cut.asset_id, at).then((url) => { if (ticket === overlayTicket.current && url) setOverlay({ url, text: state === "error" ? "No se pudo preparar la copia ligera" : "Preparando" }); });
      return;
    }
    overlayTicket.current++;
    setOverlay(null);
  }, [arm, mediaReady, paint, project.assets, projectId]);

  const stopLoop = useCallback(() => {
    if (frame.current) {
      const active = slots.current[activeSlot.current];
      if (frameKind.current === "rvfc" && active && "cancelVideoFrameCallback" in active) active.cancelVideoFrameCallback(frame.current);
      else cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
  }, []);

  const pause = useCallback(() => {
    playingRef.current = false; setPlaying(false); stopLoop();
    slots.current.forEach((el) => el?.pause());
    audioRef.current?.pause();
  }, [stopLoop]);

  /** Bucle de pintado: requestVideoFrameCallback si existe; si no, requestAnimationFrame. */
  const tick = useCallback(() => {
    if (!playingRef.current) return;
    const list = cutsRef.current, startsNow = startsRef.current;
    let slot = activeSlot.current, el = slots.current[slot];
    if (!el || !list.length) return;
    const index = cutRef.current, cut = list[index];
    if (!cut) return;
    if (el.readyState >= 2) {
      const source = el.currentTime;
      if (source >= cut.end - 0.03 || el.ended) {
        if (index + 1 >= list.length) {
          paint(totalRef.current);
          setPos(totalRef.current);
          pause();
          return;
        }
        // Pasa al corte siguiente: el otro <video> ya estaba colocado; solo busca y reproduce.
        const nextIndex = index + 1, nextSlot = nextIndex % 2, nextCut = list[nextIndex]!;
        const nextEl = slots.current[nextSlot];
        activeSlot.current = nextSlot; cutRef.current = nextIndex; setCutIndex(nextIndex);
        if (nextEl) {
          nextEl.muted = Boolean(nextCut.audio_id);
          try { nextEl.currentTime = nextCut.start; } catch { /* aún sin datos */ }
          void nextEl.play().catch(() => undefined);
        }
        el.pause();
        const nextAfter = list[nextIndex + 1];
        arm(index % 2, nextAfter, 0, false, Boolean(nextAfter?.audio_id));
        const audio = audioRef.current;
        if (audio) {
          const url = nextCut.audio_id ? mediaUrl(projectId, nextCut.audio_id, "proxy") ?? "" : "";
          if (!url) { audio.pause(); audio.removeAttribute("src"); audio.load(); }
          else { if (audio.src !== new URL(url, location.origin).href) audio.src = url; try { audio.currentTime = nextCut.audio_start ?? nextCut.start; } catch { /* aún sin datos */ } void audio.play().catch(() => undefined); }
        }
        slot = nextSlot; el = nextEl; // continúa con el nuevo
      } else {
        const t = startsNow[index]! + (source - cut.start);
        paint(t);
        // Subtítulos ligados al archivo: se leen en tiempo del archivo.
        const sub = subsRef.current.find((item) => item.asset_id === cut.asset_id && source >= item.start && source < item.end);
        const style = styleNow.current;
        let word: string | null = null;
        if (sub && style.template === "word" && sub.words?.length) word = sub.words.find((item) => source >= item.start && source < item.end)?.text ?? null;
        const key = sub ? `${sub.id}:${word ?? ""}:${style.template}` : "";
        if (key !== subtitleKey.current) {
          subtitleKey.current = key;
          setSubtitle(sub ? { text: sub.text, word } : null);
        }
      }
    }
    setPos((previous) => Math.abs(previous - posRef.current) > 0.25 ? posRef.current : previous);
    const active = slots.current[activeSlot.current];
    frameKind.current = "raf";
    if (active && typeof (active as HTMLVideoElement & { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback === "function") {
      try {
        frameKind.current = "rvfc";
        frame.current = active.requestVideoFrameCallback(() => tick());
        return;
      } catch { frameKind.current = "raf"; }
    }
    frame.current = requestAnimationFrame(() => tick());
  }, [arm, paint, pause, projectId]);

  const play = useCallback(() => {
    const list = cutsRef.current;
    if (!list.length) return;
    if (posRef.current >= totalRef.current - 0.05) seek(0, false);
    playingRef.current = true; setPlaying(true);
    const active = slots.current[activeSlot.current];
    if (active) void active.play().catch(() => { onError("No se pudo reproducir la copia ligera. Prueba con Ver."); pause(); });
    const cut = list[cutRef.current];
    const audio = audioRef.current;
    if (cut?.audio_id && audio && audio.src) { try { audio.currentTime = cut.audio_start ?? cut.start; } catch { /* aún sin datos */ } void audio.play().catch(() => undefined); }
    stopLoop();
    frame.current = requestAnimationFrame(() => tick());
  }, [onError, pause, seek, stopLoop, tick]);

  // Montaje nuevo o editado: mantener la posición y seguir si estaba reproduciendo.
  const signature = useMemo(() => `${cuts.map((cut) => `${cut.asset_id}:${cut.start}:${cut.end}:${cut.audio_id ?? ""}:${cut.audio_start ?? ""}`).join("|")}|${project.settings?.format}|${project.settings?.fit}|${mediaReady}`, [cuts, mediaReady, project.settings]);
  useEffect(() => {
    slots.current = [videoA.current, videoB.current];
    const keep = clamp(posRef.current, 0, totalRef.current);
    const was = playingRef.current;
    stopLoop();
    seek(keep, was);
    if (was) {
      const active = slots.current[activeSlot.current];
      if (active) void active.play().catch(() => undefined);
      frame.current = requestAnimationFrame(() => tick());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.revision, signature, projectId]);
  useEffect(() => { setSelected((previous) => previous !== null && previous < cuts.length ? previous : null); }, [cuts.length]);
  useEffect(() => () => { stopLoop(); audioRef.current?.pause(); }, [stopLoop]);
  // Paso animado: el cabezal viaja al punto editado, sin sonido.
  useEffect(() => {
    if (!highlight) return;
    pause();
    seek(clamp(highlight.from, 0, totalRef.current), false);
  }, [highlight, pause, seek]);

  // Tamaño visible y zoom inicial: todo el vídeo de un vistazo.
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const fit = () => {
      const width = box.clientWidth || 320;
      const next = { left: box.scrollLeft, width };
      viewRef.current = next; setView(next);
      setPxs((previous) => previous);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const fitPxs = Math.max(1, view.width / Math.max(0.1, total));
  useEffect(() => { pxsRef.current = pxs; viewRef.current = view; paint(posRef.current); }, [pxs, paint, view]);
  useEffect(() => {
    // Al cambiar el montaje, si estaba en «todo el vídeo», seguir así.
    if (Math.abs(pxs - fitPxs) / Math.max(fitPxs, 0.001) < 0.05) setPxs(fitPxs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitPxs]);

  // Cabezal centrado al reproducir.
  useEffect(() => {
    if (!playing) return;
    const box = scroller.current;
    if (!box) return;
    let last = 0;
    const follow = (now: number) => {
      if (now - last > 250) { last = now; const target = posRef.current * pxsRef.current - box.clientWidth / 2; box.scrollLeft = clamp(target, 0, Math.max(0, totalRef.current * pxsRef.current - box.clientWidth)); }
      timer = requestAnimationFrame(follow);
    };
    let timer = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(timer);
  }, [playing]);

  // Onda: solo se piden los archivos visibles.
  useEffect(() => {
    const from = (view.left - 200) / pxs, to = (view.left + view.width + 200) / pxs;
    const needed = new Set<string>();
    cuts.forEach((cut, index) => { const start = starts[index]!, end = start + (cut.end - cut.start); if (end >= from && start <= to) needed.add(cut.asset_id); });
    for (const asset of needed) {
      if (asset in waves) continue;
      setWaves((previous) => ({ ...previous, [asset]: null }));
      void waveBytes(projectId, asset).then((bytes) => setWaves((previous) => ({ ...previous, [asset]: bytes })));
    }
  }, [cuts, starts, view, pxs, projectId, waves]);
  // Dibuja la onda visible: cada pico es 1/50 s del archivo original.
  useEffect(() => {
    const canvas = waveRef.current;
    if (!canvas) return;
    const width = Math.max(1, Math.round(view.width)), height = 30, dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#b89af0";
    const from = view.left / pxs, to = (view.left + width) / pxs;
    cuts.forEach((cut, index) => {
      const start = starts[index]!, len = cut.end - cut.start, end = start + len;
      if (end < from || start > to) return;
      const bytes = waves[cut.asset_id];
      if (!bytes || !bytes.length) return;
      const x0 = Math.max(0, Math.floor((start - from) * pxs)), x1 = Math.min(width, Math.ceil((end - from) * pxs));
      for (let x = x0; x < x1; x++) {
        const t = from + x / pxs, source = cut.start + (t - start);
        const byte = bytes[Math.min(bytes.length - 1, Math.max(0, Math.floor(source * 50)))];
        if (byte === undefined) continue;
        const h = Math.max(1, (byte / 255) * (height - 4));
        ctx.fillRect(x, (height - h) / 2, 1, h);
      }
    });
  }, [cuts, starts, view, pxs, waves]);

  const timeAt = (clientX: number) => {
    const box = scroller.current;
    if (!box) return 0;
    const rect = box.getBoundingClientRect();
    return clamp((clientX - rect.left + box.scrollLeft) / pxs, 0, total);
  };
  const scroll = () => {
    const box = scroller.current;
    if (box) { const next = { left: box.scrollLeft, width: box.clientWidth || 320 }; viewRef.current = next; setView(next); }
  };
  // Pellizco para ampliar (dos dedos) y arrastre para mover el tiempo.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; pxs: number; mid: number; local: number } | null>(null);
  const scrub = useRef(false);
  const onPointerDown = (event: ReactPointerEvent) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const box = scroller.current!;
      const midX = (a!.x + b!.x) / 2, rect = box.getBoundingClientRect(), local = clamp(midX - rect.left, 0, box.clientWidth);
      pinch.current = { distance: Math.max(10, Math.hypot(a!.x - b!.x, a!.y - b!.y)), pxs, mid: (box.scrollLeft + local) / pxs, local };
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) return;
  };
  const onPointerMove = (event: ReactPointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const box = scroller.current;
    if (pinch.current && pointers.current.size === 2 && box) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.max(10, Math.hypot(a!.x - b!.x, a!.y - b!.y));
      const next = clamp(pinch.current.pxs * (distance / pinch.current.distance), fitPxs, Math.max(100, fitPxs));
      pxsRef.current = next; setPxs(next);
      box.scrollLeft = clamp(pinch.current.mid * next - pinch.current.local, 0, Math.max(0, total * next - box.clientWidth));
      scroll();
      return;
    }
    if (scrub.current) seek(timeAt(event.clientX), false);
  };
  const onPointerUp = (event: ReactPointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) scrub.current = false;
  };
  const scrubStart = (event: ReactPointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (pointers.current.size > 1) return;
    scrub.current = true;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    seek(timeAt(event.clientX), false);
  };

  // Editar con el dedo: bordes (recortar), Partir, Borrar y mantener pulsado para reordenar.
  const canEdit = !busy && !editBlocked;
  const applyTrim = (d: { index: number; edge: "left" | "right"; start: number; end: number }) => {
    setDrag(null);
    const cut = cuts[d.index];
    if (!cut) return;
    if (Math.abs(cut.start - d.start) < 0.02 && Math.abs(cut.end - d.end) < 0.02) return;
    const next = cuts.map((item, index) => index === d.index ? { ...item, start: Number(d.start.toFixed(3)), end: Number(d.end.toFixed(3)) } : item);
    onEditPlan({ ...project.plan, segments: next }, d.edge === "left" ? "Recorto el principio del corte" : "Recorto el final del corte");
  };
  const edgeDrag = (event: ReactPointerEvent, index: number, edge: "left" | "right") => {
    if (!canEdit) return;
    event.stopPropagation(); event.preventDefault();
    const target = event.currentTarget as HTMLElement; target.setPointerCapture?.(event.pointerId);
    const cut = cuts[index]!; const startX = event.clientX; const base = { start: cut.start, end: cut.end };
    const maxEnd = project.assets.find((item) => item.id === cut.asset_id)?.duration ?? 86_400;
    const move = (moveEvent: PointerEvent) => {
      const delta = (moveEvent.clientX - startX) / pxs;
      if (edge === "left") setDrag({ index, edge, start: clamp(base.start + delta, 0, base.end - MIN_CUT), end: base.end });
      else setDrag({ index, edge, start: base.start, end: clamp(base.end + delta, base.start + MIN_CUT, maxEnd) });
    };
    const up = () => {
      target.removeEventListener("pointermove", move); target.removeEventListener("pointerup", up); target.removeEventListener("pointercancel", up);
      const current = dragRef.current; if (current && current.index === index) applyTrim(current); else setDrag(null);
    };
    target.addEventListener("pointermove", move); target.addEventListener("pointerup", up); target.addEventListener("pointercancel", up);
  };
  const dragRef = useRef(drag); dragRef.current = drag;
  const longPress = useRef<{ timer: number; index: number; x: number; moved: boolean } | null>(null);
  const cutDown = (event: ReactPointerEvent, index: number) => {
    if (!canEdit || pointers.current.size > 1) return;
    const x = event.clientX;
    longPress.current?.timer && window.clearTimeout(longPress.current.timer);
    longPress.current = { index, x, moved: false, timer: window.setTimeout(() => { setReorder({ from: index, to: index }); setSelected(index); }, 450) };
  };
  const cutMove = (event: ReactPointerEvent) => {
    const press = longPress.current;
    if (!press) return;
    if (Math.abs(event.clientX - press.x) > 8 && !reorder) { press.moved = true; window.clearTimeout(press.timer); longPress.current = null; return; }
    if (reorder) {
      const box = scroller.current, rect = box?.getBoundingClientRect();
      if (rect) {
        const at = (event.clientX - rect.left + (box?.scrollLeft ?? 0)) / pxs;
        let to = cuts.findIndex((_, i) => at < starts[i]! + (cuts[i]!.end - cuts[i]!.start)); if (to < 0) to = cuts.length - 1;
        if (to !== reorder.to) setReorder({ from: reorder.from, to });
      }
    }
  };
  const cutUp = (event: ReactPointerEvent, index: number) => {
    const press = longPress.current;
    if (press?.timer) window.clearTimeout(press.timer);
    const wasTap = press && !press.moved && Math.abs(event.clientX - press.x) <= 8 && !reorder;
    longPress.current = null;
    if (reorder) {
      const { from, to } = reorder; setReorder(null);
      if (from === to) return;
      const next = [...cuts]; const [moved] = next.splice(from, 1); next.splice(to, 0, moved!);
      onEditPlan({ ...project.plan, segments: next }, "Reordeno los cortes");
      return;
    }
    if (wasTap) { setSelected(index); seek(starts[index]! + 0.01, false); }
  };
  const split = () => {
    if (!canEdit || selected === null) return;
    const cut = cuts[selected]; if (!cut) return;
    const at = posRef.current, start = starts[selected]!, end = start + (cut.end - cut.start);
    if (at <= start + MIN_CUT || at >= end - MIN_CUT) { onError("Mueve el cabezal dentro del corte para partirlo."); return; }
    const source = cut.start + (at - start);
    const next = cuts.flatMap((item, index) => index === selected ? [{ ...item, start: item.start, end: Number(source.toFixed(3)) }, { ...item, start: Number(source.toFixed(3)), end: item.end }] : [item]);
    onEditPlan({ ...project.plan, segments: next }, "Parto el corte");
  };
  const removeCut = () => {
    if (!canEdit || selected === null) return;
    const next = cuts.filter((_, index) => index !== selected);
    if (!next.length) { onError("No se puede borrar el único corte del montaje."); return; }
    onEditPlan({ ...project.plan, segments: next }, "Borro el corte");
    setSelected(null);
  };
  // Pista de subtítulos: solo los visibles.
  const visibleLeft = (view.left - 100) / pxs, visibleRight = (view.left + view.width + 100) / pxs;
  const trackSubs = useMemo(() => {
    const out: { key: string; left: number; width: number; text: string; muted: boolean; asset: string; sub: VideoSubtitle }[] = [];
    cuts.forEach((cut, index) => {
      const start = starts[index]!, len = cut.end - cut.start, end = start + len;
      if (end < visibleLeft || start > visibleRight) return;
      for (const sub of subtitles) {
        if (sub.asset_id !== cut.asset_id) continue;
        const a = Math.max(sub.start, cut.start), b = Math.min(sub.end, cut.end);
        if (b <= a) continue;
        const left = start + (a - cut.start), right = start + (b - cut.start);
        if (right < visibleLeft || left > visibleRight) continue;
        out.push({ key: `${sub.id}:${index}`, left, width: Math.max(0.2, right - left), text: sub.text, muted: !sub.edited && Boolean(project.settings?.subtitles === "off"), asset: cut.asset_id, sub });
      }
    });
    return out;
  }, [cuts, starts, subtitles, visibleLeft, visibleRight, project.settings?.subtitles]);
  const visibleCuts = cuts.map((cut, index) => ({ cut, index, start: starts[index]!, len: cut.end - cut.start })).filter((item) => item.start + item.len >= visibleLeft && item.start <= visibleRight);
  const ruleStep = pxs >= 40 ? 1 : pxs >= 12 ? 2 : pxs >= 5 ? 5 : pxs >= 2 ? 10 : 30;
  const ruleFrom = Math.max(0, Math.floor(visibleLeft / ruleStep) * ruleStep), ruleTo = Math.min(total, Math.ceil(visibleRight / ruleStep) * ruleStep);
  const ticks: number[] = []; for (let t = ruleFrom; t <= ruleTo + 1e-6; t += ruleStep) ticks.push(Number(t.toFixed(3)));
  const subStyle = styleOf(project);
  const activeCut = cuts[cutIndex];
  const notice = settings.voice_enhancement && settings.voice_enhancement !== "off" ? "La voz limpia y la música no se oyen aquí: pulsa Ver para la vista fiel."
    : settings.music?.asset_id ? "La música no se oye aquí: pulsa Ver para la vista fiel." : "";
  const displayPos = drag && selected === drag.index ? (() => {
    const before = starts[drag.index] ?? 0;
    return before + (drag.edge === "left" ? 0 : drag.start - cuts[drag.index]!.start);
  })() : pos;
  const dragged = drag && selected === drag.index ? drag : null;

  return <div className="agvid-player">
    <div ref={stage} className="agvid-stage" data-format={stageFormat} data-playing={playing || undefined} data-highlight={highlight ? true : undefined}>
      <video ref={videoA} className="agvid-video" data-slot="0" playsInline preload="auto" muted={Boolean(activeCut?.audio_id)} style={{ objectFit: FIT_TEXT[settings.fit ?? "contain"] as CSSProperties["objectFit"] }}
        onClick={() => { if (playingRef.current) pause(); else play(); }}/>
      <video ref={videoB} className="agvid-video" data-slot="1" playsInline preload="auto" style={{ objectFit: FIT_TEXT[settings.fit ?? "contain"] as CSSProperties["objectFit"] }} hidden
        onClick={() => { if (playingRef.current) pause(); else play(); }}/>
      <audio ref={audioRef} preload="auto" hidden/>
      {overlay && <div className="agvid-overlay" data-text={overlay.text}>{overlay.url && <img src={overlay.url} alt=""/>}<span><i className={overlay.text === "Preparando" ? "agvid-spin" : undefined}/>{overlay.text}</span></div>}
      {subtitle && !overlay && <div className="agvid-sub" data-template={subStyle.template} data-position={subStyle.position} style={{ color: subStyle.color, fontSize: `${Math.max(11, subStyle.size / 2.4)}px` }}>
        {subStyle.template === "word" && subtitle.word ? subtitle.word : subtitle.text}
      </div>}
      {highlight && <div className="agvid-stepbox" aria-hidden="true"/>}
      {label && <p className="agvid-steplabel" role="status">{label}</p>}
      <button type="button" className="agvid-playbtn" aria-label={playing ? "Pausar" : "Reproducir"} onClick={() => { if (playingRef.current) pause(); else play(); }}>{playing ? <Pause size={18}/> : <Play size={18}/>}</button>
    </div>
    {notice && <p className="agvid-notice">{notice}</p>}
    {!cuts.length && <p className="agvid-emptyline">Sube un vídeo o pide al agente que monte uno.</p>}
    {busy && <p className="agvid-lock" role="status">El agente está editando. Espera o pulsa <button type="button" onClick={onCancel}>Parar</button> para editar tú.</p>}
    {cuts.length > 0 && <div className="agvid-timeline" data-busy={busy || undefined}>
      <div className="agvid-labels" aria-hidden="true">
        <span title="Vídeo"><Film size={13}/></span>
        <span title="Audio"><AudioLines size={13}/></span>
        <span title="Subtítulos"><Subtitles size={13}/></span>
        {settings.music?.asset_id && <span title="Música"><Music size={13}/></span>}
      </div>
      <div ref={scroller} className="agvid-scroll" onScroll={scroll} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <div className="agvid-content" style={{ width: Math.max(view.width, total * pxs) }}>
          <div className="agvid-ruler" data-ruler onPointerDown={(event) => { onPointerDown(event); scrubStart(event); }} title="Toca o arrastra para mover el tiempo">
            {ticks.map((t) => <span key={t} style={{ left: t * pxs }}>{pxs >= 40 ? clock(t) : `${Math.round(t)}s`}</span>)}
          </div>
          <div className="agvid-track agvid-track-video" data-track="video">
            {visibleCuts.map(({ cut, index, start }) => {
              const asset = project.assets.find((item) => item.id === cut.asset_id);
              const strip = mediaUrl(projectId, cut.asset_id, "strip");
              const live = dragged && dragged.index === index ? dragged : cut;
              const shownStart = dragged && dragged.index === index ? (dragged.edge === "left" ? starts[index]! + (dragged.start - cut.start) : start) : start;
              const shownLen = live.end - live.start;
              const moving = reorder && (reorder.from === index || reorder.to === index);
              return <div key={`${index}:${cut.asset_id}:${cut.start}`} className="agvid-cutblock" role="button" tabIndex={0}
                aria-label={`Corte ${index + 1}, ${clock(shownLen)}, ${asset?.name ?? ""}`} aria-pressed={selected === index}
                data-cut={index} data-selected={selected === index || undefined} data-moving={moving || undefined}
                style={{ left: shownStart * pxs, width: Math.max(2, shownLen * pxs),
                  ...(strip && asset?.prepared?.strip === "ready" ? { backgroundImage: `url(${strip})`, backgroundSize: "auto 100%", backgroundRepeat: "repeat-x" } : {}) }}
                onPointerDown={(event) => { onPointerDown(event); cutDown(event, index); }}
                onPointerMove={cutMove} onPointerUp={(event) => { onPointerUp(event); cutUp(event, index); }} onPointerCancel={() => { longPress.current = null; setReorder(null); }}
                onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(index); seek(start + 0.01, false); } }}>
                <i className="agvid-cutnum">{index + 1}</i>
                {selected === index && canEdit && <>
                  <button type="button" className="agvid-edge agvid-edge-left" aria-label="Recortar el principio" onPointerDown={(event) => edgeDrag(event, index, "left")}><b/></button>
                  <button type="button" className="agvid-edge agvid-edge-right" aria-label="Recortar el final" onPointerDown={(event) => edgeDrag(event, index, "right")}><b/></button>
                </>}
              </div>;
            })}
          </div>
          <div className="agvid-track agvid-track-audio" data-track="audio">
            <canvas ref={waveRef} className="agvid-wave" style={{ width: view.width, height: 30 }} aria-label="Onda de la voz"/>
          </div>
          <div className="agvid-track agvid-track-subs" data-track="subtitles">
            {trackSubs.map((item) => <button key={item.key} type="button" className="agvid-subblock" data-muted={item.muted || undefined}
              style={{ left: item.left * pxs, width: Math.max(4, item.width * pxs) }} title={item.text}
              onClick={() => { seek(item.left + 0.01, false); setEditingSub({ id: item.sub.id, text: item.sub.text }); }}>{item.text}</button>)}
          </div>
          {settings.music?.asset_id && <div className="agvid-track agvid-track-music" data-track="music">
            <div className="agvid-musicbar" style={{ left: 0, width: Math.max(2, total * pxs) }}><Music size={11}/> {project.assets.find((item) => item.id === settings.music?.asset_id)?.name ?? "Música"}</div>
          </div>}
          {highlight && <div className="agvid-region" aria-hidden="true" style={{ left: highlight.from * pxs, width: Math.max(2, (highlight.to - highlight.from) * pxs) }}/>}
          <div ref={head} className="agvid-head" style={{ left: displayPos * pxs }}><i/><span ref={labelRef}>{clock(pos)}</span></div>
        </div>
      </div>
      <div className="agvid-editbar" role="toolbar" aria-label="Editar el corte">
        <span className="agvid-headtime">{clock(pos)} / {clock(total)}</span>
        <button type="button" disabled={!canEdit || selected === null} onClick={split}><Scissors size={14}/>Partir</button>
        <button type="button" disabled={!canEdit || selected === null || cuts.length < 2} onClick={removeCut}><Trash2 size={14}/>Borrar</button>
        <button type="button" disabled={!busy} onClick={onCancel}>Parar</button>
        <span className="agvid-zoom"><button type="button" aria-label="Alejar" onClick={() => setPxs((v) => clamp(v / 1.6, fitPxs, 100))}>−</button><button type="button" aria-label="Acercar" onClick={() => setPxs((v) => clamp(v * 1.6, fitPxs, 100))}>+</button></span>
      </div>
      {editingSub && <form className="agvid-subedit" onSubmit={(event) => { event.preventDefault(); const sub = subtitles.find((item) => item.id === editingSub.id); if (sub && editingSub.text.trim() && editingSub.text.trim() !== sub.text) { onEditSubtitles([{ ...sub, text: editingSub.text.trim(), edited: true }]); } setEditingSub(null); }}>
        <label>Corregir subtítulo<input value={editingSub.text} maxLength={300} disabled={!canEdit} onChange={(event) => setEditingSub({ id: editingSub.id, text: event.target.value })}/></label>
        <button type="submit" disabled={!canEdit}>Guardar</button>
        <button type="button" onClick={() => setEditingSub(null)}>Cerrar</button>
      </form>}
      {selected !== null && selected < cuts.length && <p className="agvid-cutinfo">Corte {selected + 1} · {clock(cuts[selected]!.start)}–{clock(cuts[selected]!.end)} del archivo. Arrastra los bordes para recortar; mantén pulsado y arrastra para reordenar.</p>}
    </div>}
  </div>;

  function onEditSubtitles(next: VideoSubtitle[]) {
    if (!canEdit) return;
    onEditPlan({ ...project.plan, segments: cuts, subtitles: next }, "Corrijo un subtítulo");
  }
}
