// ASISTENTE_VOZ_V1 - a quién se llama, qué se hace con lo dicho y qué no se hace nunca.
import assert from "node:assert/strict";
import { test } from "node:test";
import { orderFor, plainAnswer, saidStop, understand, wokenBy, WAKE_NAMES, type SpokenWord } from "../../apps/web/src/asistente/nombres.ts";
import { Asistente, Told, type Ports, type ToolReply, type View } from "../../apps/web/src/asistente/motor.ts";
import { alike, printOf, unit } from "../../apps/web/src/asistente/huella.ts";

const all = new Set<string>(WAKE_NAMES.map((n) => n.key));
const words = (text: string, conf = 0.95): SpokenWord[] => text.split(" ").filter(Boolean).map((word, i) => ({ word, conf, start: i * 0.3, end: i * 0.3 + 0.28 }));

test("solo se llama con «hey» delante y al principio", () => {
  for (const { key } of WAKE_NAMES) assert.equal(wokenBy(words(`hey ${key} que hoy`), all), key);
  assert.equal(wokenBy(words("hey cloud"), all), "claude");
  for (const other of ["con marcos hey ana", "ana hey ana", "hay banana", "marcos", "hey", "", "hey [unk] ana"]) assert.equal(wokenBy(words(other), all), null, other);
  assert.equal(wokenBy(words("hey ana", 0.4), all), null, "si duda, no");
  assert.equal(wokenBy(words("hey ana"), new Set(["laia"])), null, "a quien se ha apagado no se le llama");
});
test("la frase escrita tiene que nombrar a esa persona", () => {
  const good: [Parameters<typeof orderFor>[0], string, string][] = [["laia", "Hey, Leia, ¿qué tengo hoy?", "¿qué tengo hoy?"], ["claude", "Hey Cloud, revisa el último cambio.", "revisa el último cambio."], ["codex", "Ey, Codecs, ¿cómo va?", "¿cómo va?"],
    ["ana", "Hey, Ana.", ""], ["antonio", "Oye Antonio cuánto llevamos gastado", "cuánto llevamos gastado"], ["ana", "Heyana abre la agenda", "abre la agenda"], ["gonzo", "Hay, Gonso, hazme un juego", "hazme un juego"]];
  for (const [name, text, rest] of good) assert.equal(orderFor(name, text), rest, text);
  for (const [name, text] of [["ana", "Ayer hablé con Ana de la mudanza"], ["laia", "Hay que llamar a la gestoría"], ["pedro", "Hoy viene Pedro"], ["juan", "El rey Juan Carlos"], ["marcos", ""], ["ana", "Hey, banana"]] as const) assert.equal(orderFor(name, text), null, text);
});
test("lo sencillo se resuelve aquí y lo demás va a la persona", () => {
  assert.deepEqual(understand("Para."), { do: "stop" }); assert.deepEqual(understand("Cállate"), { do: "stop" }); assert.deepEqual(understand("Repite, por favor"), { do: "repeat" }); assert.deepEqual(understand("¡Apágate!"), { do: "off" });
  assert.equal((understand("abre la agenda") as any).screen, "agenda"); assert.equal((understand("Llévame al correo, por favor.") as any).screen, "correo"); assert.equal((understand("ábreme las hojas de cálculo") as any).screen, "hojas");
  assert.deepEqual(understand("Resúmeme el día por escrito"), { do: "ask", text: "Resúmeme el día", written: true });
  // Parecidas a una orden, pero son encargos.
  for (const text of ["Para mañana prepárame un resumen", "Abre la agenda y apunta una reunión", "¿Qué tengo hoy?", "Gracias a eso, ¿cuánto ahorramos?"]) assert.equal(understand(text).do, "ask", text);
  assert.equal(saidStop(words("para")), true); assert.equal(saidStop(words("para mañana")), false);
});
test("de Claude y Codex no se leen código ni rutas", () => {
  const said = plainAnswer("## Listo\nHe arreglado el fallo en `apps/web/src/lib/call.ts`.\n```ts\nconst x = 1;\n```\n- Las pruebas pasan.\n| a | b |");
  assert.equal(said, "Listo He arreglado el fallo en ese archivo. Las pruebas pasan.");
  assert.ok(plainAnswer("Una frase bastante larga para llenar. ".repeat(40)).length <= 400); assert.match(plainAnswer("```\nx\n```"), /pantalla/);
});
test("la huella separa voces y pide repetir si no está clara", () => {
  const voice = (seed: number, noise: number) => unit(Array.from({ length: 64 }, (_, i) => Math.sin(seed * (i + 1)) + noise * Math.sin(seed * 7 + i * i)));
  const mine = printOf([0.1, 0.2, 0.15, 0.3, 0.25, 0.2].map((n) => voice(1, n)))!;
  assert.ok(alike(voice(1, 0.2), mine.mark) > mine.limit); assert.ok(alike(voice(5.3, 0.1), mine.mark) < mine.limit); assert.ok(mine.limit >= 0.42 && mine.limit <= 0.46);
  assert.equal(printOf([1, 2.3, 3.9, 5.1, 7.7].map((s) => voice(s, 0))), null); assert.equal(printOf([voice(1, 0)]), null);
});

const settle = async () => { for (let i = 0; i < 30; i += 1) await new Promise((r) => setImmediate(r)); };
function setup(over: Partial<Ports> = {}, heard = "") {
  const log: string[] = [], state = { text: heard, view: null as View | null, talking: false, opened: [] as string[], off: 0, sent: [] as string[], voiced: 0 };
  let waits: (() => void)[] = [];
  const ports: Ports = {
    names: () => all, written: () => false, follow: () => true, isMe: async () => true,
    transcribe: async () => { state.sent.push(state.text); return state.text; },
    ask: async (name, text, onText) => { log.push(`${name}: ${text}`); onText("Tienes dos "); onText("reuniones."); },
    tell: async (name, text) => { log.push(`${name}! ${text}`); return { kind: "stop", text: "largo" }; }, brief: async () => "Hecho.",
    voice: { start: (n) => { log.push(`voz ${n}`); }, text: (d) => { log.push(`dice ${d}`); state.voiced += 1; }, end: async () => {}, stop: () => { state.talking = false; }, get talking() { return state.talking; } },
    open: (s) => { state.opened.push(s); }, off: () => { state.off += 1; }, beep() {}, show: (v) => { state.view = v; },
    wait: (_ms, signal) => new Promise((done) => { waits.push(done); signal.addEventListener("abort", () => done(), { once: true }); }), ...over,
  };
  const motor = new Asistente(ports);
  const say = async (spoken: string, text = spoken) => { state.text = text; await motor.heard({ words: words(spoken), audio: new Blob(), sound: [], rate: 16000 }); await settle(); };
  return { motor, state, log, say, pass: async () => { const now = waits; waits = []; now.forEach((done) => done()); await settle(); } };
}
test("una llamada completa: contesta, sigue atento y se cierra sola", async () => {
  const { say, log, state, pass } = setup();
  await say("hey laia que hoy", "Hey Laia, ¿qué tengo hoy?");
  assert.deepEqual(log, ["voz laia", "laia: ¿qué tengo hoy?", "dice Tienes dos ", "dice reuniones."]);
  assert.equal(state.view?.answer, "Tienes dos reuniones."); assert.equal(state.view?.phase, "done");
  await say("[unk] a que", "¿Y mañana?");
  assert.ok(log.includes("laia: ¿Y mañana?"), "sin repetir el nombre");
  await pass(); assert.equal(state.view?.phase, "waiting");
});
test("lo que no le llama no sale del móvil, y lo que solo se parece no hace nada", async () => {
  const { say, state, log } = setup();
  await say("con marcos y con ana", "Ayer hablé con Marcos y con Ana"); assert.deepEqual(state.sent, [], "no se transcribe");
  await say("hey ana", "Hay una banana en la mesa"); assert.deepEqual(log, []); assert.equal(state.view?.phase, "waiting");
});
test("con «solo mi voz», otra persona no consigue nada, ni si la comprobación falla", async () => {
  for (const isMe of [async () => false, async () => { throw new Error("x"); }]) { const { say, state, log } = setup({ isMe }); await say("hey laia que", "Hey Laia, qué tengo"); assert.deepEqual([state.sent, log], [[], []]); }
});
test("el nombre solo deja unos segundos para pedir", async () => {
  const { say, state, log, pass } = setup();
  await say("hey pedro", "Hey Pedro."); assert.equal(state.view?.phase, "listening"); await say("[unk]", "Cuéntame lo de ayer"); assert.ok(log.includes("pedro: Cuéntame lo de ayer"));
  const again = setup(); await again.say("hey pedro", "Hey Pedro."); await again.pass(); assert.equal(again.state.view?.phase, "waiting"); void pass;
});
test("«para» lo calla y abrir una pantalla no gasta", async () => {
  const { say, state, log, motor } = setup();
  state.talking = true; await say("a la que", "a la que"); assert.equal(state.talking, true, "su propia voz no le corta");
  await say("para", "para"); assert.equal(state.talking, false); assert.equal(state.view?.phase, "waiting");
  await say("hey laia a la", "Hey Laia, abre la agenda"); assert.deepEqual(state.opened, ["agenda"]); assert.deepEqual(log, []);
  await say("hey laia", "Hey Laia, apágate"); assert.equal(state.off, 1); motor.close();
});
test("por escrito no suena", async () => {
  const { say, state, pass } = setup(); await say("hey juan", "Hey Juan, dime qué falta por escrito"); assert.equal(state.voiced, 0); assert.equal(state.view?.answer, "Tienes dos reuniones."); await pass(); assert.equal(state.view?.phase, "done", "se queda para leerla");
});
test("Claude tarda: mientras se habla con otra persona y luego cuenta su resumen sin cortar", async () => {
  let done!: (r: ToolReply) => void; const { say, state, log, motor } = setup({ tell: (name, text) => new Promise((r) => { log.push(`${name}! ${text}`); done = r; }) });
  await say("hey claude", "Hey Claude, arregla el fallo"); assert.deepEqual(log, ["claude! arregla el fallo"]); assert.deepEqual(motor.waitingFor, ["claude"]);
  await say("hey ana", "Hey Ana, ¿cómo vas?"); assert.ok(log.includes("ana: ¿cómo vas?")); assert.deepEqual(motor.waitingFor, ["claude"], "el encargo sigue");
  done({ kind: "stop", text: "x" }); await settle(); assert.equal(state.view?.name, "claude"); assert.equal(state.view?.answer, "Hecho."); assert.ok(log.includes("dice Hecho."));
});
test("si pide permiso no se contesta por voz: hay que tocar", async () => {
  const { say, state } = setup({ tell: async () => ({ kind: "asking", text: "" }) }); await say("hey codex", "Hey Codex, borra la rama");
  assert.match(state.view!.answer, /acéptalo con el dedo/); assert.equal(state.view?.touch, "open-code");
  const off = setup({ tell: async () => { throw new Told("Claude no está abierto en ningún terminal.", "start-tool"); } }); await off.say("hey claude", "Hey Claude, sigue"); assert.equal(off.state.view?.touch, "start-tool"); assert.match(off.state.view!.problem, /no está abierto/);
  const plain = setup({ brief: async () => { throw new Error("sin saldo"); }, tell: async () => ({ kind: "stop", text: "Todo listo. Pasan las pruebas." }) }); await plain.say("hey claude", "Hey Claude, sigue"); assert.equal(plain.state.view?.answer, "Todo listo. Pasan las pruebas.");
});
