// CONOCETE_V1, DIARIO_JUEGO_V1 e INFORME_JUEGO_V1 - los cuestionarios están enteros, el diario es de cada uno y el correo de la semana no cuenta nada de lo que se cuenta.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { Hono } from "hono";
import { casaRoutes } from "../apps/server/src/juego-casa.ts";
import { CUESTIONARIOS } from "../apps/server/src/juego-conocete-datos.ts";
import { saca } from "../apps/server/src/juego-conocete.ts";
import { cuida } from "../apps/server/src/juego-cuidado.ts";
import { InformeSemanal } from "../apps/server/src/juego-informe.ts";

const GENTE = [{ id: "madre", nombre: "Ana Uno", dirige: true, foto: null }, { id: "padre", nombre: "Luis Dos", dirige: true, foto: null }, { id: "hijo", nombre: "Teo Tres", dirige: false, foto: null }];
function casa(contesta: () => string = () => "Qué día. ¿Y qué es un volcán?") {
  const datos = new Map<string, any>(), pedido: { system: string; user: string }[] = [], avisos: unknown[][] = [], correos: { to: string; subject: string; text: string; html: string }[] = [], reloj = { t: Date.parse("2027-02-07T18:30:00Z") };
  const db = {
    get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; },
    list: async (o: string, k: string) => [...datos].filter(([c]) => c.startsWith(`${o}/${k}/`)).map(([, v]) => structuredClone(v)),
    insertIfAbsent: async (o: string, k: string, v: any) => { const c = `${o}/${k}/${v.id}`; if (datos.has(c)) return null; datos.set(c, structuredClone(v)); return v; },
    compareAndSwap: async (o: string, k: string, id: string, e: any, p: any) => { const c = `${o}/${k}/${id}`, v = datos.get(c); if (!v || Object.entries(e).some(([a, b]) => v[a] !== b)) return null; datos.set(c, { ...v, ...p }); return datos.get(c); },
  } as never;
  const completa = async (x: any) => { pedido.push(x); return contesta(); }, informe = new InformeSemanal({ db, tenantId: "juego", personas: async () => GENTE, abierto: async () => true, completa, envia: async (m) => { correos.push(m); }, ahora: () => reloj.t });
  const app = new Hono<any>(); app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: "juego", actor: { kind: "human" } }); await next(); });
  app.route("/", casaRoutes({ db, dentro: async () => true, personas: async () => GENTE, dibujos: async () => [], completa, informe: informe.rutas(), avisa: async (...x) => { avisos.push(x); }, ahora: () => reloj.t }) as never);
  const pide = async (yo: string, metodo: string, ruta: string, body?: unknown) => { const r = await app.request(ruta, { method: metodo, headers: { "x-yo": yo, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  const cuenta = (texto: string, yo = "hijo", id = crypto.randomUUID()) => pide(yo, "POST", "/diario", { id, texto, animo: 4, quien: "maya" });
  return { pide, cuenta, datos, pedido, avisos, correos, informe, reloj };
}

test("los cuestionarios están enteros, con su foto, y ningún texto salta el cuidado", () => {
  assert.equal(CUESTIONARIOS.length, 6);
  for (const id of ["portada", "diario", ...CUESTIONARIOS.map((q) => q.id)]) assert.ok(existsSync(new URL(`../apps/web/src/juego/img/conocete/${id}.webp`, import.meta.url)), id);
  for (const q of CUESTIONARIOS) for (const t of [q.titulo, q.lema, q.pregunta, ...q.preguntas.flatMap(({ p, r }) => [p, ...r]), ...q.perfiles.flatMap((x) => Object.values(x))]) { assert.ok(t.trim()); assert.equal(cuida(t), null, t); assert.doesNotMatch(t, /\bSol\b|diagn|trastorn|nadie (más )?(lo )?(ve|puede)/i); }
  assert.deepEqual(saca([2, 2, 1, 1, 1, 0]), { perfil: 1, segundo: 2 }); assert.deepEqual(saca([3, 0, 3, 0, 1, 2]), { perfil: 3, segundo: 0 }); assert.deepEqual(saca([0, 0, 0, 0, 0, 1]), { perfil: 0, segundo: null });
});
test("cada persona ve solo lo suyo, y no se guardan las respuestas", async () => {
  const { pide, datos } = casa(), lista = (await pide("hijo", "GET", "/conocete")).json.cuestionarios;
  for (const q of lista) for (const { r } of q.preguntas) assert.deepEqual(r.map((x: any) => x.n).sort(), [0, 1, 2, 3]);
  assert.notDeepEqual(lista[0].preguntas[0].r.map((x: any) => x.n), lista[0].preguntas[1].r.map((x: any) => x.n));
  const r = await pide("hijo", "POST", "/conocete/equipo", { respuestas: [2, 2, 2, 2, 2, 2] }); assert.equal(r.json.resultado.nombre, "La chispa");
  assert.doesNotMatch(JSON.stringify([...datos]), /respuestas/); assert.equal((await pide("padre", "GET", "/conocete")).json.cuestionarios.find((q: any) => q.id === "equipo").resultado, null);
  assert.equal((await pide("hijo", "POST", "/conocete/equipo", { respuestas: [1] })).status, 422); assert.equal((await pide("hijo", "POST", "/conocete/nada", { respuestas: [] })).status, 404);
});
test("el diario: se guarda, contesta quien se elige y solo lo lee su dueño; lo quitado se queda guardado", async () => {
  const { pide, cuenta, pedido, datos } = casa(), id = crypto.randomUUID(), r = await cuenta("Hemos dado los volcanes", "hijo", id);
  assert.equal(r.status, 201); assert.match(r.json.respuesta, /volcán/); assert.match(pedido[0]!.system, /PÁGINA DE SU DIARIO/); assert.match(pedido[0]!.user, /bien\.\nLo que cuenta:\nHemos dado/);
  await cuenta("Hemos dado los volcanes", "hijo", id); assert.equal((await pide("hijo", "GET", "/diario")).json.paginas.length, 1); assert.equal(pedido.length, 1, "repetido no pregunta otra vez");
  for (const otro of ["padre", "madre"]) { assert.deepEqual((await pide(otro, "GET", "/diario")).json.paginas, []); assert.equal((await pide(otro, "POST", `/diario/${id}/quitar`)).status, 404); }
  assert.equal((await pide("hijo", "POST", `/diario/${id}/quitar`)).status, 200); assert.deepEqual((await pide("hijo", "GET", "/diario")).json.paginas, []);
  const queda = datos.get(`hijo/juego-diario/${id}`); assert.equal(queda.texto, "Hemos dado los volcanes"); assert.ok(queda.quitada); assert.equal((await cuenta("otra", "hijo", id)).status, 409);
});
test("si el modelo falla, la página no se pierde", async () => {
  const { pide, cuenta } = casa(() => { throw new Error("sin modelo"); }), r = await cuenta("Hoy ha llovido"); assert.equal(r.status, 201); assert.equal(r.json.respuesta, null); assert.equal((await pide("hijo", "GET", "/diario")).json.paginas.length, 1);
});
test("algo serio en el diario: no va al modelo, se avisa sin copiarlo, y si viene de casa el aviso no va a casa", async () => {
  const a = casa(); let r = await a.cuenta("no quiero seguir viviendo"); assert.match(r.json.respuesta, /024|112/); assert.equal(a.pedido.length, 0); assert.equal(a.avisos.length, 1); assert.equal(a.avisos[0]![3], "diario");
  const b = casa(); r = await b.cuenta("Mi padre me pega cuando se enfada"); assert.match(r.json.respuesta, /116 111/); assert.match(r.json.respuesta, /profe/); assert.equal(b.avisos.length, 0); assert.equal(b.pedido.length, 0);
  const c = casa(); r = await c.cuenta("Creo que quiero un beso en la boca"); assert.equal(c.avisos.length, 0, "lo que no es un peligro es cosa suya"); assert.equal(c.pedido.length, 0); assert.match(r.json.respuesta, /Queda escrito/);
});
async function enciende(x: ReturnType<typeof casa>, yo = "madre", correo = "ana@example.com") {
  assert.equal((await x.pide(yo, "POST", "/informe/correo", { correo })).status, 200); const codigo = /\d{6}/.exec(x.correos.at(-1)!.text)![0];
  assert.equal((await x.pide(yo, "POST", "/informe/codigo", { codigo })).json.activo, true); x.correos.length = 0;
}
test("el correo solo lo enciende quien dirige, para sí, y con el código que le llega", async () => {
  const x = casa(); assert.equal((await x.pide("hijo", "GET", "/informe")).status, 403); assert.equal((await x.pide("hijo", "POST", "/informe/correo", { correo: "a@example.com" })).status, 403);
  assert.equal((await x.pide("madre", "PUT", "/informe", { activo: true })).status, 409); assert.equal((await x.pide("madre", "POST", "/informe/correo", { correo: "ana@example.com" })).json.activo, false);
  assert.equal((await x.pide("madre", "POST", "/informe/correo", { correo: "ana@example.com" })).status, 429); const bueno = /\d{6}/.exec(x.correos[0]!.text)![0], malo = bueno === "000000" ? "111111" : "000000";
  assert.doesNotMatch(x.correos[0]!.text, /Teo/); for (let i = 0; i < 5; i++) assert.equal((await x.pide("madre", "POST", "/informe/codigo", { codigo: malo })).status, 422); assert.equal((await x.pide("madre", "POST", "/informe/codigo", { codigo: bueno })).status, 409, "cinco fallos y se acabó");
  assert.equal(await x.informe.tick(), 0); x.reloj.t += 61_000; await enciende(x); assert.equal((await x.pide("padre", "GET", "/informe")).json.correo, null);
});
test("un correo a la semana, el domingo por la tarde, con lo que ha hecho y nada de lo que ha contado", async () => {
  const x = casa(() => "{quien} ha programado como un rayo."); await enciende(x); await x.cuenta("SECRETO de los volcanes"); await x.pide("hijo", "POST", "/conocete/equipo", { respuestas: [2, 2, 2, 2, 2, 2] }); await x.pide("hijo", "PUT", "/dj", { hecha: "platos" }); x.pedido.length = 0;
  x.reloj.t -= 3 * 3_600_000; assert.equal(await x.informe.tick(), 0, "a las tres y media, todavía no"); x.reloj.t += 3 * 3_600_000;
  assert.equal(await x.informe.tick(), 1); assert.equal(await x.informe.tick(), 0); assert.equal(x.correos.length, 1); assert.equal(x.correos[0]!.to, "ana@example.com"); assert.match(x.correos[0]!.text, /^Teo ha programado/);
  const todo = JSON.stringify([x.pedido, x.correos]); assert.doesNotMatch(todo, /SECRETO|volcan|chispa/i); assert.doesNotMatch(JSON.stringify(x.pedido), /Teo/, "el modelo no sabe el nombre"); assert.match(x.pedido[0]!.user, /primer correo[\s\S]*Curso de DJ: 1 clase[\s\S]*1 cuestionario/);
  x.reloj.t += 7 * 86_400_000; assert.equal(await x.informe.tick(), 0, "sin nada nuevo no hay correo"); await x.pide("hijo", "PUT", "/dj", { hecha: "cue" }); 
  assert.equal(await x.informe.tick(), 1); assert.doesNotMatch(x.pedido.at(-1)!.user, /primer correo|cuestionario/); await x.pide("madre", "PUT", "/informe", { activo: false }); x.reloj.t += 7 * 86_400_000; await x.pide("hijo", "POST", "/conocete/motor", { respuestas: [0, 0, 0, 0, 0, 0] }); assert.equal(await x.informe.tick(), 0);
});
test("la prompt se puede cambiar, las reglas no, y verlo antes no envía nada", async () => {
  const x = casa(() => "Lee https://malo.example"); await enciende(x); await x.pide("hijo", "PUT", "/dj", { hecha: "platos" }); await x.pide("madre", "PUT", "/informe", { como: "En verso." });
  const r = await x.pide("madre", "POST", "/informe/prueba"); assert.match(x.pedido.at(-1)!.system, /^En verso\.\n\nREGLAS/); assert.equal(x.correos.length, 0); assert.match(r.json.parrafos[0], /Hasta ahora, Teo/, "si el modelo se sale, van las cuentas"); assert.match((await x.pide("madre", "PUT", "/informe", { como: "" })).json.como, /comentarista/);
});
