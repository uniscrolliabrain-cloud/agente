// CURSO_DJ_V1 - el curso de DJ: está entero, cada persona lleva el suyo y el profe solo mueve lo que está en la lista.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { Hono } from "hono";
import { casaRoutes } from "../apps/server/src/juego-casa.ts";
import { cuida } from "../apps/server/src/juego-cuidado.ts";
import { CLASES, CURSO_DJ, sigueClase } from "../packages/domain/src/dj/curso.ts";
import { orden, ordenes, separa } from "../packages/domain/src/dj/ordenes.ts";

const plato = (x = {}) => ({ cancion: "Neón", bpm: 124, tono: "8A", toca: true, sync: false, pitch: 0, agudos: 0, medios: 0, graves: 0, filtro: 0, volumen: 0.85, ...x }), mesa = { a: plato(), b: plato({ toca: false }), cruce: 0, desfase: null };
function casa(contesta = "Mira. [graves a -100]") {
  const datos = new Map<string, any>(), pedido: { system: string; user: string }[] = [], avisos: string[] = [];
  const db = { get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; }, list: async () => [], insertIfAbsent: async () => null, compareAndSwap: async () => null } as never;
  const app = new Hono<any>(); app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: c.req.header("x-en") ?? "juego", actor: { kind: "human" } }); await next(); });
  app.route("/", casaRoutes({ db, dentro: async (t) => t === "juego", personas: async () => [], dibujos: async () => [], completa: async (x) => { pedido.push(x); return contesta; }, avisa: async (yo) => { avisos.push(yo); } }) as never);
  const pide = async (yo: string, metodo: string, ruta: string, body?: unknown, en = "juego") => { const r = await app.request(ruta, { method: metodo, headers: { "x-yo": yo, "x-en": en, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  return { pide, pedido, avisos };
}

test("el curso está entero: ocho partes con sus fotos, y cada clase con quien la mide y sus órdenes bien escritas", () => {
  assert.equal(CURSO_DJ.length, 8); assert.equal(new Set(CLASES.map((c) => c.id)).size, CLASES.length); assert.equal(CLASES.length, 18);
  for (const p of ["portada", "platos", "cue", "cruce", "golpe", "uno", "pitch", "sync", "cuadra", "frase", "pega", "graves", "salida", "entera", "punto"]) assert.ok(existsSync(new URL(`../apps/web/src/dj/img/${p}.webp`, import.meta.url)), p);
  for (const c of CLASES) { for (const o of c.ensena.split(";")) assert.ok(orden(o), `${c.id}: ${o}`); assert.ok(ordenes(c.ensena).length > 1); assert.ok(c.dice.length < 420, `${c.id}: ${c.dice.length}`); for (const t of [c.dice, c.mientras, c.haz, c.pista]) { assert.equal(cuida(t), null, t); assert.doesNotMatch(t, /\bSol\b/); } }
  assert.equal(sigueClase([])!.id, CLASES[0]!.id); assert.equal(sigueClase(CLASES.map((c) => c.id)), undefined);
});
test("cada persona lleva su curso, y desde fuera del espacio de juegos no se entra", async () => {
  const { pide } = casa(); assert.deepEqual((await pide("hijo", "GET", "/dj")).json, { hechas: [], profe: "gonzo", total: 18 });
  await pide("hijo", "PUT", "/dj", { hecha: "platos" }); await pide("hijo", "PUT", "/dj", { hecha: "platos" }); assert.deepEqual((await pide("hijo", "PUT", "/dj", { profe: "maya" })).json, { hechas: ["platos"], profe: "maya", total: 18 });
  assert.deepEqual((await pide("padre", "GET", "/dj")).json.hechas, []); assert.equal((await pide("hijo", "PUT", "/dj", { hecha: "inventada" })).status, 404); assert.equal((await pide("hijo", "PUT", "/dj", { otra: 1 })).status, 422); assert.equal((await pide("hijo", "GET", "/dj", undefined, "agntia")).status, 403);
});
test("el profe contesta sabiendo la clase y la mesa, y devuelve órdenes, no texto con corchetes", async () => {
  const { pide, pedido } = casa("Dos bajos se pelean. [graves a -100; espera 4] Mira ahora. [borra todo] [graves b 0]"), r = await pide("hijo", "POST", "/dj/habla", { quien: "gonzo", dicho: "¿Por qué suena feo?", antes: [], clase: "graves", mesa });
  assert.equal(r.json.decir, "Dos bajos se pelean. Mira ahora."); assert.deepEqual(r.json.hace, [{ que: "graves", plato: "a", a: -1 }, { que: "espera", golpes: 4 }, { que: "graves", plato: "b", a: 0 }]);
  assert.match(pedido[0]!.system, /El cambio de graves/); assert.match(pedido[0]!.system, /LÍMITES/); assert.doesNotMatch(pedido[0]!.system, /ServerScriptService/); assert.match(pedido[0]!.user, /Plato A: «Neón», 124\.0 BPM, tono 8A, sonando/); assert.match(pedido[0]!.user, /¿Por qué suena feo\?/);
});
test("ante algo delicado no se llama al modelo, se avisa y no se mueve nada", async () => {
  const { pide, pedido, avisos } = casa(), r = await pide("hijo", "POST", "/dj/habla", { quien: "maya", dicho: "me quiero morir", antes: [], mesa }); assert.equal(pedido.length, 0); assert.deepEqual(avisos, ["hijo"]); assert.deepEqual(r.json.hace, []); assert.match(r.json.decir, /112|adulto|padres/);
  assert.equal((await pide("hijo", "POST", "/dj/habla", { quien: "elia", dicho: "hola", antes: [], mesa })).status, 422);
});
test("las órdenes tienen tope: nada fuera de los mandos ni de su recorrido", () => {
  assert.deepEqual(orden("volumen a 900"), { que: "volumen", plato: "a", a: 1 }); assert.deepEqual(orden("pitch b -40"), { que: "pitch", plato: "b", a: -0.08 }); assert.deepEqual(orden("cruce b"), { que: "cruce", a: 1 }); assert.deepEqual(orden("espera 999"), { que: "espera", golpes: 32 });
  for (const no of ["", "graves", "graves c 10", "graves a", "graves a mucho", "bucle a 3", "borra a", "mira ventana"]) assert.equal(orden(no), null, no); assert.equal(separa("x ".repeat(3) + "[play a]".repeat(40)).hace.length, 12);
});
