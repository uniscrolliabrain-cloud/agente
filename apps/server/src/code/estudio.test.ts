// ESTUDIO_V1 - el motor del Estudio con archivos de verdad y sin salir a la red.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it, type TestContext } from "node:test";
import { Hono } from "hono";
import { aWav, creaMusica, HZ } from "../../../../packages/domain/src/estudio/audio.ts";
import { enlaceBueno, paginaWeb, planosDe } from "../../../../packages/domain/src/estudio/paginas.ts";
import { HERRAMIENTAS, type Datos } from "../../../../packages/domain/src/estudio/tipos.ts";
import { montaEstudio, wavDe } from "../estudio-app.ts";
import { mimeDe } from "./estudio/almacen.ts";
import { Estudio } from "./estudio/estudio.ts";
import { rutasEstudio } from "./estudio/rutas.ts";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const casa = async (t: TestContext) => { const d = await mkdtemp(join(tmpdir(), "estudio-")); t.after(() => rm(d, { recursive: true, force: true, maxRetries: 5 })); return d; };
const hace = async (t: TestContext, o: Partial<ConstructorParameters<typeof Estudio>[0]> = {}) => new Estudio({ raiz: await casa(t), ...o });

it("cada herramienta se crea vacía, con versiones, deshacer y rehacer", async (t) => {
  const e = await hace(t); for (const h of HERRAMIENTAS) { const p = await e.crea(h.id, `Uno de ${h.id}`, "persona"); assert.equal(p.herramienta, h.id); assert.deepEqual(p.puede, { deshacer: false, rehacer: false }); }
  const p = await e.crea("imagen", "Cartel", "persona"), capas = (v: { datos: unknown }) => (v.datos as Datos["imagen"]).capas.length;
  await e.hacer(p.id, "texto", { texto: "Hola" }, "persona"); const dos = await e.hacer(p.id, "forma", { forma: "elipse" }, "ia"); assert.equal(capas(dos.proyecto), 2); assert.equal(dos.proyecto.puede.deshacer, true);
  const uno = await e.deshacer(p.id, -1, "persona"); assert.equal(capas(uno), 1); assert.equal(uno.puede.rehacer, true); assert.equal(capas(await e.deshacer(p.id, 1, "persona")), 2);
  await e.deshacer(p.id, -1, "persona"); const rama = await e.hacer(p.id, "texto", { texto: "Otra" }, "persona"); assert.equal(rama.proyecto.puede.rehacer, false, "un cambio nuevo cierra el rehacer");
});
it("un comando mal escrito o de otra mesa no cambia nada", async (t) => {
  const e = await hace(t), p = await e.crea("motion", "Vídeo", "persona");
  await assert.rejects(e.hacer(p.id, "bateria", {}, "ia")); await assert.rejects(e.hacer(p.id, "duracion", { segundos: 9000 }, "ia")); await assert.rejects(e.hacer(p.id, "texto", { texto: "x", color: "rojo" }, "ia"));
  assert.equal((await e.almacen.proyecto(p.id)).version, p.version);
});
it("la mediateca guarda origen y licencia, dice dónde se usa y no deja borrar lo que se usa", async (t) => {
  const e = await hace(t), m = await e.sube(PNG, { nombre: "foto.png", mime: "image/png", licencia: "CC0", origen: "Mi móvil", quien: "persona" }), p = await e.crea("motion", "Con foto", "persona"); assert.equal(m.tipo, "imagen");
  await e.hacer(p.id, "fondo", { foto: m.id }, "ia"); const v = (await e.almacen.medios()).find((x) => x.id === m.id)!; assert.equal(v.licencia, "CC0"); assert.equal(v.origen, "Mi móvil"); assert.deepEqual(v.usos?.map((u) => u.nombre), ["Con foto"]);
  await assert.rejects(e.almacen.borraMedio(m.id)); await assert.rejects(e.sube(Buffer.from("#!/bin/sh\nrm"), { nombre: "foto.png", mime: "image/png", quien: "persona" }), "el contenido manda, no el nombre"); assert.equal(mimeDe(PNG, "text/html"), "image/png");
});
it("la marca vale como color en las demás mesas", async (t) => {
  const e = await hace(t), k = await e.crea("marca", "Marca", "persona"); await e.hacer(k.id, "colores", { colores: [{ nombre: "Rojo", hex: "#cc1122" }] }, "persona");
  const p = await e.crea("imagen", "Cartel", "ia"), r = await e.hacer(p.id, "texto", { texto: "Hola", color: "marca1" }, "ia"); assert.equal((r.proyecto.datos as Datos["imagen"]).capas[0]!.color, "#cc1122");
});
it("el navegador: la persona y la IA se turnan, y sin navegador se dice", async (t) => {
  const pedidos: string[] = [], red = (async (u: string | URL | Request, i?: RequestInit) => { pedidos.push(`${String(u)} ${String(i?.body ?? "")}`); if (String(i?.body).includes("https://vieja.example")) return Response.json({ error: { code: "NAVIGATION_FAILED" } }, { status: 502 }); return Response.json({ url: "https://uno.example/", title: "Uno" }); }) as typeof fetch;
  const e = await hace(t, { navegador: { url: "http://nav.example:8787", llave: "k".repeat(40) }, fetch: red }), p = await e.crea("navegador", "Web", "persona");
  await e.hacer(p.id, "ir", { url: "uno.example" }, "ia"); await e.hacer(p.id, "mando", { quien: "persona" }, "persona"); await assert.rejects(e.hacer(p.id, "clic", { x: 1, y: 1 }, "ia"), /conduce Alfonso/); await e.hacer(p.id, "clic", { x: 1, y: 1 }, "persona");
  await e.hacer(p.id, "ir", { url: "vieja.example" }, "persona"); assert.ok(pedidos.some((x) => x.includes("http://vieja.example")), "sin candado si con candado no abre");
  const sin = await hace(t), q = await sin.crea("navegador", "Web", "persona"); await assert.rejects(sin.hacer(q.id, "ir", { url: "uno.example" }, "ia"), /preparación/); assert.equal((await sin.vista()).puede.navegador, false);
});
it("el navegador: si conduce la persona, la IA ni lee, ni captura, ni recupera el mando deshaciendo", async (t) => {
  const pedidos: string[] = [], red = (async (u: string | URL | Request) => { pedidos.push(String(u)); return Response.json({ url: "https://uno.example/", title: "Uno", text: "secreto", elements: [] }); }) as typeof fetch;
  const e = await hace(t, { navegador: { url: "http://nav.example:8787", llave: "k".repeat(40) }, fetch: red }), p = await e.crea("navegador", "Web", "persona");
  await e.hacer(p.id, "ir", { url: "uno.example" }, "persona"); await e.hacer(p.id, "mando", { quien: "persona" }, "persona"); pedidos.length = 0;
  for (const que of ["leer", "capturar"]) await assert.rejects(e.hacer(p.id, que, {}, "ia"), /conduce Alfonso/);
  for (const quien of ["ia", "persona"] as const) await assert.rejects(e.deshacer(p.id, -1, quien), /no se deshace/);
  assert.deepEqual(pedidos, [], "a la página no llega nada"); assert.equal(((await e.almacen.proyecto(p.id)).datos as Datos["navegador"]).manda, "persona");
});
it("guion, web y música salen bien y sin código colado", () => {
  const p = planosDe("EXT. PLAYA - DÍA\nUna chica camina por la orilla.\nLOLA: ¿Quién habrá escrito esto?\nMira a cámara y sonríe."); assert.equal(p.length, 2); assert.equal(p[0]!.dialogo, "¿Quién habrá escrito esto?"); assert.equal(p[0]!.camara, "Seguimiento");
  assert.equal(enlaceBueno("javascript:alert(1)"), "#"); assert.equal(enlaceBueno("https://x.example/a"), "https://x.example/a");
  const html = paginaWeb({ titulo: "</title><script>x</script>", color: "#112233", fondo: "#ffffff", letra: "Manrope", bloques: [{ id: "a", tipo: "boton", titulo: "<img onerror=x>", texto: "", boton: "Ir", enlace: "javascript:x", medio: null, tarjetas: [] }] }, () => undefined); assert.ok(!html.includes("<script") && !html.includes("<img") && !html.includes("javascript:"));
  const cancion: Datos["musica"] = { bpm: 120, compases: 1, pistas: [{ id: "a", nombre: "Uno", tipo: "notas", timbre: "piano", volumen: 1, mudo: false, notas: [{ n: 69, ini: 0, dur: 4 }], pasos: { bombo: [], caja: [], charles: [], palmas: [] }, medio: null }] }, onda = creaMusica(cancion, () => undefined);
  assert.ok(onda[0].length >= 2 * HZ); assert.ok(onda[0].some((x) => Math.abs(x) > 0.05)); assert.ok(onda[0].every((x) => Math.abs(x) <= 1)); const w = aWav(onda); assert.equal(Buffer.from(w.slice(0, 4)).toString(), "RIFF"); assert.equal(wavDe(new Uint8Array(100), 24000).length, 144);
});
it("la app: solo el dueño, solo rutas conocidas y la voz con su llave fuera del motor", async (t) => {
  const e = await hace(t), motor = new Hono().route("/estudio", rutasEstudio(e)); process.env.CODE_PROXY_ENABLED = "1"; t.after(() => { delete process.env.CODE_PROXY_ENABLED; }); let dueno = true; const visto: string[] = [];
  const red = (async (u: string | URL | Request, i?: RequestInit) => { const url = String(u); visto.push(url); if (url.startsWith("http://puente.example")) return motor.request(url.slice("http://puente.example".length), i); if (url.endsWith("/voces")) return Response.json({ voces: [{ id: "lola", nombre: "Lola", name: "Lola" }] }); return new Response(new Uint8Array(48_000)); }) as typeof fetch;
  const app = new Hono(); montaEstudio(app as never, { puerta: async () => dueno ? { base: "http://puente.example", llave: "x".repeat(40) } : "cerrada", voz: { url: "http://127.0.0.1:1", key: "secreta" }, http: red }); const R = "/api/code/estudio";
  assert.equal((await (await app.request(R)).json() as { enabled: boolean }).enabled, true); assert.equal((await app.request(`${R}/encargos/${"a".repeat(32)}`)).status, 404); assert.equal((await app.request(`${R}/../runs`)).status, 404);
  const p = await (await app.request(`${R}/proyectos`, { method: "POST", body: JSON.stringify({ herramienta: "imagen", nombre: "Uno" }), headers: { "content-type": "application/json" } })).json() as { id: string }; const mal = await app.request(`${R}/proyectos/${p.id}/mando`, { method: "POST", body: JSON.stringify({ comando: "nada", args: {} }), headers: { "content-type": "application/json" } }); assert.ok([400, 422].includes(mal.status));
  dueno = false; const antes = visto.length; assert.equal((await app.request(R)).status, 403); assert.equal((await app.request(`${R}/latido`, { method: "POST" })).status, 403); assert.equal(visto.length, antes, "a otra persona ni se le pregunta al motor");
});
it("apagado, el Estudio se dice apagado y no deja hacer nada", async () => {
  const app = new Hono().route("/estudio", rutasEstudio(undefined)); assert.deepEqual(await (await app.request("/estudio")).json(), { enabled: false }); assert.equal((await app.request("/estudio/proyectos", { method: "POST", body: "{}" })).status, 403);
});
it("guardar desde el chat de Code: lo adjunto y lo hecho en el Estudio llegan a la app con su dueño", async (t) => {
  const e = await hace(t), motor = new Hono().route("/estudio", rutasEstudio(e)), llevado: unknown[] = []; process.env.CODE_PROXY_ENABLED = "1"; t.after(() => { delete process.env.CODE_PROXY_ENABLED; });
  const app = new Hono(); montaEstudio(app as never, { puerta: async () => ({ base: "http://puente.example", llave: "x".repeat(40) }), http: (async (u: string | URL | Request, i?: RequestInit) => motor.request(String(u).slice("http://puente.example".length), i)) as typeof fetch,
    lleva: async (_c, que, donde, nombre) => { llevado.push({ ...("bytes" in que ? { bytes: que.bytes.length } : que), donde, nombre }); return "Guardado en Drive"; } });
  const m = await e.sube(PNG, { nombre: "Zorro", mime: "image/png", quien: "ia" }), usa = async (args: unknown) => { const r = e.mcp({ revoked: false }, { id: 1, method: "tools/call", params: { name: "guardar", arguments: args } }); for (let i = 0; i < 5; i++) { await new Promise((ya) => setTimeout(ya, 20)); await app.request("/api/code/estudio/latido", { method: "POST" }); } return JSON.stringify(await r); };
  assert.match(await usa({ medio: m.id, donde: "drive" }), /Guardado en Drive/); assert.match(await usa({ adjunto: "5f0c2b6e-0000-4000-8000-000000000000", donde: "mediateca", nombre: "foto.jpg" }), /Guardado/); assert.match(await usa({ donde: "drive" }), /uno de los dos/);
  assert.deepEqual(llevado, [{ bytes: PNG.length, donde: "drive", nombre: "Zorro.png" }, { archivo: "5f0c2b6e-0000-4000-8000-000000000000", donde: "mediateca", nombre: "foto.jpg" }]);
});
it("dibujar y filmar con IA: el modelo elegido, el precio con tope y la llave solo a OpenRouter", async (t) => {
  const e = await hace(t), motor = new Hono().route("/estudio", rutasEstudio(e)), R = "/api/code/estudio", MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypmp42"), Buffer.alloc(40)]); process.env.CODE_PROXY_ENABLED = "1"; t.after(() => { delete process.env.CODE_PROXY_ENABLED; });
  const fuera: { url: string; body: Record<string, unknown> | null }[] = []; let estado = 200, mira = "https://openrouter.ai/api/v1/videos/uno", vueltas = 0;
  const red = (async (u: string | URL | Request, i?: RequestInit) => { const url = String(u); if (url.startsWith("http://puente.example")) return motor.request(url.slice("http://puente.example".length), i);
    fuera.push({ url, body: i?.body ? JSON.parse(String(i.body)) : null }); if (estado !== 200) return new Response("{}", { status: estado });
    if (url.endsWith("/images")) return Response.json({ data: [{ b64_json: PNG.toString("base64") }] }); if (url.endsWith("/videos")) return Response.json({ id: "uno", polling_url: mira }, { status: 202 });
    if (url.endsWith("/uno")) return Response.json(++vueltas < 2 ? { status: "in_progress" } : { status: "completed", unsigned_urls: ["https://openrouter.ai/api/v1/videos/uno/content"] }); return new Response(MP4); }) as typeof fetch;
  const app = new Hono(); montaEstudio(app as never, { puerta: async () => ({ base: "http://puente.example", llave: "x".repeat(40) }), ia: { llave: "or" }, http: red, esperaMs: 5 });
  const late = () => app.request(`${R}/latido`, { method: "POST" }), acaba = async (r: { trabajo?: { id: string } }) => { let v; do { await late(); v = await e.cola.acaba(r.trabajo!.id, 60); } while (v.estado === "espera" || v.estado === "marcha"); return v; };
  const g = await e.crea("guion", "Corto", "persona"); await e.hacer(g.id, "plano", { accion: "Un zorro mira el mar" }, "persona"); const plano = ((await e.almacen.proyecto(g.id)).datos as Datos["guion"]).planos[0]!.id;
  await assert.rejects(e.hacer(g.id, "dibujar", { id: plano }, "persona"), /preparación/, "sin la app delante no se dibuja"); await late();
  await assert.rejects(e.hacer(g.id, "dibujar", { id: plano, modelo: "gpt" }, "ia"), /cuesta más/);
  const uno = await acaba(await e.hacer(g.id, "dibujar", { id: plano, modelo: "nano" }, "persona")); assert.equal(uno.estado, "hecho", uno.error ?? ""); assert.equal(((await e.almacen.proyecto(g.id)).datos as Datos["guion"]).planos[0]!.medio, uno.medio);
  assert.equal(fuera[0]!.body!.model, "google/gemini-nano-banana-3"); assert.equal(fuera[0]!.body!.aspect_ratio, "16:9"); assert.match((await e.almacen.medio(uno.medio!)).origen, /Nano Banana/);
  const m = await e.crea("motion", "Clip", "persona"); await assert.rejects(e.hacer(m.id, "generar", { descripcion: "El mar", segundos: 12 }, "ia"), /Desde el chat/); await assert.rejects(e.hacer(m.id, "generar", { descripcion: "El mar", modelo: "muse", segundos: 2 }, "persona"), /de 4 a 15/);
  const dos = await acaba(await e.hacer(m.id, "generar", { descripcion: "El mar", segundos: 3, foto: uno.medio }, "persona")); assert.equal(dos.estado, "hecho", dos.error ?? ""); assert.equal((await e.almacen.medio(dos.medio!)).tipo, "video");
  const pedido = fuera.find((x) => x.url.endsWith("/videos"))!.body!; assert.equal(pedido.duration, 3); assert.equal(pedido.aspect_ratio, "9:16"); assert.match(JSON.stringify(pedido.frame_images), /data:image\/png;base64/);
  mira = "https://malo.example/videos/uno"; const tres = await acaba(await e.hacer(m.id, "generar", { descripcion: "El mar" }, "persona")); assert.equal(tres.estado, "fallido"); assert.ok(!fuera.some((x) => x.url.includes("malo.example")));
  estado = 402; assert.match((await acaba(await e.hacer(m.id, "generar", { descripcion: "El mar" }, "persona"))).error ?? "", /saldo/); estado = 200; mira = "https://openrouter.ai/api/v1/videos/uno";
  let tope = ""; for (let i = 0; i < 6 && !tope; i++) tope = (await acaba(await e.hacer(m.id, "generar", { descripcion: "El mar", modelo: "muse", segundos: 15 }, "persona"))).error ?? ""; assert.match(tope, /tope de 5/);
});
