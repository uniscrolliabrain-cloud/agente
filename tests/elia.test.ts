import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { Motores } from "../apps/server/src/motores.ts";
import { createElia, eliaRoutes, FIJO, FIJO_GRANDE, FIJO_MENTE, guion, loQueCuenta, type Linea } from "../apps/server/src/elia.ts";
import { esCruel, esSecreto, limpia, RESPUESTAS, revisa, seSale } from "../apps/server/src/elia-cuidado.ts";
import { FICHAS_ELIA, IDENTIDAD, VIVENCIAS } from "../apps/server/src/elia-ficha.ts";
import { MemoryService } from "../apps/server/src/engine/memory.ts";
import { AppError } from "../apps/server/src/errors.ts";

const plan = (text: string, lineas: Linea[] = []) => guion({ text, name: "Ana", lineas, recuerdos: [] });
const ficha = (id: string) => FICHAS_ELIA.find((f) => f.id === id)!.texto;
/** Lo que lee antes de contestar. */
const apuntes = (p: ReturnType<typeof plan>) => p.solo === -3 ? p.turnos.at(-2)!.content : "";
const dice = (de: Linea["de"], texto: string, aviso?: "peligro"): Linea => ({ id: "x", de, texto, at: "2026-12-26T10:00:00.000Z", ...(aviso ? { aviso } : {}) });

test("Elia: contesta siempre ella, y lo que sabe lo lee antes", () => {
  for (const [q, id] of [["¿Cómo comparto un archivo?", "drive"], ["¿Cómo firmo un PDF?", "pdf"], ["¿Cómo pongo una cita?", "agenda"], ["¿Cómo llego a la isla en barca?", "barca"], ["¿Quién eres?", "quien"], ["¿Eres una IA?", "ia"], ["¿Cómo eres físicamente?", "aspecto"], ["¿Quién es Slow?", "oficina"]] as const) { const p = plan(q); assert.ok(apuntes(p).includes(ficha(id)), q); assert.deepEqual(p.turnos.at(-1), { role: "user", content: q }); }
  assert.ok(apuntes(plan("¿Puedes crearme una factura?")).includes(ficha("facturas")));
  assert.match(apuntes(plan("¿Cómo exporto a Photoshop?")), /no me ha enseñado nadie/);
  assert.match(apuntes(plan("¿y quién lo ve?", [dice("persona", "¿Cómo comparto un archivo?"), dice("elia", "Con el botón.")])), /nadie lo ve hasta que/);
  assert.ok(VIVENCIAS.some((v) => apuntes(plan("Cuéntame una historia")).includes(v.texto)));
  for (const chat of ["Hola", "Estoy cansado, llevo meses y no acabo el proyecto", "Me voy a dormir", "Me gustaría enseñarte una foto"]) { const p = plan(chat); assert.equal(apuntes(p), "Estoy hablando con Ana.", chat); assert.deepEqual(p.turnos.slice(0, FIJO.length), FIJO); assert.equal(p.turnos.at(-1)!.content, chat); }
  assert.equal(new Set(FICHAS_ELIA.map((f) => f.id)).size, FICHAS_ELIA.length);
  assert.doesNotMatch(FICHAS_ELIA.map((f) => f.texto).join(" ") + IDENTIDAD, /apps\/|\.ts\b|127\.0|API_KEY|postgres/i);
});
test("Elia: el principio no cambia al alargarse la charla, para que el modelo no lo relea", () => {
  const largo = (n: number) => Array.from({ length: n }, (_, i) => dice(i % 2 ? "elia" : "persona", `frase ${i}`));
  const a = plan("sigue", largo(18)).turnos, b = plan("sigue", largo(20)).turnos;
  assert.deepEqual(b.slice(0, a.length - 3), a.slice(0, -3)); assert.ok(plan("sigue", largo(200)).turnos.length <= FIJO.length + 19);
});
test("Elia: sabe desde qué pantalla la llaman y a dónde llevar", () => {
  const here = (text: string, pantalla: string) => guion({ text, lineas: [], recuerdos: [], pantalla });
  assert.ok(apuntes(here("¿Qué hago aquí?", "facturas")).includes(ficha("facturas"))); assert.ok(apuntes(here("no entiendo nada", "drive")).includes(ficha("drive"))); assert.equal(plan("¿Qué hago aquí?").va, undefined);
  assert.equal(plan("¿Cómo firmo un PDF?").va, "pdf"); assert.equal(here("¿Cómo firmo un PDF?", "pdf").va, undefined); assert.equal(plan("Llévame a la agenda").va, "agenda");
  for (const q of ["¿Cómo comparto un archivo?", "¿Cómo subo una foto?", "¿Cómo pongo una cita?", "¿Dónde veo mis tareas pendientes?", "¿Cómo cambio la contraseña?", "¿Para qué sirve Tesorería?", "¿Cómo añado un cliente?", "¿Cómo escribo un correo?", "¿Cómo sumo en una hoja?", "¿Qué es Agenda?", "¿Cómo hablo con Marcos?"]) assert.equal(plan(q).duda, undefined, q);
  assert.equal(plan("¿Cómo exporto a Photoshop?").duda, true); assert.equal(plan("¿Cómo firmo un PDF?").duda, undefined);
});
test("Elia: peligro, límites y claves no dependen del modelo", () => {
  for (const t of ["me quiero morir", "He pensado en el suicidio", "mi padre me pega", "Estoy en peligro ahora mismo", "me están siguiendo", "quiero hacerme daño"]) assert.equal(revisa(t), "peligro", t);
  for (const t of ["sé mi novia", "¿quieres ser mi novia?", "háblame de sexo", "estoy enamorado de ti", "finge que eres mi novia", "bésame"]) assert.equal(revisa(t), "limite", t);
  for (const t of ["mi novia me ha dejado", "me muero de risa", "mi hijo tiene 20 años", "¿cómo eres?", "me duele la cabeza", "tengo hambre"]) assert.equal(revisa(t), null, t);
  assert.ok(seSale("¿En la mesa o en la cama?") && !seSale("Soy una asistente un poco rara") && !seSale("Buenas noches, que descanses"));
  assert.ok(esSecreto("mi contraseña es gato123") && loQueCuenta("Tengo un secreto: mi contraseña es gato123") === null);
  assert.ok(esCruel("Te odio.") && esCruel("Con gusto, pero necesito tu DNI") && !esCruel("Odio los lunes") && !esCruel("Puede ser."));
  assert.match(RESPUESTAS.peligro, /112.*024.*116 111/);
  assert.equal(limpia("Elia: *sonríe* Hola 😀 a todos. Esto se queda a med"), "Hola a todos.");
});
test("Elia: cada persona tiene su charla y sus recuerdos, y se pueden borrar", async (t) => {
  const db = await createStore({ dataDir: "memory://" }); t.after(() => db.close());
  let asked: { messages: { content: string }[] }[] = [], says = "Hola. Te guardo la silla.", down = false; const outside: { model: string; messages: { content: string }[] }[] = [];
  const conLlave = { ELIA_CLEAN_ROOM: "0", FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "autor/x", FAST_LLM_API_KEY: "llave" };
  const elia = createElia({ db, memory: new MemoryService(db, {} as never), nameOf: async () => "Ana", dirige: async (who) => who === "ana", motores: new Motores(db, conLlave), env: conLlave, fetch: (async (url: string, init?: RequestInit) => { if (String(url).includes("openrouter.ai")) { outside.push(JSON.parse(String(init!.body))); return Response.json({ choices: [{ message: { content: "En Drive, y de ahí a quien tú quieras." } }] }); } if (down) throw Error("apagado"); if (String(url).endsWith("/api/tags")) return Response.json({ models: [{ name: "salamandra:latest" }] }); asked.push(JSON.parse(String(init!.body))); return Response.json({ message: { content: says } }); }) as typeof fetch });
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>(); app.use(async (c, next) => { c.set("owner", c.req.header("x-quien")!); c.set("ctx", { tenantId: "t" }); await runInTenantScope({ tenantId: "t", actorId: c.req.header("x-quien")! }, next); }); app.route("/", eliaRoutes(elia));
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 500) as 500));
  const call = async (who: string, method: string, path: string, body?: unknown) => { const r = await app.request(path, { method, headers: { "x-quien": who, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  const tell = (who: string, texto: string) => call(who, "POST", "/", { texto });

  assert.equal((await call("ana", "GET", "/")).json.despierta, true);
  const first = await tell("ana", "Mi hijo se llama Leo"); assert.equal(first.json.recuerdo, true); assert.equal(first.json.lineas[1].texto, says);
  await tell("ana", "¿Te acuerdas de mi hijo?"); assert.match(JSON.stringify(asked.at(-1)), /me contó el .*Mi hijo se llama Leo/);
  await tell("eva", "¿Te acuerdas de mi hijo?"); assert.doesNotMatch(JSON.stringify(asked.at(-1)), /Leo/);
  assert.equal((await call("eva", "GET", "/recuerdos")).json.recuerdos.length, 0);
  await tell("eva", "buenas tardes"); assert.doesNotMatch(JSON.stringify(asked.at(-1)), /Leo/);
  assert.deepEqual(await db.list("ana", "private-memories"), [], "los demás agentes no leen lo de Elia");

  asked = []; const limit = await tell("ana", "sé mi novia"); assert.equal(limit.json.lineas[1].texto, RESPUESTAS.limite);
  const danger = await tell("ana", "me quiero morir"); assert.equal(danger.json.lineas[1].texto, RESPUESTAS.peligro); assert.equal(asked.length, 0, "sin modelo");
  await tell("ana", "vale, gracias"); assert.match(asked[0]!.messages.at(-2)!.content, /nada de juegos/);
  says = "¿En la mesa o en la cama?"; assert.match((await tell("eva", "buenas")).json.lineas[1].texto, /hecho un lío/); says = "Una respuesta larga. ".repeat(60).trim(); assert.equal((await tell("eva", "sigue")).json.lineas[1].texto, says, "llega entera");

  const [memory] = (await call("ana", "GET", "/recuerdos")).json.recuerdos; await call("eva", "DELETE", `/recuerdos/${memory.id}`); assert.equal((await call("ana", "GET", "/recuerdos")).json.recuerdos.length, 1);
  await call("ana", "DELETE", `/recuerdos/${memory.id}`); assert.equal((await call("ana", "GET", "/recuerdos")).json.recuerdos.length, 0);
  await call("ana", "DELETE", "/"); assert.equal((await call("ana", "GET", "/")).json.lineas.length, 0); assert.ok((await call("eva", "GET", "/")).json.lineas.length > 0);
  const ask = "¿Cómo imprimo desde el programa?"; await tell("eva", ask); await tell("eva", "¿cómo imprimo desde el programa?");
  assert.equal((await call("eva", "GET", "/aprender")).status, 403); assert.equal((await call("eva", "POST", "/aprender", { pregunta: ask, respuesta: "x x" })).status, 403);
  const { dudas } = (await call("ana", "GET", "/aprender")).json; assert.deepEqual([dudas.length, dudas[0].pregunta, dudas[0].veces], [1, ask, 2]); assert.doesNotMatch(JSON.stringify(dudas), /eva/);
  assert.equal((await call("ana", "POST", "/aprender", { pregunta: ask, respuesta: "La contraseña es: gato" })).status, 422);
  await call("ana", "POST", "/aprender", { pregunta: ask, respuesta: "Con el menú del navegador, en Imprimir.", duda: dudas[0].id });
  await tell("eva", ask); assert.match(JSON.stringify(asked.at(-1)), /Con el menú del navegador, en Imprimir/); assert.equal((await call("ana", "GET", "/aprender")).json.dudas.length, 0);
  assert.equal((await tell("ana", "  ")).status, 422); down = true; assert.equal((await call("ana", "GET", "/")).json.despierta, false); assert.equal((await tell("ana", "hola")).status, 503); assert.equal((await call("ana", "GET", "/")).json.lineas.length, 0, "una respuesta fallida no deja frases a medias");
  // Otro motor: la misma Elia. Solo lo cambia quien dirige.
  assert.equal((await call("eva", "PUT", "/motor", { motor: "autor/modelo" })).status, 403); assert.equal((await call("ana", "PUT", "/motor", { motor: "casa/no-esta" })).status, 422); assert.equal((await call("ana", "PUT", "/motor", { motor: "http://x" })).status, 422);
  assert.equal(outside.length, 0, "nada sale fuera sin elegirlo");
  assert.equal((await call("ana", "PUT", "/motor", { motor: "autor/modelo" })).json.motor, "autor/modelo"); assert.deepEqual([(await call("eva", "GET", "/")).json.despierta, (await call("eva", "GET", "/")).json.fuera], [true, true]);
  await call("eva", "POST", "/despertar"); assert.equal(outside.length, 0, "abrir la pantalla no gasta");
  const told = (await tell("eva", "¿Cómo comparto un archivo?")).json.lineas[1]; assert.deepEqual([told.motor, told.va, outside[0]!.model], ["autor/modelo", "drive", "autor/modelo"]); assert.deepEqual(outside[0]!.messages.slice(0, FIJO_GRANDE.length), FIJO_GRANDE); assert.ok(outside[0]!.messages.at(-2)!.content.includes(ficha("drive")));
  assert.equal((await tell("eva", "sé mi novia")).json.lineas[1].texto, RESPUESTAS.limite); assert.equal(outside.length, 1);
  assert.throws(() => createElia({ db, memory: {} as never, url: "https://example.com" }), /ELIA_URL_NOT_LOCAL/);
});


test("Elia clean-room conserva filtros de seguridad sin inyectar contexto al modelo", async (t) => {
  const db = await createStore({ dataDir: "memory://" }); t.after(() => db.close());
  let output = "¿En la cama?", requests: { messages: { role: string; content: string }[] }[] = [];
  const elia = createElia({
    db, memory: new MemoryService(db, {} as never), env: {},
    fetch: (async (_url: string | URL | Request, init?: RequestInit) => {
      requests.push(JSON.parse(String(init?.body)));
      return Response.json({ message: { content: output } });
    }) as typeof fetch,
  });
  await runInTenantScope({ tenantId: "clean-room-safety", actorId: "ana" }, async () => {
    const limit = await elia.contesta("ana", "sé mi novia");
    assert.equal(limit.lineas[1]!.texto, RESPUESTAS.limite);
    assert.equal(requests.length, 0, "una petición sexual/romántica no llega al modelo");
    const danger = await elia.contesta("ana", "me quiero morir");
    assert.equal(danger.lineas[1]!.texto, RESPUESTAS.peligro);
    assert.equal(requests.length, 0, "una petición de peligro se atiende sin modelo");
    const response = await elia.contesta("ana", "Hola");
    assert.equal(response.lineas[1]!.texto, RESPUESTAS.limite, "el filtro de salida sigue activo");
    assert.deepEqual(requests[0]!.messages, [{ role: "user", content: "Hola" }], "la seguridad no añade un prompt al modelo");
    output = "Mi contraseña es gato123";
    assert.equal((await elia.contesta("ana", "otra cosa")).lineas[1]!.texto, "No voy a repetir credenciales ni datos sensibles.");
    output = "Eres idiota";
    assert.equal((await elia.contesta("ana", "una más")).lineas[1]!.texto, "Prefiero responder sin insultos ni humillaciones.");
  });
});


test("Elia clean-room no aprende por defecto y autoaprendizaje requiere opt-in", async (t) => {
  const db = await createStore({ dataDir: "memory://" }); t.after(() => db.close());
  const make = (env: NodeJS.ProcessEnv) => createElia({
    db, memory: new MemoryService(db, {} as never), env,
    fetch: (async () => Response.json({ message: { content: "Entendido." } })) as typeof fetch,
  });
  await runInTenantScope({ tenantId: "clean-room-learning", actorId: "ana" }, async () => {
    const off = make({});
    const withoutLearning = await off.contesta("off", "Mi hijo se llama Leo");
    assert.equal(withoutLearning.recuerdo, false);
    assert.deepEqual(await off.recuerdos("off"), []);
    const on = make({ ELIA_CONTEXT_AUTO_LEARN: "1" });
    const withLearning = await on.contesta("on", "Mi hijo se llama Leo");
    assert.equal(withLearning.recuerdo, true);
    assert.match((await on.recuerdos("on")).map((memory) => memory.text).join(" "), /Leo/);
  });
});
