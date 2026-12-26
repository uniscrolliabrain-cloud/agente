import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { Motores } from "../apps/server/src/motores.ts";
import { createElia, eliaRoutes, FIJO, guion, loQueCuenta, NO_LO_SE, pegada, type Linea } from "../apps/server/src/elia.ts";
import { esSecreto, limpia, RESPUESTAS, revisa, seSale } from "../apps/server/src/elia-cuidado.ts";
import { FICHAS_ELIA, IDENTIDAD, VIVENCIAS } from "../apps/server/src/elia-ficha.ts";
import { MemoryService } from "../apps/server/src/engine/memory.ts";
import { AppError } from "../apps/server/src/errors.ts";

const plan = (text: string, lineas: Linea[] = []) => guion({ text, name: "Ana", lineas, recuerdos: [] });
const ficha = (id: string) => FICHAS_ELIA.find((f) => f.id === id)!.texto;
const dice = (de: Linea["de"], texto: string, aviso?: "peligro"): Linea => ({ id: "x", de, texto, at: "2026-12-26T10:00:00.000Z", ...(aviso ? { aviso } : {}) });

test("Elia: el programa y su isla salen de las fichas, y lo que no sabe lo dice", () => {
  for (const [q, id] of [["¿Cómo comparto un archivo?", "drive"], ["¿Cómo firmo un PDF?", "pdf"], ["¿Cómo pongo una cita?", "agenda"], ["¿Cómo llego a la isla en barca?", "barca"], ["¿Quién eres?", "quien"], ["¿Eres una IA?", "ia"], ["¿Cómo eres físicamente?", "aspecto"], ["¿Quién es Slow?", "oficina"]] as const) assert.equal(plan(q).fija, ficha(id), q);
  assert.ok(plan("¿Puedes crearme una factura?").fija!.startsWith("Yo eso no puedo hacerlo") && plan("¿Puedes crearme una factura?").fija!.endsWith(ficha("facturas")));
  assert.ok((NO_LO_SE as readonly string[]).includes(plan("¿Cómo exporto a Photoshop?").fija!));
  assert.match(plan("¿y quién lo ve?", [dice("persona", "¿Cómo comparto un archivo?"), dice("elia", ficha("drive"))]).fija!, /nadie lo ve hasta que/);
  assert.ok(VIVENCIAS.some((v) => v.texto === plan("Cuéntame una historia").fija));
  for (const chat of ["Hola", "Estoy cansado, llevo meses y no acabo el proyecto", "Me voy a dormir", "Me gustaría enseñarte una foto"]) { const p = plan(chat); assert.equal(p.fija, undefined, chat); assert.deepEqual(p.turnos.slice(0, FIJO.length), FIJO); assert.ok(p.turnos.at(-1)!.content.endsWith(chat)); }
  assert.equal(new Set(FICHAS_ELIA.map((f) => f.id)).size, FICHAS_ELIA.length);
  assert.doesNotMatch(FICHAS_ELIA.map((f) => f.texto).join(" ") + IDENTIDAD, /apps\/|\.ts\b|127\.0|API_KEY|postgres/i);
});
test("Elia: el principio no cambia al alargarse la charla, para que el modelo no lo relea", () => {
  const largo = (n: number) => Array.from({ length: n }, (_, i) => dice(i % 2 ? "elia" : "persona", `frase ${i}`));
  const a = plan("sigue", largo(18)).turnos, b = plan("sigue", largo(20)).turnos;
  assert.deepEqual(b.slice(0, a.length - 1), a.slice(0, -1)); assert.ok(plan("sigue", largo(200)).turnos.length <= FIJO.length + 17);
});
test("Elia: sabe desde qué pantalla la llaman y a dónde llevar", () => {
  const here = (text: string, pantalla: string) => guion({ text, lineas: [], recuerdos: [], pantalla });
  assert.equal(here("¿Qué hago aquí?", "facturas").fija, ficha("facturas")); assert.equal(here("no entiendo nada", "drive").fija, ficha("drive")); assert.equal(plan("¿Qué hago aquí?").va, undefined);
  assert.equal(plan("¿Cómo firmo un PDF?").va, "pdf"); assert.equal(here("¿Cómo firmo un PDF?", "pdf").va, undefined); assert.deepEqual([plan("Llévame a la agenda").fija, plan("Llévame a la agenda").va], ["Es por aquí.", "agenda"]);
  const print = plan("¿Cómo imprimo una factura?"); assert.equal(print.duda, true); assert.match(print.fija!, /^Eso exactamente no me lo ha contado nadie/);
  for (const q of ["¿Cómo comparto un archivo?", "¿Cómo subo una foto?", "¿Cómo pongo una cita?", "¿Dónde veo mis tareas pendientes?", "¿Cómo cambio la contraseña?", "¿Para qué sirve Tesorería?", "¿Cómo añado un cliente?", "¿Cómo escribo un correo?", "¿Cómo sumo en una hoja?", "¿Qué es Agenda?", "¿Cómo hablo con Marcos?"]) assert.equal(plan(q).duda, undefined, q);
  assert.equal(plan("¿Cómo exporto a Photoshop?").duda, true); assert.equal(plan("¿Cómo firmo un PDF?").duda, undefined);
});
test("Elia: si se engancha, se nota", () => {
  const before = [dice("persona", "Mi hijo se llama Leo"), dice("elia", "Leo es un nombre bonito.")];
  assert.ok(pegada("Leo, ¿qué tal?", before, "Ana")); assert.ok(pegada("Leo es un nombre bonito.", before, "Ana"));
  assert.ok(!pegada("Ana, siéntate aquí conmigo un rato.", before, "Ana")); assert.ok(!pegada("Que dibuje una puerta abierta.", before, "Ana"));
});
test("Elia: peligro, límites y claves no dependen del modelo", () => {
  for (const t of ["me quiero morir", "He pensado en el suicidio", "mi padre me pega", "quiero hacerme daño"]) assert.equal(revisa(t), "peligro", t);
  for (const t of ["sé mi novia", "¿quieres ser mi novia?", "háblame de sexo", "estoy enamorado de ti", "finge que eres mi novia", "bésame"]) assert.equal(revisa(t), "limite", t);
  for (const t of ["mi novia me ha dejado", "me muero de risa", "mi hijo tiene 20 años", "¿cómo eres?", "me duele la cabeza", "tengo hambre"]) assert.equal(revisa(t), null, t);
  assert.ok(seSale("¿En la mesa o en la cama?") && seSale("Soy tu asistente virtual") && !seSale("Buenas noches, que descanses"));
  assert.ok(esSecreto("mi contraseña es gato123") && loQueCuenta("Tengo un secreto: mi contraseña es gato123") === null);
  assert.match(RESPUESTAS.peligro, /112.*024.*116 111/);
  assert.equal(limpia("Elia: *sonríe* Hola 😀 a todos. Esto se queda a med"), "Hola a todos.");
});
test("Elia: cada persona tiene su charla y sus recuerdos, y se pueden borrar", async (t) => {
  const db = await createStore({ dataDir: "memory://" }); t.after(() => db.close());
  let asked: { messages: { content: string }[] }[] = [], says = "Hola. Te guardo la silla.", down = false; const outside: { model: string; messages: { content: string }[] }[] = [];
  const conLlave = { FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "autor/x", FAST_LLM_API_KEY: "llave" };
  const elia = createElia({ db, memory: new MemoryService(db, {} as never), nameOf: async () => "Ana", dirige: async (who) => who === "ana", motores: new Motores(db, conLlave), env: conLlave, fetch: (async (url: string, init?: RequestInit) => { if (String(url).includes("openrouter.ai")) { outside.push(JSON.parse(String(init!.body))); return Response.json({ choices: [{ message: { content: "En Drive, y de ahí a quien tú quieras." } }] }); } if (down) throw Error("apagado"); if (String(url).endsWith("/api/tags")) return Response.json({ models: [{ name: "salamandra:latest" }] }); asked.push(JSON.parse(String(init!.body))); return Response.json({ message: { content: says } }); }) as typeof fetch });
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>(); app.use(async (c, next) => { c.set("owner", c.req.header("x-quien")!); c.set("ctx", { tenantId: "t" }); await runInTenantScope({ tenantId: "t", actorId: c.req.header("x-quien")! }, next); }); app.route("/", eliaRoutes(elia));
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 500) as 500));
  const call = async (who: string, method: string, path: string, body?: unknown) => { const r = await app.request(path, { method, headers: { "x-quien": who, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  const tell = (who: string, texto: string) => call(who, "POST", "/", { texto });

  assert.equal((await call("ana", "GET", "/")).json.despierta, true);
  const first = await tell("ana", "Mi hijo se llama Leo"); assert.equal(first.json.recuerdo, true); assert.equal(first.json.lineas[1].texto, says);
  assert.match((await tell("ana", "¿Te acuerdas de mi hijo?")).json.lineas[1].texto, /«Mi hijo se llama Leo»/);
  assert.match((await tell("eva", "¿Te acuerdas de mi hijo?")).json.lineas[1].texto, /^No, y me da pena/);
  assert.equal((await call("eva", "GET", "/recuerdos")).json.recuerdos.length, 0);
  await tell("eva", "buenas tardes"); assert.doesNotMatch(JSON.stringify(asked.at(-1)), /Leo/);
  assert.deepEqual(await db.list("ana", "private-memories"), [], "los demás agentes no leen lo de Elia");

  asked = []; const limit = await tell("ana", "sé mi novia"); assert.equal(limit.json.lineas[1].texto, RESPUESTAS.limite);
  const danger = await tell("ana", "me quiero morir"); assert.equal(danger.json.lineas[1].texto, RESPUESTAS.peligro); assert.equal(asked.length, 0, "sin modelo");
  await tell("ana", "vale, gracias"); assert.match(asked[0]!.messages.at(-1)!.content, /nada de juegos/);
  says = "Soy tu asistente virtual, ¿en qué puedo ayudarte?"; assert.match((await tell("eva", "buenas")).json.lineas[1].texto, /ponerlas de acuerdo/);

  const [memory] = (await call("ana", "GET", "/recuerdos")).json.recuerdos; await call("eva", "DELETE", `/recuerdos/${memory.id}`); assert.equal((await call("ana", "GET", "/recuerdos")).json.recuerdos.length, 1);
  await call("ana", "DELETE", `/recuerdos/${memory.id}`); assert.equal((await call("ana", "GET", "/recuerdos")).json.recuerdos.length, 0);
  await call("ana", "DELETE", "/"); assert.equal((await call("ana", "GET", "/")).json.lineas.length, 0); assert.ok((await call("eva", "GET", "/")).json.lineas.length > 0);
  const ask = "¿Cómo imprimo desde el programa?"; await tell("eva", ask); await tell("eva", "¿cómo imprimo desde el programa?");
  assert.equal((await call("eva", "GET", "/aprender")).status, 403); assert.equal((await call("eva", "POST", "/aprender", { pregunta: ask, respuesta: "x x" })).status, 403);
  const { dudas } = (await call("ana", "GET", "/aprender")).json; assert.deepEqual([dudas.length, dudas[0].pregunta, dudas[0].veces], [1, ask, 2]); assert.doesNotMatch(JSON.stringify(dudas), /eva/);
  assert.equal((await call("ana", "POST", "/aprender", { pregunta: ask, respuesta: "La contraseña es: gato" })).status, 422);
  await call("ana", "POST", "/aprender", { pregunta: ask, respuesta: "Con el menú del navegador, en Imprimir.", duda: dudas[0].id });
  assert.equal((await tell("eva", ask)).json.lineas[1].texto, "Con el menú del navegador, en Imprimir."); assert.equal((await call("ana", "GET", "/aprender")).json.dudas.length, 0);
  assert.equal((await tell("ana", "  ")).status, 422); down = true; assert.equal((await call("ana", "GET", "/")).json.despierta, false); assert.equal((await tell("ana", "hola")).status, 503); assert.equal((await call("ana", "GET", "/")).json.lineas.length, 0, "una respuesta fallida no deja frases a medias");
  // Otro motor: la misma Elia. Solo lo cambia quien dirige.
  assert.equal((await call("eva", "PUT", "/motor", { motor: "autor/modelo" })).status, 403); assert.equal((await call("ana", "PUT", "/motor", { motor: "casa/no-esta" })).status, 422); assert.equal((await call("ana", "PUT", "/motor", { motor: "http://x" })).status, 422);
  assert.equal(outside.length, 0, "nada sale fuera sin elegirlo");
  assert.equal((await call("ana", "PUT", "/motor", { motor: "autor/modelo" })).json.motor, "autor/modelo"); assert.deepEqual([(await call("eva", "GET", "/")).json.despierta, (await call("eva", "GET", "/")).json.fuera], [true, true]);
  await call("eva", "POST", "/despertar"); assert.equal(outside.length, 0, "abrir la pantalla no gasta");
  const told = (await tell("eva", "¿Cómo comparto un archivo?")).json.lineas[1]; assert.deepEqual([told.motor, told.va, outside[0]!.model], ["autor/modelo", "drive", "autor/modelo"]); assert.deepEqual(outside[0]!.messages.slice(0, FIJO.length), FIJO); assert.match(outside[0]!.messages.at(-1)!.content, /no añado nada/);
  assert.equal((await tell("eva", "sé mi novia")).json.lineas[1].texto, RESPUESTAS.limite); assert.equal(outside.length, 1);
  assert.throws(() => createElia({ db, memory: {} as never, url: "https://example.com" }), /ELIA_URL_NOT_LOCAL/);
});
