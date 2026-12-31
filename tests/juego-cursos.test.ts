// CURSOS_JUEGO_V1 - los cursos de Gonzo: cada persona con su camino, un pasito cada vez y Gonzo solo con el de ahora.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { Hono } from "hono";
import { agenteDelChat, casaRoutes } from "../apps/server/src/juego-casa.ts";
import { cuida } from "../apps/server/src/juego-cuidado.ts";
import { tarjeta } from "../apps/server/src/juego-cursos.ts";
import { CURSOS } from "../apps/server/src/juego-cursos-datos.ts";

const GENTE = [{ id: "padre", nombre: "Ana Pérez", dirige: true, foto: null }, { id: "hijo", nombre: "Leo", dirige: false, foto: null }];
function casa() {
  const datos = new Map<string, any>();
  const db = { get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; }, list: async () => [], insertIfAbsent: async () => null, compareAndSwap: async () => null } as never;
  const app = new Hono<any>();
  app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: c.req.header("x-en") ?? "juego", actor: { kind: "human" } }); await next(); });
  app.route("/", casaRoutes({ db, dentro: async (t) => t === "juego", personas: async () => GENTE, dibujos: async () => [] }) as never);
  const pide = async (yo: string, ruta: string, body?: unknown, en = "juego") => { const r = await app.request(ruta, { method: body ? "PUT" : "GET", headers: { "x-yo": yo, "x-en": en, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  return { db, pide };
}

test("los 27 cursos están enteros, con su portada y sin nombres de nadie", () => {
  assert.deepEqual(CURSOS.map((c) => c.n), Array.from({ length: 27 }, (_, i) => i + 1));
  assert.equal(new Set(CURSOS.map((c) => c.slug)).size, 27);
  for (const c of CURSOS) {
    assert.ok(existsSync(new URL(`../apps/web/src/juego/img/cursos/${c.slug}.webp`, import.meta.url)), c.slug);
    assert.ok(c.modulos.length >= 5 && c.modulos.every((m) => m.pasos.length === 3), c.titulo);
    assert.ok(c.rack.every((r) => r.length === 5), c.titulo);
    assert.doesNotMatch(JSON.stringify(c), /\bSol\b/, c.titulo);
    const pasos = c.modulos.length * 3;
    for (let h = 0; h <= pasos; h++) { const t = tarjeta(c, h, "Leo"); assert.doesNotMatch(t, /\{quien\}|undefined/); assert.ok(t.length < 14_000, `${c.titulo}: ${t.length}`); }
    // Lo que la app deja escrito al empezar no puede saltar como algo delicado.
    assert.equal(cuida(`Quiero hacer el curso «${c.titulo}». ¿Por dónde empezamos?`), null, c.titulo);
  }
});

test("cada persona lleva su camino, de pasito en pasito", async () => {
  const { pide } = casa();
  const lista = (await pide("hijo", "/cursos")).json;
  assert.equal(lista.activo, null); assert.doesNotMatch(JSON.stringify(lista), /\{quien\}/); assert.match(lista.cursos[9].lema, /Leo/);
  assert.deepEqual((await pide("hijo", "/cursos", { activo: 7 })).json.activo, { n: 7, titulo: "El suelo es lava", hechos: 0, total: 15, modulo: 1, paso: 1, pasito: "Tres sitios altos" });
  assert.equal((await pide("hijo", "/cursos", { activo: 7, hechos: 2 })).status, 409, "no se salta");
  for (const hechos of [1, 2, 3]) assert.equal((await pide("hijo", "/cursos", { activo: 7, hechos })).status, 200);
  assert.equal((await pide("hijo", "/cursos", { activo: 7, hechos: 3 })).json.activo.modulo, 2, "repetido no avanza dos veces");
  assert.equal((await pide("padre", "/cursos")).json.activo, null, "el de otra persona no se toca");
  assert.equal((await pide("padre", "/cursos/7")).json.hechos, 0);
  for (const c of CURSOS) { const x = await pide("hijo", `/cursos/${c.n}`); assert.equal(x.status, 200); assert.doesNotMatch(JSON.stringify(x.json), /\{quien\}/); }
  // Salir no borra lo logrado.
  assert.equal((await pide("hijo", "/cursos", { activo: null })).json.activo, null);
  assert.equal((await pide("hijo", "/cursos/7")).json.hechos, 3);
  assert.ok((await pide("padre", "/cursos/7")).json.aprende); assert.equal((await pide("hijo", "/cursos/7")).json.aprende, undefined);
  for (const mal of [{ activo: 99 }, { activo: 7, hechos: -1 }, { activo: 7, otro: 1 }]) assert.ok([404, 422].includes((await pide("hijo", "/cursos", mal)).status));
  assert.equal((await pide("hijo", "/cursos/99")).status, 404);
  assert.equal((await pide("hijo", "/cursos", undefined, "agntia")).status, 403);
});

test("Gonzo recibe el pasito de ahora y los límites siguen al final", async () => {
  const { db, pide } = casa(), gonzo = async (yo: string) => (await agenteDelChat(db, yo)).prompt;
  const sin = await gonzo("hijo");
  assert.match(sin, /CÓMO TRABAJÁIS/); assert.doesNotMatch(sin, /ESTÁS DANDO UN CURSO/);
  await pide("hijo", "/cursos", { activo: 7 }); await pide("hijo", "/cursos", { activo: 7, hechos: 1 });
  const con = await gonzo("hijo");
  assert.match(con, /módulo 1 de 5, «El barrio», pasito 2 de 3, «El camino»/); assert.match(con, /Ya logrado: Tres sitios altos\./);
  assert.doesNotMatch(con, /marcad las zonas seguras/, "el siguiente no se cuenta"); assert.doesNotMatch(con, /CÓMO TRABAJÁIS/);
  assert.ok(con.lastIndexOf("LÍMITES") > con.indexOf("TARJETA DEL CURSO"));
  assert.equal(await gonzo("padre"), sin, "a otra persona no le cambia");
});
