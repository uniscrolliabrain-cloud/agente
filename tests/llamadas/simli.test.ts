// SIMLI_V1 - la cara de Simli recibe la misma voz, a su ritmo, y si falla la llamada sigue.
import assert from "node:assert/strict";
import { test } from "node:test";
import { openSimliFace, slower, type SimliConnection } from "../../apps/web/src/lib/call-face-simli.ts";

const wave = (hz: number, seconds: number) => {
  const pcm = new Int16Array(24000 * seconds);
  for (let i = 0; i < pcm.length; i += 1) pcm[i] = Math.round(12000 * Math.sin(2 * Math.PI * hz * i / 24000));
  return new Uint8Array(pcm.buffer);
};
const samples = (bytes: Uint8Array) => new Int16Array(bytes.slice().buffer);
const loud = (pcm: Int16Array) => Math.sqrt(pcm.slice(200, -200).reduce((sum, x) => sum + x * x, 0) / (pcm.length - 400));

test("pasa de 24 a 16 kHz sin cambiar el tono, sin cortes entre trozos y sin colar lo que no cabe", () => {
  const voice = wave(440, 1), whole = samples(slower()(voice));
  assert.ok(Math.abs(whole.length - 16000) < 40);
  // Sin el arranque: del silencio a la voz hay un temblor de una unidad.
  const middle = whole.slice(200, 200 + 15000), crossings = middle.reduce((n, x, i) => n + (i && middle[i - 1]! < 0 && x >= 0 ? 1 : 0), 0);
  assert.ok(Math.abs(crossings - 440 * 15 / 16) <= 1, `${crossings} vueltas`);
  assert.ok(Math.abs(loud(whole) / (12000 / Math.SQRT2) - 1) < 0.02);
  const step = slower(), parts: number[] = [];
  for (let at = 0; at < voice.length; at += 4802) parts.push(...samples(step(voice.slice(at, at + 4802))));
  assert.deepEqual(parts, [...whole]);
  assert.ok(loud(samples(slower()(wave(11000, 1)))) < 200, "un agudo que no cabe no se convierte en ruido");
});

function room(start: () => Promise<void> = async () => {}) {
  const log: string[] = [], sent: Uint8Array[] = []; let gone = () => {}, lost = 0;
  const client: SimliConnection = { on: (_event, callback) => { gone = callback; }, start, async stop() { log.push("cerrar"); }, sendAudioData: (audio) => { sent.push(audio); }, ClearBuffer: () => { log.push("callar"); } };
  const video = { srcObject: {} } as HTMLVideoElement, audio = { srcObject: {}, volume: 1 } as HTMLAudioElement, abort = new AbortController();
  return { log, sent, audio, video, abort, drop: () => gone(), lost: () => lost, open: () => openSimliFace("pase", video, audio, abort.signal, () => { lost += 1; }, async () => client) };
}
test("habla, baja el volumen, calla al interrumpir y se cierra una vez", async () => {
  const r = room(), face = await r.open();
  face.push(wave(440, 1));
  assert.ok(face.remaining() > 1000); assert.ok(r.sent.every((part) => part.length <= 6000 && part.length % 2 === 0));
  face.level(0.25); assert.equal(r.audio.volume, 0.25);
  face.stop(); face.stop(); assert.deepEqual([face.remaining(), r.log], [0, ["callar"]]);
  face.close(); face.close(); r.drop();
  assert.deepEqual([r.log, r.lost(), r.video.srcObject], [["callar", "cerrar"], 0, null]);
});
test("si se corta avisa una vez; si no se abre o se cuelga, no queda abierta", async () => {
  const cut = room(), face = await cut.open(); cut.drop(); cut.drop(); face.push(wave(440, 1));
  assert.deepEqual([cut.lost(), cut.sent.length, cut.log], [1, 0, ["cerrar"]]);
  const bad = room(() => Promise.reject("ERROR: INVALID_FACE_ID"));
  await assert.rejects(bad.open(), /Sigue con la voz/); assert.deepEqual([bad.log, bad.lost()], [["cerrar"], 0]);
  const hung = room(() => new Promise(() => {})), opening = hung.open(); setTimeout(() => hung.abort.abort(), 10);
  await assert.rejects(opening, { name: "AbortError" }); assert.deepEqual(hung.log, ["cerrar"]);
});
