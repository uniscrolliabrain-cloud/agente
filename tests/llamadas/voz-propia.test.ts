// VOZ_PROPIA_V1 - voz y dictado de este servidor, su repuesto y lo que ya estaba guardado.
import assert from "node:assert/strict";
import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test, type TestContext } from "node:test";
import { Hono } from "hono";
import { callsRoutes, type CallsDeps } from "../../apps/server/src/calls.ts";
import { AppError } from "../../apps/server/src/errors.ts";
import { attachOwnEar, EAR_PATH, ownService, ownSpeech, Passes } from "../../apps/server/src/own-speech.ts";
import { LiveEar } from "../../apps/web/src/lib/call-listen.ts";

const VOZ = { url: "http://127.0.0.1:8821", key: "llave-voz" }, OIDO = { url: "http://127.0.0.1:8822", key: "llave-oido" };
type Mode = "ok" | "down" | "slow" | "empty" | "cut";
function room(deps: Partial<CallsDeps> = {}, saved: Record<string, unknown> = {}) {
  const calls: { url: string; init: RequestInit }[] = [], db = new Map<string, any>(Object.entries(saved)), state = { voz: "ok" as Mode, oido: "ok" as Mode };
  const http = (async (input: string, init: RequestInit = {}) => {
    calls.push({ url: input, init });
    const mine = input.startsWith(VOZ.url) ? state.voz : input.startsWith(OIDO.url) ? state.oido : null;
    if (mine === "down") throw new TypeError("fetch failed");
    if (mine === "slow") return new Promise<Response>((_, no) => init.signal!.addEventListener("abort", () => no(new Error("tarde"))));
    if (input.endsWith("/voces")) return Response.json({ voces: [{ id: "lola", nombre: "Lola", tipo: "mujer" }] });
    if (input.endsWith("/habla")) return new Response(mine === "empty" ? null : mine === "cut" ? new ReadableStream({ start(out) { out.enqueue(new Uint8Array([7, 0])); }, pull(out) { out.error(new Error("se cayó")); } }) : new Uint8Array([7, 0, 8, 0]));
    if (input.endsWith("/salud")) return Response.json({ ok: true });
    if (input.endsWith("/oir")) return Response.json({ text: mine === "empty" ? "" : " Pásame con Marcos. " });
    if (input.endsWith("/v1/voices")) return Response.json({ voices: [{ voice_id: "v1", name: "Voz uno", preview_url: null }] });
    if (input.includes("/text-to-speech/")) return new Response(new Uint8Array([1, 0]));
    if (input.endsWith("/speech-to-text")) return Response.json({ text: "De Scribe." });
    return Response.json({ token: "pase-scribe" });
  }) as unknown as typeof fetch;
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", "u1"); c.set("ctx", { tenantId: "agntia" }); await next(); });
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 422) as 422));
  app.route("/", callsRoutes({ db: { get: async (_o: string, _k: string, id: string) => db.get(id) ?? null, put: async (_o: string, _k: string, row: { id: string }) => { db.set(row.id, row); } } as never,
    registry: { list: () => [], get: () => undefined } as never, elevenLabsVoiceId: "voz-laia", fetch: http, ...deps }));
  const ask = (path: string, body?: unknown, method = body === undefined ? "GET" : "POST") => app.request(path, { method, ...(body === undefined ? {} : { body: body instanceof Uint8Array ? body as BodyInit : JSON.stringify(body) }) });
  const said = async () => { const r = await ask("/speech", { agent: "home", text: "Hola", rate: 24000 }); return r.ok ? [...new Uint8Array(await r.arrayBuffer())] : r.status; };
  return { ask, said, calls, db, state, look: (voice: unknown) => ask("/agents/home", { voice }, "PUT"), urls: () => calls.splice(0).map((c) => c.url.replace("https://api.elevenlabs.io/v1", "11").replace(/\?.*/, "")) };
}
const LOLA = { id: "lola", name: "Lola", provider: "own" }, FULL = { elevenLabsApiKey: "llave-11", ownVoice: VOZ, ownEar: OIDO }, SOUND = new Uint8Array(200);

test("las voces propias salen junto a las de ElevenLabs y se eligen igual; nadie cambia de voz solo", async () => {
  const r = room(FULL);
  const { voices } = await (await r.ask("/options")).json() as any;
  assert.deepEqual(voices.items.map((v: any) => [v.id, v.provider]), [["lola", "own"], ["v1", undefined]]);
  assert.equal((await (await r.ask("/")).json() as any).agents[0].voice.id, "voz-laia"); r.urls();
  assert.deepEqual([await r.said(), r.urls()], [[1, 0], ["11/text-to-speech/voz-laia/stream"]]);
  assert.deepEqual((await (await r.look(LOLA)).json() as any).voice, LOLA);
  assert.deepEqual([await r.said(), r.calls[0]!.init.headers && new Headers(r.calls[0]!.init.headers).get("authorization"), JSON.parse(String(r.calls[0]!.init.body)), r.urls()], [[7, 0, 8, 0], "Bearer llave-voz", { voz: "lola", texto: "Hola", hz: 24000 }, [`${VOZ.url}/habla`]]);
  assert.equal((await r.look({ id: "lola", name: "x", provider: "otro" })).status, 422);
  assert.doesNotMatch(JSON.stringify([voices, await (await r.ask("/")).json()]), /llave-/);
});
test("lo guardado antes, sin proveedor, sigue siendo de ElevenLabs", async () => {
  const r = room(FULL, { home: { id: "home", voice: { id: "vieja", name: "La de siempre" }, face: { id: "c", name: "Cara" } } });
  assert.deepEqual([await r.said(), r.urls()], [[1, 0], ["11/text-to-speech/vieja/stream"]]);
  await r.look(LOLA); assert.deepEqual(r.db.get("home"), { id: "home", voice: LOLA, face: { id: "c", name: "Cara" }, spare: { id: "vieja", name: "La de siempre" } });
  await r.look({ id: "paul", name: "Paul", provider: "own" }); assert.equal(r.db.get("home").spare.id, "vieja", "cambiar entre propias no pierde el repuesto");
});
test("si la voz propia falla, tarda, llega vacía o se apaga, habla con la de ElevenLabs de esa persona", async () => {
  for (const mode of ["down", "slow", "empty"] as const) {
    const r = room(FULL, { home: { id: "home", voice: LOLA, spare: { id: "vieja", name: "V" } } }); r.state.voz = mode;
    assert.deepEqual([await r.said(), r.urls()], [[1, 0], [`${VOZ.url}/habla`, "11/text-to-speech/vieja/stream"]], mode);
  }
  const off = room({ elevenLabsApiKey: "llave-11" }, { home: { id: "home", voice: LOLA } }); assert.deepEqual([await off.said(), off.urls()], [[1, 0], ["11/text-to-speech/voz-laia/stream"]], "apagada, y sin repuesto guardado: la suya de partida");
  const cut = room(FULL, { home: { id: "home", voice: LOLA } }); cut.state.voz = "cut"; assert.deepEqual(await cut.said(), [7, 0], "a medias: la frase acaba ahí y la llamada sigue");
});
test("sin llave de ElevenLabs se habla y se escucha con lo propio; sin nada, se dice", async () => {
  const r = room({ ownVoice: VOZ, ownEar: OIDO });
  assert.equal((await (await r.ask("/")).json() as any).voice, true);
  assert.deepEqual([await r.said(), r.urls()], [[7, 0, 8, 0], [`${VOZ.url}/habla`]]);
  assert.deepEqual(await (await r.ask("/hear", SOUND)).json(), { text: "Pásame con Marcos." });
  r.state.voz = r.state.oido = "down"; assert.equal(await r.said(), 502); assert.equal((await r.ask("/hear", SOUND)).status, 503);
  const list = await (await r.ask("/options")).json() as any; assert.match(list.voices.error, /no responde/);
  for (const deps of [{}, { ownVoice: VOZ }]) assert.equal((await (await room(deps).ask("/")).json() as any).voice, false, "hace falta hablar y escuchar");
});
test("el dictado propio va primero; si falla o no entiende nada, Scribe", async () => {
  const r = room(FULL), hear = async () => [(await (await r.ask("/hear", SOUND)).json() as any).text, r.urls()];
  assert.deepEqual(await hear(), ["Pásame con Marcos.", [`${OIDO.url}/oir`]]);
  for (const mode of ["down", "empty"] as const) { r.state.oido = mode; assert.deepEqual(await hear(), ["De Scribe.", [`${OIDO.url}/oir`, "11/speech-to-text"]], mode); }
  const off = room({ elevenLabsApiKey: "llave-11", ownVoice: VOZ }); assert.equal((await (await off.ask("/hear", SOUND)).json() as any).text, "De Scribe."); assert.deepEqual(off.urls(), ["11/speech-to-text"], "apagado no se toca");
});
test("el pase de escucha es propio si el servicio vive y de Scribe si no, o si se pide el repuesto", async () => {
  const r = room(FULL), ear = async (query = "") => await (await r.ask(`/ear${query}`, {})).json() as any;
  const mine = await ear(); assert.equal(mine.provider, "own"); assert.ok(mine.token.length >= 40);
  assert.deepEqual(await ear("?spare=1"), { token: "pase-scribe" }); r.state.oido = "down"; assert.deepEqual(await ear(), { token: "pase-scribe" });
  assert.equal((await (await room({ ownVoice: VOZ, ownEar: OIDO }).ask("/ear?spare=1", {})).json() as any).provider, "own", "sin ElevenLabs no hay otro");
  let now = 0; const passes = new Passes(1000, () => now), one = passes.issue(), two = passes.issue();
  assert.deepEqual([passes.use(one), passes.use(one), passes.use(null), passes.use("x")], [true, false, false, false]); now = 1001; assert.equal(passes.use(two), false, "caducado");
});
test("solo vale un servicio de esta máquina y se apaga con una variable", () => {
  assert.deepEqual(ownService("http://127.0.0.1:8822/", " k "), { url: OIDO.url, key: "k" }); assert.ok(ownService(OIDO.url, "k", "1"));
  for (const [url, key, on] of [[OIDO.url, "k", "0"], [OIDO.url, "k", "off"], [OIDO.url, ""], [undefined, "k"], ["http://10.0.0.1:1", "k"], ["https://ejemplo.test", "k"], ["nada", "k"]] as const) assert.equal(ownService(url, key, on), undefined);
});
test("colgar corta la voz que se está generando", async () => {
  const stop = new AbortController(); let cut = false;
  const http = (async (_: string, init: RequestInit) => { init.signal!.addEventListener("abort", () => { cut = true; }); return new Response(new ReadableStream({ start: (out) => out.enqueue(new Uint8Array([1, 0])) })); }) as unknown as typeof fetch;
  const body = await ownSpeech(http, VOZ, { voz: "lola", texto: "Hola", hz: 24000 }, stop.signal); await body!.cancel(); assert.equal(cut, true);
});

const listen = async (t: TestContext, server: Server) => { await new Promise<void>((done) => server.listen(0, "127.0.0.1", done)); t.after(() => { server.closeAllConnections(); server.close(); }); return `http://127.0.0.1:${(server.address() as AddressInfo).port}`; };
test("el directo exige un pase de un solo uso y la llave no llega al navegador", async (t) => {
  let key: string | undefined;
  const inner = createServer(); inner.on("upgrade", (req, socket) => { key = req.headers.authorization; socket.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: acepto\r\n\r\nhola"); socket.on("data", (data) => socket.write(data)); socket.on("error", () => {}); socket.on("end", () => socket.destroy()); });
  const passes = new Passes(), outer = createServer((_, res) => res.end("web")); attachOwnEar(outer, { url: await listen(t, inner), key: "llave-oido" }, passes);
  const base = await listen(t, outer);
  const open = (path: string) => new Promise<{ status: number; accept?: string | undefined; echo?: string }>((done, fail) => {
    const req = request(base + path, { headers: { Connection: "Upgrade", Upgrade: "websocket", "Sec-WebSocket-Key": "x", "Sec-WebSocket-Version": "13" } });
    req.on("response", (res) => { res.resume(); done({ status: res.statusCode! }); }); req.on("error", fail);
    req.on("upgrade", (res, socket, head) => { let seen = head.toString(); const look = () => { if (seen === "holaadios") { socket.destroy(); done({ status: 101, accept: res.headers["sec-websocket-accept"], echo: seen }); } }; socket.on("data", (data) => { seen += data; look(); }); socket.write("adios"); });
    req.end();
  });
  const pass = passes.issue(), path = `${EAR_PATH}?token=${pass}`;
  assert.equal((await open(EAR_PATH)).status, 401); assert.equal((await open(`${EAR_PATH}?token=inventado`)).status, 401); assert.equal(key, undefined, "sin pase no se llega al dictado");
  assert.equal((await open(`/api/otra?token=${pass}`)).status, 404);
  assert.deepEqual(await open(path), { status: 101, accept: "acepto", echo: "holaadios" }); assert.equal(key, "Bearer llave-oido");
  assert.equal((await open(path)).status, 401, "usado"); assert.equal(await (await fetch(base)).text(), "web");
});
test("en el móvil: escucha aquí y, al primer fallo, sigue con Scribe", async (t) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "location"); Object.defineProperty(globalThis, "location", { value: { origin: "https://antesala.test" }, configurable: true }); t.after(() => { if (old) Object.defineProperty(globalThis, "location", old); else delete (globalThis as any).location; });
  const urls: string[] = [], asked: boolean[] = [], sockets: any[] = [], tick = () => new Promise((r) => setTimeout(r, 5)), sound = new Float32Array(8);
  const ear = new LiveEar({ late: 30, onWords() {}, token: async (spare) => { asked.push(spare); return spare ? { token: "scribe" } : { token: "mío", provider: "own" }; }, connect: (url) => { urls.push(url); const s = { send() {}, close() {}, readyState: 1, onmessage: null, onclose: null, onerror: null }; sockets.push(s); return s as any; } });
  const say = (message: object) => sockets.at(-1).onmessage({ data: JSON.stringify(message) });
  ear.start([sound], 48000); await tick(); assert.equal(urls[0], "wss://antesala.test/api/calls/ear/live?token=m%C3%ADo");
  say({ message_type: "session_started" }); const one = ear.finish(); say({ message_type: "committed_transcript", text: "Hola." }); assert.equal(await one, "Hola.");
  ear.start([sound], 48000); assert.equal(await ear.finish(), null, "tarda: la frase entera va por /hear");
  ear.start([sound], 48000); await tick(); assert.deepEqual(asked, [false, true]); assert.match(urls[1]!, /^wss:\/\/api\.elevenlabs\.io\//);
  ear.close();
});
