import assert from "node:assert/strict";
import test from "node:test";
import type { VideoChange, VideoPlan, VideoState, VideoStep } from "../src/workspaces/code-v1/adapters/CodeVideo";
import { applyStep, changeCut, changeSubtitle, framesOf, lookAt, moveCut, newOverlay, overlayOpacity, removeCut, splitAt, summaryOf, trimEdge } from "../src/workspaces/code-v1/adapters/video-edit";

const cut = (start: number, end: number, extra = {}) => ({ asset_id: "a", start, end, ...extra });
const sub = (id: string, text: string, start: number) => ({ id, asset_id: "a", start, end: start + 1, text, words: [{ text, start, end: start + 1 }], edited: false });
const plan = (patch: Partial<VideoPlan> = {}) => ({ segments: [cut(0, 10)], subtitles: [], overlays: [], clips: [], ...patch }) as unknown as VideoPlan;
const state = (patch: Partial<VideoPlan> = {}): VideoState => ({ plan: plan(patch), settings: {} }) as VideoState;
const range = (value: VideoPlan) => value.segments.map((item) => [item.start, item.end]);
const step = (value: Record<string, unknown>) => ({ text: "x", at: 0, ...value }) as unknown as VideoStep;

test("partir conserva todo el material y no crea trozos minúsculos", () => {
  assert.deepEqual(range(splitAt(plan(), 4)!), [[0, 4], [4, 10]]);
  assert.equal(splitAt(plan(), 0.05), null);
  assert.equal(splitAt(plan(), 9.95), null);
  // A doble velocidad, el segundo 2 del montaje es el 4 del archivo.
  assert.deepEqual(range(splitAt(plan({ segments: [cut(0, 10, { speed: 2 })] as never }), 2)!), [[0, 4], [4, 10]]);
});
test("recortar un borde no pasa del archivo, puede recuperar lo recortado y no deja un corte vacío", () => {
  const base = plan({ segments: [cut(2, 6)] as never });
  assert.deepEqual(range(trimEdge(base, 0, "left", 1, 10)), [[3, 6]]);
  assert.deepEqual(range(trimEdge(base, 0, "left", -5, 10)), [[0, 6]]);
  assert.deepEqual(range(trimEdge(base, 0, "right", 50, 10)), [[2, 10]]);
  const [[start, end]] = range(trimEdge(base, 0, "right", -50, 10)) as [[number, number]];
  assert.ok(Math.abs(end - start - 0.2) < 1e-6);
});
test("mover y borrar cortes invalida los clips; cambiar solo el color no", () => {
  const base = plan({ segments: [cut(0, 1), cut(1, 2), cut(2, 3)] as never, clips: [{ id: "c" }] as never });
  assert.deepEqual(range(moveCut(base, 0, 2)), [[1, 2], [2, 3], [0, 1]]);
  assert.deepEqual(range(removeCut(base, 1)), [[0, 1], [2, 3]]);
  assert.equal(moveCut(base, 0, 2).clips!.length, 0);
  assert.equal(changeCut(base, 0, { speed: 2 }).clips!.length, 0);
  assert.equal(changeCut(base, 0, { color: { brightness: 1, contrast: 1, saturation: 0 } }).clips!.length, 1);
});
test("corregir un subtítulo conserva los demás y quita los tiempos por palabra que ya no valen", () => {
  const base = plan({ subtitles: [sub("1", "ola", 0), sub("2", "dos", 2)] as never });
  const next = changeSubtitle(base, "1", { text: "Hola" }).subtitles!;
  assert.deepEqual(next.map((item) => item.text), ["Hola", "dos"]);
  assert.deepEqual([next[0]!.words!.length, next[0]!.edited, next[1]!.words!.length, next[1]!.edited], [0, true, 1, false]);
  assert.deepEqual(changeSubtitle(base, "1", null).subtitles!.map((item) => item.id), ["2"]);
});
test("zoom, color y fundidos se calculan en el instante del corte", () => {
  const item = cut(0, 4, { zoom: { start: 1, end: 2, x: 0.5, y: 0.25 }, fade_in: 1, fade_out: 1, fade_color: "white" }) as never;
  assert.equal(lookAt(item, 2).transform, "scale(1.5000)");
  assert.equal(lookAt(item, 2).origin, "50% 25%");
  assert.deepEqual([lookAt(item, 0).veil, lookAt(item, 0.5).veil, lookAt(item, 2).veil, lookAt(item, 4).veil], [1, 0.5, 0, 1]);
  assert.equal(lookAt(item, 0).veilColor, "#fff");
});
test("un título nuevo cabe dentro del vídeo y se ve solo en su tramo", () => {
  const title = newOverlay(9.9, 10, { text: "Fin" });
  assert.deepEqual([title.start, title.end], [9.5, 10]);
  assert.equal(overlayOpacity(title, 9), 0);
  assert.equal(overlayOpacity({ ...title, fade: false }, 9.6), 1);
});
test("repetir los pasos del agente llega al mismo montaje que guardó el motor", () => {
  const before = state(), after = state({ segments: [cut(0, 3), cut(4, 7), cut(8, 10)] as never });
  const change = { group: "g", before, after, steps: [step({ type: "remove", at: 3, duration: 1 }), step({ type: "remove", at: 6, duration: 1 })] } as unknown as VideoChange;
  assert.deepEqual(range(change.steps.reduce(applyStep, before).plan), range(after.plan));
  const { frames, end } = framesOf(change, null);
  assert.deepEqual(frames.map((frame) => frame.tone), ["cut", "new", "cut", "new"]);
  assert.equal(end, after);
  assert.equal(summaryOf([{ ...change, steps: [...change.steps, step({ type: "remove", at: 1 })] } as VideoChange], String), "3 trozos quitados · de 10 a 8");
});
test("las tandas de subtítulos sin estado anterior se ven igualmente y muchos pasos no eternizan la animación", () => {
  const all = [sub("1", "uno", 0), sub("2", "dos", 2)], after = state({ subtitles: all as never });
  const { frames } = framesOf({ group: "g", before: null, after, steps: [step({ type: "caption_add", at: 2, subtitle: all[1] })] } as unknown as VideoChange, null);
  assert.equal(frames.length, 1);
  assert.equal(frames[0]!.state.plan.subtitles!.length, 2);
  const steps = Array.from({ length: 300 }, (_, i) => step({ type: "effect", index: 0, after: cut(0, 10), at: i / 100 }));
  const many = framesOf({ group: "g", before: state(), after: state(), steps } as unknown as VideoChange, null).frames;
  assert.ok(many.length <= 36);
  assert.ok(many.reduce((sum, frame) => sum + frame.ms, 0) <= 9000);
});
test("un paso desconocido de un motor más nuevo no rompe el panel", () => {
  const value = state();
  assert.equal(applyStep(value, step({ type: "algo_nuevo" })), value);
});
