// Unico calculo del tiempo en TypeScript, igual que agntia/timing.py.
// Lo usan el puente y el panel; los casos compartidos viven en video-timing.cases.json.
export const TIMING_EPS = 1e-6;
export interface TimingSegment { asset_id: string; start: number; end: number; audio_id?: string | null; audio_start?: number | null; speed?: number }
export interface TimingPlan { segments: readonly TimingSegment[] }
export type TimingSource = { index: number; asset_id: string; source_time: number; audio_id: string | null; audio_time: number | null };

const speed = (segment: TimingSegment) => (segment.speed && segment.speed > 0 ? segment.speed : 1);
export function segmentLength(segment: TimingSegment): number {
  return Math.max(0, (segment.end - segment.start) / speed(segment));
}
export function planLength(plan: TimingPlan): number {
  return plan.segments.reduce((sum, segment) => sum + segmentLength(segment), 0);
}
function audioRange(segment: TimingSegment): [number, number] | null {
  if (!segment.audio_id) return null;
  const begin = segment.audio_start ?? segment.start;
  return [begin, begin + (segment.end - segment.start)];
}
/** Puntos del montaje donde aparece `second` del archivo `assetId`; puede haber varios. */
export function toOutput(plan: TimingPlan, assetId: string, second: number): number[] {
  const points: number[] = [];
  let cursor = 0;
  for (const segment of plan.segments) {
    const factor = speed(segment), length = segmentLength(segment);
    if (segment.asset_id === assetId && second >= segment.start - TIMING_EPS && second <= segment.end + TIMING_EPS) {
      points.push(cursor + (Math.min(Math.max(second, segment.start), segment.end) - segment.start) / factor);
    }
    const voice = audioRange(segment);
    if (segment.audio_id === assetId && voice) {
      const [begin, finish] = voice;
      if (second >= begin - TIMING_EPS && second <= finish + TIMING_EPS) {
        points.push(cursor + (Math.min(Math.max(second, begin), finish) - begin) / factor);
      }
    }
    cursor += length;
  }
  points.sort((a, b) => a - b);
  const unique: number[] = [];
  for (const point of points) if (!unique.length || Math.abs(point - unique.at(-1)!) > TIMING_EPS) unique.push(point);
  return unique;
}
/** Corte y segundo del archivo que suenan en `second` del montaje. */
export function toSource(plan: TimingPlan, second: number): TimingSource | null {
  const total = planLength(plan);
  if (second < -TIMING_EPS || second > total + TIMING_EPS) return null;
  let cursor = 0;
  for (let index = 0; index < plan.segments.length; index++) {
    const segment = plan.segments[index]!, factor = speed(segment), length = segmentLength(segment), finish = cursor + length;
    const last = index === plan.segments.length - 1;
    const atBoundary = Math.abs(second - finish) <= TIMING_EPS && !last;
    if (second >= cursor - TIMING_EPS && second <= finish + TIMING_EPS && (second < finish - TIMING_EPS || last || !atBoundary)) {
      const offset = Math.min(Math.max(second - cursor, 0), length) * factor, voice = audioRange(segment);
      return { index, asset_id: segment.asset_id, source_time: Math.round((segment.start + offset) * 1e6) / 1e6,
        audio_id: segment.audio_id ?? null, audio_time: voice ? Math.round((voice[0] + offset) * 1e6) / 1e6 : null };
    }
    cursor = finish;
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
  return piece;
}
export interface TimedSubtitle { id: string; asset_id: string; start: number; end: number; text: string; words?: { text: string; start: number; end: number }[] }
export interface PlacedSubtitle { id: string; start: number; end: number; text: string; words: { text: string; start: number; end: number }[] }
/** Subtitulos en segundos del montaje (project_subtitles en el motor). */
export function projectSubtitles(plan: TimingPlan, subtitles: readonly TimedSubtitle[]): PlacedSubtitle[] {
  const cues: PlacedSubtitle[] = [];
  let cursor = 0;
  for (const segment of plan.segments) {
    const factor = speed(segment), voice = audioRange(segment), at = cursor;
    for (const subtitle of subtitles) {
      const range = subtitle.asset_id === segment.asset_id ? [segment.start, segment.end] : voice && subtitle.asset_id === segment.audio_id ? voice : null;
      if (!range) continue;
      const begin = range[0]!, left = Math.max(begin, subtitle.start), right = Math.min(range[1]!, subtitle.end);
      if (right - left <= TIMING_EPS) continue;
      const place = (value: number) => at + (value - begin) / factor;
      cues.push({ id: subtitle.id, start: place(left), end: place(right), text: subtitle.text, words: (subtitle.words ?? []).flatMap((word) => {
        const from = Math.max(left, word.start), to = Math.min(right, word.end);
        return to - from <= TIMING_EPS ? [] : [{ text: word.text, start: place(from), end: place(to) }];
      }) });
    }
    cursor += segmentLength(segment);
  }
  return cues.sort((a, b) => a.start - b.start || a.end - b.end);
}
