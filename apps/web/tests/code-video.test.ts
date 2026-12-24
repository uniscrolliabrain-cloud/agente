import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ApiError } from "../src/api/client";
import { clock, cutStarts, uploadVideo, type UploadPort, type VideoAsset } from "../src/workspaces/code-v1/adapters/CodeVideo";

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
