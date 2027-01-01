// TALLER_MANGA_V1 - el taller de manga: el contenido está entero, cada persona lleva el suyo y Maya solo sabe de él mientras está reciente.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { Hono } from "hono";
import { ALTO, ANCHO, enQue, nueva, renglones } from "../apps/web/src/juego/manga/pinta.ts";
import { agenteDelChat, casaRoutes } from "../apps/server/src/juego-casa.ts";
import { cuida } from "../apps/server/src/juego-cuidado.ts";
import { dibujable } from "../apps/server/src/juego-imagen.ts";
import { ELECCIONES, historia, PAGINAS, piezas, prompt, TALLER, type Elegidas, type Golpe } from "../packages/domain/src/manga/taller.ts";

const TODO: Elegidas = Object.fromEntries([...ELECCIONES].map(([id, e]) => [id, { op: e.opciones[0]!.id }]));
function casa() {
  const datos = new Map<string, any>(), avisos: string[] = [], reloj = { t: Date.parse("2027-01-01T10:00:00Z") };
  const db = { get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; }, list: async () => [], insertIfAbsent: async () => null, compareAndSwap: async () => null } as never;
  const app = new Hono<any>(); app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: c.req.header("x-en") ?? "juego", actor: { kind: "human" } }); await next(); });
  const dibujo = (id: string, x = {}) => ({ id, messageId: "m", person: "laia", tipo: "imagen", que: "", estado: "hecho", url: `/x/${id}`, ...x });
  app.route("/", casaRoutes({ db, ahora: () => reloj.t, dentro: async (t) => t === "juego", personas: async () => [], dibujos: async (yo, hilo) => { assert.equal(hilo, undefined); return yo === "ana" ? [dibujo("a"), dibujo("b", { estado: "marcha", url: undefined }), dibujo("c")] as never : []; }, avisa: async (yo) => { avisos.push(yo); } }) as never);
  const pide = async (yo: string, metodo: string, ruta: string, body?: unknown, en = "juego") => { const r = await app.request(ruta, { method: metodo, headers: { "x-yo": yo, "x-en": en, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  return { pide, avisos, db, datos };
}

test("ocho prompts enteros: cada duelo tiene un ganador, cada lámina sus cuatro pasos y nada salta el cuidado", () => {
  assert.equal(TALLER.length, 8); assert.equal(ELECCIONES.size, TALLER.flatMap((p) => p.elige).length);
  for (const p of TALLER) {
    assert.equal(p.duelo.prompts.length, 3); assert.equal(p.duelo.prompts.filter((x) => x.bien).length, 1, p.id); for (const m of [p.mano, ...(p.calienta ? [p.calienta] : [])]) { assert.equal(m.pasos.length, 4); for (const f of [m.lamina, ...(m.ficha ? [m.ficha] : [])]) assert.ok(existsSync(new URL(`../apps/web/src/juego/img/manga/${f}.webp`, import.meta.url)), f); }
    for (const e of p.elige) { assert.equal(new Set(e.opciones.map((x) => x.id)).size, e.opciones.length); assert.ok(e.opciones.length >= 3); }
    const textos = [p.dice, p.duelo.pregunta, p.duelo.truco, ...p.duelo.prompts.flatMap((x) => [x.texto, x.dice]), ...p.mano.pasos, ...(p.calienta ? [p.calienta.titulo, ...p.calienta.pasos] : []), ...p.elige.flatMap((e) => [e.pregunta, e.mia, ...e.opciones.flatMap((x) => [x.texto, x.pide, x.dice])])];
    for (const t of textos) { assert.equal(cuida(t), null, t); assert.doesNotMatch(t, /\bSol\b|—/, t); }
  }
  // Que el bueno no esté siempre en el mismo sitio.
  assert.ok(new Set(TALLER.map((p) => p.duelo.prompts.findIndex((x) => x.bien))).size > 1);
});
test("cualquier mezcla de opciones da un prompt que Maya puede dibujar", () => {
  for (const [id, e] of ELECCIONES) for (const x of e.opciones) for (const g of ["empieza", "lio", "giro", "final"] as Golpe[]) { const t = prompt({ ...TODO, [id]: { op: x.id } }, g); assert.ok(dibujable(t), t); assert.doesNotMatch(t, /undefined|\.\.|: \./); assert.ok(t.length < 1000); }
  assert.ok(piezas({}).every((x) => x.texto === "")); assert.ok(piezas(TODO).every((x) => x.texto)); assert.equal(historia({}), ""); assert.match(historia({ quiere: { mia: "  Una   carta.  " } }), /^Lo que quiere: Una carta\.$/);
});
test("las páginas se leen de derecha a izquierda y cada viñeta se puede tocar", () => {
  assert.deepEqual(Object.keys(PAGINAS), ELECCIONES.get("pagina")!.opciones.map((x) => x.id));
  for (const vs of Object.values(PAGINAS)) vs.forEach((v, i) => { const m = [0, 1].map((k) => v.puntos.reduce((s, p) => s + p[k]!, 0) / v.puntos.length); assert.equal(enQue(vs, m[0]! / 100 * ANCHO, m[1]! / 100 * ALTO), i); assert.ok(v.puntos.flat().every((n) => n >= 0 && n <= 100)); });
  assert.equal(enQue(PAGINAS.cuatro!, 5, 5), -1); const c = PAGINAS.cuatro!; assert.ok(c[1]!.puntos[0]![0] > c[2]!.puntos[0]![0]);
  assert.deepEqual(renglones("uno dos tres", (s) => s.length < 8), ["uno dos", "tres"]);
  const p = nueva({ frase: { op: "correr" }, sonido: { op: "nada" }, pagina: { op: "lenta" } }); assert.equal(p.dentro.length, 3); assert.equal(p.dentro[1]!.texto, "Tengo un plan: correr."); assert.equal(p.dentro[1]!.sonido, "");
});
test("cada persona lleva su historia; lo que no existe no entra y desde fuera no se abre", async () => {
  const { pide } = casa(); assert.deepEqual((await pide("ana", "GET", "/manga")).json, { elegidas: {}, hechos: [] });
  await pide("ana", "PUT", "/manga", { elige: { id: "mundo", op: "faro" } }); await pide("ana", "PUT", "/manga", { elige: { id: "prota", mia: "Una abuela pirata" } }); await pide("ana", "PUT", "/manga", { hecho: "mundo" });
  assert.deepEqual((await pide("ana", "PUT", "/manga", { hecho: "mundo" })).json, { elegidas: { mundo: { op: "faro" }, prota: { mia: "Una abuela pirata" } }, hechos: ["mundo"] }); assert.deepEqual((await pide("luis", "GET", "/manga")).json.elegidas, {});
  for (const [body, status] of [[{ elige: { id: "nada", op: "faro" } }, 404], [{ elige: { id: "mundo", op: "nada" } }, 404], [{ elige: { id: "pagina", mia: "rara" } }, 404], [{ elige: { id: "mundo" } }, 422], [{ elige: { id: "mundo", op: "faro", mia: "x" } }, 422], [{ elige: { id: "mundo", mia: "x".repeat(141) } }, 422], [{ hecho: "nada" }, 404], [{ raro: 1 }, 422]] as const) assert.equal((await pide("ana", "PUT", "/manga", body)).status, status, JSON.stringify(body));
  assert.equal((await pide("ana", "GET", "/manga", undefined, "agntia")).status, 403); assert.deepEqual((await pide("ana", "PUT", "/manga", { otra: true })).json, { elegidas: {}, hechos: [] });
});
test("los dibujos para la página son los suyos, hechos, y el último primero", async () => {
  const { pide } = casa(); assert.deepEqual((await pide("ana", "GET", "/manga/dibujos")).json.dibujos.map((d: any) => d.id), ["c", "a"]); assert.deepEqual((await pide("luis", "GET", "/manga/dibujos")).json.dibujos, []);
});
test("lo escrito con sus palabras pasa por el cuidado: no se guarda y se avisa", async () => {
  const { pide, avisos } = casa(), r = await pide("ana", "PUT", "/manga", { elige: { id: "quiere", mia: "me quiero morir" } }); assert.match(r.json.decir, /112|adulto|padres/); assert.deepEqual(avisos, ["ana"]); assert.deepEqual((await pide("ana", "GET", "/manga")).json.elegidas, {});
});
test("Maya sabe de la historia un rato; Gonzo no, y los límites van siempre detrás", async () => {
  const { pide, db, datos } = casa(); datos.set("ana/threads/m", { id: "m", agent: "laia" }); datos.set("ana/threads/g", { id: "g", agent: "lucas" });
  const dice = async (hilo: string) => (await agenteDelChat(db, "ana", hilo)).prompt; assert.doesNotMatch(await dice("m"), /MANGA/);
  await pide("ana", "PUT", "/manga", { elige: { id: "prota", mia: "Una abuela pirata" } }); datos.get("juego-casa/manga/ana").at = new Date().toISOString();
  const p = await dice("m"); assert.match(p, /Una abuela pirata/); assert.match(p, /prompt 1 de 8/); assert.ok(p.indexOf("LÍMITES") > p.indexOf("abuela")); assert.doesNotMatch(await dice("g"), /abuela/);
  datos.get("juego-casa/manga/ana").at = new Date(Date.now() - 7 * 3_600_000).toISOString(); assert.doesNotMatch(await dice("m"), /abuela/);
});
