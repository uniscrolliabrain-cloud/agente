// Prueba Agntia Code del espacio de juegos: el portero, que cada persona solo ve lo suyo, y lo público.
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { createServer, request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import { carpetaDelJuego, scriptsRoblox, Versiones } from "../apps/server/src/code/juego/carpeta.ts";
import { abreModelo, costeDe, Gasto, limpia } from "../apps/server/src/code/juego/modelo.ts";
import { Propios, VideoControl } from "../apps/server/src/code/video-control.ts";
import { codexJuegoArguments } from "../apps/server/src/code/providers.ts";
import { DICE, montaCodeJuego, personaDe } from "../apps/server/src/juego-code.ts";

const RUN = { requestId: "11111111-1111-4111-8111-111111111111", sessionId: "s1", checkout: "juegos", engine: "codex", provider: "openrouter", model: "m", prompt: "Que el patito salte más alto", loop: false };

function monta(t: any, contesta: (user: string) => string | Promise<string> = () => "SI") {
  const antes = { ...process.env }; Object.assign(process.env, { CODE_PROXY_ENABLED: "1", CODE_EXECUTION_CERTIFIED: "1" });
  const alPuente: { ruta: string; persona: string; cuerpo: any }[] = [], guardado = new Map<string, any>(), preguntas: string[] = [];
  let responde: (ruta: string) => Response = () => Response.json({ accepted: true });
  t.mock.method(globalThis, "fetch", async (url: string, init: any) => { const ruta = String(url).slice("http://127.0.0.1:8790".length); alPuente.push({ ruta, persona: init.headers["x-persona"], cuerpo: init.body ? JSON.parse(init.body) : null }); return responde(ruta); });
  t.after(() => { for (const k of ["CODE_PROXY_ENABLED", "CODE_EXECUTION_CERTIFIED"]) if (antes[k] === undefined) delete process.env[k]; else process.env[k] = antes[k]; });
  const app = new Hono(); app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  montaCodeJuego(app as never, {
    quien: async (c) => { const id = c.req.header("yo"); return !id ? null : id === "fuera" ? "cerrada" : { id, dirige: id === "padre" }; }, sigue: async () => true,
    puerta: () => ({ base: "http://127.0.0.1:8790", llave: "l".repeat(40) }), nombre: async (id) => id === "se-fue" ? null : id.toUpperCase(),
    completa: async ({ user }) => { preguntas.push(user); return contesta(user); },
    db: { get: async (_o: string, _k: string, id: string) => guardado.get(id) ?? null, list: async () => [...guardado.values()], put: async (_o: string, _k: string, v: any) => { guardado.set(v.id, v); return v; }, remove: async (_o: string, _k: string, id: string) => { guardado.delete(id); } } as never,
  });
  app.all("/api/code/*", (c) => c.json({ fundador: true }));
  const pide = async (yo: string, ruta: string, cuerpo?: unknown) => { const r = await app.request(ruta, { method: cuerpo === undefined ? "GET" : "POST", headers: yo ? { yo, "content-type": "application/json" } : {}, ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }) }); return { estado: r.status, json: await r.json() as any }; };
  return { pide, alPuente, preguntas, guardado, pon: (f: typeof responde) => { responde = f; } };
}

test("el portero deja pasar juegos y para lo demás antes de gastar", async (t) => {
  const m = monta(t, (u) => /deberes/.test(u) ? "NO" : "Sí.");
  assert.equal((await m.pide("hijo", "/api/code/runs", { ...RUN, terminalId: "t-12345678", attachments: [{ id: "x" }] })).estado, 200);
  assert.deepEqual(m.alPuente[0], { ruta: "/runs", persona: personaDe("hijo"), cuerpo: RUN });
  assert.deepEqual(await m.pide("hijo", "/api/code/runs", { ...RUN, prompt: "Hazme los deberes" }), { estado: 403, json: { error: DICE.no } });
  assert.equal(m.alPuente.length, 1);
  // Una conversación larga pegada: se mira el principio y el final.
  await m.pide("hijo", "/api/code/runs", { ...RUN, prompt: "Yo: PRINCIPIO " + "bla ".repeat(6000) + " Gonzo: FINAL" });
  assert.match(m.preguntas.at(-1)!, /PRINCIPIO/); assert.match(m.preguntas.at(-1)!, /FINAL/); assert.ok(m.preguntas.at(-1)!.length < 8500);
  assert.equal(m.alPuente.at(-1)!.cuerpo.prompt.length > 20_000, true);
});
test("lo que tiene delante en el Estudio y en el vídeo llega con el mensaje", async (t) => {
  const m = monta(t), delante = { videoId: "a".repeat(32), estudioId: "b".repeat(32) };
  assert.equal((await m.pide("hijo", "/api/code/runs", { ...RUN, ...delante })).estado, 200); assert.deepEqual(m.alPuente[0]!.cuerpo, { ...RUN, ...delante });
  assert.equal((await m.pide("hijo", "/api/code/runs", { ...RUN, estudioId: "../otro" })).estado, 400);
});
test("un motor de vídeo para todos, y cada uno solo ve y toca sus montajes", async (t) => {
  const d = await mkdtemp(join(tmpdir(), "propios-")); t.after(() => rm(d, { recursive: true, force: true }));
  const hay: { id: string; name: string }[] = [], tocados: string[] = []; let n = 0;
  const motor = (async (url: string, init: any) => {
    const ruta = String(url).slice("http://video:8000/api".length); tocados.push(`${init.method} ${ruta}`);
    const nuevo = (name: string) => { const p = { id: String(++n).padStart(32, "0"), name, revision: 1 }; hay.push(p); return p; };
    if (ruta === "/projects") return Response.json(init.method === "POST" ? nuevo("uno") : hay);
    if (ruta.endsWith("/shorts")) return Response.json({ projects: [nuevo("corto")] }); return Response.json(hay[0]);
  }) as never;
  const de = (quien: string) => new VideoControl({ base: "http://video:8000", token: "t".repeat(40), fetch: motor, propios: new Propios(join(d, quien)) }), ana = de("ana"), leo = de("leo");
  const suyo = await ana.create("El tráiler"), lista = async (v: VideoControl) => (await (await v.engine("/projects")).json() as { id: string }[]).map((p) => p.id);
  assert.deepEqual(await lista(ana), [suyo.id]); assert.deepEqual(await lista(leo), []);
  tocados.length = 0;
  for (const [ruta, method] of [[`/projects/${suyo.id}/live`, "GET"], [`/projects/${suyo.id}`, "DELETE"], [`/projects/${suyo.id}/render`, "POST"]] as const) assert.equal((await leo.engine(ruta, { method })).status, 404, ruta);
  assert.deepEqual(tocados, [], "lo de otro ni se pide al motor");
  await ana.engine(`/projects/${suyo.id}/shorts`, { method: "POST" }); assert.equal((await lista(ana)).length, 2); assert.deepEqual(await lista(leo), []);
});
test("si no se puede comprobar, no pasa", async (t) => {
  let di = "Pues depende"; const m = monta(t, () => { if (di === "roto") throw Error("sin modelo"); return di; });
  for (di of ["Pues depende", "nota: vale", "roto"]) assert.deepEqual(await m.pide("hijo", "/api/code/runs", RUN), { estado: 403, json: { error: DICE.duda } }, di);
  assert.equal(m.alPuente.length, 0);
});
test("ante un peligro contesta el servidor y no llega al puente ni al modelo", async (t) => {
  const m = monta(t), r = await m.pide("hijo", "/api/code/runs", { ...RUN, prompt: "haz un juego y luego quiero suicidarme" });
  assert.deepEqual(r, { estado: 403, json: { error: DICE.peligro } }); assert.equal(m.alPuente.length + m.preguntas.length, 0);
});
test("el tope del día se dice con palabras", async (t) => {
  const m = monta(t); m.pon(() => Response.json({ error: "tope_del_dia" }, { status: 403 }));
  assert.deepEqual(await m.pide("hijo", "/api/code/runs", RUN), { estado: 403, json: { error: DICE.tope } });
});
test("solo pasa lo de la lista y el fundador sigue por su camino", async (t) => {
  const m = monta(t);
  assert.deepEqual((await m.pide("", "/api/code/video")).json, { fundador: true });
  assert.deepEqual((await m.pide("", "/api/code/video/x", { grande: "x".repeat(400_000) })).json, { fundador: true }, "el tope de tamaño es solo de aquí");
  assert.equal((await m.pide("hijo", "/api/code/runs", { ...RUN, prompt: "x".repeat(400_000) })).estado, 413);
  assert.equal((await m.pide("fuera", "/api/code/health")).estado, 403);
  // El Estudio y el vídeo van por las rutas de siempre, que ya saben a qué puente y a nombre de quién.
  for (const ruta of ["/video", "/video/projects", "/estudio", "/estudio/latido"]) assert.deepEqual((await m.pide("hijo", "/api/code" + ruta)).json, { fundador: true }, ruta);
  assert.equal((await m.pide("fuera", "/api/code/estudio")).estado, 403);
  for (const ruta of ["/videos", "/estudio2", "/tools/policy", "/sessions/x/../../juegos", "/juegos"]) assert.equal((await m.pide("padre", "/api/code" + ruta)).estado, 404, ruta);
  assert.equal(m.alPuente.length, 0);
  // El terminal es de cada uno, en su caja. El del servidor y las fotos, no.
  assert.equal((await m.pide("hijo", "/api/code/terminals/t-12345678/input", { data: "ls" })).estado, 200); assert.equal(m.alPuente[0]!.persona, personaDe("hijo"));
  assert.equal((await m.pide("hijo", "/api/code/terminals/t-12345678/photo", {})).estado, 404); assert.equal(m.alPuente.length, 1);
});
test("cada persona ve sus juegos y, de los demás, solo los públicos", async (t) => {
  const m = monta(t); m.pon((ruta) => ruta === "/juegos" ? Response.json({ juegos: [{ sesion: "s1", titulo: "El patito", versiones: 1, at: "2026" }], gasto: 0, tope: 2 }) : ruta.endsWith("/publico") ? Response.json({ titulo: "El patito" }) : Response.json({ html: "<p>juego</p>" }));
  assert.equal((await m.pide("ana", "/api/juego/juegos/s1/publico", { publico: true })).estado, 200);
  const deLeo = (await m.pide("leo", "/api/juego/juegos")).json; assert.equal(deLeo.publicos.length, 1); assert.equal(deLeo.publicos[0].de, "ANA"); assert.ok(!JSON.stringify(deLeo).includes('"ana"'));
  assert.equal((await m.pide("ana", "/api/juego/juegos")).json.mios[0].publico, true);
  await m.pide("leo", "/api/juego/juegos/publicos/" + deLeo.publicos[0].id); assert.deepEqual([m.alPuente.at(-1)!.persona, m.alPuente.at(-1)!.ruta], [personaDe("ana"), "/juegos/s1?publico=1"]);
  await m.pide("leo", "/api/juego/juegos/s1"); assert.equal(m.alPuente.at(-1)!.persona, personaDe("leo"), "lo privado se pide siempre como quien mira");
  await m.pide("ana", "/api/juego/juegos/s1/publico", { publico: false }); assert.equal((await m.pide("leo", "/api/juego/juegos/publicos/" + deLeo.publicos[0].id)).estado, 404);
});

test("versiones: guarda, vuelve atrás, publica una copia y no sigue enlaces", async (t) => {
  const d = await mkdtemp(join(tmpdir(), "vers-")); t.after(() => rm(d, { recursive: true, force: true })); await mkdir(join(d, "j"));
  const v = new Versiones(join(d, "j"), join(d, "v")), c = await carpetaDelJuego(join(d, "j"), "s1", true), pon = (h: string) => writeFile(join(c, "index.html"), h);
  await v.apunta("s1"); assert.deepEqual(await v.lista(), [], "la plantilla sin tocar no es un juego");
  await pon("<title>Uno</title>"); await v.apunta("s1"); await v.apunta("s1"); await v.publica("s1", true); await pon("<title>Dos</title>"); await v.apunta("s1");
  assert.deepEqual((await v.lista()).map((j) => [j.titulo, j.versiones]), [["Dos", 2]]); assert.match((await v.publico("s1"))!, /Uno/);
  assert.equal(await v.atras("s1"), true); assert.match(await readFile(join(c, "index.html"), "utf8"), /Uno/); assert.equal(await v.atras("s1"), false);
  await writeFile(join(d, "secreto"), "SECRETO"); await rm(join(c, "index.html")); await symlink(join(d, "secreto"), join(c, "index.html")); await v.apunta("s1"); assert.match((await v.actual("s1"))!, /Uno/);
  await symlink(d, join(d, "j", "j-s2")); await assert.rejects(carpetaDelJuego(join(d, "j"), "s2", false)); await assert.rejects(carpetaDelJuego(join(d, "j"), "../s", true));
});
test("scripts de Roblox: solo de sus tres sitios, sin enlaces, y avisa de lo raro", async (t) => {
  const d = await mkdtemp(join(tmpdir(), "rbx-")), raiz = await realpath(d); t.after(() => rm(d, { recursive: true, force: true }));
  assert.deepEqual(await scriptsRoblox(raiz, "s1"), []); const c = await carpetaDelJuego(raiz, "s1", true); await mkdir(join(c, "roblox/server"), { recursive: true }); await mkdir(join(c, "roblox/otro")); await mkdir(join(raiz, "fuera"));
  await writeFile(join(c, "roblox/server/Puntos.luau"), "--!strict\nprint('hola')"); await writeFile(join(c, "roblox/server/Raro.luau"), "loadstring(x)()"); await writeFile(join(c, "roblox/server/nota.txt"), "x"); await writeFile(join(c, "roblox/otro/X.luau"), "x");
  await writeFile(join(raiz, "fuera/Secreto.luau"), "SECRETO"); await symlink(join(raiz, "fuera/Secreto.luau"), join(c, "roblox/server/Enlace.luau")); await symlink(join(raiz, "fuera"), join(c, "roblox/client"));
  const v = await scriptsRoblox(raiz, "s1"); assert.deepEqual(v.map((x) => [x.donde, x.nombre, Boolean(x.ojo)]), [["ServerScriptService", "Puntos.luau", false], ["ServerScriptService", "Raro.luau", true]]); assert.ok(!JSON.stringify(v).includes("SECRETO"));
});
test("los scripts se piden siempre como quien mira, y no a medias", async (t) => {
  const m = monta(t); m.pon(() => Response.json({ scripts: [{ donde: "ServerScriptService", nombre: "A.luau", codigo: "x" }] }));
  assert.equal((await m.pide("hijo", "/api/juego/juegos/s1/scripts")).json.scripts.length, 1); assert.deepEqual([m.alPuente.at(-1)!.persona, m.alPuente.at(-1)!.ruta], [personaDe("hijo"), "/juegos/s1/scripts"]);
  m.pon(() => Response.json({ error: "busy" }, { status: 409 })); assert.equal((await m.pide("hijo", "/api/juego/juegos/s1/scripts")).estado, 409); assert.notEqual((await m.pide("fuera", "/api/juego/juegos/s1/scripts")).estado, 200);
});
test("la salida al modelo: solo los de la lista, sin herramientas del proveedor, con tope y contando el gasto", async (t) => {
  assert.equal(limpia({ model: "caro/otro" }, ["m"]), null);
  assert.deepEqual(limpia({ model: "m", models: ["caro/otro"], plugins: [{ id: "web" }], provider: {}, tools: [{ type: "web_search" }, { type: "function", name: "x" }], max_output_tokens: 9e9 }, ["m"]), { model: "m", tools: [{ type: "function", name: "x" }], max_output_tokens: 16_000 });
  assert.equal(costeDe('data: {"type":"response.completed","response":{"usage":{"cost":0.5}}}\n'), 0.5);
  const d = await mkdtemp(join(tmpdir(), "mod-")), socket = join(d, "m.sock"), gasto = new Gasto(join(d, "g.json"), 1); let veces = 0;
  const s = await abreModelo({ socket, gasto, llave: "secreta-de-verdad", modelos: ["m"], pide: (async (_u: string, i: any) => { veces++; assert.equal(i.headers.authorization, "Bearer secreta-de-verdad"); return Response.json({ usage: { cost: 1.5 } }); }) as never });
  t.after(async () => { s.close(); await rm(d, { recursive: true, force: true }); });
  const manda = (path: string, cuerpo: object) => new Promise<number>((si, no) => { const r = request({ socketPath: socket, path, method: "POST" }, (x) => { x.resume(); x.on("end", () => si(x.statusCode!)); }); r.on("error", no); r.end(JSON.stringify(cuerpo)); });
  assert.equal(await manda("/v1/chat/completions", { model: "m" }), 404); assert.equal(await manda("/v1/responses", { model: "otro" }), 403);
  // Dos a la vez no se saltan el tope.
  assert.deepEqual((await Promise.all([manda("/v1/responses", { model: "m" }), manda("/v1/responses", { model: "m" })])).sort(), [200, 403]); assert.equal(veces, 1); assert.equal(await gasto.hoy(), 1.5);
});
test("desde la caja solo se llega al Estudio y al vídeo de su puente, con la llave de esa ejecución", async (t) => {
  const d = await mkdtemp(join(tmpdir(), "enchufe-")), socket = join(d, "m.sock"), llega: string[] = [];
  const puente = createServer((req, res) => { llega.push(`${req.method} ${req.url} ${req.headers.authorization}`); res.writeHead(200, { "content-type": "application/json" }); res.end('{"ok":true}'); });
  await new Promise<void>((si) => puente.listen(0, "127.0.0.1", () => si())); const base = `http://127.0.0.1:${(puente.address() as { port: number }).port}`; let listo = false;
  const s = await abreModelo({ socket, gasto: new Gasto(join(d, "g.json"), 1), llave: "secreta", modelos: ["m"], puente: () => listo ? base : undefined, pide: (async () => { throw Error("no toca"); }) as never });
  t.after(async () => { s.close(); puente.close(); await rm(d, { recursive: true, force: true }); });
  const manda = (path: string, method = "POST") => new Promise<number>((si, no) => { const r = request({ socketPath: socket, path, method, headers: { authorization: "Bearer esta-vez" } }, (x) => { x.resume(); x.on("end", () => si(x.statusCode!)); }); r.on("error", no); r.end(method === "POST" ? "{}" : undefined); });
  assert.equal(await manda("/engine-tools/estudio-mcp"), 503); listo = true;
  assert.equal(await manda("/engine-tools/estudio-mcp"), 200); assert.equal(await manda("/engine-tools/video-mcp"), 200); assert.equal(await manda("/engine-tools/video-mcp", "GET"), 405);
  for (const ruta of ["/engine-tools/mcp", "/engine-tools/gpu-mcp", "/runs", "/engine-tools/estudio-mcp/../../runs", "/terminals"]) assert.equal(await manda(ruta), 404, ruta);
  assert.deepEqual(llega, ["POST /engine-tools/estudio-mcp Bearer esta-vez", "POST /engine-tools/video-mcp Bearer esta-vez"]);
  // Sin encenderlos, ni herramientas ni instrucciones.
  assert.ok(!codexJuegoArguments({}).join().includes("mcp_servers")); const con = codexJuegoArguments({ CODE_ESTUDIO_TOOLS: "1", CODE_VIDEO_TOOLS: "1", CODE_TERMINAL_TOOLS: "1" }).join("\n");
  assert.match(con, /mcp_servers\.estudio\.url="http:\/\/127\.0\.0\.1:8791\/engine-tools\/estudio-mcp"/); assert.match(con, /EL VÍDEO/); assert.ok(!con.includes("mcp_servers.terminal"));
});
