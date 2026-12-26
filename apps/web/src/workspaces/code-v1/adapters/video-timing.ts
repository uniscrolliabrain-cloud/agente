// Unico calculo del tiempo en TypeScript, igual que agntia/timing.py.
// Lo usan el puente y el panel; los casos compartidos viven en video-timing.cases.json.
export const TIMING_EPS = 1e-6;
export interface TimingTransition { type?: string; seconds?: number }
export interface TimingSegment { asset_id: string; start: number; end: number; audio_id?: string | null; audio_start?: number | null; speed?: number; transition?: TimingTransition | null }
export interface TimingPlan { segments: readonly TimingSegment[] }
export type TimingSource = { index: number; asset_id: string; source_time: number; audio_id: string | null; audio_time: number | null };

const speed = (segment: TimingSegment) => (segment.speed && segment.speed > 0 ? segment.speed : 1);
export function segmentLength(segment: TimingSegment): number {
  return Math.max(0, (segment.end - segment.start) / speed(segment));
}
/** Segundos que se solapan este corte y el anterior por la transicion. */
export function transitionSeconds(segment: TimingSegment, previous?: TimingSegment): number {
  if (!previous) return 0;
  const seconds = Number(segment.transition?.seconds ?? 0);
  if (!(seconds > 0)) return 0;
  return Math.min(seconds, segmentLength(segment) * 0.5, segmentLength(previous) * 0.5);
}
/** Segundo del montaje en el que empieza cada corte (con transiciones incluidas). */
export function segmentStarts(plan: TimingPlan): number[] {
  const starts: number[] = [];
  let cursor = 0;
  plan.segments.forEach((segment, index) => {
    const overlap = index > 0 ? transitionSeconds(segment, plan.segments[index - 1]) : 0;
    const start = index === 0 ? 0 : Math.max(0, cursor - overlap);
    starts.push(start);
    cursor = start + segmentLength(segment);
  });
  return starts;
}
export function planLength(plan: TimingPlan): number {
  const starts = segmentStarts(plan);
  if (!plan.segments.length) return 0;
  const last = plan.segments.length - 1;
  return Math.round((starts[last]! + segmentLength(plan.segments[last]!)) * 1e6) / 1e6;
}
function audioRange(segment: TimingSegment): [number, number] | null {
  if (!segment.audio_id) return null;
  const begin = segment.audio_start ?? segment.start;
  return [begin, begin + (segment.end - segment.start)];
}
/** Puntos del montaje donde aparece `second` del archivo `assetId`; puede haber varios. */
export function toOutput(plan: TimingPlan, assetId: string, second: number): number[] {
  const points: number[] = [];
  const starts = segmentStarts(plan);
  plan.segments.forEach((segment, index) => {
    const factor = speed(segment), at = starts[index]!;
    if (segment.asset_id === assetId && second >= segment.start - TIMING_EPS && second <= segment.end + TIMING_EPS) {
      points.push(at + (Math.min(Math.max(second, segment.start), segment.end) - segment.start) / factor);
    }
    const voice = audioRange(segment);
    if (segment.audio_id === assetId && voice) {
      const [begin, finish] = voice;
      if (second >= begin - TIMING_EPS && second <= finish + TIMING_EPS) {
        points.push(at + (Math.min(Math.max(second, begin), finish) - begin) / factor);
      }
    }
  });
  points.sort((a, b) => a - b);
  const unique: number[] = [];
  for (const point of points) if (!unique.length || Math.abs(point - unique.at(-1)!) > TIMING_EPS) unique.push(point);
  return unique;
}
/** Corte y segundo del archivo que suenan en `second` del montaje. */
export function toSource(plan: TimingPlan, second: number): TimingSource | null {
  const starts = segmentStarts(plan), total = planLength(plan);
  if (second < -TIMING_EPS || second > total + TIMING_EPS) return null;
  for (let index = 0; index < plan.segments.length; index++) {
    const segment = plan.segments[index]!, factor = speed(segment), length = segmentLength(segment);
    const beginAt = starts[index]!, last = index === plan.segments.length - 1;
    const finish = last ? beginAt + length : starts[index + 1]!;
    const atBoundary = Math.abs(second - finish) <= TIMING_EPS && !last;
    if (second >= beginAt - TIMING_EPS && second <= finish + TIMING_EPS && (second < finish - TIMING_EPS || last || !atBoundary)) {
      const offset = Math.min(Math.max(second - beginAt, 0), length) * factor, voice = audioRange(segment);
      return { index, asset_id: segment.asset_id, source_time: Math.round((segment.start + offset) * 1e6) / 1e6,
        audio_id: segment.audio_id ?? null, audio_time: voice ? Math.round((voice[0] + offset) * 1e6) / 1e6 : null };
    }
  }
  return null;
}

/** Trozo [left, right] de un corte, en segundos del montaje. Unica forma de partir un corte (cut_segment en el motor). */
export function cutSegment<T extends TimingSegment & { zoom?: { start: number; end: number } | null; fade_in?: number; fade_out?: number }>(segment: T, left: number, right: number): T {
  const factor = speed(segment), length = segmentLength(segment), tidy = (value: number) => Math.round(value * 1e6) / 1e6;
  const piece: T = { ...segment, start: tidy(segment.start + left * factor), end: tidy(segment.start + right * factor) };
  if (segment.audio_id) piece.audio_start = tidy((segment.audio_start ?? segment.start) + left * factor);
  if (segment.zoom && length > TIMING_EPS) {
    const step = (segment.zoom.end - segment.zoom.start) / length;
    piece.zoom = { ...segment.zoom, start: tidy(segment.zoom.start + step * left), end: tidy(segment.zoom.start + step * right) };
  }
  if (left > TIMING_EPS && segment.fade_in) piece.fade_in = 0;
  if (right < length - TIMING_EPS && segment.fade_out) piece.fade_out = 0;
  if (left > TIMING_EPS && segment.transition) piece.transition = null;
  return piece;
}
export interface TimedSubtitle { id: string; asset_id: string; start: number; end: number; text: string; words?: { text: string; start: number; end: number }[] }
export interface PlacedSubtitle { id: string; start: number; end: number; text: string; words: { text: string; start: number; end: number }[] }
/** Subtitulos en segundos del montaje (project_subtitles en el motor). */
export function projectSubtitles(plan: TimingPlan, subtitles: readonly TimedSubtitle[]): PlacedSubtitle[] {
  const cues: PlacedSubtitle[] = [], starts = segmentStarts(plan);
  plan.segments.forEach((segment, index) => {
    const factor = speed(segment), voice = audioRange(segment), at = starts[index]!;
    const last = index === plan.segments.length - 1;
    const windowEnd = last ? at + segmentLength(segment) : starts[index + 1]!;
    for (const subtitle of subtitles) {
      const range = subtitle.asset_id === segment.asset_id ? [segment.start, segment.end] : voice && subtitle.asset_id === segment.audio_id ? voice : null;
      if (!range) continue;
      const begin = range[0]!, allowed = begin + (windowEnd - at) * factor;
      const left = Math.max(begin, subtitle.start), right = Math.min(range[1]!, subtitle.end, allowed);
      if (right - left <= TIMING_EPS) continue;
      const place = (value: number) => at + (value - begin) / factor;
      cues.push({ id: subtitle.id, start: place(left), end: place(right), text: subtitle.text, words: (subtitle.words ?? []).flatMap((word) => {
        const from = Math.max(left, word.start), to = Math.min(right, word.end);
        return to - from <= TIMING_EPS ? [] : [{ text: word.text, start: place(from), end: place(to) }];
      }) });
    }
  });
  return cues.sort((a, b) => a.start - b.start || a.end - b.end);
}
