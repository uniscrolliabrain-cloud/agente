// MUSICA_IA_V1 - pedir canciones con una IA de mentira: cómo se llama, cuánto se apunta y quién puede.
import assert from "node:assert/strict";
import { it } from "node:test";
import { Hono } from "hono";
import { montaEstudio } from "../estudio-app.ts";
import { montaMusica } from "../musica-ia.ts";

const rio = (l: readonly string[]) => new Response(new ReadableStream({ start(c) { const t = new TextEncoder(); for (const x of l) c.enqueue(t.encode(x)); c.close(); } }));
const trozo = (b: string) => `data: ${JSON.stringify({ choices: [{ delta: { audio: { data: Buffer.from(b).toString("base64") } } }] })}\n\n`;
const monta = (red: typeof fetch) => { const g = { dia: "", usd: 0 }; const ia = montaEstudio(new Hono() as never, { puerta: async () => "cerrada", ia: { llave: "k" }, http: red, gasto: { lee: async () => null, guarda: async (x) => Object.assign(g, x) } })!; return { ia, g }; };
const quiere = { descripcion: "House alegre", instrumental: true, minutos: 2 };

it("junta los trozos aunque lleguen partidos y cada uno con su relleno", async () => {
  let cuerpo: Record<string, unknown> = {}; const todo = `: hola\n\n${trozo("ID3")}${trozo("a")}${trozo("bc")}data: [DONE]\n\n`;
  const { ia, g } = monta((async (u: string, i: RequestInit) => { assert.equal(u, "https://openrouter.ai/api/v1/chat/completions"); cuerpo = JSON.parse(String(i.body)) as Record<string, unknown>; return rio([todo.slice(0, 40), todo.slice(40, 95), todo.slice(95)]); }) as unknown as typeof fetch);
  assert.equal(Buffer.from(await ia.compone(quiere)).toString(), "ID3abc"); assert.equal(cuerpo.model, "google/lyria-4"); assert.equal(cuerpo.stream, true); assert.deepEqual(cuerpo.modalities, ["audio", "text"]); assert.match(JSON.stringify(cuerpo.messages), /no vocals/); assert.equal(g.usd, 0.1);
});
it("si la IA no la hace, se devuelve lo apuntado y se dice por qué; y hay tope al día", async () => {
  const { ia, g } = monta((async () => new Response("{}", { status: 402 })) as unknown as typeof fetch); await assert.rejects(ia.compone(quiere), /saldo/); assert.equal(g.usd, 0);
  const mal = monta((async () => rio([`data: ${JSON.stringify({ error: { code: 429 } })}\n\n`])) as unknown as typeof fetch); await assert.rejects(mal.ia.compone(quiere), /lleno/); assert.equal(mal.g.usd, 0);
  const bien = monta((async () => rio([trozo("x")])) as unknown as typeof fetch); for (let i = 0; i < 49; i++) await bien.ia.compone(quiere); await assert.rejects((async () => { await bien.ia.compone(quiere); await bien.ia.compone(quiere); })(), /tope/);
});
it("se encarga, se recoge y se borra; nadie más la ve", async () => {
  let dueno = "a", puede = true; const app = new Hono(); montaMusica(app as never, { compone: async () => new Uint8Array([1, 2, 3]), puede: async () => puede, quien: () => dueno });
  const manda = (b: unknown) => app.request("/api/musica", { method: "POST", body: JSON.stringify(b), headers: { "content-type": "application/json" } });
  assert.equal((await manda({ ...quiere, nombre: "Uno", descripcion: "x" })).status, 422); const r = await manda({ ...quiere, nombre: "Uno" }); assert.equal(r.status, 202); const { id } = await r.json() as { id: string }; await new Promise((ya) => setTimeout(ya, 5));
  assert.deepEqual(await (await app.request(`/api/musica/${id}`)).json(), { id, nombre: "Uno", estado: "lista", audio: "AQID" });
  dueno = "b"; assert.equal((await app.request(`/api/musica/${id}`)).status, 404); dueno = "a"; puede = false; assert.equal((await app.request("/api/musica")).status, 403); puede = true;
  await app.request(`/api/musica/${id}`, { method: "DELETE" }); assert.equal((await app.request(`/api/musica/${id}`)).status, 404);
  const apagada = new Hono(); montaMusica(apagada as never, { puede: async () => true, quien: () => "a" }); assert.equal((await (await apagada.request("/api/musica")).json() as { encendida: boolean }).encendida, false); assert.equal((await apagada.request("/api/musica", { method: "POST", body: "{}" })).status, 503);
});
