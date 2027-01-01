// GPU_BLENDER_V1 - la máquina con GPU llama, recoge, contesta y guarda. Sin red, sin Blender y sin modelo.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";
import { Hono } from "hono";
import { rutasDeLaMaquina, rutasGpuPersona, type GpuDeps } from "../gpu.ts";
import { Gpu, rutasGpu } from "./gpu.ts";
import { codexFounderArguments } from "./providers.ts";

const DE = { owner: "ana", tenantId: "agntia" }, H = ["get_scene_info", "execute_blender_code", "look", "guardar_en_drive", "generate_3d"].map((name) => ({ name, description: name, inputSchema: { type: "object" as const } }));
const nadie = new AbortController().signal, texto = (text: string) => ({ content: [{ type: "text" as const, text }] }), corrida = (ve = true) => ({ ve, corta: new AbortController() });
const lista = (o: ConstructorParameters<typeof Gpu>[0] = {}) => { const g = new Gpu({ esperaMs: 20, ...o }), { clave } = g.nueva(DE), { sesion } = g.entra(clave, { nombre: "Kaggle", gpu: "T4" })!; g.ofrece(H); return { g, clave, sesion }; };
const usa = (g: Gpu, name: string, args = {}, r = corrida()) => g.mcp(r, { id: 1, method: "tools/call", params: { name, arguments: args } }) as Promise<{ result: { isError?: boolean; content: { type: string; text?: string }[] } }>;

it("la clave vale una vez y caduca; una máquina nueva echa a la anterior", () => {
  let t = 1000; const g = new Gpu({ ahora: () => t }), a = g.nueva(DE).clave; assert.equal(g.entra(a + "x", { nombre: "", gpu: "" }), null);
  const s = g.entra(a, { nombre: "Uno", gpu: "" })!; assert.equal(g.entra(a, { nombre: "Dos", gpu: "" }), null, "de un solo uso"); assert.deepEqual(g.de(s.sesion), DE); assert.equal(g.estado().estado, "preparando");
  const b = g.nueva(DE).clave; t += 21 * 60_000; assert.equal(g.entra(b, { nombre: "", gpu: "" }), null, "caduca"); assert.equal(g.estado().estado, "nada", "sin llamar, no está");
  g.entra(g.nueva(DE).clave, { nombre: "Dos", gpu: "" }); assert.equal(g.de(s.sesion), null);
});
it("Agntia Code pide, la máquina recoge y contesta; lo que no sirve no se ofrece ni se pasa", async () => {
  const { g } = lista(), tools = (await g.mcp(corrida(), { id: 1, method: "tools/list" }) as { result: { tools: { name: string }[] } }).result.tools.map((x) => x.name); assert.deepEqual(tools, ["get_scene_info", "execute_blender_code", "look", "guardar_en_drive"]);
  assert.ok("error" in (await g.mcp(corrida(), { id: 1, method: "tools/call", params: { name: "generate_3d" } }) as object));
  const r = usa(g, "execute_blender_code", { code: "x" }), { encargo } = await g.espera(undefined, nadie); assert.deepEqual([encargo?.herramienta, encargo?.args], ["execute_blender_code", { code: "x" }]);
  assert.equal((await g.espera(undefined, nadie)).encargo?.id, encargo!.id, "si se perdió por el camino, se le da otra vez"); assert.equal((await g.espera(encargo!.id, nadie)).encargo, null, "si ya lo tiene, no");
  assert.equal(g.contesta(encargo!.id, texto("Hecho")), true); assert.equal((await r).result.content[0]!.text, "Hecho"); assert.equal(g.contesta(encargo!.id, texto("otra")), false);
});
it("parar corta, sin máquina se dice, y quien no ve fotos no recibe una", async () => {
  const { g } = lista(), run = corrida(), r = usa(g, "look", {}, run); assert.equal(g.trabaja(run), true); run.corta.abort(); assert.match((await r).result.content[0]!.text!, /Parar/); assert.equal((await g.espera(undefined, nadie)).encargo, null);
  const ciego = usa(g, "look", {}, corrida(false)), e = (await g.espera(undefined, nadie)).encargo!; g.contesta(e.id, { content: [{ type: "image", data: "AAAA", mimeType: "image/png" }] }); assert.match((await ciego).result.content[0]!.text!, /no ve fotos/);
  const aMedias = usa(g, "look"); g.suelta(); assert.equal((await aMedias).result.isError, true); assert.match((await usa(g, "look")).result.content[0]!.text!, /No hay ninguna máquina/);
});
it("parada mucho rato avisa una vez; al desconectar se despide; tras un reinicio sigue siendo la misma", async (t) => {
  const d = await mkdtemp(join(tmpdir(), "gpu-")); t.after(() => rm(d, { recursive: true, force: true })); let ya = 1e9; const o = { archivo: join(d, "gpu.json"), ahora: () => ya }, { g, sesion } = lista(o);
  assert.equal((await g.espera(undefined, nadie)).avisa, false); ya += 31 * 60_000; assert.equal((await g.espera(undefined, nadie)).avisa, true); assert.equal((await g.espera(undefined, nadie)).avisa, false);
  const otra = new Gpu(o); assert.equal(otra.lista, false); assert.deepEqual(otra.de(sesion), DE); assert.equal(otra.lista, true);
  otra.despide(); assert.equal(otra.estado().estado, "cerrando"); assert.equal(otra.lista, false); assert.equal((await otra.espera(undefined, nadie)).fin, true); assert.deepEqual(otra.de(sesion), DE, "aún puede guardar"); otra.suelta(); assert.equal(new Gpu(o).de(sesion), null);
});
it("las herramientas solo salen si la máquina está lista", () => {
  const i = { terminal: "", video: "", gpu: "USA BLENDER" }, base = { CODE_TOOL_URL: "http://127.0.0.1:8789" }; assert.deepEqual(codexFounderArguments({ ...base, CODE_GPU_TOOLS: "0" }, i), []);
  const a = codexFounderArguments({ ...base, CODE_GPU_TOOLS: "1" }, i).join(" "); assert.match(a, /mcp_servers\.blender\.url="http:\/\/127\.0\.0\.1:8789\/engine-tools\/gpu-mcp"/); assert.match(a, /USA BLENDER/);
});
it("por la app: la máquina entra con su clave, guarda en el Drive de su dueño y nadie más pasa", async () => {
  const g = new Gpu({ esperaMs: 20 }), puente = new Hono().route("/gpu", rutasGpu(g)), avisos: string[] = [], subido: unknown[] = [], carpetas: { id: string; name: string; parent: string | null; kind: string; trashedAt: null }[] = [];
  const drive = { nodes: async () => carpetas, createFolder: async (_: string, name: string, parent: string | null) => { const n = { id: `c${carpetas.length}`, name, parent, kind: "carpeta", trashedAt: null }; carpetas.push(n); return n; }, startUpload: async (owner: string, x: object) => { subido.push([owner, x]); return { id: "0b0c7a1e-3a55-4a7f-9a35-6c2b8a0f4a11", trozo: 8 }; }, append: async (_o: string, _i: string, desde: number, b: Uint8Array) => ({ recibido: desde + b.length }), finish: async () => ({ name: "a.glb", size: 4 }), dropUpload: async () => undefined };
  const deps: GpuDeps = { puente: () => ({ base: "http://127.0.0.1:1", llave: "k" }), drive: drive as unknown as GpuDeps["drive"], url: "https://app.example", avisa: async (_o, t) => { avisos.push(t); }, pide: (async (u: string, i: RequestInit) => puente.request(u.replace("http://127.0.0.1:1", ""), { ...i, redirect: "manual" })) as typeof fetch };
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>(); app.use("/api/gpu/*", async (c, n) => { c.set("owner", "ana"); c.set("ctx", { tenantId: "agntia" }); return n(); }); app.route("/api/gpu-maquina", rutasDeLaMaquina(deps));
  let soy = true; app.route("/api/gpu", rutasGpuPersona({ ...deps, puede: async () => soy }) as never);
  const manda = (ruta: string, b: unknown = {}, s = "") => app.request(ruta, { method: "POST", headers: { "content-type": "application/json", ...(s ? { authorization: `Bearer ${s}` } : {}) }, body: JSON.stringify(b) });
  const { orden } = await (await manda("/api/gpu/clave")).json() as { orden: string }, clave = orden.split(" ").at(-1)!; assert.match(orden, /^curl -fsSL https:\/\/app\.example\/gpu\/maquina\.py /);
  assert.equal((await manda("/api/gpu-maquina/entra", { clave: "x".repeat(32) })).status, 401); const { sesion } = await (await manda("/api/gpu-maquina/entra", { clave, nombre: "Kaggle", gpu: "T4" })).json() as { sesion: string };
  for (const r of ["espera", "lista", "contesta", "adios", "archivo"]) assert.equal((await manda(`/api/gpu-maquina/${r}`, { nombre: "a.glb", pesa: 4 }, "y".repeat(43))).status, 401, r);
  const l = await manda("/api/gpu-maquina/lista", { herramientas: H }, sesion); assert.deepEqual(await l.json(), { ok: true }, "a la máquina no se le dice de quién es"); await new Promise((s) => setTimeout(s, 5)); assert.deepEqual(avisos, ["Blender está listo"]);
  assert.equal((await manda("/api/gpu-maquina/archivo", { nombre: "../a.glb", pesa: 4 }, sesion)).status, 500 as never, "un nombre con carpeta no vale");
  assert.equal((await manda("/api/gpu-maquina/archivo", { nombre: "a.glb", pesa: 4 }, sesion)).status, 200); assert.deepEqual(subido, [["ana", { name: "a.glb", parent: "c1", size: 4 }]]); assert.deepEqual(carpetas.map((x) => x.name), ["Agntia Render", "Blender en GPU"]);
  assert.equal(((await (await app.request("/api/gpu")).json()) as { estado: string }).estado, "lista"); soy = false; for (const r of ["clave", "soltar"]) assert.equal((await manda(`/api/gpu/${r}`)).status, 403);
});
