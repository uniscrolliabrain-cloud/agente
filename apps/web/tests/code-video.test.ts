import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ApiError } from "../src/api/client";
import { clock, cutStarts, cutsLength, mediaUrl, readSavedUpload, sameUpload, saveUpload, uploadVideo, type UploadPort, type VideoAsset } from "../src/workspaces/code-v1/adapters/CodeVideo";

const asset = { id: "a", name: "x.mp4", duration: 1, has_audio: true, has_video: true } satisfies VideoAsset;
const file = () => new File([new Uint8Array(25)], "x.mp4");

test("la subida va por trozos y, si se corta la red, sigue donde el servidor dice", async () => {
  const sent: [number, number][] = [], parts: number[] = [];
  let stored = 0, cuts = 0;
  const port: UploadPort = {
    start: async (_name, size) => { assert.equal(size, 25); return { id: "u", received: 0, piece: 10 }; },
    state: async () => ({ received: stored }),
    send: async (_id, offset, piece) => {
      sent.push([offset, piece.size]);
      if (offset !== stored) throw new ApiError(409, "upload_position");
      stored += piece.size;
      // El trozo llego, pero la respuesta se perdio: no debe repetirse.
      if (stored === 20 && cuts++ === 0) throw new TypeError("network");
      return stored === 25 ? { received: 25, asset } : { received: stored };
    },
  };
  assert.equal(await uploadVideo(port, file(), (part) => parts.push(part), async () => {}), asset);
  assert.deepEqual(sent, [[0, 10], [10, 10], [20, 5]]);
  assert.equal(parts.at(-1), 1);
});
test("un archivo rechazado no se reintenta", async () => {
  let tries = 0;
  const port: UploadPort = { start: async () => ({ id: "u", received: 0, piece: 10 }), state: async () => ({ received: 0 }), send: async () => { tries++; throw new ApiError(422, "Formato no admitido"); } };
  await assert.rejects(uploadVideo(port, file(), () => {}, async () => {}), /Formato no admitido/);
  assert.equal(tries, 1);
});
test("los tiempos del montaje salen de los cortes", () => {
  assert.deepEqual(cutStarts([{ asset_id: "a", start: 5, end: 8 }, { asset_id: "a", start: 1, end: 2.5 }, { asset_id: "a", start: 0, end: 1 }]), [0, 3, 4.5]);
  assert.equal(clock(125.9), "2:05");
});
test("el boton + ofrece Vídeo solo si el editor existe, y nunca a la vez que el terminal", () => {
  const read = (path: string) => readFileSync(new URL(`../src/workspaces/code-v1/${path}`, import.meta.url), "utf8");
  assert.match(read("components/CodeComposer.tsx"), /\{onVideo&&<button type="button" role="menuitem"/);
  assert.match(read("components/CodeChatShell.tsx"), /onVideo=\{live&&video\.available\?/);
  assert.match(read("components/CodeChatShell.tsx"), /videoOpen=video\.open&&!terminals\.open/);
});

test("la subida reanudada sigue desde lo que el servidor ya tiene y avisa del id", async () => {
  const sent: [string, number, number][] = []; const ids: string[] = [];
  const port: UploadPort = {
    start: async () => { throw new Error("no debe empezar de cero"); },
    state: async () => ({ received: 10 }),
    send: async (id, offset, piece) => { sent.push([id, offset, piece.size]); return offset + piece.size >= 25 ? { received: 25, asset } : { received: offset + piece.size }; },
  };
  assert.equal(await uploadVideo(port, file(), () => {}, async () => {}, { id: "b".repeat(32), received: 10 }, (id) => ids.push(id)), asset);
  assert.deepEqual(sent, [["b".repeat(32), 10, 15]]);
  assert.deepEqual(ids, ["b".repeat(32)]);
});

test("la subida en curso se recuerda solo para el mismo archivo y caduca a los 7 días", () => {
  const store = new Map<string, string>();
  (globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) };
  const project = "a".repeat(32), upload = "b".repeat(32);
  const date = Date.now() - 60_000;
  saveUpload({ project, upload, name: "movil.mp4", size: 25, date });
  const found = readSavedUpload();
  assert.deepEqual(found, { project, upload, name: "movil.mp4", size: 25, date });
  assert.equal(sameUpload(found, project, new File([new Uint8Array(25)], "movil.mp4", { lastModified: date })), true);
  assert.equal(sameUpload(found, project, new File([new Uint8Array(26)], "movil.mp4", { lastModified: date })), false);
  assert.equal(sameUpload(found, "c".repeat(32), new File([new Uint8Array(25)], "movil.mp4", { lastModified: date })), false);
  saveUpload({ project, upload, name: "movil.mp4", size: 25, date: Date.now() - 8 * 24 * 3600_000 });
  assert.equal(readSavedUpload(), null);
  saveUpload(null);
  assert.equal(readSavedUpload(), null);
  delete (globalThis as any).localStorage;
});

test("el material ligero solo acepta ids validos y nunca lleva la sesion", () => {
  assert.equal(mediaUrl("a".repeat(32), "b".repeat(32), "proxy"), `/api/code/video/media/${"a".repeat(32)}/proxy/${"b".repeat(32)}`);
  assert.equal(mediaUrl("../x", "b".repeat(32), "wave"), null);
  assert.equal(mediaUrl("a".repeat(32), "b", "strip"), null);
  const source = readFileSync(new URL("../src/workspaces/code-v1/adapters/CodeVideo.ts", import.meta.url), "utf8");
  const media = source.slice(source.indexOf("export function mediaUrl"), source.indexOf("async function raw"));
  assert.doesNotMatch(media, /Authorization|Bearer/);
});

test("las copias del calculo de tiempo son identicas al motor y los cortes usan el mismo calculo", () => {
  const root = new URL("../../../", import.meta.url);
  const server = readFileSync(new URL("apps/server/src/code/video-timing.ts", root), "utf8");
  const web = readFileSync(new URL("apps/web/src/workspaces/code-v1/adapters/video-timing.ts", root), "utf8");
  const engine = readFileSync(new URL("agntia-video/agntia/timing.py", root), "utf8");
  assert.equal(web, server);
  for (const name of ["segment_length", "plan_length", "to_output", "to_source", "project_subtitles"]) assert.match(engine, new RegExp(`def ${name}\\(`));
  const cases = readFileSync(new URL("apps/web/src/workspaces/code-v1/adapters/video-timing.cases.json", root), "utf8");
  assert.equal(cases, readFileSync(new URL("agntia-video/tests/timing-cases.json", root), "utf8"));
  const cuts = [{ asset_id: "a", start: 5, end: 8 }, { asset_id: "a", start: 1, end: 5, speed: 2 }, { asset_id: "a", start: 0, end: 1 }];
  assert.deepEqual(cutStarts(cuts), [0, 3, 5]);
  assert.equal(cutsLength(cuts), 6);
});

test("el panel usa el reproductor instantaneo, la barra del agente y no precarga la exportacion", () => {
  const read = (path: string) => readFileSync(new URL(`../src/workspaces/code-v1/${path}`, import.meta.url), "utf8");
  const panel = read("components/VideoPanel.tsx"), player = read("components/VideoPlayer.tsx"), hook = read("hooks/useCodeVideo.ts"), css = read("styles/code-video.css");
  assert.match(panel, /<VideoPlayer project=\{project\}/);
  assert.match(panel, /Ver los pasos/); assert.match(panel, /Aplicar/); assert.match(panel, /Agentia Code/);
  assert.match(panel, /Borrar vídeo/); assert.match(panel, /Subida a medias/);
  assert.doesNotMatch(panel, /URL\.createObjectURL\(await downloadOutput\(output/);
  assert.match(player, /requestVideoFrameCallback/); assert.match(player, /waveBytes\(/); assert.match(player, /mediaUrl\(/);
  assert.match(player, /Agvid-edge|agvid-edge-left/); assert.match(player, /setReorder/);
  assert.match(hook, /mediaSession\(\)/); assert.match(hook, /10 \* 60_000/); assert.match(hook, /undoVideoChange\(id, group, revision, force\)/);
  assert.match(css, /prefers-reduced-motion/); assert.match(css, /linear-gradient\(90deg,#7950c7,#c9a44b\)/);
});
