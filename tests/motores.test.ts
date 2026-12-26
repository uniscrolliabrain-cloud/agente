import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { languageModelForProfile, paraCasa } from "../apps/server/src/engine/language-model.ts";
import { MOTORES, Motores, motoresRoutes, perfilDe } from "../apps/server/src/motores.ts";

const env = { FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "autor/siempre", FAST_LLM_API_KEY: "or", GEMINI_ELIA: "gem", ENVIDIA_API: "nv" };
const ids = (p: readonly { model: string }[] | undefined) => p?.map((x) => x.model);

test("Modelos: cada motor usa su llave y ninguna prestada", () => {
  assert.equal(new Set(MOTORES.map((m) => m.id)).size, MOTORES.length);
  for (const m of MOTORES) assert.ok(perfilDe(m.id, env), m.id);
  assert.equal(perfilDe("gratis/gemini-3.5-flash-lite", { ...env, GEMINI_ELIA: "", GEMINI_API_KEY: "otra" }), undefined);
  assert.equal(perfilDe("openai/gpt-6-luna", { OPENROUTER_API_KEY: "jev" }), undefined);
  assert.equal(perfilDe("casa/salamandra", { ELIA: "0" }), undefined);
  assert.throws(() => perfilDe("casa/salamandra", { ELIA_URL: "https://example.com" }), /NOT_LOCAL/);
});

test("Modelos: solo quien dirige elige, y vale para su empresa", async () => {
  const db = await createStore({ dataDir: "memory://" }), motores = new Motores(db, env);
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 500));
  app.use(async (c, next) => { c.set("owner", c.req.header("x-quien")!); c.set("ctx", { tenantId: "t" }); await next(); });
  app.route("/", motoresRoutes(motores, async (who) => who === "ana", (_t, _o, person) => person !== "carla"));
  const put = (quien: string, body: unknown, who = "ana") => app.request(`/${quien}`, { method: "PUT", headers: { "x-quien": who, "content-type": "application/json" }, body: JSON.stringify(body) });

  assert.deepEqual(ids((await motores.de("t", "agntia-marcos")).perfiles), ["autor/siempre"], "sin elegir, todo sigue igual");
  assert.equal((await put("marcos", { modelo: "openai/gpt-6-luna" }, "eva")).status, 403);
  assert.equal((await app.request("/", { headers: { "x-quien": "eva" } })).status, 403);
  assert.equal((await put("marcos", { modelo: "openai/gpt-6-luna" })).status, 200);
  assert.deepEqual(ids((await motores.de("t", "agntia-marcos")).perfiles), ["openai/gpt-6-luna", "autor/siempre"]);
  assert.deepEqual(ids((await motores.de("t", "marcos")).perfiles), ["openai/gpt-6-luna", "autor/siempre"]);
  assert.deepEqual(ids((await motores.de("otra", "marcos")).perfiles), ["autor/siempre"]);
  // Un gratis agotado prueba otros gratis antes de pagar.
  await put("laia", { modelo: "z-ai/glm-5.3:free" });
  assert.deepEqual(ids((await motores.de("t")).perfiles), ["z-ai/glm-5.3:free", "nvidia/nemotron-3.5-super-vl-120b-a12b", "gemini-3.5-flash-lite", "autor/siempre"]);
  await put("marcos", { modelo: null }); assert.deepEqual(ids((await motores.de("t", "marcos")).perfiles), ["autor/siempre"]);

  await put("pedro", { encendido: false }); assert.match((await motores.de("t", "agntia-pedro")).enPausa!, /^Pedro está en pausa/);
  await put("pedro", { encendido: true }); assert.equal((await motores.de("t", "agntia-pedro")).enPausa, undefined);
  for (const quien of ["laia", "elia", "slow"]) assert.equal((await put(quien, { encendido: false })).status, 422);
  assert.equal((await put("slow", { modelo: "casa/salamandra" })).status, 422); assert.equal((await put("nadie", {})).status, 404); assert.equal((await put("marcos", { modelo: "http://x" })).status, 422);
  await put("slow", { modelo: "deepseek/deepseek-v4.1-flash-1214" }); assert.deepEqual(ids(await motores.slow("t")), ["deepseek/deepseek-v4.1-flash-1214"]);
  const nvidia = "nvidia-gratis/nemotron-3.5-super-vl-120b-a12b";
  assert.deepEqual(perfilDe(nvidia, env), { provider: "openai", model: "nvidia/nemotron-3.5-super-vl-120b-a12b", apiKey: "nv", baseUrl: "https://integrate.api.nvidia.com/v1" }); assert.equal(perfilDe(nvidia, {}), undefined);
  assert.equal((await put("todos", { modelo: nvidia }, "eva")).status, 403); assert.equal((await put("todos", {})).status, 422); assert.equal((await put("todos", { modelo: nvidia })).status, 200);
  assert.ok(Object.values(await motores.todo("t")).every((q) => q.modelo === nvidia)); assert.equal(Object.keys(await motores.todo("t")).length, 10);
  await put("todos", { modelo: "casa/salamandra" }); assert.deepEqual([(await motores.todo("t")).slow!.modelo, (await motores.todo("t")).marcos!.modelo], [nvidia, "casa/salamandra"]);
  const ficha = await (await app.request("/", { headers: { "x-quien": "ana" } })).text();
  assert.doesNotMatch(ficha, /apiKey|"or"|"gem"|"nv"/); assert.equal((JSON.parse(ficha) as { quienes: { id: string; activo: boolean }[] }).quienes.find((q) => q.id === "carla")!.activo, false);
});

test("Modelos: a Salamandra solo le llega lo que le cabe, y nunca herramientas", async () => {
  const small = JSON.parse(paraCasa(JSON.stringify({ model: "salamandra", tools: [{}], tool_choice: "auto", messages: [{ role: "system", content: "x".repeat(50_000) }, ...Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: [{ type: "text", text: `m${i} ${"y".repeat(5000)}` }] })), { role: "tool", content: "dato" }] }))) as { tools?: unknown; messages: { content: string }[] };
  assert.equal(small.tools, undefined); assert.equal(small.messages.length, 7); assert.match(small.messages[0]!.content, /no tienes delante los datos/); assert.ok(JSON.stringify(small).length < 9000); assert.match(small.messages.at(-1)!.content, /^m29/);
  let to = "";
  const model = languageModelForProfile(perfilDe("casa/salamandra", {})!, (async (url: string | URL | Request, init?: RequestInit) => { to = `${String(url)} ${JSON.parse(String(init!.body)).max_tokens}`; return Response.json({ id: "1", object: "chat.completion", created: 1, model: "s", choices: [{ index: 0, message: { role: "assistant", content: "Hola" }, finish_reason: "stop" }], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } }); }) as typeof fetch);
  await model.doGenerate({ prompt: [{ role: "system", content: "Eres Marcos" }, { role: "user", content: [{ type: "text", text: "Hola" }] }] });
  assert.equal(to, "http://127.0.0.1:11434/v1/chat/completions 300");
});
