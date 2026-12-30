// VOZ_DIRECTA_V1 - voces que conversan solas: quién puede, qué se les cuenta, el puente con OpenRouter (de mentira) y el cambio de voz.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test, type TestContext } from "node:test";
import { Hono } from "hono";
import WebSocket, { WebSocketServer } from "ws";
import { AppError } from "../../apps/server/src/errors.ts";
import { attachOwnEar } from "../../apps/server/src/own-speech.ts";
import { attachVozDirecta, DIRECT_PATH, fresh, Sesiones, vozDirectaKey, vozDirectaRoutes, type Apuntes, type VozDirectaDeps } from "../../apps/server/src/voz-directa.ts";
import { parts, VOCES } from "../../apps/server/src/voz-directa-modelos.ts";
import { Charla, type Enchufe, type Puertos } from "../../apps/web/src/voces/charla.ts";

type Json = Record<string, any>;
const until = async (ok: () => boolean, what: string) => { for (let i = 0; i < 200; i += 1) { if (ok()) return; await new Promise((next) => setTimeout(next, 10)); } assert.fail(`no llegó: ${what}`); };
const LOUD = Buffer.alloc(320, 0x20);

/** El servidor de verdad con un OpenRouter de mentira. `refuse`: contesta ese código en vez de abrir. */
async function room(t: TestContext, options: { refuse?: number; notes?: VozDirectaDeps["notes"]; key?: string; ear?: boolean; cap?: number } = {}) {
  const seen: { url: string; key: string; got: Json[]; send: (event: object) => void; closed: boolean }[] = [];
  const far = createServer(), sockets = new WebSocketServer({ noServer: true });
  far.on("upgrade", (req, socket, head) => {
    if (options.refuse) { socket.end(`HTTP/1.1 ${options.refuse} No\r\nContent-Length: 0\r\n\r\n`); return; }
    sockets.handleUpgrade(req, socket, head, (ws) => {
      const one = { url: req.url!, key: String(req.headers.authorization), got: [] as Json[], send: (event: object) => ws.send(JSON.stringify(event)), closed: false };
      ws.on("message", (raw) => {
        const event = JSON.parse(String(raw)) as Json; one.got.push(event);
        if (event.type === "session.start") one.send({ type: "session.started" });
        if (event.type === "session.update") one.send({ type: "session.updated" });
      });
      ws.on("close", () => { one.closed = true; });
      seen.push(one);
    });
  });
  const sessions = new Sesiones(options.cap ?? 5), asked: Json[] = [], state = { founder: true };
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-user") ?? "u1"); c.set("ctx", { tenantId: "agntia" }); await next(); });
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 422) as 422));
  app.route("/", vozDirectaRoutes({ key: "key" in options ? options.key : "llave-secreta", sessions, allowed: async () => state.founder,
    notes: options.notes ?? (async (_scope, input) => { asked.push(input); return { who: "Eres LAIA.", facts: input.first ? ["Hoy hay dos citas."] : ["Hoy hay dos citas.", `Sobre ${input.words}: 300 euros.`] }; }) }));
  const near = createServer();
  await Promise.all([far, near].map((server) => new Promise<void>((done) => server.listen(0, "127.0.0.1", done))));
  const port = (server: typeof near) => (server.address() as AddressInfo).port;
  if (options.ear) attachOwnEar(near, { url: "http://127.0.0.1:1", key: "x" }, undefined, [DIRECT_PATH]);
  attachVozDirecta(near, { key: "llave-secreta", alone: !options.ear, sessions, url: `ws://127.0.0.1:${port(far)}/realtime` });
  const open = new Set<WebSocket>();
  t.after(() => { for (const ws of open) ws.terminate(); for (const ws of sockets.clients) ws.terminate(); far.close(); near.close(); });
  const post = (path: string, body: unknown, user = "u1") => app.request(path, { method: "POST", body: JSON.stringify(body), headers: { "x-user": user } });
  const plug = (path: string) => { const ws = new WebSocket(`ws://127.0.0.1:${port(near)}${path}`); open.add(ws); ws.on("error", () => {}); return ws; };
  const call = async (voice: string, extra: Json = {}) => {
    const { id, token } = await (await post("/abrir", { voice, ...extra })).json() as { id: string; token: string }, before = seen.length;
    const ws = plug(`${DIRECT_PATH}?token=${token}`), events: Json[] = [], audio: Buffer[] = [], end = { closed: false };
    ws.on("message", (raw, binary) => { if (binary) audio.push(raw as Buffer); else events.push(JSON.parse(String(raw)) as Json); });
    ws.on("close", () => { end.closed = true; });
    if (!options.refuse) await until(() => events.some((event) => event.type === "ready"), "ready");
    return { id, token, ws, events, audio, end, far: seen[before]! };
  };
  return { app, post, plug, call, seen, asked, state };
}

test("solo entra el fundador, la llave nunca sale y se apaga con VOZ_DIRECTA=0", async (t) => {
  const r = await room(t);
  const list = await (await r.app.request("/")).text();
  assert.deepEqual((JSON.parse(list) as Json).voices.map((voice: Json) => [voice.id, voice.notes]), [["gpt-live", true], ["muse", true], ["gemini", false]]);
  const opened = await r.post("/abrir", { voice: "muse" });
  assert.equal(opened.headers.get("cache-control"), "no-store");
  assert.doesNotMatch(list + await opened.text(), /llave-secreta/);
  assert.equal((await r.post("/abrir", { voice: "otra" })).status, 404);
  r.state.founder = false;
  assert.deepEqual([(await r.app.request("/")).status, (await r.post("/abrir", { voice: "muse" })).status, (await r.post("/apuntes", {})).status], [403, 403, 403]);
  assert.equal((await (await room(t, { key: undefined as never })).post("/abrir", { voice: "muse" })).status, 503);
  assert.deepEqual([vozDirectaKey({ OPENROUTER_API_KEY: "k", VOZ_DIRECTA: "0" })], [undefined]);
});

test("sin pase, con uno gastado o por otra ruta no se llega a OpenRouter; con el dictado propio conviven", async (t) => {
  for (const ear of [false, true]) {
    const r = await room(t, { ear }), first = await r.call("muse");
    const status = (path: string) => new Promise<number>((done) => r.plug(path).on("unexpected-response", (_req, res) => done(res.statusCode!)));
    assert.deepEqual([await status(DIRECT_PATH), await status(`${DIRECT_PATH}?token=${first.token}`), await status("/otra")], [401, 401, 404]);
    assert.equal(r.seen.length, 1);
  }
});

test("cada voz arranca en su idioma, con el contexto y lo ya hablado, y suena en el navegador", async (t) => {
  const r = await room(t), said = [{ who: "yo", text: "Hola" }, { who: "voz", text: "Dime" }];
  for (const voice of VOCES) {
    const c = await r.call(voice.id, { said }), [start] = c.far.got as [Json], live = voice.id === "gpt-live";
    assert.deepEqual([new URL(c.far.url, "http://x").searchParams.get("model"), c.far.key], [voice.model, "Bearer llave-secreta"]);
    assert.match(start.session.instructions, /Eres LAIA[\s\S]*Hoy hay dos citas/);
    if (live) assert.deepEqual([start.session.audio.output.voice, start.session.delegation, start.session.input.map((m: Json) => [m.role, m.content[0].type])], ["senda", { type: "client" }, [["user", "input_text"], ["assistant", "output_text"]]]);
    else assert.match(start.session.instructions, /Persona: Hola\nTú: Dime/);
    c.ws.send(LOUD); await until(() => c.far.got.length > 1, "micrófono");
    assert.deepEqual(c.far.got[1], { type: live ? "session.input_audio.append" : "input_audio_buffer.append", audio: LOUD.toString("base64") });
    c.far.send({ type: live ? "session.output_audio.delta" : "response.output_audio.delta", delta: LOUD.toString("base64") });
    c.far.send(live ? { type: "session.output_transcript.delta", delta: "Hola" } : { type: "response.output_audio_transcript.delta", delta: "Hola" });
    c.far.send(live ? { type: "session.input_transcript.delta", delta: "Oye" } : { type: "conversation.item.input_audio_transcription.completed", transcript: "Oye" });
    await until(() => c.events.length >= 3 && c.audio.length === 1, "sonido y texto");
    assert.deepEqual([c.audio[0], c.events.slice(1)], [LOUD, [{ type: "theirs", text: "Hola" }, { type: "mine", text: "Oye", ...(live ? {} : { whole: true }) }]]);
  }
  // Abrir otra voz cuelga la anterior: nunca se pagan dos.
  await until(() => r.seen[0]!.closed && r.seen[1]!.closed, "las anteriores cuelgan");
  assert.equal(r.seen[2]!.closed, false);
});

test("los apuntes llegan en silencio, solo lo nuevo, y Gemini los recibe con la respuesta", async (t) => {
  const r = await room(t);
  const live = await r.call("gpt-live"), send = async (id: string, user?: string) => (await (await r.post("/apuntes", { id, words: "la factura" }, user)).json() as Json).sent;
  assert.equal(await send(live.id, "otra-persona"), 0);
  assert.equal(await send(live.id), 1);
  await until(() => live.far.got.length > 1, "apunte");
  assert.deepEqual(live.far.got[1], { type: "session.thinking.append", event_id: "apunte-1", delegation_id: null, content: "Sobre la factura: 300 euros." });
  assert.equal(await send(live.id), 0, "lo ya contado no se repite");
  live.far.send({ type: "error", error: { client_event_id: "apunte-1", code: "unknown" } });
  await until(() => live.events.some((event) => event.type === "notes" && event.ok === false), "aviso de apunte rechazado");
  assert.equal(live.events.some((event) => event.type === "problem"), false);
  const muse = await r.call("muse"); await send(muse.id); await until(() => muse.far.got.length > 1, "apunte de Muse");
  assert.equal(muse.far.got[1]!.item.role, "system");
  const gemini = await r.call("gemini"); assert.equal(await send(gemini.id), 0);
  gemini.far.send({ type: "response.function_call_arguments.done", call_id: "c1", arguments: "{}" });
  await until(() => gemini.events.some((event) => event.type === "ask"), "encargo");
  gemini.ws.send(JSON.stringify({ type: "answer", id: "c1", text: "Son 300." }));
  await until(() => gemini.far.got.length > 1, "respuesta");
  assert.match(gemini.far.got[1]!.item.output, /^Son 300\.[\s\S]*Sobre la factura/);
});

test("un encargo se contesta una vez y solo si la voz lo pidió", async (t) => {
  const r = await room(t);
  for (const [voice, event, reply] of [
    ["gpt-live", { type: "session.delegation.created", delegation: { id: "d1", target: "client" } }, { type: "session.commentary.append", delegation_id: "d1", content: "Listo." }],
    ["muse", { type: "openrouter.delegation.created", delegation_id: "d1" }, { type: "conversation.item.create", item: { type: "delegation_output", delegation_id: "d1", output: "Listo." } }]] as const) {
    const c = await r.call(voice);
    c.far.send(event); c.far.send(event);
    await until(() => c.events.some((item) => item.type === "ask"), "encargo");
    for (const id of ["inventado", "d1", "d1"]) c.ws.send(JSON.stringify({ type: "answer", id, text: "Listo." }));
    c.ws.send(LOUD); await until(() => c.far.got.length >= 3, "respuesta");
    assert.deepEqual([c.events.filter((item) => item.type === "ask").length, c.far.got.slice(1, -1)], [1, [reply]]);
  }
});

test("si la llave no tiene acceso se dice claro, y colgar cuelga también en OpenRouter", async (t) => {
  const no = await (await room(t, { refuse: 403 })).call("muse");
  await until(() => no.end.closed, "cierre");
  assert.deepEqual(no.events, [{ type: "problem", text: "Tu llave de OpenRouter todavía no tiene acceso a las voces en directo.", end: true }]);
  const yes = await (await room(t)).call("gpt-live");
  yes.ws.close(); await until(() => yes.far.closed, "OpenRouter cuelga");
  assert.equal(yes.far.got.at(-1)!.type, "session.close");
});

test("sin contexto se puede hablar igual, y lo largo se parte sin perder nada", async (t) => {
  const c = await (await room(t, { notes: async () => { throw new Error("caído"); } })).call("muse");
  assert.match(c.far.got[0]!.session.instructions, /no hay datos/);
  const long = Array.from({ length: 300 }, (_, i) => `Dato ${i}.`).join(" "), cut = parts(long);
  assert.ok(cut.length > 1 && cut.every((part) => part.length <= 1200)); assert.equal(cut.join(" "), long);
  const seen = new Set<string>(), notes: Pick<Apuntes, "facts" | "slow"> = { slow: "Urgente", facts: ["a".repeat(50), "corto", "corto"] };
  assert.deepEqual([fresh(notes, seen, 30), fresh(notes, seen, 30)], [["Urgente", "corto"], []]);
});

function talk(over: Partial<Puertos> = {}) {
  const plugs: (Enchufe & { sent: unknown[]; closed: boolean })[] = [], opened: Json[] = [], state = { now: 1000, left: 0, hushed: 0, whispers: [] as string[] };
  const charla = new Charla({
    open: async (voice, said) => { opened.push({ voice, said }); return { id: `s${opened.length}`, token: "t" }; },
    connect: () => { const plug = { binaryType: "", sent: [] as unknown[], closed: false, onmessage: null, onclose: null, send(data: unknown) { plug.sent.push(data); }, close() { plug.closed = true; } } as (typeof plugs)[number]; plugs.push(plug); return plug; },
    whisper: async (_id, words) => { state.whispers.push(words); }, ask: async (words) => `Respuesta a ${words}`, play: () => {}, hush: () => { state.hushed += 1; }, left: () => state.left, where: () => ({}), show: () => {}, now: () => state.now, ...over });
  const say = (event: Json, at = plugs.length - 1) => plugs[at]!.onmessage?.({ data: JSON.stringify(event) });
  return { charla, plugs, opened, state, say };
}
const sound = () => new Uint8Array(LOUD).buffer;

test("cambiar de voz en plena llamada cierra una, abre otra con lo hablado y suma lo gastado con cada una", async (t) => {
  const r = talk(); t.after(() => r.charla.hang());
  await r.charla.use("gpt-live"); r.say({ type: "ready" });
  r.say({ type: "mine", text: "Ho" }); r.say({ type: "mine", text: "la" }); r.say({ type: "theirs", text: "Dime" });
  r.state.now += 60_000;
  await r.charla.use("muse");
  assert.deepEqual([r.plugs[0]!.closed, r.opened[1]], [true, { voice: "muse", said: [{ who: "yo", text: "Hola" }, { who: "voz", text: "Dime" }] }]);
  r.say({ type: "theirs", text: "tarde" }, 0);
  r.say({ type: "ready" }); r.say({ type: "theirs", text: "Si" }); r.say({ type: "theirs", text: "go" }); r.state.now += 30_000;
  assert.deepEqual([r.charla.view.lines.map((line) => line.text), r.charla.spent()], [["Hola", "Dime", "Sigo"], { "gpt-live": 60, muse: 30 }]);
  r.charla.hang(); assert.deepEqual([r.charla.view.state, r.plugs[1]!.closed], ["off", true]);
});

test("mide desde que la persona calla hasta que la voz suena de verdad, y se calla si la interrumpen", async (t) => {
  const r = talk(); t.after(() => r.charla.hang());
  await r.charla.use("muse"); r.say({ type: "ready" });
  r.charla.mic(sound(), 0.1, 40); for (let i = 0; i < 10; i += 1) { r.state.now += 40; r.charla.mic(sound(), 0, 40); }
  r.state.now += 200; r.plugs[0]!.onmessage?.({ data: new ArrayBuffer(320) });
  assert.deepEqual(r.charla.view.times, {}, "un silencio no es una respuesta");
  r.state.now += 100; r.plugs[0]!.onmessage?.({ data: sound() });
  assert.deepEqual(r.charla.view.times, { muse: [700] });
  const before = r.state.hushed; r.say({ type: "stop" }); assert.equal(r.state.hushed, before + 1);
});

test("a Agntia se le pasan las palabras de la persona; si falla, la voz sabe que no consta hecho", async (t) => {
  const asked: string[] = [];
  const r = talk({ ask: async (words, shown) => { asked.push(words, shown); if (asked.length > 2) throw new Error("x"); return "Apuntado."; } }); t.after(() => r.charla.hang());
  await r.charla.use("gpt-live"); r.say({ type: "ready" });
  r.say({ type: "theirs", text: "¿Lo apunto para el jueves?" }); r.say({ type: "ask", id: "d1" }); r.say({ type: "mine", text: "Sí, ese día" });
  assert.equal(r.charla.view.asking, true);
  await until(() => r.plugs[0]!.sent.length === 1, "respuesta");
  assert.deepEqual([asked[1], JSON.parse(String(r.plugs[0]!.sent[0]))], ["Sí, ese día", { type: "answer", id: "d1", text: "Apuntado." }]);
  assert.match(asked[0]!, /^Sí, ese día\n\n.*¿Lo apunto para el jueves\?/);
  r.say({ type: "ask", id: "d2" }); await until(() => r.plugs[0]!.sent.length === 2, "fallo");
  assert.match(JSON.parse(String(r.plugs[0]!.sent[1])).text, /No consta que se haya hecho nada/);
  assert.equal(r.charla.view.asking, false);
  await until(() => r.state.whispers.length > 0, "apuntes"); assert.equal(r.state.whispers[0], "Sí, ese día");
});

/** TOPE_DIRECTO_V1 */
test("lo gastado en una llamada cuenta para el tope del día, y con el tope no se abre otra", async (t) => {
  const r = await room(t, { cap: 0.5 }), one = await r.call("muse");
  one.far.send({ type: "openrouter.session.cost", cost_dollars: 0.6 });
  await until(() => one.events.some((event) => event.type === "cost"), "coste");
  one.ws.close();
  await until(() => one.far.closed, "cierre");
  assert.equal((await r.post("/abrir", { voice: "muse" })).status, 429);
  assert.equal((await r.post("/abrir", { voice: "muse" }, "u2")).status, 200, "el tope es de cada persona");
});
