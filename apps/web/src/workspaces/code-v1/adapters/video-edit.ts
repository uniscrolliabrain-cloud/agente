// CODE_VIDEO_V1 - cuentas del editor sin pantalla: aspecto de un instante, ediciones con el dedo y repeticion de pasos.
import { txt } from "../../../i18n";
import { cutsLength, cutStarts, type VideoChange, type VideoCut, type VideoOverlay, type VideoPlan, type VideoState, type VideoStep, type VideoSubtitle } from "./CodeVideo";
import { cutSegment, segmentLength } from "./video-timing";

const EPS = 1e-6;
export const MIN_CUT = 0.2;
export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(Math.max(min, max), value));
export const round = (value: number) => Math.round(value * 1000) / 1000;
/** El motor mide la letra por su alto completo; CSS, por el cuadratín (Instrument Sans: 1336/1000). */
export const FONT_RATIO = 1.336;

/** Corte que se ve en `time`. En una frontera, el que empieza. */
export function cutAt(cuts: readonly VideoCut[], starts: readonly number[], time: number) {
  for (let index = cuts.length - 1; index > 0; index--) if (time >= starts[index]! - EPS) return index;
  return cuts.length ? 0 : -1;
}
/** Zoom, color y fundido de un corte a `offset` segundos de su comienzo: las mismas cuentas que hace el motor al exportar. */
export function lookAt(cut: VideoCut, offset: number) {
  const length = segmentLength(cut), part = length > 0 ? clamp(offset / length, 0, 1) : 0, zoom = cut.zoom, color = cut.color;
  const fadeIn = Math.min(cut.fade_in ?? 0, length), fadeOut = Math.min(cut.fade_out ?? 0, length);
  const veil = Math.max(fadeIn > 0 ? 1 - offset / fadeIn : 0, fadeOut > 0 ? 1 - (length - offset) / fadeOut : 0);
  return { transform: zoom ? `scale(${(zoom.start + (zoom.end - zoom.start) * part).toFixed(4)})` : "", origin: zoom ? `${zoom.x * 100}% ${zoom.y * 100}%` : "",
    filter: color ? `brightness(${color.brightness}) contrast(${color.contrast}) saturate(${color.saturation})` : "", veil: clamp(veil, 0, 1), veilColor: cut.fade_color === "white" ? "#fff" : "#000" };
}
export function overlayOpacity(overlay: VideoOverlay, time: number) {
  if (time < overlay.start || time >= overlay.end) return 0;
  return overlay.fade ? clamp(Math.min(time - overlay.start, overlay.end - time) / 0.25, 0.02, 1) : 1;
}

/** Los cortes nuevos cambian los tiempos: los clips dejan de valer y los titulos los recoloca el motor. */
const withCuts = (plan: VideoPlan, segments: VideoCut[]): VideoPlan => ({ ...plan, segments, clips: [] });
export function splitAt(plan: VideoPlan, time: number): VideoPlan | null {
  const starts = cutStarts(plan.segments), index = cutAt(plan.segments, starts, time), cut = plan.segments[index];
  if (!cut) return null;
  const at = time - starts[index]!, length = segmentLength(cut);
  if (at < MIN_CUT || length - at < MIN_CUT) return null;
  return { ...plan, segments: plan.segments.flatMap((item, i) => i === index ? [cutSegment(item, 0, at), cutSegment(item, at, length)] : [item]) };
}
/** Arrastrar un borde `delta` segundos de montaje. Tambien puede recuperar lo ya recortado. */
export function trimEdge(plan: VideoPlan, index: number, edge: "left" | "right", delta: number, duration: number): VideoPlan {
  const cut = plan.segments[index];
  if (!cut) return plan;
  const speed = cut.speed || 1, length = segmentLength(cut);
  let next: VideoCut;
  if (edge === "left") {
    const free = Math.min(cut.start, cut.audio_id ? cut.audio_start ?? cut.start : Infinity) / speed;
    next = cutSegment(cut, clamp(delta, -free, length - MIN_CUT), length);
  } else next = cutSegment(cut, 0, clamp(length + delta, MIN_CUT, (duration - cut.start) / speed));
  if (edge === "left" && cut.fade_in !== undefined) next.fade_in = cut.fade_in;
  if (edge === "right" && cut.fade_out !== undefined) next.fade_out = cut.fade_out;
  return withCuts(plan, plan.segments.map((item, i) => i === index ? { ...next, start: round(next.start), end: round(next.end) } : item));
}
export const removeCut = (plan: VideoPlan, index: number) => withCuts(plan, plan.segments.filter((_, i) => i !== index));
export function moveCut(plan: VideoPlan, from: number, to: number): VideoPlan {
  const segments = [...plan.segments], [moved] = segments.splice(from, 1);
  if (moved) segments.splice(to, 0, moved);
  return withCuts(plan, segments);
}
export function changeCut(plan: VideoPlan, index: number, patch: Partial<VideoCut>): VideoPlan {
  const segments = plan.segments.map((cut, i) => i === index ? { ...cut, ...patch } : cut);
  return patch.speed === undefined ? { ...plan, segments } : withCuts(plan, segments);
}
/** Cambia uno y deja los demas como estan. `null` lo quita. */
export const changeSubtitle = (plan: VideoPlan, id: string, patch: Partial<VideoSubtitle> | null): VideoPlan => ({ ...plan, subtitles: (plan.subtitles ?? []).flatMap((sub) => {
  if (sub.id !== id) return [sub];
  if (!patch) return [];
  // Con otro texto, los tiempos por palabra ya no corresponden.
  return [{ ...sub, ...patch, ...(patch.text !== undefined && patch.text !== sub.text ? { words: [] } : {}), edited: true }];
}) });
export const changeOverlay = (plan: VideoPlan, id: string, patch: Partial<VideoOverlay> | null): VideoPlan =>
  ({ ...plan, overlays: (plan.overlays ?? []).flatMap((item) => item.id !== id ? [item] : patch ? [{ ...item, ...patch }] : []) });
export const newOverlay = (time: number, total: number, extra: Partial<VideoOverlay>): VideoOverlay => {
  const start = round(clamp(time, 0, total - 0.5));
  return { id: crypto.randomUUID().replaceAll("-", ""), kind: "text", start, end: round(Math.min(total, start + 3)), x: 0.5, y: 0.2, size: 72, color: "#ffffff", box: false, fade: true, ...extra };
};

function dropRange(segments: readonly VideoCut[], from: number, to: number) {
  let at = 0;
  return segments.flatMap((cut) => {
    const begin = at, length = segmentLength(cut), end = at += length;
    if (end <= from + EPS || begin >= to - EPS) return [cut];
    return [...(from - begin > EPS ? [cutSegment(cut, 0, from - begin)] : []), ...(end - to > EPS ? [cutSegment(cut, to - begin, length)] : [])];
  });
}
/** Un paso del motor sobre un estado. Solo es para verlo: al acabar cada cambio manda el estado que envia el motor. */
export function applyStep(state: VideoState, step: VideoStep): VideoState {
  const plan = state.plan, set = (patch: Partial<VideoPlan>): VideoState => ({ ...state, plan: { ...plan, ...patch } });
  const item = step as VideoStep & { index: number; to: number; id: string; key: string; before: any; after: any; segment: VideoCut; subtitle: VideoSubtitle; overlay: VideoOverlay; clips: VideoPlan["clips"] };
  switch (step.type) {
    case "remove": case "trim": return set({ segments: dropRange(plan.segments, step.at, step.at + (step.duration ?? 0)) });
    case "split": return { ...state, plan: splitAt(plan, step.at) ?? plan };
    case "move": return set({ segments: moveCut(plan, item.index, item.to).segments });
    case "insert": {
      const starts = cutStarts(plan.segments), index = starts.findIndex((start) => start >= step.at - EPS), segments = [...plan.segments];
      segments.splice(index < 0 ? segments.length : index, 0, item.segment);
      return item.segment ? set({ segments }) : state;
    }
    case "effect": return set({ segments: plan.segments.map((cut, i) => i === item.index ? item.after : cut) });
    case "caption_add": return set({ subtitles: [...(plan.subtitles ?? []), item.subtitle] });
    case "caption_edit": return set({ subtitles: (plan.subtitles ?? []).map((sub) => sub.id === item.id ? item.after : sub) });
    case "caption_remove": return set({ subtitles: (plan.subtitles ?? []).filter((sub) => sub.id !== item.id) });
    case "overlay_add": return set({ overlays: [...(plan.overlays ?? []), item.overlay] });
    case "overlay_edit": return set({ overlays: (plan.overlays ?? []).map((value) => value.id === item.id ? item.after : value) });
    case "overlay_remove": return set({ overlays: (plan.overlays ?? []).filter((value) => value.id !== item.id) });
    case "overlays_follow": return set({ overlays: item.after });
    case "clips": return set({ clips: item.clips ?? [] });
    case "setting": {
      const [key, part] = String(item.key).split("."), settings = { ...(state.settings ?? {}) } as Record<string, any>;
      settings[key!] = part ? { ...settings[key!], [part]: item.after } : item.after;
      return { ...state, settings };
    }
    default: return state;
  }
}

export interface ReplayFrame { state: VideoState; text: string; from: number; to: number; tone: "cut" | "new"; ms: number; step: number; steps: number }
const TOTAL_MS = 7000, MAX_FRAMES = 36;
/** Fotogramas de un cambio del agente: antes de cada recorte se señala lo que se va, y luego se ve cerrarse el hueco. */
export function framesOf(change: VideoChange, previous: VideoState | null): { frames: ReplayFrame[]; end: VideoState | null } {
  const steps = change.steps;
  let state = change.before ?? previous ?? undoAdded(change);
  if (!state) return { frames: [], end: change.after ?? null };
  const size = Math.max(1, Math.ceil(steps.length / MAX_FRAMES)), rounds = Math.ceil(steps.length / size);
  const ms = clamp(TOTAL_MS / Math.max(1, rounds), 160, 1100), frames: ReplayFrame[] = [];
  for (let i = 0; i < steps.length; i += size) {
    const group = steps.slice(i, i + size), last = group.at(-1)!, total = cutsLength(state.plan.segments);
    const from = clamp(last.at, 0, total), shared = { text: last.text, step: Math.min(steps.length, i + size), steps: steps.length };
    const cutting = last.type === "remove" || last.type === "trim";
    if (cutting) frames.push({ ...shared, state, from, to: clamp(last.at + (last.duration ?? 0), from, total), tone: "cut", ms: ms * 0.6 });
    for (const step of group) state = applyStep(state, step);
    if (i + size >= steps.length && change.after) state = change.after;
    const end = cutsLength(state.plan.segments);
    frames.push({ ...shared, state, from: clamp(last.at, 0, end), to: cutting ? clamp(last.at, 0, end) : clamp(last.at + (last.duration ?? 0), 0, end), tone: "new", ms: cutting ? ms * 0.4 : ms });
  }
  return { frames, end: change.after ?? state };
}
/** Los subtítulos llegan por tandas y las intermedias no traen el estado anterior: se deduce quitando lo que añaden. */
function undoAdded(change: VideoChange): VideoState | null {
  if (!change.after || change.steps.some((step) => step.type !== "caption_add")) return null;
  const added = new Set(change.steps.map((step) => (step.subtitle as VideoSubtitle).id));
  return { ...change.after, plan: { ...change.after.plan, subtitles: (change.after.plan.subtitles ?? []).filter((sub) => !added.has(sub.id)) } };
}
export function summaryOf(changes: readonly VideoChange[], time: (value: number) => string) {
  const steps = changes.flatMap((change) => change.steps), kinds = new Map<string, number>();
  for (const step of steps) kinds.set(step.type, (kinds.get(step.type) ?? 0) + 1);
  const count = (type: string) => kinds.get(type) ?? 0, some = (n: number, one: string, many: string) => n ? [n === 1 ? one : many.replace("#", String(n))] : [];
  const parts = steps.length <= 2 ? steps.map((step) => step.text) : [
    ...some(count("remove"), "1 trozo quitado", "# trozos quitados"), ...some(count("trim"), "1 recorte", "# recortes"), ...some(count("move"), "1 corte movido", "# cortes movidos"),
    ...some(count("effect"), "1 efecto", "# efectos"), ...some(count("caption_add"), txt("1 subtítulo"), "# subtítulos"), ...some(count("caption_edit"), txt("1 subtítulo corregido"), "# subtítulos corregidos"),
    ...some(count("overlay_add"), txt("1 título o imagen"), "# títulos o imágenes"),
  ];
  const before = changes.find((change) => change.before)?.before, after = [...changes].reverse().find((change) => change.after)?.after;
  const from = before && cutsLength(before.plan.segments), to = after && cutsLength(after.plan.segments);
  return (parts.length ? parts.join(" · ") : `${steps.length} cambios`) + (from !== undefined && to !== undefined && from !== null && to !== null && Math.abs(from - to) > 0.05 ? (" " + txt("· de {time} a {timeb}", { time: time(from), timeb: time(to) })) : "");
}
