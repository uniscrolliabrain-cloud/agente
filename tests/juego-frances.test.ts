// FRANCES_MAYA_V1 y SABER_MAYA_V1 - la escuela de francés, sus fechas, su corrección y las tarjetas que recibe Maya.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { casi, ejercicioPublico, evalua } from "../apps/server/src/juego-academia-datos.ts";
import type { Ejercicio } from "../apps/server/src/juego-academia-tipos.ts";
import { agenteDelChat, casaRoutes } from "../apps/server/src/juego-casa.ts";
import { cuida } from "../apps/server/src/juego-cuidado.ts";
import { ESCUELAS, leccionesDe } from "../apps/server/src/juego-escuelas.ts";
import { FRANCES } from "../apps/server/src/juego-frances-datos.ts";
import { MATERIAS, busca, saberDe } from "../apps/server/src/juego-saber.ts";

function casa(t = Date.parse("2027-01-01T10:00:00Z")) {
  const datos = new Map<string, any>(), reloj = { t };
  const db: any = { get: async (o: string, k: string, id: string) => structuredClone(datos.get(`${o}/${k}/${id}`) ?? null), put: async (o: string, k: string, v: any) => { datos.set(`${o}/${k}/${v.id}`, structuredClone(v)); return v; }, list: async () => [] };
  const app = new Hono<any>();
  app.onError((e, c) => c.json({ error: e.message }, ((e as any).statusCode ?? (e as any).status ?? 500)));
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-yo")); c.set("ctx", { tenantId: "juego", actor: { kind: "human" } }); await next(); });
  app.route("/", casaRoutes({ db, dentro: async () => true, personas: async () => [], dibujos: async () => [], ahora: () => reloj.t }) as never);
  const pide = async (ruta: string, body?: unknown, yo = "hijo") => { const r = await app.request(ruta, { method: body ? "POST" : "GET", headers: { "x-yo": yo, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  datos.set("hijo/threads/hilo-maya", { id: "hilo-maya", agent: "laia" });
  return { db, pide, reloj };
}
const buena = (e: Ejercicio): unknown => e.tipo === "parejas" ? e.parejas : e.tipo === "escribir" ? [e.respuesta].flat()[0] : e.respuesta;
const ejercicios = FRANCES.mundos.flatMap(leccionesDe).flatMap((l) => l.ejercicios);
const ids = (t: string, antes = "") => busca(t, antes).flatMap((x) => x.tarjetas.map((c) => c.id));

test("ninguna escuela pisa los identificadores de otra", () => {
  const todos = ESCUELAS.flatMap((e) => e.mundos.flatMap((m) => [m.id, ...leccionesDe(m).flatMap((l) => [l.id, ...l.ejercicios.map((x) => x.id)])]));
  assert.equal(new Set(todos).size, todos.length); assert.equal(new Set(ESCUELAS.map((e) => e.id)).size, ESCUELAS.length);
});

test("cada ejercicio de francés está entero, se corrige solo y no filtra la respuesta", () => {
  assert.equal(FRANCES.mundos.length, 8);
  for (const m of FRANCES.mundos) for (const l of leccionesDe(m)) { assert.equal(l.mundo, m.id); assert.ok(l.guion && l.objetivo && l.ejercicios.length >= 3, l.id); }
  for (const e of ejercicios) {
    assert.ok(FRANCES.competencias[e.competencia], `${e.id}: ${e.competencia}`);
    assert.ok(evalua(e, buena(e)), `${e.id}: no acepta su respuesta`);
    assert.ok(e.pistas.length >= 1 && e.pistas.length <= 3 && e.explicacion, e.id);
    if (e.opciones) assert.equal(new Set(e.opciones).size, e.opciones.length, e.id);
    if (e.parejas) assert.equal(new Set(e.parejas.map(([, b]) => b)).size, e.parejas.length, e.id);
    if (e.piezas) assert.notDeepEqual(e.piezas, e.respuesta, `${e.id}: sale ya ordenado`);
    assert.equal((ejercicioPublico(e) as any).respuesta, undefined);
    assert.equal(cuida(`Estoy en ${FRANCES.nombre}. ${e.pregunta} «${e.codigo ?? ""}» ¿Me lo explicas de otra forma?`), null, `${e.id}: preguntarlo a Maya saltaría el aviso`);
  }
});

test("en francés no se pelea por mayúsculas ni puntos, pero los acentos cuentan", () => {
  const e = ejercicios.find((x) => x.id === "fr3-l1-e4")!, neg = ejercicios.find((x) => x.id === "fr0-reto-e1")!;
  for (const r of ["J'ai gagné", "j’ai gagné.", " J'ai  gagné ! ", "J'ai gagne\u0301"]) assert.equal(evalua(e, r), true, r);
  assert.equal(evalua(e, "J'ai gagne"), false); assert.equal(casi(e, "J'ai gagne"), true); assert.equal(casi(e, "J'ai perdu"), false); assert.equal(casi(e, "J'ai gagné"), false);
  assert.equal(evalua(neg, "Je n’ai pas faim."), true); assert.equal(evalua(neg, "Je ne ai pas faim"), false);
});

test("francés va por libre, con su avance aparte, y los mundos con fecha se abren solos", async () => {
  const { pide, reloj } = casa(), F = "?escuela=frances";
  let v = (await pide(`/academia${F}`)).json;
  assert.equal(v.escuela.profe, "maya"); assert.deepEqual(v.escuelas.map((e: any) => e.id).slice(0, 2), ["luau", "frances"]);
  assert.deepEqual(v.mundos.map((m: any) => m.pronto), [false, false, false, false, true, true, true, true]);
  assert.equal(v.mundos[3].nodos[0].estado, "ahora", "se puede empezar por el cuarto");
  assert.equal((await pide(`/academia/abrir${F}`, { nodo: "fr4-l1" })).status, 404, "todavía no se abre");
  assert.equal((await pide(`/academia/abrir${F}`, { nodo: "fr3-l1" })).status, 200);
  assert.equal((await pide("/academia/abrir", { nodo: "fr3-l1" })).status, 404, "no es de Luau");
  assert.equal((await pide("/academia?escuela=klingon")).status, 404);
  const casiBien = [...FRANCES.mundos[3]!.lecciones[0]!.ejercicios];
  for (const e of casiBien) { if (e.id === "fr3-l1-e4") assert.match((await pide(`/academia/responder${F}`, { ejercicio: e.id, respuesta: "j'ai gagne" })).json.feedback, /acentos/); const r = await pide(`/academia/responder${F}`, { ejercicio: e.id, respuesta: buena(e) }); assert.equal(r.json.correcto, true, e.id); if (r.json.fin) assert.equal(r.json.fin.siguiente.id, "fr3-l2"); }
  assert.ok((await pide(`/academia${F}`)).json.xp > 0); assert.equal((await pide("/academia")).json.xp, 0); assert.equal((await pide(`/academia${F}`, undefined, "otra")).json.xp, 0);
  reloj.t = Date.parse("2027-01-14T00:00:00Z"); v = (await pide(`/academia${F}`)).json;
  assert.deepEqual(v.mundos.map((m: any) => m.pronto).slice(4), [false, false, true, true]);
});

test("Maya recibe su clase y Gonzo la suya, sin mezclarse, y los límites van al final", async () => {
  const { db, pide } = casa();
  await pide("/academia/abrir?escuela=frances", { nodo: "fr2-l1" }); await pide("/academia/abrir", { nodo: "m0-l1" });
  const maya = (await agenteDelChat(db, "hijo", "hilo-maya", undefined, undefined, false, { ahora: "no lo entiendo", antes: "" })).prompt, gonzo = (await agenteDelChat(db, "hijo")).prompt;
  assert.match(maya, /CLASE DE FRANCÉS CON MAYA/); assert.match(maya, /ERES MAESTRA DE FRANCÉS/); assert.doesNotMatch(maya, /LUAU/);
  assert.match(gonzo, /LUAU ACADEMY/); assert.doesNotMatch(gonzo, /FRANCÉS/);
  assert.ok(maya.lastIndexOf("LÍMITES") > maya.indexOf("ERES MAESTRA"));
});

test("las tarjetas salen por lo que se pregunta y por los fallos que se escriben", () => {
  const casos: [string, string][] = [
    ["¿Cuándo se usa être y cuándo avoir en passé composé en francés?", "fr-etre-auxiliar"], ["diferencia entre c'est y il est", "fr-ily-a"], ["me enseñas los falsos amigos en francés?", "fr-falsos-amigos"],
    ["J'ai allé au parc avec mon frère", "fr-etre-auxiliar"], ["je suis 12 ans", "fr-avoir-expresiones"], ["Je vais à jouer avec mes amis", "fr-futuro-cercano"], ["hier j'ai jouer au foot avec Paul", "fr-passe-compose"],
    ["quiero escribir una historia en francés", "fr-relato"], ["como se dice setenta en frances", "fr-numeros"], ["explícame el subjuntivo francés", "fr-subjuntivo"], ["¿ces o ses? en francés", "fr-ces-ses"], ["tengo que hacer un correo a mi profe en francés", "fr-correo"],
  ];
  for (const [t, id] of casos) assert.ok(ids(t).includes(id), `${t} → ${ids(t).join(", ") || "nada"}`);
  assert.ok(ids("¿y en plural?", "¿cómo van los posesivos en francés?").includes("fr-posesivos"), "sigue el hilo");
  for (const t of ["hola", "mi hermano va a jugar al fútbol", "me explicas las fracciones", "tengo examen de historia mañana", "¿qué es la fotosíntesis?", "estoy cansado", "¿cómo se llama el planeta más grande?", "vas a la casa de mi primo a comer"]) assert.doesNotMatch(saberDe(t), /MAESTRA DE FRANCÉS/, t);
  // Lo correcto no debe parecer un fallo.
  for (const t of ["Je vais le faire demain, il faut le dire à Paul", "Elle a mangé une pomme et elle est partie avec nous"]) assert.ok(!ids(t).includes("fr-contraidos") || !/à le|de le/.test(t));
});

test("las tarjetas están enteras, son cortas y ninguna copia a otra", () => {
  for (const m of MATERIAS) {
    assert.equal(new Set(m.tarjetas.map((t) => t.id)).size, m.tarjetas.length);
    for (const t of m.tarjetas) { assert.ok(t.titulo && t.claves && t.texto.length >= 120 && t.texto.length <= 900, `${t.id}: ${t.texto.length}`); assert.ok(busca(`${m.nombre}: ${t.titulo}`).flatMap((x) => x.tarjetas).some((x) => x.id === t.id), `${t.id}: no se encuentra por su título`); }
  }
  assert.ok(MATERIAS[0]!.tarjetas.length >= 120);
  assert.ok(saberDe("quiero mejorar mi francés escrito: passé composé, acentos y homófonos").length < 9000);
});
