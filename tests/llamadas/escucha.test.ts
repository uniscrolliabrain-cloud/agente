// ESCUCHA_EN_VIVO_V1 - se entiende mientras se habla; si esa vía falla, no se pierde la frase.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SpeechGate } from "../../apps/web/src/lib/call-audio.ts";
import { ahead, base64, LiveEar, patience } from "../../apps/web/src/lib/call-listen.ts";

const tick = () => new Promise((r) => setTimeout(r, 5));
const sound = new Float32Array(8);
function room(late = 40, token = async () => "pase") {
  const words: string[] = [], urls: string[] = [], sockets: any[] = [];
  const ear = new LiveEar({ token, onWords: (text) => words.push(text), late, connect: (url) => {
    urls.push(url); const socket = { sent: [] as any[], closed: false, send(data: string) { this.sent.push(JSON.parse(data)); }, close() { this.closed = true; }, readyState: 1, onmessage: null, onclose: null, onerror: null };
    sockets.push(socket); return socket as any;
  } });
  return { ear, words, urls, sockets, say: (message: object, i = sockets.length - 1) => sockets[i].onmessage?.({ data: JSON.stringify(message) }) };
}
test("guarda el principio mientras conecta, enseña las palabras y cierra cada frase en orden", async () => {
  const r = room(); r.ear.start([sound], 16000); r.ear.push(sound); await tick();
  assert.match(r.urls[0]!, /^wss:\/\/api\.elevenlabs\.io\/v1\/speech-to-text\/realtime\?model_id=scribe_v2_realtime&token=pase&audio_format=pcm_16000&commit_strategy=manual&language_code=es$/);
  assert.equal(r.sockets[0].sent.length, 0); r.say({ message_type: "session_started" }); assert.equal(r.sockets[0].sent.length, 2);
  r.say({ message_type: "partial_transcript", text: "Mándale el" }); r.say({ message_type: "partial_transcript", text: "Mándale el presupuesto" });
  const first = r.ear.finish(); assert.equal(r.sockets[0].sent.at(-1).commit, true);
  r.ear.start([sound], 16000); const second = r.ear.finish();
  r.say({ message_type: "committed_transcript", text: " Mándale el presupuesto a Ana. " }); r.say({ message_type: "committed_transcript", text: "Hoy." });
  assert.deepEqual([await first, await second, r.words, r.urls.length], ["Mándale el presupuesto a Ana.", "Hoy.", ["Mándale el", "Mándale el presupuesto"], 1]);
});
test("si se corta, tarda o da error devuelve null; vuelve a conectar y a los dos fallos lo deja", async () => {
  const r = room(); r.ear.start([sound], 16000); await tick(); r.say({ message_type: "session_started" });
  assert.equal(await r.ear.finish(), null, "tarda"); assert.ok(r.sockets[0].closed);
  r.ear.start([sound], 16000); await tick(); const cut = r.ear.finish(); r.say({ message_type: "auth_error", error: "no" }); assert.equal(await cut, null);
  r.ear.start([sound], 16000); await tick(); assert.equal(r.urls.length, 2); assert.equal(await r.ear.finish(), null);
});
test("un ruido o un cierre por estar callado no son fallos; al colgar no queda abierta", async () => {
  const r = room();
  for (let i = 0; i < 4; i += 1) { r.ear.start([sound], 16000); await tick(); r.say({ message_type: "session_started" }); if (i % 2) r.sockets.at(-1).onclose(); else { r.ear.drop(); await new Promise((d) => setTimeout(d, 60)); } }
  r.ear.start([sound], 16000); await tick(); assert.equal(r.urls.length, 5);
  const last = r.ear.finish(); r.ear.close(); assert.equal(await last, null); assert.ok(r.sockets.every((s, i) => i % 2 && i < 4 || s.closed));
  const no = room(40, () => Promise.reject(Error("sin permiso"))); no.ear.start([sound], 16000); await tick(); assert.equal(await no.ear.finish(), null);
});
test("el audio va en PCM de 16 bits y lo entendido se adelanta por palabras nuevas", () => {
  assert.deepEqual([...Buffer.from(base64([new Float32Array([0, 1, -1, 2])]), "base64")], [0, 0, 255, 127, 1, 128, 255, 127]);
  let now = 0; const sent: string[] = [], forward = ahead((text) => sent.push(text), () => now);
  for (const text of ["uno dos", "uno dos tres cuatro", "uno dos tres cuatro cinco seis siete ocho"]) forward.words(text);
  now = 2000; forward.words("uno dos tres cuatro cinco"); forward.words("uno dos tres cuatro cinco seis siete ocho");
  forward.reset(); now = 4000; forward.words("otra frase que empieza"); assert.deepEqual(sent, ["uno dos tres cuatro", "uno dos tres cuatro cinco seis siete ocho", "otra frase que empieza"]);
});
test("espera poco si la frase está cerrada y más si se queda a medias", () => {
  for (const [text, ms] of [["", 700], ["¿Cuánto nos debe Norte?", 400], ["Mándale el presupuesto a.", 1000], ["Quiero que", 1000], ["Pues mira,", 1000], ["Sí.", 700], ["dime cuánto cuesta", 700]] as const) assert.equal(patience(text), ms, text);
  const end = (wait: number) => { const gate = new SpeechGate(); let ms = 0; for (let t = 0; t < 800; t += 20) gate.feed(0.08, 20, false, wait); while (!gate.feed(0.002, 20, false, wait)) ms += 20; return ms; };
  assert.ok(end(400) < 420 && end(1000) > 900);
  const gate = new SpeechGate(); for (let t = 0; t < 800; t += 20) gate.feed(0.08, 20, false); for (let t = 0; t < 300; t += 20) gate.feed(0.002, 20, false);
  gate.feed(0.08, 20, false); assert.equal(gate.resumed, true, "sigue hablando: lo entendido antes ya no cierra la frase"); gate.feed(0.08, 20, false); assert.equal(gate.resumed, false);
});
