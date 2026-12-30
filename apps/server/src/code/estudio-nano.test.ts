// ESTUDIO_NANO_V1 - muñecos con IA sin gastar: un NanoGPT de mentira, el precio, el tope, la llave y el control de agntia-gaming.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it, type TestContext } from "node:test";
import { Hono } from "hono";
import { bocasDe } from "../../../../packages/domain/src/estudio/boca.ts";
import { actoEn, formasCara, postura } from "../../../../packages/domain/src/estudio/gestos.ts";
import { ARREGLOS_IA, CINE_IA, MUNECOS_IA, precioArreglo, precioCine, precioPueblo } from "../../../../packages/domain/src/estudio/nano.ts";
import { MOVIMIENTOS, type Datos } from "../../../../packages/domain/src/estudio/tipos.ts";
import { montaEstudio } from "../estudio-app.ts";
import { pedidoNano, salidaNano } from "../estudio-nano.ts";
import { Estudio } from "./estudio/estudio.ts";
import { rutasEstudio } from "./estudio/rutas.ts";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"), GLB = Buffer.concat([Buffer.from("glTF"), Buffer.alloc(40)]), MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypmp42"), Buffer.alloc(40)]);
type Visto = { url: string; llave: string | null; body: Record<string, unknown> | null };
/** El estudio entero con la app delante y NanoGPT de mentira. */
async function monta(t: TestContext, nano = true, menor = false) {
  const raiz = await mkdtemp(join(tmpdir(), "nano-")); t.after(() => rm(raiz, { recursive: true, force: true, maxRetries: 5 })); process.env.CODE_PROXY_ENABLED = "1"; t.after(() => { delete process.env.CODE_PROXY_ENABLED; });
  const m = { fuera: [] as Visto[], pide: 200, estado: "COMPLETED", cost: undefined as number | undefined, sale: "https://cdn.example/uno.glb", archivo: GLB as Buffer, catalogo: [] as unknown[], gasto: null as { dia: string; usd: number } | null };
  let vueltas = 0; const e = new Estudio({ raiz }), motor = new Hono().route("/estudio", rutasEstudio(e));
  const red = (async (u: string | URL | Request, i?: RequestInit) => {
    const url = String(u); if (url.startsWith("http://puente.example")) return motor.request(url.slice("http://puente.example".length), i);
    if (url.includes("-models?")) return Response.json({ data: m.catalogo });
    m.fuera.push({ url, llave: new Headers(i?.headers).get("x-api-key"), body: i?.body ? JSON.parse(String(i.body)) : null });
    if (url.endsWith("/api/generate-video")) return m.pide === 200 ? Response.json({ runId: "run-1", id: "run-1", status: "pending", ...(m.cost === undefined ? {} : { cost: m.cost }) }) : new Response("{}", { status: m.pide });
    if (url.includes("/api/video/status")) return ++vueltas % 2 ? new Response("{}", { status: 404 }) : Response.json({ data: { status: m.estado, output: { kind: "3d", model_url: m.sale } } });
    if (url.endsWith("/v1/images/generations")) return Response.json({ data: [{ b64_json: PNG.toString("base64") }], cost: 0.0102 });
    return new Response(new Uint8Array(m.archivo));
  }) as typeof fetch;
  const app = new Hono(); montaEstudio(app as never, { puerta: async () => ({ base: "http://puente.example", llave: "x".repeat(40), ...(menor ? { sinIa: true as const } : {}) }), ...(nano ? { nano: { llave: "clave-nano" } } : {}), http: red, esperaMs: 2, gasto: { lee: async () => m.gasto, guarda: async (g) => { m.gasto = g; } } });
  const late = () => app.request("/api/code/estudio/latido", { method: "POST" }), acaba = async (r: { trabajo?: { id: string } }) => { let v; do { await late(); v = await e.cola.acaba(r.trabajo!.id, 40); } while (v.estado === "espera" || v.estado === "marcha"); return v; };
  return { e, m, late, acaba, datos: async (id: string) => (await e.almacen.proyecto(id)).datos as Datos["personaje"] };
}

it("en el espacio de juegos NanoGPT está cerrado aunque haya llave", async (t) => {
  const { e, m, late } = await monta(t, true, true); await late(); assert.equal((await e.vista()).puede.nanoIa, false); assert.equal(m.fuera.length, 0);
});

it("sin la llave de NanoGPT todo sale en preparación y no se pide nada", async (t) => {
  const { e, m, late } = await monta(t, false); await late(); assert.equal((await e.vista()).puede.nanoIa, false); const p = await e.crea("personaje", "Uno", "persona"), foto = await e.sube(PNG, { nombre: "f", mime: "image/png", quien: "persona" });
  await e.hacer(p.id, "referencia", { medio: foto.id }, "persona"); await assert.rejects(e.hacer(p.id, "crear", {}, "persona"), /preparación/); assert.equal(m.fuera.length, 0);
});
it("dice por qué está apagado: sin llave, en el juego o con el motor sin poner al día", async (t) => {
  const que = async (m: Awaited<ReturnType<typeof monta>>) => (await (await m.late()).json() as { nano: string }).nano;
  assert.equal(await que(await monta(t)), "lista"); assert.equal(await que(await monta(t, false)), "sin_llave"); assert.equal(await que(await monta(t, true, true)), "juego");
  const app = new Hono(); montaEstudio(app as never, { puerta: async () => ({ base: "http://puente.example", llave: "x" }), nano: { llave: "clave-nano" }, http: (async () => Response.json({ error: "no conozco nanoIa" }, { status: 400 })) as unknown as typeof fetch });
  assert.deepEqual(await (await app.request("/api/code/estudio/latido", { method: "POST" })).json(), { vale: false, nano: "motor" });
});
it("del dibujo al muñeco: el modelo elegido, lo que cuesta de verdad y la llave solo a NanoGPT", async (t) => {
  const { e, m, late, acaba, datos } = await monta(t); await late(); const p = await e.crea("personaje", "Marinero", "persona");
  await assert.rejects(e.hacer(p.id, "crear", {}, "persona"), /Falta la foto/);
  const uno = await acaba(await e.hacer(p.id, "dibujar", { descripcion: "Un marinero", modelo: "klein" }, "persona")); assert.equal(uno.estado, "hecho", uno.error ?? ""); assert.equal((await datos(p.id)).referencia, uno.medio); assert.match(String(m.fuera[0]!.body!.prompt), /A-pose.*Un marinero/s);
  m.cost = 0.13; const dos = await acaba(await e.hacer(p.id, "crear", {}, "ia")); assert.equal(dos.estado, "hecho", dos.error ?? ""); const d = await datos(p.id); assert.equal(d.medio, dos.medio); assert.equal(d.original, dos.medio); assert.match(dos.registro.join("\n"), /Ha costado 0\.130/);
  const pedido = m.fuera.find((x) => x.url.endsWith("/api/generate-video"))!; assert.equal(pedido.body!.model, "speridlabs/idol/max/turbo"); assert.equal(pedido.body!.rig, true); assert.match(String(pedido.body!.imageDataUrl), /^data:image\/png;base64,/); assert.equal(m.gasto!.usd.toFixed(4), "0.1402", "se apunta lo cobrado, no lo calculado");
  for (const x of m.fuera) assert.equal(x.llave, x.url.startsWith("https://nano-gpt.com/") ? "clave-nano" : null, x.url); assert.match((await e.almacen.medio(dos.medio!)).origen, /Idol Max Turbo.*NanoGPT/);
});
it("si falla, no cobra; si sube de precio, no pide; y una dirección rara no se abre", async (t) => {
  const { e, m, late, acaba } = await monta(t); await late(); const p = await e.crea("personaje", "Uno", "persona"), foto = await e.sube(PNG, { nombre: "f", mime: "image/png", quien: "persona" }); await e.hacer(p.id, "referencia", { medio: foto.id }, "persona");
  const haz = async (modelo = "idol") => acaba(await e.hacer(p.id, "crear", { modelo }, "persona")), gastado = () => m.gasto?.usd ?? 0;
  m.pide = 402; assert.match((await haz()).error ?? "", /saldo de NanoGPT/); m.pide = 401; assert.match((await haz()).error ?? "", /Doppler/); assert.equal(gastado(), 0); m.pide = 200;
  m.estado = "FAILED"; assert.match((await haz()).error ?? "", /no ha podido/); assert.equal(gastado(), 0); m.estado = "COMPLETED";
  for (const mala of ["http://cdn.example/a.glb", "https://127.0.0.1/a.glb", "https://localhost/a.glb", "https://cosa.internal/a.glb"]) { m.sale = mala; assert.match((await haz()).error ?? "", /no me fío/); assert.ok(!m.fuera.some((x) => x.url === mala)); } m.sale = "https://cdn.example/uno.glb";
  m.archivo = Buffer.from("<html>no</html>"); assert.match((await haz()).error ?? "", /GLB/); m.archivo = GLB;
  m.catalogo = [{ id: "meshy/t3-preview", pricing: { per_run: 2.5 } }]; const otro = await monta(t); otro.m.catalogo = m.catalogo; await otro.late(); const q = await otro.e.crea("personaje", "Dos", "persona"), f2 = await otro.e.sube(PNG, { nombre: "f", mime: "image/png", quien: "persona" }); await otro.e.hacer(q.id, "referencia", { medio: f2.id }, "persona");
  assert.match((await otro.acaba(await otro.e.hacer(q.id, "crear", { modelo: "meshy" }, "persona"))).error ?? "", /Ha subido de precio/); assert.equal(otro.m.fuera.length, 0);
});
it("el tope del día manda y el chat no gasta en lo caro", async (t) => {
  const { e, m, late, acaba } = await monta(t); await late(); const p = await e.crea("personaje", "Uno", "persona"), foto = await e.sube(PNG, { nombre: "f", mime: "image/png", quien: "persona" }); await e.hacer(p.id, "referencia", { medio: foto.id }, "ia");
  for (const [mando, args] of [["crear", { modelo: "tripo" }], ["comparar", { modelos: ["idol", "tripo"] }], ["arreglar", { con: "huesos-hyper" }]] as const) await assert.rejects(e.hacer(p.id, mando, args, "ia"), /lo elige Alfonso/);
  m.gasto = { dia: new Date().toISOString().slice(0, 10), usd: 4.95 }; assert.match((await acaba(await e.hacer(p.id, "crear", {}, "persona"))).error ?? "", /tope de 5/); assert.equal(m.fuera.length, 0);
});
it("comparar deja cada muñeco en la mediateca sin cambiar el que hay, y los arreglos mandan la malla", async (t) => {
  const { e, m, late, acaba, datos } = await monta(t); await late(); const p = await e.crea("personaje", "Uno", "persona"), foto = await e.sube(PNG, { nombre: "f", mime: "image/png", quien: "persona" }), malla = await e.sube(GLB, { nombre: "m", mime: "model/gltf-binary", quien: "persona" });
  await e.hacer(p.id, "referencia", { medio: foto.id }, "persona"); await e.hacer(p.id, "cargar", { medio: malla.id }, "persona"); await acaba(await e.hacer(p.id, "comparar", { modelos: ["idol", "hyper", "trellis"] }, "persona")); while (e.cola.todos().some((x) => x.estado === "marcha" || x.estado === "espera")) { await late(); await new Promise((ya) => setTimeout(ya, 10)); }
  assert.equal(e.cola.todos().filter((x) => x.estado === "hecho").length, 3); assert.equal((await datos(p.id)).medio, malla.id); assert.equal(m.gasto!.usd.toFixed(3), "0.525");
  await assert.rejects(e.hacer(p.id, "arreglar", { con: "pintar-tripo" }, "persona"), /pintado/); await acaba(await e.hacer(p.id, "arreglar", { con: "mover-tripo", animaciones: ["walk", "run"] }, "persona")); await acaba(await e.hacer(p.id, "arreglar", { con: "huesos-meshy" }, "persona"));
  const pedidos = m.fuera.filter((x) => x.url.endsWith("/api/generate-video")).slice(-2); assert.deepEqual(pedidos[0]!.body!.animations, ["walk", "run"]); assert.match(String(pedidos[0]!.body!.model_url), /^data:model\/gltf-binary;base64,/); assert.match(String(pedidos[1]!.body!.model_url), /^data:application\/octet-stream;base64,/);
});
it("vídeo que habla: pide lo que necesita, cuenta los segundos de la voz y guarda el vídeo", async (t) => {
  const { e, m, late, acaba } = await monta(t); await late(); m.archivo = MP4; m.sale = "https://cdn.example/uno.mp4"; const p = await e.crea("motion", "Corto", "persona"), foto = await e.sube(PNG, { nombre: "f", mime: "image/png", quien: "persona" }), voz = await e.almacen.entra({ nombre: "v", mime: "audio/wav", origen: "x", licencia: "x", quien: "persona", segundos: 7.2 }, Buffer.concat([Buffer.from("RIFF1234WAVE"), Buffer.alloc(60)]));
  await assert.rejects(e.hacer(p.id, "hablar", { modelo: "longcat", foto: foto.id }, "persona"), /Elige la voz/); await assert.rejects(e.hacer(p.id, "hablar", { modelo: "longcat", foto: foto.id, voz: voz.id }, "ia"), /Alfonso/);
  const r = await acaba(await e.hacer(p.id, "hablar", { modelo: "longcat", foto: foto.id, voz: voz.id }, "persona")); assert.equal(r.estado, "hecho", r.error ?? ""); assert.equal((await e.almacen.medio(r.medio!)).tipo, "video"); assert.equal(m.gasto!.usd, precioCine("longcat", 8)); assert.match(String(m.fuera[0]!.body!.audioDataUrl), /^data:audio\/wav;base64,/);
});
it("cada modelo de la lista se puede pedir y tiene precio", () => {
  for (const x of MUNECOS_IA) assert.equal(pedidoNano({ que: "crear", modelo: x.id, fotos: ["data:x"] }).usd, x.precio); for (const x of ARREGLOS_IA) assert.ok(pedidoNano({ que: "arreglar", modelo: x.id, malla: "data:model/gltf-binary;base64,AA", texto: "rojo" }).usd > 0); for (const x of CINE_IA) assert.ok(pedidoNano({ que: "cine", modelo: x.id, fotos: ["a"], voz: "b", video: "c", segundos: 5 }).usd >= x.minimo);
  assert.ok(![...MUNECOS_IA, ...ARREGLOS_IA].some((x) => /hunyuan/i.test(x.modelo)), "Hunyuan no se puede usar en Europa"); assert.throws(() => pedidoNano({ que: "crear", modelo: "nada", fotos: ["x"] }));
  assert.equal(precioArreglo("mover-tripo", 5), 0.9); assert.deepEqual(precioPueblo(100, "idol", 0.01), { uno: 0.135, todos: 13.5 }); assert.equal(salidaNano({ output: { videoUrls: [{ url: "https://a.example/x" }] } }), "https://a.example/x"); assert.equal(salidaNano({}), null);
});
it("gestos y boca: todos los movimientos valen, la actuación da la vuelta y la voz mueve la boca", () => {
  for (const q of MOVIMIENTOS) for (const s of [0, 0.7, 2.9]) for (const g of Object.values(postura(q, s)).flat()) assert.ok(Number.isFinite(g[1]) && Math.abs(g[1]) <= 180, q);
  const actos = [{ hace: "explicar", cara: "neutra", mira: "frente", segundos: 2 }, { hace: "dudar", cara: "serio", mira: "arriba", segundos: 1 }] as const; assert.equal(actoEn(actos, 2.5)!.acto.hace, "dudar"); assert.equal(actoEn(actos, 3.5)!.acto.hace, "explicar"); assert.equal(actoEn([], 1), null);
  assert.equal(formasCara("sonrisa", null, 1).sonrisa, 1); assert.equal(formasCara("sonrisa", "aa", 1).viseme_aa, 0.9);
  const hz = 24000, tono = (f: number[], s: number) => Float32Array.from({ length: hz * s }, (_, i) => f.reduce((a, x) => a + Math.sin(2 * Math.PI * x * i / hz), 0) * 0.3 / f.length), junta = (...v: Float32Array[]) => Float32Array.from(v.flatMap((x) => [...x])), ruido = Float32Array.from({ length: hz * 0.3 }, (_, i) => ((i * 7919) % 2 ? 0.3 : -0.3));
  const b = bocasDe(junta(new Float32Array(hz * 0.3), tono([200, 300], 0.3), tono([700, 1200], 0.3), ruido), hz); assert.equal(b[1], "sil"); assert.equal(b[7], "U"); assert.equal(b[12], "aa"); assert.equal(b[17], "SS"); assert.deepEqual(bocasDe(new Float32Array(0), hz), []);
});
it("el control lee agntia-gaming, busca sin tildes y dice cuando no puede", async (t) => {
  const raiz = await mkdtemp(join(tmpdir(), "control-")); t.after(() => rm(raiz, { recursive: true, force: true })); let va = true, pedidos = 0; const piezas = [{ id: "k/arbol", nombre: "árbol grande", clase: "Plantas", familia: "Árboles", pack: "k", archivo: "a.glb", licencia: "CC0", triangulos: 90 }, { id: "k/casa", nombre: "casa", clase: "Edificios", familia: "Casas", pack: "k", archivo: "b.glb", licencia: "CC0" }];
  const e = new Estudio({ raiz, fetch: (async (u: string | URL | Request) => { pedidos++; assert.match(String(u), /^https:\/\/raw\.githubusercontent\.com\/uniscrolliabrain-cloud\/agntia-gaming\/main\//); return va ? Response.json(String(u).endsWith("piezas.json") ? piezas : []) : new Response("", { status: 500 }); }) as typeof fetch }), app = new Hono().route("/estudio", rutasEstudio(e));
  const r = await (await app.request("/estudio/control")).json() as { cuantas: { piezas: number } }; assert.equal(r.cuantas.piezas, 2); const antes = pedidos, b = await (await app.request("/estudio/control/buscar", { method: "POST", body: JSON.stringify({ que: "piezas", texto: "ARBOL" }) })).json() as { total: number; clases: string[] }; assert.equal(b.total, 1); assert.deepEqual(b.clases, ["Edificios", "Plantas"]); assert.equal(pedidos, antes, "lo leído se guarda un rato");
  va = false; const otro = new Estudio({ raiz, fetch: (async () => new Response("", { status: 500 })) as typeof fetch }), sin = await new Hono().route("/estudio", rutasEstudio(otro)).request("/estudio/control"); assert.equal(sin.status, 422);
});
