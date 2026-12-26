// El recorrido entero de la campaña por HTTP: escribir en el cuaderno, confirmar el método,
// preguntar a LAIA, corregirlo, registrar el trabajo hecho y ensayar una operación.
// Servidor, sesión, permisos y almacenes reales; solo el modelo de lenguaje es simulado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventType } from "@ag-ui/core";
import { createStore } from "../apps/server/src/db.ts";
import { createApp } from "../apps/server/src/app.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";
import { modelFixture } from "./helpers/model.ts";

test("Mi Empresa, LAIA, método, trabajo manual y ensayo", { timeout: 120000 }, async (t) => {
  const A = "empresa-a", B = "empresa-b", directory = await mkdtemp(join(tmpdir(), "recorrido-")), old = { ...process.env };
  t.after(() => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  // A usa Cognition V2 completo; B, el chat de siempre (V1), como las empresas en producción.
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", COGNITION_V2_TENANTS: A, COGNITION_V2_PERSONA_TENANTS: B,
    OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const db = await createStore({ dataDir: join(directory, "db") }), config = testConfig({ dataDir: directory, agentBackend: "model", model: "openai/fixture" });
  t.after(async () => { await db.close(); await rm(directory, { recursive: true, force: true }); });
  const prompts: string[] = []; let hold: Promise<void> | null = null;
  const { requests } = await modelFixture(t, () => { prompts.push(JSON.stringify(JSON.parse(requests.at(-1)!.body)).replaceAll("\\\\\"", "\"").replaceAll("\\\"", "\"")); return { chunks: ["Vale."] }; });
  const users = new UserService(db), tenants = new TenantService(db, config), password = randomBytes(18).toString("base64url");
  const owner = await users.create({ email: "founder@example.test", password, name: "Founder", role: "admin", authProviderId: "s:f" });
  await tenants.setMembership(owner.id, A); for (const tenant of [A, B]) await tenants.addMembership(owner.id, tenant, "owner");
  const member = await users.create({ email: "equipo@example.test", password, name: "Equipo", role: "user", authProviderId: "s:e" } as Parameters<UserService["create"]>[0]);
  await tenants.setMembership(member.id, A); await tenants.addMembership(member.id, A, "member");
  const server = await createApp(db, config, { cognitionProvider: { async stream(_i, prompt, _l, signal, emit) {
    signal.throwIfAborted(); prompts.push(prompt); await hold;
    emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" }); emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "Vale." }); emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
    return "Vale.";
  } } });
  const { app } = server;
  const json = async (res: Response, status = 200) => { const text = await res.text(); assert.equal(res.status, status, text); return JSON.parse(text) as Record<string, never>; };
  const login = async (email: string, tenant: string) => {
    const { token } = await json(await app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })) as unknown as { token: string };
    const base = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
    if (tenant === A) return { ...base, "X-Tenant-Id": A };
    const other = await json(await app.request("/api/auth/switch-tenant", { method: "POST", headers: base, body: JSON.stringify({ tenantId: tenant }) })) as unknown as { token: string };
    return { ...base, Authorization: "Bearer " + other.token, "X-Tenant-Id": tenant };
  };
  type H = Record<string, string>;
  const a = await login("founder@example.test", A), b = await login("founder@example.test", B), team = await login("equipo@example.test", A);
  const call = (h: H, method: string, path: string, body?: unknown) => app.request(path, { method, headers: h, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const ID = "relaciones-01", page = `/api/company/notebook/${ID}`;
  const write = async (h: H, expectedVersion: number, method: string, note = "Nota suelta") => await json(await call(h, "PUT", page, { expectedVersion, blocks: [{ id: "metodo", kind: "text", text: method }, { id: "nota", kind: "text", text: note }] })) as unknown as { version: number };
  const confirm = (h: H, expectedRevision: number, sourceRevision: number, text: string) => call(h, "POST", page + "/method", { action: "confirm_method", expectedRevision, sourceRevision, blockId: "metodo", text });
  const at = (revision?: number) => ({ surfaceId: "company", sectionId: "relaciones", exerciseId: ID, ...(revision ? { resource: { id: ID, revision: String(revision) } } : {}) });
  const ask = async (h: H, threadId: string, text: string, navigationContext: unknown) => {
    const n = prompts.length, runId = randomUUID();
    const raw = await (await call({ ...h, Accept: "text/event-stream" }, "POST", "/api/copilotkit/run", { threadId, runId, messages: [{ id: randomUUID(), role: "user", content: text }], tools: [], context: [], state: { navigationContext } })).text();
    assert.match(raw, /RUN_FINISHED/, raw.slice(0, 400)); assert.equal(prompts.length, n + 1); return prompts.at(-1)!;
  };
  const M1 = "Valoro la urgencia antes que el tamaño del cliente.", M2 = "Valoro primero si puede pagar y después la urgencia.";

  await t.test("LAIA sabe en qué ejercicio estás y lee la página guardada, en los dos chats", async () => {
    for (const h of [a, b]) {
      assert.equal((await write(h, 0, M1)).version, 1);
      const prompt = await ask(h, "hilo", "¿Qué te parece?", at(1));
      assert.match(prompt, /Mi Empresa, sección Relaciones, ejercicio «Clientes»/); assert.ok(prompt.includes(M1)); assert.ok(prompt.includes("Nota suelta"));
      assert.match(prompt, /"confirmedMethod":null/, "guardar no es confirmar");
    }
  });
  await t.test("confirmas el método y LAIA lo recibe con su revisión; escribir en otro bloque no lo invalida", async () => {
    await json(await confirm(a, 0, 1, M1)); const before = await ask(a, "hilo", "¿Cuál es mi método?", at(1));
    assert.match(before, /"confirmedMethod":\{"methodId":"relaciones-01"/);
    assert.equal((await write(a, 1, M1, "Otra nota")).version, 2);
    assert.match(await ask(a, "hilo", "¿Y ahora?", at(2)), /"confirmedMethod":\{"methodId":"relaciones-01"/);
    const [stored] = await db.rawQuery<{ data: { turnContext?: { method?: { revision: number }; sources: { documentId: string }[] } } }>("SELECT data FROM cognition_v2_prompts WHERE tenant=$1 ORDER BY data->>'createdAt' DESC LIMIT 1", [A]);
    assert.equal(stored.data.turnContext?.method?.revision, 1); assert.equal(stored.data.turnContext?.sources[0]?.documentId, ID);
  });
  await t.test("corriges el método: el anterior deja de valer hasta que confirmas el nuevo", async () => {
    assert.equal((await write(a, 2, M2)).version, 3);
    const unconfirmed = await ask(a, "hilo", "¿Método?", at(3)); assert.match(unconfirmed, /"confirmedMethod":null/); assert.ok(!unconfirmed.includes(M1));
    assert.equal((await confirm(a, 0, 3, M2)).status, 409, "una revisión vieja no pisa la actual");
    await json(await confirm(a, 1, 3, M2)); const now = await ask(a, "hilo", "¿Método?", at(3)); assert.ok(now.includes(M2)); assert.match(now, /"confirmedMethod":\{[^}]*"revision":2/);
  });
  await t.test("una página que ya cambió no se presenta como vigente, y el chat responde igual", async () => {
    const prompt = await ask(a, "hilo", "Hola", at(1)); assert.match(prompt, /location_unavailable/); assert.ok(!prompt.includes(M2));
  });
  let project = { id: "", updatedAt: "" };
  await t.test("navegas a un proyecto: mismo hilo, otro contexto, sin mezclar documentos", async () => {
    project = await json(await call(a, "POST", "/api/projects", { name: "Rizos", description: "Lanzamiento de peluquería" }), 201) as unknown as typeof project;
    const prompt = await ask(a, "hilo", "¿Cómo va?", { surfaceId: "projects", resource: { id: project.id, revision: project.updatedAt } });
    assert.match(prompt, /Cartera de proyectos/); assert.match(prompt, /Lanzamiento de peluquería/); assert.ok(!prompt.includes(M2));
    assert.ok(!/Contexto transversal de LAIA/.test(await ask(a, "hilo", "Hola", { surfaceId: "pantalla-inventada" })));
  });
  await t.test("cambiar de pantalla mientras responde no altera el turno en curso", async () => {
    const runtime = server.agent.cognitionV2!, n = prompts.length; let free = () => {}; hold = new Promise(r => { free = r; });
    const input = { threadId: "hilo-2", runId: randomUUID(), messages: [{ id: "u1", role: "user" as const, content: "¿Qué opinas?" }], tools: [], context: [], forwardedProps: {}, state: { navigationContext: at(3) as Record<string, unknown> } };
    const done = runInTenantScope({ tenantId: A, actorId: owner.id }, () => new Promise<string[]>(resolve => { const types: string[] = []; runtime.chat(owner.id, input).subscribe({ next: e => types.push(e.type), complete: () => resolve(types) }); }));
    input.messages[0]!.content = "ALTERADO"; input.state.navigationContext = { surfaceId: "tasks" }; input.threadId = "otro";
    for (let i = 0; i < 100 && prompts.length === n; i++) await new Promise(r => setTimeout(r, 20));
    free(); hold = null; assert.equal((await done).at(-1), EventType.RUN_FINISHED);
    assert.ok(prompts.at(-1)!.includes(M2)); assert.ok(!prompts.at(-1)!.includes("ALTERADO"));
  });
  await t.test("registras lo que hiciste con tu método, con autor y sin simular una ejecución", async () => {
    const { methods } = await json(await call(a, "GET", "/api/portfolio/methods")) as unknown as { methods: { methodId: string; revision: number }[] };
    assert.deepEqual(methods.map(m => [m.methodId, m.revision]), [[ID, 2]]);
    const body = { requestId: randomUUID(), expectedUpdatedAt: project.updatedAt, method: methods[0], result: "Llamé a Rizos: puede pagar en enero." }, path = `/api/portfolio/projects/${project.id}/manual-results`;
    const { receipt } = await json(await call(a, "POST", path, body)) as unknown as { receipt: { authorActorId: string; source: string } };
    assert.equal(receipt.authorActorId, owner.id); assert.equal(receipt.source, "human_reported"); await json(await call(a, "POST", path, body));
    const { results } = await json(await call(a, "GET", path)) as unknown as { results: { result: string }[] }; assert.deepEqual(results.map(r => r.result), [body.result]);
    assert.equal((await call(a, "POST", path, { ...body, requestId: randomUUID(), method: { ...methods[0], revision: 1 } })).status, 409);
    assert.equal((await db.rawQuery("SELECT id FROM records WHERE kind='tasks'")).length, 0);
  });
  await t.test("ensayas una operación y no se ejecuta nada", async () => {
    const { items } = await json(await call(a, "GET", "/api/chat-sop-catalog/capabilities")) as unknown as { items: { id: string; contractDigest: string }[] };
    assert.ok(items.length > 0, "hay operaciones que inspeccionar");
    const count = async () => (await db.rawQuery<{ n: string }>("SELECT count(*)::text AS n FROM records WHERE kind IN ('tasks','actions','operation-reviews','authority-decisions')"))[0]!.n, before = await count();
    const result = await json(await call(a, "POST", "/api/chat-sop-catalog/inspect", { target: { kind: "capability", capabilityId: items[0]!.id, contractDigest: items[0]!.contractDigest }, input: {} })) as unknown as { dispatched: boolean; stoppedBefore: string; authority: string };
    assert.equal(result.dispatched, false); assert.equal(result.stoppedBefore, "admission"); assert.equal(result.authority, "none"); assert.equal(await count(), before);
  });
  await t.test("la otra empresa, con el mismo dueño y los mismos nombres, no ve nada de esta", async () => {
    const prompt = await ask(b, "hilo", "¿Método?", at(1)); assert.ok(!prompt.includes(M2)); assert.match(prompt, /"confirmedMethod":null/);
    assert.deepEqual((await json(await call(b, "GET", "/api/portfolio/methods")) as unknown as { methods: unknown[] }).methods, []);
    assert.equal((await call(b, "GET", `/api/portfolio/projects/${project.id}/manual-results`)).status, 404);
  });
  await t.test("quien no es dueño no lee el cuaderno a través de LAIA", async () => {
    const prompt = await ask(team, "hilo-equipo", "¿Qué pone?", at(3)); assert.ok(!prompt.includes(M2));
    assert.ok((await call(team, "GET", page)).status >= 400); assert.ok((await confirm(team, 2, 3, M2)).status >= 400);
  });
});
