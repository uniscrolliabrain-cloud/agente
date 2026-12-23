// COMPOSIO_PERSONAL_V1 - GitHub con la clave personal (ck_). Formas copiadas de respuestas reales.
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { ComposioPersonalClient, isPersonalKey } from "../../packages/integrations/src/composio-personal.ts";
import { GitHubService } from "../../apps/server/src/github.ts";

const owner = "yo", scope = { tenantId: "t", actorId: owner };
const big = randomBytes(60_000).toString("hex");
function fake(over: { active?: boolean; http?: number; status?: number; cut?: boolean } = {}) {
  const state = { active: true, ...over }, used: { name: string; args: any }[] = [], rows = new Map<string, any>();
  const packed = gzipSync(JSON.stringify({ type: "file", encoding: "base64", sha: "s", content: Buffer.from(big).toString("base64") })).toString("base64");
  const transport = (async (input: string, init: RequestInit) => {
    assert.equal(input, "https://connect.composio.dev/mcp");
    assert.equal((init.headers as Record<string, string>)["x-consumer-api-key"], "ck_x");
    const { name, arguments: args } = JSON.parse(String(init.body)).params;
    used.push({ name, args });
    if (state.http) return new Response("ck_x no vale", { status: state.http });
    const reply = (data: unknown) => new Response(`event: message\ndata: ${JSON.stringify({ jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: JSON.stringify({ successful: true, data, error: null }) }] } })}\n\n`);
    if (name === "COMPOSIO_MANAGE_CONNECTIONS") return reply({ results: { github: args.toolkits[0].action === "add" ? { redirect_url: "https://connect.example/x" } : { accounts: state.active ? [{ id: "github_a", status: "active", is_default: true }] : [] } } });
    if (name === "COMPOSIO_REMOTE_BASH_TOOL") {
      const from = Number(/tail -c \+(\d+)/.exec(args.command)?.[1] ?? 1) - 1, size = Number(/head -c (\d+)/.exec(args.command)![1]);
      const part = packed.slice(from, from + size);
      return reply({ stdout: from ? (state.cut ? part.slice(5) : part) : `${packed.length}\n${part}` });
    }
    const route = new URL(args.endpoint).pathname;
    if (route === "/user") return reply({ status: 200, data: { login: "fundadora" } });
    if (args.method !== "GET") return reply({ status: state.status ?? 201, data: { message: "Reference already exists" } });
    if (route === "/repos/o/r/contents/largo.ts") return reply({ results: [{ response: { data_preview: { status: 200, data: { type: "file", content: "abc..." } } } }], remote_file_info: { file_path: "/mnt/files/execute/coat.json" } });
    return reply({ status: 200, data: { default_branch: "main", sha: "c0" } });
  }) as unknown as typeof fetch;
  const db = { get: async (o: string, _k: string, id: string) => rows.get(o + id) ?? null, put: async (o: string, _k: string, v: any) => { rows.set(o + v.id, v); return v; }, remove: async (o: string, _k: string, id: string) => { rows.delete(o + id); } };
  const service = new GitHubService(db as never, new ComposioPersonalClient({ apiKey: "ck_x", fetch: transport }), async (who) => who === owner);
  const use = async (name: string, args: unknown) => (await service.toolset(scope, owner))!.tools.find((t) => t.name === name)!.execute(args) as Promise<any>;
  return { state, used, rows, service, use };
}

test("la cuenta que ya está en Composio queda conectada sin autorizar otra vez", async () => {
  assert.deepEqual([isPersonalKey("ck_x"), isPersonalKey("ak_x")], [true, false]);
  const f = fake();
  assert.equal((await f.service.status(owner)).connected, false, "no se usa hasta que la persona lo pide");
  assert.deepEqual(await f.service.connect("t", owner, "https://x/"), { url: null });
  assert.deepEqual(await f.service.status(owner), { configured: true, connected: true, pending: false, account: "fundadora" });
  await f.service.disconnect(owner);
  assert.equal(await f.service.toolset(scope, owner), null);
  assert.ok(!JSON.stringify(f.used).includes('"remove"'), "otras aplicaciones siguen usando esa cuenta");
});

test("nadie más puede usar la clave personal", async () => {
  const f = fake();
  await assert.rejects(f.service.connect("t", "otra", "https://x/"), /solo la puede usar su dueño/);
  await f.service.connect("t", owner, "https://x/");
  f.rows.set("otragithub", f.rows.get("yogithub"));
  assert.equal((await f.service.status("otra")).connected, false);
  assert.equal(await f.service.toolset({ ...scope, actorId: "otra" }, "otra"), null);
});

test("si no está en Composio se abre su enlace y al volver queda conectada", async () => {
  const f = fake({ active: false });
  assert.deepEqual(await f.service.connect("t", owner, "https://x/"), { url: "https://connect.example/x" });
  assert.equal((await f.service.status(owner)).pending, true);
  f.state.active = true;
  assert.equal((await f.service.status(owner)).account, "fundadora");
});

test("un archivo largo se lee entero, y si llega a medias se dice", async () => {
  const f = fake();
  await f.service.connect("t", owner, "https://x/");
  const read = await f.use("github_read", { repo: "o/r", path: "largo.ts", ref: "idea" });
  assert.equal(read.error, "Esa línea es demasiado larga para abrirla.", "llegó entera: una sola línea enorme");
  assert.ok(f.used.filter((u) => u.name === "COMPOSIO_REMOTE_BASH_TOOL").length > 1);
  f.state.cut = true;
  assert.match((await f.use("github_read", { repo: "o/r", path: "largo.ts", ref: "idea" })).error, /incompleta/);
});

test("un rechazo es un rechazo, y una escritura sin confirmar no se da por hecha ni se repite", async () => {
  const f = fake();
  await f.service.connect("t", owner, "https://x/");
  f.state.status = 422;
  assert.match((await f.use("github_create_branch", { repo: "o/r", branch: "b", from: "main" })).error, /Reference already exists/);
  f.state.status = 502; f.used.length = 0;
  assert.equal((await f.use("github_create_branch", { repo: "o/r", branch: "b", from: "main" })).outcome, "unknown");
  assert.equal(f.used.filter((u) => u.args.method === "POST").length, 1);
  f.state.http = 401;
  const error = await f.service.connect("t", owner, "https://x/").catch((e) => e.message);
  assert.equal(error, "Composio no acepta la llave configurada");
});
