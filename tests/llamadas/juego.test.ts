// LLAMADA_JUEGO_V1 - en el espacio de juegos se llama solo a Maya y a Gonzo, sin coste y sin que la voz salga de este servidor.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { callsRoutes, type CallsDeps } from "../../apps/server/src/calls.ts";
import { abiertoEnJuego } from "../../apps/server/src/juego.ts";
import { formaDe, QUIETO, Vida } from "../../apps/web/src/lib/cara-viva.ts";

function espacio(casa: boolean, oye = true) {
  const urls: string[] = [], pedido: string[] = []; let pensado = 0;
  const http = (async (url: string, init?: RequestInit) => {
    urls.push(url); if (typeof init?.body === "string") pedido.push(init.body);
    if (!oye && url.startsWith("http://127.0.0.1:2")) return new Response(null, { status: 500 });
    if (url.endsWith("/oir")) return Response.json({ text: "" });
    if (url.endsWith("/habla")) return new Response(new Uint8Array([1, 0, 2, 0]));
    return Response.json({ text: "de fuera", token: "pase-de-fuera" });
  }) as unknown as typeof fetch;
  const deps: CallsDeps = {
    db: { get: async () => null, put: async () => undefined } as never, registry: { all: () => [], get: () => undefined } as never, casa: async () => casa, fetch: http,
    ownVoice: { url: "http://127.0.0.1:1", key: "a" }, ownEar: { url: "http://127.0.0.1:2", key: "b" }, elevenLabsApiKey: "x", anamApiKey: "x", simliApiKey: "x",
    modelVoice: { key: "x", dailyUsd: 100 } as never,
    hearing: async () => { pensado += 1; }, ahead: async () => { pensado += 1; return null; },
  };
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.onError((error, c) => c.json({ error: error.message }, (error as { statusCode?: number; status?: number }).status as never ?? 500));
  app.use("*", async (c, next) => { c.set("owner", "hijo"); c.set("ctx", { tenantId: "juego" }); await next(); });
  app.route("/", callsRoutes(deps) as never);
  const pide = (ruta: string, body?: object | Uint8Array) => app.request(ruta, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: body instanceof Uint8Array ? body as never : JSON.stringify(body) });
  return { pide, urls, pedido, pensado: () => pensado };
}

test("solo están Maya y Gonzo, cada uno con su voz de casa y su retrato", async () => {
  const e = espacio(true), hay = await (await e.pide("/")).json() as any;
  assert.deepEqual([hay.voice, hay.video, hay.tools], [true, true, []]);
  assert.deepEqual(hay.agents.map((a: any) => [a.name, a.voice.provider, a.face.provider]), [["Maya", "own", "viva"], ["Gonzo", "own", "viva"]]);
  for (const quien of ["maya", "gonzo"]) assert.equal((await e.pide("/speech", { agent: quien, text: "Hola", rate: 24000 })).status, 200);
  assert.notEqual(JSON.parse(e.pedido[0]!).voz, JSON.parse(e.pedido[1]!).voz);
  for (const quien of ["home", "claude", "agntia-marcos"]) assert.notEqual((await e.pide("/speech", { agent: quien, text: "Hola", rate: 24000 })).status, 200, quien);
  assert.notEqual((await e.pide("/face", { agent: "gonzo" })).status, 200);
  assert.ok(e.urls.every((url) => url.startsWith("http://127.0.0.1:1/")), "nada de fuera");
});

test("la voz de un menor no va a ningún servicio de fuera, aunque falle el dictado propio", async () => {
  for (const oye of [true, false]) {
    const e = espacio(true, oye);
    await e.pide("/ear", {}); await e.pide("/ear?spare=1", {});
    const oido = await e.pide("/hear", new Uint8Array(200));
    assert.equal(oido.status === 200, oye);
    assert.ok(e.urls.length && e.urls.every((url) => url.startsWith("http://127.0.0.1:2/")), e.urls.join());
  }
  const normal = espacio(false, false); await normal.pide("/hear", new Uint8Array(200));
  assert.ok(normal.urls.some((url) => url.includes("elevenlabs")), "en una empresa normal el repuesto sigue");
});

test("no se piensa por adelantado: todo pasa por el chat y su cuidado", async () => {
  const e = espacio(true);
  for (const ruta of ["/ahead", "/hearing"]) assert.equal((await e.pide(ruta, { threadId: "t", text: "hola" })).status, 204);
  assert.equal(e.pensado(), 0);
});

test("en la puerta del espacio solo se abre lo justo para llamar", () => {
  assert.ok(abiertoEnJuego("GET", "/api/calls", false));
  for (const ruta of ["speech", "ear", "hear", "hearing", "ahead", "times"]) assert.ok(abiertoEnJuego("POST", `/api/calls/${ruta}`, false), ruta);
  for (const [metodo, ruta] of [["GET", "/options"], ["GET", "/times"], ["POST", "/face"], ["POST", "/brief"], ["POST", "/sample"], ["PUT", "/agents/maya"], ["GET", "/speech"], ["POST", "/speech/otra"]] as const) assert.ok(!abiertoEnJuego(metodo, `/api/calls${ruta}`, true), ruta);
});

test("la boca sigue a la voz: callada se cierra, con voz se abre", () => {
  const hz = 24000, mudo = new Float32Array(1024), voz = Float32Array.from({ length: 1024 }, (_, i) => 0.3 * Math.sin(2 * Math.PI * 500 * i / hz) + 0.12 * Math.sin(2 * Math.PI * 1300 * i / hz));
  assert.equal(formaDe(mudo, hz).abre, 0);
  const vida = new Vida(() => 0.5); let gesto = QUIETO;
  for (let i = 0; i < 10; i++) gesto = vida.paso(i / 30, 1 / 30, formaDe(voz, hz));
  assert.ok(gesto.abre > 0.3, String(gesto.abre));
  for (let i = 10; i < 30; i++) gesto = vida.paso(i / 30, 1 / 30, formaDe(mudo, hz));
  assert.ok(gesto.abre < 0.05, String(gesto.abre));
});
