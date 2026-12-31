// Comprueba el servidor del podcast sin salir a la red: permiso, llave, tope de minutos, encargo y apuntes.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { podcastCap, podcastRoutes, type PodcastDeps } from "../apps/server/src/podcast.ts";

const abre = (deps: Partial<PodcastDeps> = {}) => {
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", "persona-1"); c.set("ctx", { tenantId: "empresa-1" }); await next(); });
  app.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 500));
  app.route("/", podcastRoutes({ key: "secreta", allowed: async () => true, notes: async () => ({ who: "Eres LAIA.", facts: ["Reunión a las diez", "x".repeat(2500)], slow: "Habla de Marta" }), ...deps }));
  return (path: string, body?: object) => app.request(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
};
const encargo = { titulo: "Mi episodio", briefing: "Pregunta por el taller", texto: "El taller abrió en mayo", minutos: 10 };
const nuance = (visto: { url?: string; init?: RequestInit } = {}) => (async (url: string, init: RequestInit) => { Object.assign(visto, { url, init }); return Response.json({ token: "pase" }); }) as unknown as typeof fetch;

test("abre la entrevista con el encargo, sin herramientas y sin enseñar la llave ni quién es", async () => {
  const visto: { url?: string; init?: RequestInit } = {}, r = await abre({ fetch: nuance(visto) })("/entrevista", encargo);
  assert.deepEqual(await r.json(), { token: "pase", minutos: 10 }); assert.equal(r.headers.get("cache-control"), "no-store");
  const cuerpo = JSON.parse(String(visto.init!.body)); assert.equal(cuerpo.interface_setup.delegation.type, "none"); assert.equal(cuerpo.interface_setup.video.input.camera, false);
  const p: string = cuerpo.personality.system_prompt; assert.match(p, /\[Briefing\]\nMi episodio\nPregunta por el taller/); assert.match(p, /\[Text\]\nEl taller abrió/); assert.match(p, /\[Context\]\nHabla de Marta/);
  assert.ok(p.length <= 20_000); assert.ok(!p.includes("Eres LAIA")); assert.ok(!String(visto.init!.body).includes("persona-1"));
});
test("un encargo lleno cabe entero en lo que admite Nuance", async () => {
  const visto: { init?: RequestInit } = {}; await abre({ fetch: nuance(visto) })("/entrevista", { ...encargo, titulo: "t".repeat(120), briefing: "b".repeat(3000), texto: "z".repeat(9000) });
  const p: string = JSON.parse(String(visto.init!.body)).personality.system_prompt; assert.ok(p.length <= 20_000); assert.ok(p.includes("z".repeat(9000))); assert.match(p, /\[Context\]/);
});
test("si no se quiere el contexto de Agntia, no se pide ni se manda", async () => {
  let pedido = 0; const visto: { init?: RequestInit } = {}, post = abre({ fetch: nuance(visto), notes: async () => { pedido++; return null; } });
  await post("/entrevista", { ...encargo, agntia: false }); assert.deepEqual(await (await post("/turno", { dicho: "hola", agntia: false })).json(), { apuntes: [] }); assert.equal(pedido, 0);
  assert.ok(!JSON.parse(String(visto.init!.body)).personality.system_prompt.includes("[Context]\n"));
});
test("cada turno trae primero lo de Slow y ninguna línea pasa de lo que admite Nuance", async () => {
  const { apuntes } = await (await abre()("/turno", { dicho: "what about Marta" })).json() as { apuntes: string[] };
  assert.equal(apuntes[0], "Habla de Marta"); assert.ok(apuntes.length > 2 && apuntes.every((l) => `[Context] ${l}`.length <= 2000));
  assert.deepEqual(await (await abre({ notes: async () => { throw new Error("caído"); } })("/turno", { dicho: "a" })).json(), { apuntes: [] });
});
test("el tope del día se respeta, también con dos a la vez, y un fallo devuelve sus minutos", async () => {
  const post = abre({ fetch: nuance(), cap: 15 }), dos = await Promise.all([post("/entrevista", encargo), post("/entrevista", encargo)]);
  assert.deepEqual(dos.map((r) => r.status).sort(), [200, 429]); assert.deepEqual(await (await post("/")).json(), { listo: true, quedan: 5 });
  const roto = abre({ fetch: (async () => new Response("", { status: 500 })) as unknown as typeof fetch, cap: 15 }); assert.equal((await roto("/entrevista", encargo)).status, 502); assert.equal((await (await roto("/")).json() as { quedan: number }).quedan, 15);
  assert.equal(podcastCap({}), 60); assert.equal(podcastCap({ PODCAST_MINUTOS_DIA: "0" }), 0); assert.equal(podcastCap({ PODCAST_MINUTOS_DIA: "x" }), 60);
});
test("sin permiso no entra nadie y sin llave lo dice", async () => {
  const cerrado = abre({ allowed: async () => false }); for (const r of [await cerrado("/"), await cerrado("/entrevista", encargo), await cerrado("/turno", { dicho: "a" })]) assert.equal(r.status, 403);
  const sin = abre({ key: undefined }); assert.equal((await sin("/entrevista", encargo)).status, 503); assert.equal((await (await sin("/")).json() as { listo: boolean }).listo, false);
});
test("la clave de Nuance se encuentra con el nombre que tiene en Doppler", async () => {
  const { execFileSync } = await import("node:child_process"), config = new URL("../apps/server/src/config.ts", import.meta.url).href;
  for (const nombre of ["MUANCELABS_API_KEY", "NUANCELABS_API_KEY", "NUANCE_API_KEY"]) {
    const env: NodeJS.ProcessEnv = { ...process.env, [nombre]: "de-prueba" }; for (const otro of ["MUANCELABS_API_KEY", "NUANCELABS_API_KEY", "NUANCE_API_KEY"]) if (otro !== nombre) delete env[otro];
    assert.match(execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", `await import(${JSON.stringify(config)}); console.log("clave=" + process.env.NUANCE_API_KEY)`], { env, encoding: "utf8" }), /clave=de-prueba/, nombre);
  }
});
