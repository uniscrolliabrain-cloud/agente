// Las apps de cada modelo: guardan sus chats, no mezclan personas y nunca contestan con otro modelo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { APPS_MODELO, MODELO_APP_IDS, tituloDe, type VistaModelo } from "../packages/domain/src/modelos-chat.ts";
import { createStore } from "../apps/server/src/db.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { lee, loQueCabe, modelosChatRoutes } from "../apps/server/src/modelos-chat.ts";
import { perfilDe } from "../apps/server/src/motores.ts";

const env = { FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "autor/siempre", FAST_LLM_API_KEY: "or", GEMINI_ELIA: "gem", ENVIDIA_API: "nv" };
const sse = (...rows: unknown[]) => new Response(rows.map((r) => `data: ${JSON.stringify(r)}\n\n`).join("") + "data: [DONE]\n\n");
const habla = (text: string) => ({ choices: [{ delta: { content: text } }] });
async function monta(respuesta: (body: any) => Response | Promise<Response>, e: NodeJS.ProcessEnv = env) {
  const pedidos: { url: string; body: any; llave: string }[] = [], db = await createStore({ dataDir: "memory://" });
  const fotos: Record<string, unknown> = { "11111111-1111-4111-8111-111111111111": { id: "11111111-1111-4111-8111-111111111111", name: "gato.jpg", mimeType: "image/jpeg" } };
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.onError((x, c) => c.json({ error: x.message }, ((x as AppError).status ?? 500) as 500));
  app.use(async (c, next) => { c.set("owner", c.req.header("x-quien") ?? "ana"); c.set("ctx", { tenantId: "t" }); await next(); });
  app.route("/", modelosChatRoutes({ db, dirige: async (who) => who === "ana", env: e, files: { get: async (_o: string, id: string) => { if (!fotos[id]) throw new AppError("File not found", 404); return fotos[id] as never; }, bytes: async () => Buffer.from([0xff, 0xd8, 1]) as never },
    fetch: (async (url: string, init: RequestInit) => { const body = JSON.parse(String(init.body)); pedidos.push({ url: String(url), body, llave: new Headers(init.headers).get("authorization")! }); return respuesta(body); }) as never }));
  const pide = (method: string, path: string, body?: unknown, who = "ana") => app.request(path, { method, headers: { "x-quien": who, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const dice = async (id: string, body: unknown, who = "ana") => { const r = await pide("POST", `/${id}/decir`, body, who); return { status: r.status, sale: r.ok ? (await r.text()).split("\n").filter((l) => l.startsWith("data:")).map((l) => JSON.parse(l.slice(5))) : [await r.json()] as any[] }; };
  return { pedidos, pide, dice, vista: async (id: string, who = "ana") => await (await pide("GET", `/${id}`, undefined, who)).json() as VistaModelo };
}

test("Modelos: cada app tiene modelos con llave y ninguno repetido", () => {
  assert.deepEqual(APPS_MODELO.map((a) => a.id), [...MODELO_APP_IDS]);
  const all = APPS_MODELO.flatMap((a) => a.modelos.map((m) => m.id)); assert.equal(new Set(all).size, all.length);
  for (const id of all) assert.ok(perfilDe(id, env), id);
  assert.equal(tituloDe("  una   frase corta "), "una frase corta"); assert.ok(tituloDe("palabra ".repeat(20)).length <= 49);
});

test("Modelos: habla, guarda y sigue el hilo sin herramientas ni datos de la empresa", async () => {
  const m = await monta(() => sse({ choices: [{ delta: { reasoning: "mm" } }] }, habla("Hola "), habla("Ana"), { choices: [], usage: { cost: 0.002 } }));
  const uno = await m.dice("m-gpt", { texto: "Hola, ¿qué tal?" });
  assert.deepEqual(uno.sale.map((x) => Object.keys(x)[0]), ["empieza", "piensa", "t", "t", "acaba"]);
  const chat = uno.sale[0].empieza.chat.id, p = m.pedidos[0]!;
  assert.equal(p.body.model, "openai/gpt-6-luna"); assert.equal(p.llave, "Bearer or");
  assert.ok(!("tools" in p.body) && !("models" in p.body), "ni herramientas ni modelos de recambio");
  assert.match(p.body.messages[0].content, /^Eres GPT Luna, de OpenAI/); assert.equal(p.body.messages.length, 2);
  await m.dice("m-gpt", { chat, texto: "¿Y mañana?" });
  assert.deepEqual(m.pedidos[1]!.body.messages.slice(1).map((x: any) => x.content), ["Hola, ¿qué tal?", "Hola Ana", "¿Y mañana?"]);
  const v = await m.vista("m-gpt"); assert.equal(v.chats.length, 1); assert.equal(v.chats[0]!.titulo, "Hola, ¿qué tal?"); assert.ok(Math.abs(v.gasto - 0.004) < 1e-9);
  assert.equal((await m.vista("m-claude")).chats.length, 0, "cada app, sus chats");
  assert.equal((await m.vista("m-gpt", "eva")).chats.length, 0, "cada persona, los suyos");
  assert.equal((await m.pide("GET", `/m-gpt/chats/${chat}`, undefined, "eva")).status, 404); assert.equal((await m.pide("GET", `/m-claude/chats/${chat}`)).status, 404);
  // Corregir un mensaje quita lo de después.
  const hilo = (await (await m.pide("GET", `/m-gpt/chats/${chat}`)).json() as any).mensajes; assert.equal(hilo.length, 4);
  await m.dice("m-gpt", { chat, texto: "Otra cosa", desde: hilo[0].id });
  const luego = (await (await m.pide("GET", `/m-gpt/chats/${chat}`)).json() as any).mensajes; assert.deepEqual(luego.map((x: any) => x.texto), ["Otra cosa", "Hola Ana"]);
  await m.pide("DELETE", "/m-gpt/chats"); assert.equal((await m.vista("m-gpt")).chats.length, 0);
});

test("Modelos: ajustes, proyectos, fotos y quién puede usar los caros", async () => {
  const m = await monta(() => sse(habla("vale")));
  assert.ok((await m.vista("m-claude")).modelos.some((x) => x.nivel === "potente")); assert.ok(!(await m.vista("m-claude", "eva")).modelos.some((x) => x.nivel === "potente"));
  assert.equal((await m.pide("PUT", "/m-claude/ajustes", { modelo: "anthropic/claude-opus-5.6" }, "eva")).status, 422);
  assert.equal((await m.pide("PUT", "/m-claude/ajustes", { modelo: "openai/gpt-6-luna" })).status, 422);
  await m.pide("PUT", "/m-deepseek/ajustes", { esfuerzo: "fondo", calor: "creativo", largo: "corto", instrucciones: "Háblame de tú" });
  const proyecto = (await (await m.pide("POST", "/m-deepseek/proyectos", { nombre: "Web", instrucciones: "Todo en verde" })).json() as any).id;
  const r = await m.dice("m-deepseek", { texto: "Hola", proyecto }), b = m.pedidos[0]!.body;
  assert.equal(b.reasoning.effort, "high"); assert.equal(b.temperature, 1.1); assert.match(b.messages[0].content, /Contesta corto[\s\S]*Háblame de tú[\s\S]*«Web»:\nTodo en verde/);
  await m.pide("DELETE", `/m-deepseek/proyectos/${proyecto}`); const v = await m.vista("m-deepseek"); assert.equal(v.proyectos.length, 0); assert.equal(v.chats[0]!.proyecto, null); assert.equal(v.chats[0]!.id, r.sale[0].empieza.chat.id);
  const foto = "11111111-1111-4111-8111-111111111111"; await m.dice("m-gpt", { texto: "¿Qué ves?", foto });
  assert.match(m.pedidos.at(-1)!.body.messages[1].content[1].image_url.url, /^data:image\/jpeg;base64,/);
  assert.equal((await m.dice("m-ergo", { texto: "¿Qué ves?", foto })).status, 422);
});

test("Modelos: si falla lo dice, no contesta otro y no se pierde lo escrito", async () => {
  let n = 0; const m = await monta(() => ++n === 1 ? new Response("{}", { status: 429 }) : n === 2 ? sse(habla("a medias"), { error: { message: "secreto interno" } }) : sse());
  const uno = await m.dice("m-glm", { texto: "Hola" }); assert.match(uno.sale.at(-1).acaba.fallo, /lleno/); assert.equal(m.pedidos.length, 1);
  const chat = uno.sale[0].empieza.chat.id, hilo = async () => (await (await m.pide("GET", `/m-glm/chats/${chat}`)).json() as any).mensajes; assert.equal((await hilo()).length, 1);
  const dos = await m.dice("m-glm", { chat, texto: "Hola", desde: (await hilo())[0].id }); assert.ok(!JSON.stringify(dos.sale).includes("secreto")); assert.equal((await hilo())[1].parada, true);
  assert.match((await m.dice("m-glm", { chat, texto: "Sigue" })).sale.at(-1).acaba.fallo, /blanco/);
  const sin = await monta(() => sse(habla("x")), { ELIA: "0" }); assert.equal((await sin.dice("m-gpt", { texto: "Hola" })).status, 503); assert.equal(sin.pedidos.length, 0);
});

test("Modelos: lee trozos partidos y recorta lo viejo", async () => {
  const bytes = new TextEncoder().encode(`data: ${JSON.stringify(habla("añil"))}\n\ndata: [DONE]\n\n`), out: string[] = [];
  for await (const x of lee(new ReadableStream({ start(c) { for (const b of bytes) c.enqueue(new Uint8Array([b])); c.close(); } }))) if ("texto" in x) out.push(x.texto);
  assert.deepEqual(out, ["añil"]);
  const msg = (de: "persona" | "modelo", texto: string) => ({ id: texto, de, texto, at: "" });
  assert.deepEqual(loQueCabe([msg("persona", "aaaa"), msg("modelo", "bbbb"), msg("persona", "cccc")], 9).map((x) => x.texto), ["cccc"]);
});
