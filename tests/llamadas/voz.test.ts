// CALLS_V1 - quién habla, con qué voz y con qué cara, cambiando de persona varias veces.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CallVoice, isEcho, isNod, phrases, speakable, trimStart, type Speaker, type VoicePorts } from "../../apps/web/src/lib/call-voice.ts";
import { loudspeaker, SpeechGate, wav } from "../../apps/web/src/lib/call-audio.ts";

const tick = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));
const settle = () => tick(60);
const stream = (...parts: number[][]) => new ReadableStream<Uint8Array>({ start(c) { for (const p of parts) c.enqueue(new Uint8Array(p)); c.close(); } });

function room(over: Partial<VoicePorts> = {}, faces = false) {
  const log: string[] = [], open = new Set<string>();
  const speaker = (name: string): Speaker & { left: number } => ({
    left: 0,
    push(pcm) { assert.equal(pcm.length % 2, 0); log.push(`${name}:${new TextDecoder().decode(pcm).trim()}`); this.left = 5; void tick(5).then(() => { this.left = 0; }); },
    end() {}, stop() { this.left = 0; log.push(`${name}:calla`); }, close() { open.delete(name); log.push(`${name}:cierra`); }, level(value) { log.push(`${name}:volumen ${value}`); }, remaining() { return this.left; },
  });
  const ports: VoicePorts = {
    speech: async (key, text) => stream([...new TextEncoder().encode(`${key}>${text}`.padEnd(Math.ceil((key.length + text.length + 1) / 2) * 2))]),
    sound: speaker("altavoz"),
    ...(faces ? { openFace: async (key: string, signal: AbortSignal) => { await tick(3); signal.throwIfAborted(); assert.equal(open.size, 0, "dos caras a la vez"); open.add(`cara-${key}`); return speaker(`cara-${key}`); } } : {}),
    onSpeaker: (key, face) => log.push(`[${key}:${face}]`), onTalking: () => {}, onCaption: () => {}, onProblem: (m) => log.push(`!${m}`),
    ...over,
  };
  return { log, voice: new CallVoice(ports) };
}
const spoken = (log: string[]) => log.filter((l) => l.includes(">"));

test("cambia de uno a otro varias veces: cada uno con su voz y su cara", async () => {
  const { log, voice } = room({}, true);
  for (const [key, text] of [["laia", "Te paso con Marcos."], ["marcos", "Soy Marcos. Ahora Ana. "], ["ana", "Soy Ana"], ["laia", "He vuelto."]] as const) { voice.speaker(key); await settle(); voice.text(text); voice.flush(); await settle(); }
  assert.deepEqual(spoken(log), ["cara-laia:laia>Te paso con Marcos.", "cara-marcos:marcos>Soy Marcos. Ahora Ana.", "cara-ana:ana>Soy Ana", "cara-laia:laia>He vuelto."]);
  assert.deepEqual(log.filter((l) => l.endsWith(":ready]")), ["[laia:ready]", "[marcos:ready]", "[ana:ready]", "[laia:ready]"]);
  voice.close();
});

test("al interrumpir calla, tira lo que llega tarde y no olvida quién está al habla", async () => {
  let late!: (s: ReadableStream<Uint8Array>) => void;
  const { log, voice } = room({ speech: (key, text) => text === "Tarde." ? new Promise((r) => { late = r; }) : Promise.resolve(stream([...new TextEncoder().encode(`${key}>${text} `)].slice(0, 2 * Math.floor((key.length + text.length + 2) / 2)))) });
  voice.speaker("laia"); voice.text("Tarde. ");
  voice.speaker("marcos"); voice.text("Esto no se oye. ");
  await settle();
  voice.interrupt();
  late(stream([...new TextEncoder().encode("laia>Tarde.x")]));
  await settle();
  assert.deepEqual(spoken(log), []);
  assert.equal(log.findLast((l) => l.startsWith("[")), "[marcos:none]");
  voice.text("Dime. "); await settle();
  assert.match(spoken(log)[0]!, /marcos>Dime/);
  voice.close();
});

test("sin su voz no habla con la de otro, y sin su cara sigue con su voz", async () => {
  let asked = 0;
  const { log, voice } = room({ speech: async (key) => { if (key === "ana") { asked += 1; throw Object.assign(new Error("Ana todavía no tiene voz."), { status: 409 }); } return stream([...new TextEncoder().encode(`${key}>ok `)].slice(0, 2 * Math.floor((key.length + 4) / 2))); },
    openFace: async (key) => { throw new Error(`${key} sin cara`); } });
  voice.speaker("ana"); voice.text("Hola. "); await settle(); voice.text("Sigo. "); await settle();
  voice.speaker("marcos"); voice.text("Aquí. "); await settle();
  assert.equal(asked, 1);
  assert.deepEqual(spoken(log).map((l) => l.split(">")[0]), ["altavoz:marcos"]);
  assert.ok(log.includes("!marcos sin cara"));
  voice.close();
});

test("si la cara se cae a mitad, la voz sigue por el altavoz", async () => {
  const { log, voice } = room({}, true);
  voice.speaker("marcos"); await settle(); voice.text("Uno. "); await settle();
  voice.faceLost(); voice.text("Dos. "); await settle();
  assert.deepEqual(spoken(log), ["cara-marcos:marcos>Uno.", "altavoz:marcos>Dos."]);
  voice.close();
});

test("al colgar mientras se abre la cara no queda ninguna abierta", async () => {
  let give!: (s: Speaker) => void, closed = false;
  const { voice } = room({ openFace: () => new Promise((r) => { give = r; }) });
  voice.speaker("marcos"); await settle();
  voice.close();
  give({ push() {}, end() {}, stop() {}, close() { closed = true; }, level() {}, remaining: () => 0 });
  await settle();
  assert.equal(closed, true);
});

test("una muestra partida entre dos trozos se recompone", async () => {
  const got: number[] = [];
  const { voice } = room({ speech: async () => stream([1, 2, 3], [4, 5, 6]), sound: { push: (p) => got.push(...p), end() {}, stop() {}, close() {}, level() {}, remaining: () => 0 } });
  voice.speaker("a"); voice.text("Hola. "); await settle();
  assert.deepEqual(got, [1, 2, 3, 4, 5, 6]);
  voice.close();
});

test("se corta por frases y se quita lo que no se dice", () => {
  const p = phrases();
  assert.deepEqual(p.add("Hola, Sr. López. ¿Qué"), ["Hola, Sr. López."]);
  assert.deepEqual(p.add(" tal? Son 3.5 euros"), ["¿Qué tal?"]);
  assert.deepEqual(p.rest(), ["Son 3.5 euros"]);
  assert.equal(speakable("## **Plan** 🚀\n- [Web](https://x.es) y https://y.es"), "Plan Web y el enlace");
  assert.deepEqual(phrases().add("---\n"), []);
  // La voz arranca con el primer trozo que se sostiene solo; después, por frases enteras.
  const quick = phrases();
  assert.deepEqual(quick.add("El presupuesto de Norte son 1,5 mil euros, y si quieres lo"), ["El presupuesto de Norte son 1,5 mil euros,"]);
  assert.deepEqual(quick.add(" bajamos un poco más, aunque yo esperaría a que contesten"), []);
  assert.deepEqual(phrases().add("Sí, claro, vamos a ello"), []);
});

test("el micrófono distingue una frase de un golpe y no confunde la voz del profesional", () => {
  const run = (levels: [number, number][], talking = false) => { const gate = new SpeechGate(), out: string[] = []; for (const [level, ms] of levels) for (let t = 0; t < ms; t += 20) { const r = gate.feed(level, 20, talking); if (r) out.push(r); } return out; };
  assert.deepEqual(run([[0.002, 400], [0.08, 900], [0.002, 1000]]), ["start", "end"]);
  assert.deepEqual(run([[0.002, 400], [0.08, 140], [0.002, 1000]]), ["start", "drop"]);
  assert.deepEqual(run([[0.002, 400], [0.025, 900], [0.002, 1000]], true), []);
  assert.deepEqual(run([[0.002, 400], [0.12, 900]], true), ["start"]);
});

test("el audio que se envía es un WAV correcto", async () => {
  const data = new DataView(await wav([new Float32Array([0, 1, -1])], 16000).arrayBuffer());
  assert.equal(data.byteLength, 50); assert.equal(data.getUint32(24, true), 16000); assert.equal(data.getInt16(46, true), 32767);
});

test("un ruido mientras habla baja la voz y la recupera sin perder ni una frase", async () => {
  const { log, voice } = room();
  voice.speaker("laia"); voice.text("Uno. "); await settle();
  voice.hush(true); voice.text("Dos. "); await settle();
  voice.hush(false); voice.text("Tres. "); await settle();
  assert.deepEqual(spoken(log), ["altavoz:laia>Uno.", "altavoz:laia>Dos.", "altavoz:laia>Tres."]);
  assert.deepEqual(log.filter((l) => l.includes("volumen")), ["altavoz:volumen 0.25", "altavoz:volumen 1"]);
  assert.ok(!log.includes("altavoz:calla"));
  voice.close();
});

test("su propia voz y un «vale» no le quitan la palabra; hablarle sí", () => {
  const said = "He revisado tus tareas y te he preparado tres cosas para hoy, empezando por la propuesta.";
  assert.equal(isEcho("te he preparado tres cosas para hoy", said), true);
  assert.equal(isEcho("espera, cuéntame la segunda cosa", said), false);
  assert.equal(isEcho("para", "Vamos con esto."), false);
  assert.equal(isNod("Vale, sí."), true); assert.equal(isNod("Vale, para"), false); assert.equal(isNod(""), false);
});

test("los trozos pequeños de la red se juntan y no se pierde nada", async () => {
  const got: Uint8Array[] = [], bytes = Array.from({ length: 13_780 }, (_, i) => i % 251);
  const parts = Array.from({ length: 10 }, (_, i) => bytes.slice(i * 1378, (i + 1) * 1378));
  const { voice } = room({ speech: async () => stream(...parts), sound: { push: (p) => got.push(p), end() {}, stop() {}, close() {}, level() {}, remaining: () => 0 } });
  voice.speaker("a"); voice.text("Hola. "); await settle();
  assert.deepEqual(got.flatMap((p) => [...p]), bytes);
  assert.ok(got.length <= 3 && got.slice(0, -1).every((p) => p.length >= 4800));
  voice.close();
});

test("si una frase falla por la red se vuelve a pedir, y las que esperan se piden juntas", async () => {
  const asked: string[] = [];
  const { log, voice } = room({ wait: (ms) => tick(Math.min(ms, 5)), speech: async (key, text) => { asked.push(text); if (asked.length === 1) throw new Error("red"); return stream([...new TextEncoder().encode(`${key}>${text} `)].slice(0, 2 * Math.floor((key.length + text.length + 2) / 2))); } });
  voice.speaker("a"); voice.text("Uno. Dos dos. Tres. "); await settle();
  assert.deepEqual(asked, ["Uno. Dos dos. Tres.", "Uno. Dos dos. Tres."]);
  assert.equal(spoken(log).length, 1); assert.ok(!log.some((l) => l.startsWith("!")));
  voice.close();
});

test("un ruido de fondo parejo no deja la frase abierta", () => {
  const gate = new SpeechGate(), out: string[] = [];
  for (let t = 0; t < 8000; t += 20) { const r = gate.feed(t < 400 ? 0.002 : 0.03 + (t % 60) / 20000, 20, false); if (r) out.push(`${r}@${t}`); }
  assert.equal(out.length, 2); assert.match(out[1]!, /^end@/);
});

/** CARA_APARTE_V1 */
test("la voz no espera a la cara: habla por el altavoz y la cara entra en el primer silencio", async () => {
  let give!: (s: Speaker) => void;
  const face: string[] = [], { log, voice } = room({ openFace: () => new Promise((r) => { give = r; }) });
  voice.speaker("laia"); voice.text("Hola, ya te contesto. "); await settle();
  assert.deepEqual(spoken(log), ["altavoz:laia>Hola, ya te contesto."]);
  assert.ok(!log.includes("[laia:ready]"));
  give({ push() { face.push("suena"); }, end() {}, stop() {}, close() {}, level() {}, remaining: () => 0 }); await settle();
  assert.ok(log.includes("[laia:ready]"));
  voice.text("Sigo. "); await settle();
  assert.deepEqual([face, spoken(log).length], [["suena"], 1]);
  voice.close();
});
test("si pasa a hablar otro, la cara que se estaba abriendo se anula y no se queda abierta", async () => {
  const opened: { key: string; signal: AbortSignal; give: (s: Speaker) => void }[] = []; let closed = 0;
  const { log, voice } = room({ openFace: (key, signal) => new Promise((give) => { opened.push({ key, signal, give }); }) });
  voice.speaker("laia"); await settle(); voice.speaker("marcos"); await settle();
  assert.deepEqual(opened.map((o) => [o.key, o.signal.aborted]), [["laia", true], ["marcos", false]]);
  opened[0]!.give({ push() {}, end() {}, stop() {}, close() { closed += 1; }, level() {}, remaining: () => 0 }); await settle();
  assert.equal(closed, 1); assert.ok(!log.includes("[laia:ready]"));
  voice.close(); assert.equal(opened[1]!.signal.aborted, true);
});
test("una cara lista no entra a mitad de una frase", async () => {
  let left = 40; const { log, voice } = room({ openFace: async () => ({ push() {}, end() {}, stop() {}, close() {}, level() {}, remaining: () => 0 }), wait: () => tick(2),
    sound: { push() {}, end() {}, stop() {}, close() {}, level() {}, remaining: () => left } });
  voice.speaker("laia"); voice.text("Una frase larga. "); voice.flush(); await tick(20);
  assert.ok(!log.includes("[laia:ready]")); left = 0; await settle();
  assert.ok(log.includes("[laia:ready]")); voice.close();
});
/** CORTE_V1 */
test("al cortarle se sabe qué llegó a oírse; si ya había terminado, no hay corte", async () => {
  const { voice } = room({ speech: async (key, text, signal) => text === "Dos." ? new Promise((_, no) => signal.addEventListener("abort", () => no(new DOMException("", "AbortError")))) : stream([...new TextEncoder().encode(`${key}>${text}  `)].slice(0, 2 * Math.floor((key.length + text.length + 3) / 2))) });
  voice.speaker("laia"); voice.text("Uno. "); await settle(); voice.text("Dos. "); await settle();
  assert.equal(voice.interrupt(), "Uno.");
  await settle(); assert.equal(voice.interrupt(), null);
  voice.text("Tres. "); voice.flush(); await settle();
  assert.equal(voice.interrupt(), null, "ya lo había dicho todo");
  assert.equal(voice.interrupt(true), "", "aún escribía y no se había oído nada");
  voice.close();
});
test("si tarda dice que está en ello, solo en silencio, y no cuenta como respuesta oída", async () => {
  const { log, voice } = room();
  voice.speaker("laia"); await settle(); voice.filler(); voice.filler(); await settle();
  assert.deepEqual(spoken(log), ["altavoz:laia>Un momento."]);
  assert.equal(voice.interrupt(true), "");
  voice.text("La respuesta. "); voice.filler(); await settle();
  assert.deepEqual(spoken(log).slice(1), ["altavoz:laia>La respuesta."]); voice.close();
});
test("si contesta el servidor, el navegador no insiste: él ya lo ha hecho", async () => {
  let asked = 0; const { log, voice } = room({ speech: async () => { asked += 1; throw Object.assign(new Error("La voz no responde ahora mismo."), { status: 502 }); } });
  voice.speaker("a"); voice.text("Uno. "); await settle();
  assert.deepEqual([asked, log.filter((l) => l.startsWith("!"))], [1, ["!La voz no responde ahora mismo."]]); voice.close();
});
test("el altavoz empieza con poco margen y lo sube solo si la red va justa", () => {
  const starts: number[] = [], context = { currentTime: 1, destination: {}, createGain: () => ({ connect() {}, gain: { setTargetAtTime() {} } }), createBuffer: (_: number, n: number, rate: number) => ({ duration: n / rate, getChannelData: () => new Float32Array(n) }),
    createBufferSource: () => ({ connect() {}, start(at: number) { starts.push(Math.round((at - context.currentTime) * 1000)); }, stop() {} }) };
  const out = loudspeaker(context as unknown as AudioContext, 1000, context.destination as AudioNode, 0.1), push = () => out.push(new Uint8Array(200));
  push(); context.currentTime = 1.3; push(); context.currentTime = 1.7; push(); context.currentTime = 2.2; push(); out.end(); context.currentTime = 6; push();
  assert.deepEqual(starts, [100, 200, 300, 300, 300]);
});

/** Un tono de esos milisegundos, a 24 kHz y 16 bits. */
const tone = (ms: number, level: number) => { const out = new Int16Array(ms * 24); for (let i = 0; i < out.length; i += 1) out[i] = Math.round(level * Math.sin(i / 4)); return new Uint8Array(out.buffer); };
const cut = (whole: Uint8Array, size: number) => { const trim = trimStart(), out: number[] = []; for (let at = 0; at < whole.length; at += size) out.push(...trim.pass(whole.slice(at, at + size))); return [...out, ...trim.rest()]; };
const joined = (...parts: Uint8Array[]) => Uint8Array.from(parts.flatMap((part) => [...part]));

test("SIN_SILENCIO_V1: quita el silencio del principio, deja margen y no toca lo demás", () => {
  const whole = joined(tone(600, 20), tone(300, 4000), tone(400, 0), tone(200, 4000));
  // Trozos impares: una muestra puede llegar partida.
  for (const size of [whole.length, 2880, 1377]) assert.deepEqual(cut(whole, size), [...whole.slice((600 - 80) * 48)]);
  // Quien ya empieza hablando, o habla muy corto, sale entero.
  const now = tone(300, 4000); assert.deepEqual(cut(now, 999), [...now]);
  const short = tone(8, 4000); assert.deepEqual(cut(short, 100), [...short]);
  // Un chasquido no es voz, y una voz bajísima se oye igual: a los 1,5 s se deja de buscar.
  const click = joined(tone(300, 0), tone(10, 9000), tone(300, 0), tone(200, 4000)); assert.deepEqual(cut(click, 2880), [...click.slice((610 - 80) * 48)]);
  const quiet = tone(1700, 40); assert.deepEqual(cut(quiet, 2880), [...quiet]);
});

test("si la respuesta llega antes de que suene «Un momento», no se dice; si ya suena, la respuesta se prepara a la vez", async () => {
  const say = (text: string) => { const bytes = [...new TextEncoder().encode(`a>${text}`)]; return stream(bytes.length % 2 ? [...bytes, 32] : bytes); };
  const cutOff: string[] = [];
  const first = room({ speech: (_key, text, signal) => text === "Un momento." ? new Promise((_, no) => signal.addEventListener("abort", () => { cutOff.push(text); no(signal.reason); }, { once: true })) : Promise.resolve(say(text)) });
  first.voice.speaker("a"); await settle(); first.voice.filler(); await tick(5);
  first.voice.text("Ya está. "); await settle();
  assert.deepEqual(cutOff, ["Un momento."]);
  assert.deepEqual(spoken(first.log), ["altavoz:a>Ya está."]);
  assert.ok(!first.log.some((line) => line.startsWith("!")));
  first.voice.close();

  const asked: string[] = []; let end!: () => void;
  const second = room({ speech: async (_key, text) => { asked.push(text); return text === "Un momento." ? new ReadableStream<Uint8Array>({ start(c) { c.enqueue(tone(300, 4000)); end = () => c.close(); } }) : say(text); } });
  second.voice.speaker("a"); await settle(); second.voice.filler(); await tick(10);
  second.voice.text("Ya está. "); await tick(5);
  assert.deepEqual(asked, ["Un momento.", "Ya está."]);
  assert.deepEqual(spoken(second.log).filter((line) => line.includes("Ya está")), []);
  end(); await settle();
  assert.equal(spoken(second.log).at(-1), "altavoz:a>Ya está.");
  assert.equal(second.voice.interrupt(true), "Ya está.");
  second.voice.close();
});
