// GITHUB_CHAT_V1 - GitHub simulado detras del transporte de Composio.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ComposioClient } from "../../packages/integrations/src/composio.ts";
import { GitHubService } from "../../apps/server/src/github.ts";

function fake() {
  const files: Record<string, string> = { "src/a.ts": "uno\ndos\ntres\n" };
  const branches: Record<string, string> = { main: "c0", idea: "c1" };
  const calls: { method: string; route: string; body?: any }[] = [];
  const state = { account: "INITIATED", failWrite: false, sent: [] as string[] };
  const github = (method: string, url: URL, body: any): { status: number; data?: unknown } => {
    const route = url.pathname; calls.push({ method, route: route + url.search, body });
    if (route === "/user") return { status: 200, data: { login: "fundadora" } };
    if (route === "/repos/o/r") return { status: 200, data: { default_branch: "main" } };
    if (route === "/repos/o/r/commits/main") return { status: 200, data: { sha: "c0" } };
    if (route === "/repos/o/r/git/refs") { branches[body.ref.replace("refs/heads/", "")] = body.sha; return { status: 201, data: {} }; }
    if (route === "/search/code") return { status: 200, data: { total_count: 0, items: [] } };
    if (route.startsWith("/repos/o/r/contents/")) {
      const path = decodeURIComponent(route.slice("/repos/o/r/contents/".length));
      if (method === "PUT") {
        if (state.failWrite) return { status: 502, data: null };
        files[path] = Buffer.from(body.content, "base64").toString(); return { status: 200, data: { commit: { sha: "abcdef123456" } } };
      }
      if (path in files) return { status: 200, data: { type: "file", encoding: "base64", sha: `sha-${path}`, content: Buffer.from(files[path]!).toString("base64") } };
      const inside = Object.keys(files).filter((f) => f.startsWith(path ? path + "/" : ""));
      return inside.length ? { status: 200, data: inside.map((f) => ({ type: "file", path: f, name: f.split("/").at(-1), sha: `sha-${f}` })) } : { status: 404, data: { message: "Not Found" } };
    }
    return { status: 404, data: { message: "Not Found" } };
  };
  const transport = (async (input: string, init: RequestInit) => {
    const url = new URL(input), body = init.body ? JSON.parse(String(init.body)) : undefined;
    state.sent.push(`${init.method} ${url.pathname} ${init.body ?? ""}`);
    assert.equal((init.headers as Record<string, string>)["x-api-key"], "llave");
    const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });
    if (url.pathname.endsWith("/auth_configs")) return init.method === "GET" ? reply({ items: [] }) : reply({ auth_config: { id: "ac_1" } }, 201);
    if (url.pathname.endsWith("/link")) return reply({ redirect_url: "https://connect.example/x", connected_account_id: "ca_1" }, 201);
    if (url.pathname.endsWith("/ca_1")) return reply({ status: state.account, toolkit: { slug: "github" } });
    if (url.pathname.endsWith("/execute/proxy")) {
      const target = new URL(body.endpoint);
      for (const p of body.parameters) if (p.type === "query") target.searchParams.set(p.name, p.value);
      return reply(github(body.method, target, body.body));
    }
    return reply({}, 404);
  }) as unknown as typeof fetch;
  const rows = new Map<string, any>();
  const db = {
    get: async (owner: string, kind: string, id: string) => rows.get(`${owner}/${kind}/${id}`) ?? null,
    put: async (owner: string, kind: string, v: any) => { rows.set(`${owner}/${kind}/${v.id}`, v); return v; },
    remove: async (owner: string, kind: string, id: string) => { rows.delete(`${owner}/${kind}/${id}`); },
  };
  return { files, branches, calls, state, rows, service: new GitHubService(db as never, new ComposioClient({ apiKey: "llave", fetch: transport })) };
}
const scope = { tenantId: "t", actorId: "persona@correo.local" }, owner = scope.actorId;
async function connected() {
  const f = fake();
  await f.service.connect("t", owner, "http://127.0.0.1:5173/");
  f.state.account = "ACTIVE";
  assert.equal((await f.service.status(owner)).account, "fundadora");
  const set = (await f.service.toolset(scope, owner))!;
  const use = (name: string, args: unknown) => set.tools.find((t) => t.name === name)!.execute(args) as Promise<any>;
  return { ...f, use };
}

test("sin llave o sin terminar la autorización no hay herramientas", async () => {
  assert.equal(await new GitHubService({} as never).toolset(scope, owner), null);
  const f = fake();
  assert.equal(await f.service.toolset(scope, owner), null);
  await f.service.connect("t", owner, "http://127.0.0.1:5173/");
  assert.deepEqual(await f.service.status(owner), { configured: true, connected: false, pending: true, account: null });
  assert.equal(await f.service.toolset(scope, owner), null);
  assert.equal(await f.service.toolset({ ...scope, actorId: "otra" }, owner), null);
  assert.ok(!f.state.sent.some((s) => s.includes("correo.local")), "Composio no recibe el correo");
});

test("leer, crear rama, cambiar un archivo y crear otro", async () => {
  const f = await connected();
  assert.deepEqual((await f.use("github_read", { repo: "o/r", path: "src" })).entries, ["a.ts"]);
  const part = await f.use("github_read", { repo: "o/r", path: "src/a.ts", fromLine: 2 });
  assert.equal(part.text, "dos\ntres\n");
  assert.deepEqual(await f.use("github_create_branch", { repo: "o/r", branch: "mejora/chat" }), { created: "mejora/chat", from: "main" });
  assert.equal(f.branches["mejora/chat"], "c0");
  const saved = await f.use("github_write_file", { repo: "o/r", branch: "mejora/chat", path: "src/a.ts", message: "m", edits: [{ oldText: "dos", newText: "$& 2" }] });
  assert.equal(saved.commit, "abcdef123");
  assert.equal(f.files["src/a.ts"], "uno\n$& 2\ntres\n");
  assert.equal(f.calls.at(-1)!.body.sha, "sha-src/a.ts");
  assert.equal((await f.use("github_write_file", { repo: "o/r", branch: "mejora/chat", path: "nuevo/b.md", message: "m", content: "hola" })).created, true);
  assert.equal(f.calls.at(-1)!.body.sha, undefined);
});

test("no escribe en la rama principal, ni con cambios ambiguos, ni fuera del repositorio", async () => {
  const f = await connected();
  const writes = () => f.calls.filter((c) => c.method !== "GET").length;
  for (const branch of ["main", "refs/heads/main"])
    assert.match((await f.use("github_write_file", { repo: "o/r", branch, path: "x", message: "m", content: "x" })).error, /rama principal/);
  assert.match((await f.use("github_write_file", { repo: "o/r", branch: "idea", path: "src/a.ts", message: "m", edits: [{ oldText: "s", newText: "" }] })).error, /más de una vez/);
  assert.match((await f.use("github_read", { repo: "o/r", path: "../../user" })).error, /Ruta no válida/);
  assert.match((await f.use("github_read", { repo: "../x" })).error, /Datos no válidos/);
  await f.use("github_search", { repo: "o/r", query: "clave repo:otro/privado" });
  assert.equal(new URL("http://x" + f.calls.at(-1)!.route).searchParams.get("q"), "clave repo:o/r");
  assert.equal(writes(), 0);
});

test("una escritura sin confirmar no se da por hecha ni se repite; desconectar corta el acceso", async () => {
  const f = await connected();
  f.state.failWrite = true;
  const result = await f.use("github_write_file", { repo: "o/r", branch: "idea", path: "src/a.ts", message: "m", content: "x" });
  assert.equal(result.outcome, "unknown");
  assert.equal(f.calls.filter((c) => c.method === "PUT").length, 1);
  await f.service.disconnect(owner);
  assert.equal(f.rows.size, 0);
  assert.match((await f.use("github_repos", {})).error, /ya no está conectado/);
});

test("MODELOS_GITHUB_V1: cada modelo escribe solo en ramas con su nombre y no toca las automatizaciones", async () => {
  const f = await connected(), set = (await f.service.toolset(scope, owner, undefined, { soloRama: "qwen" }))!;
  const use = (name: string, args: unknown) => set.tools.find((t) => t.name === name)!.execute(args) as Promise<any>;
  const antes = f.calls.length;
  for (const branch of ["main", "idea", "claude/x", "qwen", "qwenx/y", "Qwen/x", "refs/heads/qwen/x"]) {
    assert.match((await use("github_create_branch", { repo: "o/r", branch })).error, /tu nombre/, branch);
    assert.match((await use("github_write_file", { repo: "o/r", branch, path: "a.md", message: "m", content: "x" })).error, /tu nombre/, branch);
    assert.match((await use("github_open_pr", { repo: "o/r", branch, title: "t" })).error, /tu nombre/, branch);
  }
  for (const path of [".github/workflows/x.yml", "/.github/x", "//.GitHub/workflows/x.yml"])
    assert.match((await use("github_write_file", { repo: "o/r", branch: "qwen/x", path, message: "m", content: "x" })).error, /\.github/, path);
  assert.equal(f.calls.length, antes, "lo negado no llega a GitHub");
  assert.equal((await use("github_create_branch", { repo: "o/r", branch: "qwen/x" })).created, "qwen/x");
  assert.equal((await use("github_write_file", { repo: "o/r", branch: "qwen/x", path: "hola.md", message: "m", content: "hola" })).saved, "hola.md");
  assert.equal(f.files["hola.md"], "hola");
  assert.ok(!set.tools.some((t) => /merge|delete/.test(t.name))); assert.match(set.instructions, /qwen\//);
});
