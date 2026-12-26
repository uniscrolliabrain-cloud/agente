import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ApiError } from "../src/api/client";
import { captionEmoji, clock, cutStarts, cutsLength, mediaUrl, readSavedUpload, removeRange, sameUpload, saveUpload, uploadVideo, type UploadPort, type VideoAsset, type VideoPlan } from "../src/workspaces/code-v1/adapters/CodeVideo";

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

test("el calculo de tiempo del panel es el mismo que el del puente", () => {
  const root = new URL("../../../", import.meta.url), same = (web: string, server: string) => assert.equal(readFileSync(new URL(web, root), "utf8"), readFileSync(new URL(server, root), "utf8"));
  same("apps/web/src/workspaces/code-v1/adapters/video-timing.ts", "apps/server/src/code/video-timing.ts");
  same("apps/web/src/workspaces/code-v1/adapters/video-timing.cases.json", "apps/server/src/code/video-timing.cases.json");
  const cuts = [{ asset_id: "a", start: 5, end: 8 }, { asset_id: "a", start: 1, end: 5, speed: 2 }, { asset_id: "a", start: 0, end: 1 }];
  assert.deepEqual(cutStarts(cuts), [0, 3, 5]);
  assert.equal(cutsLength(cuts), 6);
});

test("el panel edita con el reproductor instantaneo y degrada con un motor sin actualizar", () => {
  const read = (path: string) => readFileSync(new URL(`../src/workspaces/code-v1/${path}`, import.meta.url), "utf8");
  const panel = read("components/VideoPanel.tsx"), player = read("components/VideoPlayer.tsx"), hook = read("hooks/useCodeVideo.ts"), css = read("styles/code-video.css");
  assert.match(panel, /<VideoPlayer /); assert.match(panel, /Ver los pasos/); assert.match(panel, /Aceptar/); assert.match(panel, /Deshacer/);
  assert.match(panel, /motor de vídeo del servidor está sin actualizar/);
  assert.match(player, /waveBytes\(/); assert.match(player, /mediaUrl\(/); assert.match(player, /data-edge/);
  assert.match(hook, /mediaSession\(\)/); assert.match(css, /prefers-reduced-motion/);
});

test("el panel ofrece Déjalo guapo, Texto, Retocar y Exportar con la marca y los ajustes por destino", () => {
  const read = (path: string) => readFileSync(new URL(`../src/workspaces/code-v1/${path}`, import.meta.url), "utf8");
  const panel = read("components/VideoPanel.tsx"), hook = read("hooks/useCodeVideo.ts"), adapter = read("adapters/CodeVideo.ts"), css = read("styles/code-video.css");
  for (const text of ["Déjalo guapo", "Texto", "Retocar", "Exportar", "Hazlo guapo", "Dinámico", "Elegante", "Entrevista", "Anuncio", "Sin cambiar", "Quitar muletillas", "Corregir", "Textos para publicar", "Buscar cortos", "Para verlo, envío algunas imágenes a Google", "Rebote", "Palabra clave", "Guardar marca", "Emoji", "Quitar palabra", "Recuperar"]) assert.match(panel, new RegExp(text));
  for (const text of ["Transición", "Mezcla", "Deslizar", "Sin transición"]) assert.match(read("components/VideoPlayer.tsx"), new RegExp(text));
  assert.match(panel, /video\.polish\(/); assert.match(panel, /video\.cleanSpeech\(/); assert.match(panel, /video\.render\("export", exportFormat\)/);
  assert.match(adapter, /readBrand/); assert.match(adapter, /saveBrand/); assert.match(adapter, /polishVideo/); assert.match(adapter, /cleanSpeechVideo/); assert.match(adapter, /createShorts/); assert.match(adapter, /readBrand/);
  assert.match(hook, /polish:/); assert.match(hook, /v3: \(live\?\.editor \?\? 1\) >= 3/);
  assert.match(css, /agvid-keys button\{min-height:44px\}/); assert.match(panel, /jump=\{jump\}/);
  assert.match(read("components/VideoPlayer.tsx"), /captionEmoji\(/);
});

test("quitar un trozo desde Texto recorta los cortes y se puede recuperar", () => {
  const plan: VideoPlan = { segments: [{ asset_id: "a", start: 0, end: 4 }, { asset_id: "b", start: 0, end: 2 }], clips: [] };
  const left = removeRange(plan, 1, 2.5);
  assert.equal(left.length, 3);
  assert.equal(cutsLength(left), 4.5);
  assert.equal(removeRange(plan, 0, 6).length, 0);
  // El primer corte pierde su transicion al quedar delante; los tiempos siguen el contrato compartido.
  const withMove: VideoPlan = { segments: [{ asset_id: "a", start: 1, end: 4 }, { asset_id: "b", start: 0, end: 3, transition: { type: "mix", seconds: 0.4 } }], clips: [] };
  assert.equal(cutsLength(withMove.segments), 5.6);
  assert.deepEqual(cutStarts(withMove.segments), [0, 2.6]);
  const kept = removeRange(withMove, 0, 0.5);
  assert.equal(kept[0]?.transition, null);
  assert.equal(kept.length, 2);
  // Emoji: las mismas palabras que el motor.
  assert.equal(captionEmoji("Este truco funciona", true), "🎯");
  assert.equal(captionEmoji("Este truco funciona", false), "");
  assert.equal(captionEmoji("sin palabra clara", true), "");
});

test("el emoji del panel es el mismo que el del motor", () => {
  const root = new URL("../../../agntia-video/", import.meta.url);
  const exists = (() => { try { readFileSync(new URL("agntia/captions.py", root), "utf8"); return true; } catch { return false; } })();
  if (!exists) return;
  const py = readFileSync(new URL("agntia/captions.py", root), "utf8"), ts = readFileSync(new URL("../src/workspaces/code-v1/adapters/CodeVideo.ts", import.meta.url), "utf8");
  const pairs = [...py.matchAll(/"(\p{L}+)": "([^"]+)"/gu)].filter((match) => /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(match[2]!));
  assert(pairs.length >= 20);
  for (const [, word, emoji] of pairs) assert(ts.includes(word!), `falta ${word}`);
  for (const [, word] of [...ts.matchAll(/([a-záéíóúüñ]+): "([^"]+)"/g)].filter((match) => /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(match[2]!))) assert(py.includes(word!), `sobra ${word}`);
});

test("con el motor nuevo el panel sigue leyendo los pasos del agente, crea cortos y enseña portadas", () => {
  const read = (path: string) => readFileSync(new URL(`../src/workspaces/code-v1/${path}`, import.meta.url), "utf8");
  const panel = read("components/VideoPanel.tsx"), hook = read("hooks/useCodeVideo.ts");
  assert.doesNotMatch(hook, /editor === 2/, "un motor más nuevo no puede apagar los pasos");
  assert.match(panel, /video\.shorts\(picks\)/); assert.match(panel, /coverImage\(id, cover\.index\)/);
  assert.match(panel, /\{canSee && <label/, "sin clave en el motor no se ofrece enviar imágenes");
});
