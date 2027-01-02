// VISTAS_CHAT_V1 - el agente elige qué enseñar; el servidor trae los datos con los permisos de ese momento.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { availableViews, parseFilters, readView } from "../apps/server/src/engine/views/catalog.ts";
import { CHAT_VIEWS_KIND, viewToolset, viewsOf } from "../apps/server/src/engine/views/chat-views.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { z } from "zod";
import type { ChatTool } from "../apps/server/src/engine/chat-tool.ts";
import { cierra, conRecibo, ESCRITURAS, LECTURAS, RECIBOS, recibosDe } from "../apps/server/src/recibos.ts";
import { diceHecho, recibosTras } from "../apps/web/src/lib/recibos.ts";
import type { Recibo } from "../packages/domain/src/recibo.ts";
import { publicar } from "../scripts/pmv-agentes.ts";
import { arrancar, EMPRESAS } from "./capacidades/harness.ts";

const now = new Date("2026-12-25T10:00:00");
const ana = { tenantId: "empresa-a", owner: "ana" }, luis = { tenantId: "empresa-a", owner: "luis" }, ajena = { tenantId: "empresa-b", owner: "ana" };
const members = async (s: { tenantId: string; owner: string }) => s.owner === "ana" || s.owner === "luis";

async function company(t: TestContext) {
  const dir = await mkdtemp(join(tmpdir(), "vistas-")), base = await createStore({ dataDir: dir });
  t.after(async () => { await base.close(); await rm(dir, { recursive: true, force: true }); });
  const db = new TenantScopedStore(base, async () => currentTenantScope()?.tenantId ?? "empresa-a");
  const within = <T>(work: () => Promise<T>, s = ana) => runInTenantScope({ tenantId: s.tenantId, actorId: s.owner }, work);
  const item = (id: string, person: string, date: string, time: string, title: string, more = {}) => ({ id, person, title, date, time, minutes: 50, category: "Sprint", priority: "media", repeat: "no", done: [] as string[], version: 1, ...more });
  const task = (id: string, status: string, title: string, updatedAt: string, more = {}) => ({ id, title, status, prompt: "", kind: "agent", createdAt: updatedAt, updatedAt, ...more });
  await within(async () => {
    for (const i of [item("1", "marcos", "2026-12-25", "09:00", "Recuperar empresas"), item("2", "marcos", "2026-12-25", "08:00", "Elegir zonas", { done: ["2026-12-25"] }),
      item("3", "carla", "2026-12-25", "08:30", "Escuchar"), item("4", "carla", "2026-12-28", "10:00", "Calendario")]) await db.put("ana", AGENDA_KIND, i);
    for (const x of [task("t1", "succeeded", "Informe", "2026-12-25T08:00:00.000Z", { assignedTo: "agntia-marcos" }), task("t2", "waiting_input", "Propuesta", "2026-12-24T08:00:00.000Z", { question: "¿Qué precio?" }),
      task("t3", "running", "Mapa", "2026-11-01T08:00:00.000Z"), task("t4", "estado-nuevo", "Rara", "2026-12-25T08:00:00.000Z")]) await db.put("ana", "tasks", x);
  });
  const lead = (id: string, name: string, updatedAt: string) => ({ id, tenantId: "empresa-a", name, address: "Adeje", phone: "600", acceptedAt: updatedAt, updatedAt, notes: "" });
  const addLeads = () => within(async () => { for (const l of [lead("l1", "Café Águila", "2026-11-01T10:00:00.000Z"), lead("l2", "Bar Sol", "2026-12-24T10:00:00.000Z"), lead("l3", "Bar Luna", "2026-12-20T10:00:00.000Z")]) await db.put("ana", "leads", l); });
  return { db, within, addLeads };
}

test("cada vista trae datos reales, dice de cuándo son y se calla lo que no sabe", { timeout: 60000 }, async (t) => {
  const { db, addLeads } = await company(t);
  const read = (view: string, filters: unknown = {}, who = ana) => readView(db, who, members, view, filters, { now });
  assert.deepEqual((await availableViews(db, ana, now)).map((v) => v.id), ["trabajos", "agenda", "dia_en_cifras"], "sin clientes guardados, esa vista no se ofrece");
  await addLeads();
  assert.equal((await availableViews(db, ana, now)).length, 5);

  const marcos = await read("agenda", { profesional: "marcos" });
  assert.equal(marcos.envelope.spec.kind, "queue");
  assert.deepEqual(marcos.envelope.spec.kind === "queue" && marcos.envelope.spec.items.map((i) => [i.title, i.subtitle, i.status]), [["Elegir zonas", "08:00", "done"], ["Recuperar empresas", "09:00", "pending"]]);
  assert.deepEqual([marcos.envelope.tenantId, marcos.envelope.generatedAt, marcos.envelope.freshness.stale, marcos.envelope.provenance[0]!.label, marcos.envelope.permissions.canAct], ["empresa-a", now.toISOString(), false, "Agenda del equipo", []]);
  const team = (await read("agenda", { dias: 4 })).envelope.spec;
  assert.equal(team.kind === "queue" && team.items.length, 4);

  const board = (await read("trabajos")).envelope.spec;
  assert.ok(board.kind === "board");
  assert.deepEqual(board.columns.map((c) => c.id), ["te_esperan", "en_marcha", "terminados"]);
  assert.deepEqual(board.cards.map((c) => [c.title, c.subtitle]), [["Propuesta", "¿Qué precio?"], ["Mapa", undefined], ["Informe", "Marcos"]], "un estado desconocido no se da por terminado");
  assert.equal((await read("trabajos", { ultimos_dias: 7 })).envelope.spec.kind === "board" && ((await read("trabajos", { ultimos_dias: 7 })).envelope.spec as typeof board).cards.length, 2);

  const parados = await read("clientes", { sin_movimiento_dias: 4 });
  assert.deepEqual(parados.envelope.spec.kind === "table" && parados.envelope.spec.rows.map((r) => r.nombre), ["Café Águila", "Bar Luna"]);
  assert.equal((await read("cliente", { nombre: "cafe aguila" })).envelope.spec.title, "Café Águila");
  await assert.rejects(read("cliente", { nombre: "bar" }), /Bar Sol, Bar Luna|Bar Luna, Bar Sol/, "si hay dudas, pregunta");
  const day = (await read("dia_en_cifras")).envelope.spec;
  assert.deepEqual(day.kind === "dashboard" && day.kpis.map((k) => k.value), [3, 1, 1, 1, 1, 3]);
});

test("otra persona u otra empresa no obtiene nada y un filtro inventado se rechaza", { timeout: 60000 }, async (t) => {
  const { db, addLeads } = await company(t);
  await addLeads();
  const read = (view: string, filters: unknown, who = ana, allow = members) => readView(db, who, allow, view, filters, { now });
  assert.match((await read("agenda", {}, luis)).empty!, /nada previsto/);
  assert.match((await read("trabajos", {}, luis)).empty!, /Todavía no hay trabajos/);
  for (const view of ["agenda", "trabajos", "clientes"]) assert.ok((await read(view, {}, ajena)).empty, `${view} de otra empresa está vacía`);
  await assert.rejects(read("agenda", {}, ana, async () => false), /No tienes acceso/);
  for (const [view, filters] of [["agenda", { columna: "x" }], ["agenda", { dias: 90 }], ["agenda", { profesional: "gustavo" }], ["cliente", {}], ["dia_en_cifras", { sql: "1" }]] as const)
    assert.throws(() => parseFilters(view, filters), /Filtro no válido/);
  assert.throws(() => parseFilters("facturas", {}), /no existe/);
  assert.throws(() => parseFilters("constructor", {}), /no existe/);
  assert.deepEqual(parseFilters("agenda", { profesional: "marcos", dia: null, dias: undefined }).filters, { profesional: "marcos" });
  assert.equal((await read("agenda", { profesional: "marcos", dia: "2026-12-24" })).empty, "No hay nada previsto para Marcos el jueves, 24 de diciembre. Lo siguiente es hoy.");
});

test("enseñar guarda la petición, no los datos: al reabrir salen los de ahora", { timeout: 60000 }, async (t) => {
  const { db, within } = await company(t);
  const signal = new AbortController().signal, turn = { threadId: "t1", messageId: "m1", personaId: "agntia-marcos" };
  const tools = async (more = {}, who = ana, allow = members) => (await viewToolset(db, who, allow, { ...turn, ...more }, signal))!;
  const show = async (args: unknown, more = {}, who = ana, allow = members) => (await tools(more, who, allow)).tools[0]!.execute(args) as Promise<Record<string, unknown>>;
  const seen = (threadId = "t1", who = ana, allow = members) => within(() => viewsOf(db, who, allow, threadId), who);

  assert.doesNotMatch((await tools()).tools[0]!.description, /clientes:/, "no ofrece lo que no tiene datos");
  assert.equal((await show({ vista: "trabajos", filtros: { estado: "en_marcha" } })).mostrada, true);
  const said = await show({ vista: "agenda", filtros: { profesional: "marcos", dia: "2026-12-25" } });
  assert.equal(said.mostrada, true);
  assert.match(JSON.stringify(said.resumen), /2 citas previstas.*Elegir zonas/);
  assert.equal((await seen()).length, 1, "una por respuesta: vale la última");
  const [saved] = await within(() => db.list<Record<string, unknown>>("ana", CHAT_VIEWS_KIND));
  assert.deepEqual([saved!.view, saved!.filters, saved!.messageId], ["agenda", { profesional: "marcos", dia: "2026-12-25" }, "m1"]);
  assert.doesNotMatch(JSON.stringify(saved), /Elegir zonas/, "no se guardan los datos");

  await within(async () => { const i = (await db.get<Record<string, unknown> & { id: string }>("ana", AGENDA_KIND, "2"))!; await db.put("ana", AGENDA_KIND, { ...i, title: "Zonas nuevas" }); });
  const [served] = await seen();
  assert.equal(served!.envelope.spec.kind === "queue" && served!.envelope.spec.items[0]!.title, "Zonas nuevas");
  assert.deepEqual([await seen("t2"), await seen("t1", luis), await seen("t1", ajena), await seen("t1", ana, async () => false)], [[], [], [], []]);

  await within(async () => { await db.put("ana", CHAT_VIEWS_KIND, { ...saved!, id: "rota", view: "ya-no-existe" } as never); for (const id of ["1", "2"]) await db.remove("ana", AGENDA_KIND, id); });
  const after = await seen();
  assert.equal(after.length, 1, "una vista que ya no existe no rompe el chat");
  assert.match(after[0]!.empty!, /nada previsto/);

  for (const args of [{ vista: "facturas" }, { vista: "agenda", filtros: { columnas: ["x"] } }, { vista: "agenda", datos: [1] }, {}]) assert.ok((await show(args, { messageId: "m2" })).error);
  assert.deepEqual(await show({ vista: "agenda", filtros: { dia: "2020-01-01", profesional: "juan" } }, { messageId: "m2" }), { mostrada: false, di: "No hay nada previsto para Juan el miércoles, 1 de enero." });
  assert.match(String((await show({ vista: "agenda" }, { messageId: "m2" }, ana, async () => false)).error), /No tienes acceso/);
  assert.equal((await seen()).length, 1, "lo que falla o no tiene datos no deja tarjeta");
  assert.equal(await viewToolset(db, ana, members, { ...turn, personaId: "ajena" }, signal), null);
});

// ---- RECIBOS_DEL_CHAT_V1 - lo que hace un agente deja recibo, lo que no hace no lo deja, y pedirlo dos veces en el mismo mensaje no lo hace dos veces
const nada = () => ({ hechos: [], de: {} });
test("ninguna herramienta del chat se queda sin clasificar", () => {
  const archivos = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? archivos(p) : p.endsWith(".ts") && !p.endsWith(".test.ts") ? [p] : []; });
  const nombres = new Set<string>();
  for (const p of archivos("apps/server/src")) { const s = readFileSync(p, "utf8"); if (!/ChatToolset|ChatTool\b|defineTool/.test(s) || p.endsWith("recibos.ts") || p.endsWith("engine/model.ts")) continue; // model.ts es el trabajo de fondo: su recibo es el del trabajo
   
    for (const m of s.matchAll(/(?:\btool\(\s*|\bname: )"([a-z]+(?:_[a-z]+)+)"/g)) nombres.add(m[1]!); }
  assert.ok(nombres.size > 55, `${nombres.size}`);
  assert.deepEqual([...nombres].filter((n) => !LECTURAS.has(n) && !Object.hasOwn(ESCRITURAS, n)), [], "ponla en LECTURAS si solo mira, o en ESCRITURAS si hace algo");
  assert.deepEqual(Object.keys(ESCRITURAS).filter((n) => LECTURAS.has(n)), []);
});
test("el recibo dice lo que contestó la herramienta, no lo que se pidió", () => {
  const de = (n: string, a: object, r: unknown, c = nada() as Parameters<typeof cierra>[3]) => { const x = cierra(n, a as never, r, c); return [x.estado, x.que]; };
  assert.deepEqual(de("ficha_crear", { nombre: "Bar Sol", donde: "clientes" }, { creada: "Bar Sol", id: "1" }), ["hecho", "Creó la ficha «Bar Sol» en clientes"]);
  assert.equal(de("ficha_crear", { nombre: "X" }, { error: "Datos no válidos" })[0], "no_hecho");
  assert.equal(de("ficha_crear", { nombre: "X" }, { error: "No se pudo completar." })[0], "no_se_sabe");
  assert.equal(de("ficha_crear", { nombre: "X" }, { error: "No se pudo completar. No se ha cambiado nada." })[0], "no_hecho");
  assert.equal(de("documento_crear", { titulo: "X" }, { error: "Algo" }, { hechos: [{ app: "Drive", que: "escribió «X»" }], de: {} })[0], "no_se_sabe");
  assert.equal(de("patrimonio_hacer", { operacion: "proyecto_terminar" }, { error: "Para terminar hace falta que la persona toque «Sí». Ya se lo has pedido: lo tiene en Proyectos. No se ha hecho nada." })[0], "espera_si");
  assert.deepEqual(de("patrimonio_hacer", { operacion: "proyecto_mover" }, `<<<INFO\n{"id":"1","hecho":"«A» está en «En revisión», NO en «Hecho»"}\n>>>`), ["hecho", "«A» está en «En revisión», NO en «Hecho»"]);
  assert.equal(de("agenda_apuntar", { que: "X" }, { ya_estaba: {} })[0], "ya_estaba"); assert.equal(de("correo_preparar", { asunto: "Hola" }, { estado: "por aprobar" })[0], "preparado");
  assert.equal(de("run_computer_command", { command: "false" }, { exitCode: 1 })[0], "a_medias"); assert.deepEqual(de("algo_nuevo", {}, {}), ["hecho", "Usó «algo_nuevo»"]);
});
test("la pantalla pone el recibo en su sitio y avisa solo si dice que lo ha hecho", () => {
  const ms = [{ id: "1", role: "user" }, { id: "2", role: "assistant" }, { id: "3", role: "user" }], r = [{ messageId: "1" }, { messageId: "3" }];
  assert.deepEqual([0, 1, 2].map((i) => recibosTras(r, ms, i).length), [0, 1, 1], "si la respuesta se cortó, sale bajo la petición");
  for (const si of ["Ya lo he hecho.", "Hecho. Queda para el lunes.", "He creado la ficha.", "Ya está apuntado.", "Te la he guardado en Drive."]) assert.equal(diceHecho(si), true, si);
  for (const no of ["No lo he hecho.", "¿Quieres que lo haga?", "He mirado tu agenda y está libre.", "No he guardado nada.", "Lo haré cuando me digas.", "El trabajo hecho a mano dura más."]) assert.equal(diceHecho(no), false, no);
});
test("en el chat de verdad: LAIA y un profesional dejan recibo, repetir no duplica, mirar y hablar no dejan nada", { timeout: 55_000 }, async (t) => {
  type Llamada = { name: string; args: object }; let guion: (Llamada | string)[] = [], sistema = "";
  const server = createServer(async (req, res) => {
    let raw = ""; for await (const p of req) raw += p; const body = JSON.parse(raw) as { messages: { role: string }[]; tools?: unknown[] };
    const paso = body.tools?.length ? guion.shift() ?? "Listo." : "Listo."; if (body.tools?.length) sistema = JSON.stringify(body.messages);
    res.writeHead(200, { "content-type": "text/event-stream" });
    const delta = typeof paso === "string" ? { role: "assistant", content: paso } : { role: "assistant", tool_calls: [{ index: 0, id: randomUUID(), type: "function", function: { name: paso.name, arguments: JSON.stringify(paso.args) } }] };
    for (const choice of [{ index: 0, finish_reason: null, delta }, { index: 0, delta: {}, finish_reason: typeof paso === "string" ? "stop" : "tool_calls" }]) res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: "m", choices: [choice] })}\n\n`);
    res.end("data: [DONE]\n\n");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`, env: Record<string, string> = { COGNITION_V2_PERSONA_TENANTS: EMPRESAS.a, COGNITION_V2_TENANTS: "", CAPABILITY_RUNNER_PROFILE: "governed_v2", TENANT_CAPABILITY_BUNDLES: "legacy", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false", TASK_WORKER_ENABLED: "false",
    OBSERVER_LLM_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true", OPENAI_API_KEY: "k", OPENAI_BASE_URL: base, FAST_LLM_PROVIDER: "openai", FAST_LLM_MODEL: "m", FAST_LLM_API_KEY: "k", FAST_LLM_BASE_URL: base };
  const old = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]])); Object.assign(process.env, env);
  const h = await arrancar({ config: { model: "openai/m", agentBackend: "builtin" } as never, preparar: async (db, email) => { await publicar(EMPRESAS.a, email, db, "agntia"); } });
  t.after(async () => { await h.cerrar(); server.close(); for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  const db = h.server.agent.db, tenant = EMPRESAS.a, dentro = <T>(f: () => Promise<T>) => runInTenantScope({ tenantId: tenant, actorId: h.ownerId }, f);
  const habla = async (threadId: string, id: string, state: object, ...pasos: (Llamada | string)[]) => {
    guion = pasos; const r = await h.pedir("a", "/api/copilotkit/run", { method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": tenant }, body: { threadId, runId: randomUUID(), messages: [{ id, role: "user", content: "Hazlo" }], tools: [], context: [], state } });
    const texto = await r.text(); assert.equal(r.status, 200, texto); assert.doesNotMatch(texto, /RUN_ERROR/, texto);
    return (await h.json<{ recibos: Recibo[]; recibos_desde: string }>("a", `/api/chat-views?conversacion=${threadId}`)).recibos.filter((x) => x.messageId === id);
  };
  for (const [state, bar] of [[{}, "Bar Sol"], [{ personaId: "agntia-marcos" }, "Bar Luna"]] as const) {
    const hilo = randomUUID(), apunta = { name: "agenda_apuntar", args: { que: `Llamar a ${bar}`, dia: "2027-01-04", hora: "10:00" } }, hoja = { name: "hoja_crear", args: { nombre: "Gastos", filas: [["Mes", "Euros"], ["Enero", "10"]] } }, quien = JSON.stringify(state);
    const uno = await habla(hilo, "m1", state, apunta, "Hecho."); assert.deepEqual(uno.map((x) => [x.app, x.estado]), [["Agenda", "hecho"]], quien); assert.ok(uno[0]!.que.startsWith(`Apuntó «Llamar a ${bar}»`), uno[0]!.que);
    const dos = await habla(hilo, "m2", state, apunta, "Hecho."); assert.equal(dos[0]!.estado, "ya_estaba", "la agenda no la apunta dos veces");
    assert.ok(sistema.split("Recibos de este chat")[1]?.includes(`Llamar a ${bar}`), "el agente sabe lo que ya tiene recibo");
    // El mismo mensaje pide tres veces la misma hoja: se hace una.
    const tres = await habla(hilo, "m3", state, hoja, hoja, hoja, "Hecho."); assert.deepEqual(tres.map((x) => x.estado), ["hecho"], quien);
    const cuatro = await habla(hilo, "m4", state, hoja, "Hecho."); assert.ok(cuatro[0]!.igualQue, "en otro mensaje se hace, y el recibo avisa de que es igual");
    assert.deepEqual(await habla(hilo, "m5", state, "Ya lo he hecho."), [], "decirlo no deja recibo"); assert.deepEqual(await habla(hilo, "m6", state, { name: "agenda_ver", args: {} }, "Mira."), [], "mirar no deja recibo");
    const mal = await habla(hilo, "m7", state, { name: "hoja_cambiar", args: { id: randomUUID(), celdas: { A1: "x" } } }, "Hecho."); assert.deepEqual([mal[0]!.estado, mal[0]!.que], ["no_hecho", "Cambiar la hoja"]); assert.ok(mal[0]!.motivo);
  }
  const hojas = await dentro(() => h.db.rawQuery<{ n: number }>("SELECT count(*)::int AS n FROM records WHERE data->>'title'='Gastos'")); assert.equal(hojas[0]!.n, 4, "dos por agente: una por mensaje, nunca tres");

  // Un encargo dice cómo va ahora; sin recibo no se hace nada; lo de una persona no lo ve otra.
  const turno = { tenantId: tenant, owner: h.ownerId, threadId: "t9", messageId: "m9" }; let veces = 0;
  const encarga: ChatTool = { name: "delegate_task", description: "", parameters: z.object({}), execute: async () => { veces++; return { id: "tarea-1", title: "Informe" }; } };
  await (await conRecibo(db, turno, [encarga])).tools[0]!.execute({}); const lee = () => recibosDe(db, turno, "t9");
  assert.equal((await lee()).recibos[0]!.estado, "encargado"); await dentro(() => db.put(h.ownerId, "tasks", { id: "tarea-1", status: "failed", error: "Sin conexión" })); assert.deepEqual([(await lee()).recibos[0]!.estado, (await lee()).recibos[0]!.motivo], ["no_hecho", "Sin conexión"]);
  const rota = { ...{ get: db.get.bind(db), list: db.list.bind(db), put: db.put.bind(db), compareAndSwap: db.compareAndSwap.bind(db) }, insertIfAbsent: async () => { throw Error("sin base"); } } as unknown as typeof db;
  assert.match(JSON.stringify(await (await conRecibo(rota, turno, [encarga])).tools[0]!.execute({ x: 1 })), /No se ha hecho nada/); assert.equal(veces, 1);
  assert.deepEqual((await recibosDe(db, { tenantId: tenant, owner: "otra" }, "t9")).recibos, []); assert.ok((await dentro(() => db.list(h.ownerId, RECIBOS))).length > 5);
});
