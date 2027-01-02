// Prueba Agntia Render: permisos de personas y agentes, cambios y deshacer, y que la pieza llega entera a Drive o no llega.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { aplica, esquemaEscena, NoCabe, VACIA, type Cambio3D } from "../packages/domain/src/render.ts";
import { Motor } from "../apps/server/src/render/motor.ts";
import { Render, type Quien } from "../apps/server/src/render/estudio.ts";
import { capacidadesDeRender, renderToolset } from "../apps/server/src/render/index.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { caja, quitaFondo, type Foto } from "../apps/web/src/workspaces/estudio-v1/render/recorta.ts";
import { setup } from "./helpers/espacio.ts";

const hash = (b: Uint8Array) => createHash("sha256").update(b).digest("hex"), texto = (t: string) => new Uint8Array(Buffer.from(t));
/** Un motor de mentira con la misma forma de hablar que el de verdad. */
function motorFalso(o: { fin?: string; miente?: boolean; sinFoto?: boolean; codigo?: string } = {}) {
  const archivos: Record<string, Uint8Array> = { "scene.glb": texto("glTF-de-prueba"), "scene.blend": texto("BLENDER-de-prueba"), "preview.png": new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1]), "report.json": texto(JSON.stringify({ blenderVersion: "4.5.18", metrics: { triangles: 12 } })) };
  const pedidos: any[] = [], estado = { es: "running", vistas: 0 };
  const http = (async (url: string, init: RequestInit = {}) => {
    const ruta = new URL(url).pathname, json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status }); assert.equal((init.headers as Record<string, string>).authorization, `Bearer ${"k".repeat(32)}`);
    if (ruta === "/salud") return json({ ok: true, palabras: true, foto: !o.sinFoto, externos: [{ id: "kaggle", nombre: "Kaggle", conectado: false, falta: "una cuenta" }] });
    if (ruta === "/trabajos") { const b = JSON.parse(String(init.body)); if (b.foto && o.sinFoto) return json({ error: "no" }, 501); pedidos.push(b); estado.es = "running"; return json({ id: `trabajo-${pedidos.length}`, estado: "queued" }, 201); }
    const id = ruta.split("/")[2]!;
    if (ruta.endsWith("/parar")) { estado.es = "cancelled"; return json({ id, estado: "cancelled" }); }
    if (ruta.includes("/archivo/")) return new Response((o.miente && ruta.endsWith("scene.glb") ? texto("otra cosa") : archivos[ruta.split("/").at(-1)!]) as Uint8Array<ArrayBuffer>);
    if (estado.es === "running" && ++estado.vistas > 1) estado.es = o.fin ?? "completed";
    return json({ id, estado: estado.es, ...(o.codigo && estado.es === "failed" ? { error: { codigo: o.codigo, dice: "x" } } : {}), ...(estado.es === "completed" ? { recibo: "recibo-1", archivos: Object.entries(archivos).map(([nombre, b]) => ({ nombre, sha256: hash(b), bytes: b.length })) } : {}) });
  }) as typeof fetch;
  return { http, pedidos, estado };
}
async function taller(t: test.TestContext, o: Parameters<typeof motorFalso>[0] = {}) {
  const s = await setup(t), falso = motorFalso(o), avisos: string[] = [];
  const { Drive } = await import("../apps/server/src/espacio/drive.ts");
  const drive = new Drive({ db: s.db, dataDir: s.dataDir, tenantId: () => "demo", isMember: async () => true, documentos: undefined, aCargoDe: async () => new Set() } as unknown as ConstructorParameters<typeof Drive>[0]);
  const r = new Render({ db: s.db, drive, motor: new Motor({ url: "http://127.0.0.1:1", key: "k".repeat(32) }, falso.http), cadaMs: 5, avisa: async (_o, titulo) => { avisos.push(titulo); }, personas: async () => [{ id: s.boss.id, nombre: "Alfonso" }, { id: s.eva.id, nombre: "Eva" }],
    quienEs: () => async (id) => ({ id, nombre: id === s.boss.id ? "Alfonso" : "Eva", dirige: id === s.boss.id }) as never });
  const jefe: Quien = { owner: s.boss.id, tenantId: "demo", nombre: "Alfonso", dirige: true }, eva: Quien = { owner: s.eva.id, tenantId: "demo", nombre: "Eva", dirige: false };
  const hasta = async (id: string, vale: (e: string) => boolean) => { for (let i = 0; i < 400; i++) { const p = (await r.lee(jefe, id)).piezas.at(-1)!; if (vale(p.estado)) return p; await new Promise((x) => setTimeout(x, 10)); } throw Error("no ha acabado"); };
  return { ...s, r, drive, falso, avisos, jefe, eva, hasta };
}
const no = (status: number) => (e: unknown) => e instanceof AppError && e.status === status;
const CAJA: Cambio3D[] = [{ hacer: "poner", id: "mesa", forma: "caja", medida: [2, 1, 1] }];

test("los cambios de una escena: todos o ninguno, con topes", () => {
  const e = aplica(VACIA, [...CAJA, { hacer: "copiar", id: "mesa", veces: 2, paso: [3, 0, 0] }, { hacer: "cambiar", id: "mesa-2", color: "#112233" }]);
  assert.deepEqual(e.objetos.map((o) => [o.id, o.pos[0], o.pos[1]]), [["mesa", 0, 0.5], ["mesa-2", 3, 0.5], ["mesa-3", 6, 0.5]]); assert.equal(e.objetos[1]!.color, "#112233"); assert.equal(VACIA.objetos.length, 0);
  assert.throws(() => aplica(e, [{ hacer: "quitar", id: "mesa" }, { hacer: "quitar", id: "nada" }]), NoCabe); assert.equal(e.objetos.length, 3);
  assert.throws(() => aplica(e, [1, 2, 3, 4].map(() => ({ hacer: "copiar" as const, id: "mesa", veces: 60, paso: [0, 0, 0] as [number, number, number] }))), NoCabe);
  assert.equal(esquemaEscena.safeParse({ ...e, orden: "rm" }).success, false);
});

test("quién entra: quien dirige, y los demás solo si les abre; los agentes, con el permiso de su persona", async (t) => {
  const { r, jefe, eva, boss } = await taller(t), laia: Quien = { ...jefe, agente: "laia" };
  await assert.rejects(r.portada(eva), no(403)); await assert.rejects(r.ponPersona(eva, eva.owner, true), no(403));
  await r.ponPersona(jefe, eva.owner, true); assert.equal((await r.portada(eva)).proyectos.length, 0); await assert.rejects(r.ponPersona(eva, boss.id, false), no(403));
  await assert.rejects(r.nuevo(laia, "X"), no(403)); await r.ponAgente(jefe, "laia", "ver"); await r.portada(laia); await assert.rejects(r.nuevo(laia, "X"), no(403));
  await r.ponAgente(jefe, "laia", "crear"); const p = await r.nuevo(laia, "Mesa"); assert.equal(p.por, "LAIA");
  for (const f of [() => r.ponAgente(laia, "laia", "crear"), () => r.permisos(laia), () => r.borra(laia, p.id), () => r.aprueba(laia, p.id, "x"), () => r.ajusta(laia, p.id, { empresa: true })]) await assert.rejects(f(), no(403));
  await assert.rejects(r.nuevo({ ...eva, agente: "laia" }, "X"), no(403), "el permiso que da uno no vale para otro");
  await assert.rejects(r.lee(eva, p.id), no(404)); await r.ajusta(jefe, p.id, { empresa: true }); assert.equal((await r.lee(eva, p.id)).mio, false); await assert.rejects(r.borra(eva, p.id), no(404));
  await r.ponAgente(eva, "laia", "crear"); await assert.rejects(r.lee({ ...eva, agente: "laia" }, p.id), no(404), "un agente no llega a lo de otra persona");
});

test("dos a la vez no se pisan, y deshacer vuelve a lo de antes sin repetir número", async (t) => {
  const { r, jefe } = await taller(t), p = await r.nuevo(jefe, "Mesa"), v2 = await r.edita(jefe, p.id, CAJA, 1); await assert.rejects(r.edita(jefe, p.id, CAJA, 1), no(409)); await assert.rejects(r.edita(jefe, p.id, CAJA, 2), no(422));
  const v3 = await r.edita(jefe, p.id, [{ hacer: "quitar", id: "mesa" }], v2.version), atras = await r.deshace(jefe, p.id, v3.version); assert.equal(atras.escena.objetos.length, 1); assert.equal(atras.version, 4);
  const inicio = await r.deshace(jefe, p.id); assert.equal(inicio.escena.objetos.length, 0); assert.equal(inicio.atras, false); await assert.rejects(r.deshace(jefe, p.id), no(409));
});

test("la pieza acaba en Drive con su recibo, una sola vez, y la aprueba una persona", async (t) => {
  const { r, jefe, drive, falso, hasta, avisos, boss } = await taller(t); await r.ponAgente(jefe, "laia", "crear"); const laia: Quien = { ...jefe, agente: "laia" }, p = await r.nuevo(jefe, "Mesa / roble");
  await assert.rejects(r.crea(jefe, p.id), no(422)); await r.edita(jefe, p.id, CAJA); await r.crea(laia, p.id); await assert.rejects(r.crea(jefe, p.id), no(409)); assert.equal(falso.pedidos.length, 1);
  assert.equal(falso.pedidos[0].quien.id, "laia"); assert.ok(!JSON.stringify(falso.pedidos).includes(boss.id));
  const x = await hasta(p.id, (e) => e === "lista"), nodos = await drive.nodes(boss.id), dentro = nodos.filter((n) => n.kind !== "carpeta"); assert.equal(dentro.length, 4); assert.deepEqual(nodos.filter((n) => n.kind === "carpeta").map((n) => n.name).sort(), ["Agntia Render", "Mesa roble"].map((n) => nodos.find((y) => y.name.replace(/\s+/g, " ") === n)!.name).sort());
  assert.equal(Buffer.from((await r.archivo(jefe, p.id, x.id, "glb")).bytes).toString(), "glTF-de-prueba"); assert.equal(x.triangulos, 12); assert.deepEqual(avisos, ["Tu pieza 3D está lista"]);
  assert.equal((await r.aprueba(jefe, p.id, x.id)).piezas[0]!.aprobada, true); await r.borra(jefe, p.id); assert.equal((await drive.nodes(boss.id)).filter((n) => !n.trashedAt).length, nodos.length, "borrar el proyecto no toca Drive");
});

for (const [que, o] of [["Blender falla", { fin: "failed" }], ["los bytes no son los del recibo", { miente: true }]] as const) test(`si ${que}, no se da por buena`, async (t) => {
  const { r, jefe, drive, hasta, avisos, boss } = await taller(t, o), p = await r.nuevo(jefe, "Mesa"); await r.edita(jefe, p.id, CAJA); await r.crea(jefe, p.id);
  const x = await hasta(p.id, (e) => e === "fallo" || e === "lista"); assert.equal(x.estado, "fallo"); assert.ok(x.falla); assert.equal((await drive.nodes(boss.id)).filter((n) => n.kind !== "carpeta").length, 0); await new Promise((r) => setTimeout(r, 30)); assert.equal(avisos.length, 1); await assert.rejects(r.aprueba(jefe, p.id, x.id), no(409));
});

test("con palabras o con una foto: no toca la escena, avisa al acabar y el recibo dice quién la hizo", async (t) => {
  const { r, jefe, falso, hasta, avisos, drive, boss } = await taller(t), p = await r.nuevo(jefe, "Cofre"), sabe = await r.portada(jefe); assert.deepEqual([sabe.palabras, sabe.foto, sabe.destinos.map((d) => d.id)], [true, true, ["local", "kaggle"]]);
  await r.crea(jefe, p.id, { pide: "un cofre de madera" }); assert.equal(falso.pedidos[0].pide, "un cofre de madera"); assert.equal("escena" in falso.pedidos[0], false); const x = await hasta(p.id, (e) => e === "lista"); assert.deepEqual([x.de, x.pide], ["palabras", "un cofre de madera"]);
  await r.crea(jefe, p.id, { foto: "A".repeat(100) }); const y = await hasta(p.id, (e) => e === "lista"); assert.equal(y.de, "foto"); assert.equal(y.n, 2); assert.deepEqual(avisos, ["Tu pieza 3D está lista", "Tu pieza 3D está lista"]);
  const v = await r.lee(jefe, p.id); assert.equal(v.version, 1); assert.equal(v.escena.objetos.length, 0); assert.ok(!JSON.stringify(v).includes("A".repeat(100)), "la foto no se guarda en el proyecto");
  const recibo = JSON.parse(Buffer.from(await drive.bytes(await drive.open(boss.id, y.drive!.recibo, boss.id), 1e6)).toString()) as { modelo: string; licencia: string }; assert.match(recibo.modelo, /TripoSR/); assert.match(recibo.licencia, /foto/);
});
test("si el modelo no está o no acierta, lo dice claro", async (t) => {
  const { r, jefe, falso, hasta } = await taller(t, { sinFoto: true, fin: "failed", codigo: "MODELO_NO_ACIERTA" }), p = await r.nuevo(jefe, "Cofre"); await assert.rejects(r.crea(jefe, p.id, { foto: "A".repeat(100) }), no(503)); assert.equal(falso.pedidos.length, 0); assert.equal((await r.lee(jefe, p.id)).piezas.length, 0);
  await r.crea(jefe, p.id, { pide: "un cofre" }); assert.match((await hasta(p.id, (e) => e === "fallo")).falla!, /no ha acertado/);
});
test("recortar una foto: quita el fondo liso, respeta el objeto y lo que ya viene recortado", () => {
  const an = 60, al = 40, foto = (): Foto => { const d = new Uint8ClampedArray(an * al * 4); for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) { const dentro = x >= 20 && x < 40 && y >= 10 && y < 30, hueco = dentro && x > 27 && x < 32 && y > 17 && y < 22; d.set(dentro && !hueco ? [120, 40, 30, 255] : [240 + (x % 5), 240, 238, 255], (y * an + x) * 4); } return { an, al, d }; };
  const f = foto(), q = quitaFondo(f, 0.25); assert.ok(Math.abs(q - 400 / 2400) < 0.001); assert.deepEqual(caja(f), { x: 20, y: 10, an: 20, al: 20 }); assert.equal(f.d[3], 0); assert.equal(f.d[(20 * an + 30) * 4 + 3], 255, "un hueco claro por dentro no es fondo");
  const g = foto(); quitaFondo(g, 0.25, [{ x: 30, y: 20 }, { x: -5, y: 900 }]); assert.equal(g.d[(20 * an + 30) * 4 + 3], 0, "si la persona lo toca, sí"); assert.equal(g.d[(12 * an + 22) * 4 + 3], 255);
  const antes = f.d.slice(); quitaFondo(f, 1); assert.deepEqual(f.d, antes); const todo = foto(); assert.equal(quitaFondo(todo, 1) < 1, true); const vacia: Foto = { an, al, d: new Uint8ClampedArray(an * al * 4).fill(255) }; quitaFondo(vacia, 0.2); assert.equal(caja(vacia), null);
});

test("se puede parar", async (t) => { const { r, jefe, falso } = await taller(t, { fin: "running" }), p = await r.nuevo(jefe, "Mesa"); await r.edita(jefe, p.id, CAJA); const x = await r.crea(jefe, p.id); assert.equal((await r.para(jefe, p.id, x.id)).piezas[0]!.estado, "parada"); assert.equal(falso.estado.es, "cancelled"); });

test("en el chat y en los procedimientos, las mismas herramientas y el mismo permiso", async (t) => {
  const { r, jefe, eva } = await taller(t), pide = (o: string, persona?: string) => renderToolset(r, { tenantId: "demo", actorId: o }, o, AbortSignal.timeout(9_000), persona);
  assert.equal(await pide(eva.owner), null); assert.equal((await pide(jefe.owner))!.tools.length, 0); await r.ponAgente(jefe, "laia", "ver"); assert.deepEqual((await pide(jefe.owner))!.tools.map((x) => x.name), ["render_ver"]);
  await r.ponAgente(jefe, "laia", "crear"); const tools = (await pide(jefe.owner))!.tools, usa = (n: string, a: Record<string, unknown>) => tools.find((x) => x.name === n)!.execute(a) as Promise<any>;
  const v = await usa("render_editar", { nombre: "Banco", cambios: CAJA }); assert.equal(v.escena.objetos.length, 1); assert.match((await usa("render_editar", { proyecto: v.proyecto, cambios: [{ hacer: "ejecutar", codigo: "x" }] })).error, /no válidos/); assert.equal((await usa("render_crear", { proyecto: v.proyecto })).empezada, true);
  await r.ponAgente(jefe, "laia", "nada"); assert.match((await usa("render_editar", { proyecto: v.proyecto, cambios: CAJA })).error, /permiso/);
  const caps = capacidadesDeRender(() => r, () => async () => {}); assert.deepEqual(caps.map((c) => c.contrato.id), ["render.ver", "render.editar", "render.crear", "render.pedir"]);
  await assert.rejects(caps[1]!.ejecuta.run({ tenantId: "demo", owner: jefe.owner, roleId: "agntia-laia" } as never, "x", { nombre: "Z", cambios: CAJA }, "k" as never), /RENDER_SIN_PERMISO/);
});

test("por la red: pide sesión, y sin motor se monta pero no se hace", async (t) => {
  const { boss, eva, call } = await setup(t); assert.equal((await call(null, "GET", "/api/render")).status, 401); assert.equal((await call(eva, "GET", "/api/render")).status, 403);
  const p = await call(boss, "POST", "/api/render", { nombre: "Mesa" }); assert.equal(p.status, 201, JSON.stringify(p.json)); assert.equal((await call(boss, "GET", "/api/render")).json.motor, false);
  assert.equal((await call(boss, "POST", `/api/render/${p.json.id}/cambios`, { version: 1, cambios: CAJA })).status, 200); assert.equal((await call(boss, "POST", `/api/render/${p.json.id}/piezas`)).status, 503); assert.equal((await call(boss, "POST", `/api/render/${p.json.id}/encargos`, { pide: "un cofre" })).status, 503); assert.equal((await call(boss, "POST", `/api/render/${p.json.id}/encargos`, { pide: "un cofre", foto: "A".repeat(100) })).status, 422); assert.equal((await call(boss, "GET", `/api/render/${p.json.id}`)).json.piezas.length, 0);
});
