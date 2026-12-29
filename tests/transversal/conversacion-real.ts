// TRANSVERSAL_V3 de punta a punta: servidor HTTP, sesión, kernel, estado durable, diario,
// Slow y worker reales, con los profesionales del founder publicados por el mismo
// instalador que producción. Solo el modelo de lenguaje es simulado, y guarda lo que recibe.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventType } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { createApp } from "../../apps/server/src/app.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { runCognitionWorkers } from "../../apps/server/src/engine/cognition/v2/workers.ts";
import type { SlowInferenceInput } from "../../apps/server/src/engine/cognition/v2/slow.ts";
import { interlocutorPresentationSchema, type InterlocutorPresentation } from "../../packages/domain/src/transversal.ts";
import { testConfig } from "../helpers/config.ts";
import { modelFixture } from "../helpers/model.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";

const RUN = randomBytes(4).toString("hex"), TENANT = "empresa-transversal-" + RUN, OTHER = "empresa-ajena-" + RUN;
const POSTGRES = process.env.COGNITION_TEST_POSTGRES_URL;

/** Todas las partes empiezan por la conversación (pasos 1 a 5); cada archivo cabe en el límite de la suite. */
const PARTS = { todo: Array.from({ length: 16 }, (_, i) => i + 1), hablar: [1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15], encargo: [1, 2, 3, 4, 5, 8], herramientas: [1, 2, 3, 4, 5, 9], agente: [16] };
export const conversacionReal = (backend: "PGlite" | "Postgres", part: keyof typeof PARTS = "todo") => test(`LAIA pasa la conversación a Marcos y a Ana de verdad (${backend}, ${part})`, { timeout: 240000, skip: backend === "Postgres" && !POSTGRES }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "transversal-"));
  const old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    COGNITION_V2_PERSONA_TENANTS: TENANT, TRANSVERSAL_V3: "1", TRANSVERSAL_V3_TENANTS: TENANT, OBSERVER_LLM_ENABLED: "false",
    AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const fast: { prompt: string; text: string }[] = [], slow: SlowInferenceInput[] = []; let answer = "Respuesta.";
  const db = await createStore(backend === "Postgres" ? { databaseUrl: POSTGRES } : { dataDir: join(directory, "db") }), config = testConfig({ dataDir: directory, agentBackend: "model", model: "openai/fixture" });
  // LAIA habla por el chat de siempre: SDK, herramientas y protocolo reales contra un proveedor local.
  let toolCall: { name: string; arguments: object } | null = null; const offered: string[][] = []; const bodies: string[] = [];
  const { requests } = await modelFixture(t, () => {
    const body = JSON.parse(requests.at(-1)!.body) as { input: { role?: string; content?: unknown }[]; tools?: { name: string }[] };
    const text = (c: unknown): string => typeof c === "string" ? c : Array.isArray(c) ? c.map(x => (x as { text?: string }).text ?? "").join("") : "";
    const system = body.input.filter(m => m.role === "system" || m.role === "developer").map(m => text(m.content)).join("\n");
    offered.push((body.tools ?? []).map(x => x.name)); bodies.push(body.input.map(m => text(m.content)).join("\n"));
    fast.push({ prompt: system, text: text(body.input.filter(m => m.role === "user").at(-1)?.content) });
    if (toolCall) { const call = toolCall; toolCall = null; return call; }
    return { chunks: [answer] };
  });
  const users = new UserService(db), tenants = new TenantService(db, config), password = randomBytes(18).toString("base64url");
  const person = async (name: string, email: string, tenant: string, role: "owner" | "member") => {
    const user = await users.create({ email, password, name, role: role === "owner" ? "admin" : "user", authProviderId: "synthetic:" + email } as Parameters<UserService["create"]>[0]);
    await tenants.setMembership(user.id, tenant); await tenants.addMembership(user.id, tenant, role); return user;
  };
  const owner = await person("Founder", `founder-${RUN}@example.test`, TENANT, "owner");
  const lorena = await person("Lorena Díaz", `lorena-${RUN}@example.test`, TENANT, "member");
  await person("Ajeno", `ajeno-${RUN}@example.test`, OTHER, "owner");
  await publicar(TENANT, `founder-${RUN}@example.test`, db);
  const server = await createApp(db, config, { cognitionProvider: {
    async stream(input, prompt, _lane, signal, emit) {
      signal.throwIfAborted(); fast.push({ prompt, text: String(input.messages.at(-1)?.content) });
      emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" }); emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: answer }); emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
      return answer;
    },
    async infer(input) { slow.push(input); return { title: "Propuesta de lanzamiento", body: input.prompt.startsWith("Encargo de una persona a Ana") ? "BORRADOR-DE-ANA para la peluquería Rizos" : "Idea para Rizos", epistemic: "inference", evidence: input.evidence.slice(0, 1) }; },
  } });
  const stop = new AbortController(); let workers: Promise<void> | undefined;
  t.after(async () => { stop.abort(); await workers; await db.close(); await rm(directory, { recursive: true, force: true }); });
  const { app } = server;
  const login = async (email: string, tenant: string) => {
    const res = await app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    assert.equal(res.status, 200, await res.clone().text());
    return { Authorization: "Bearer " + (await res.json() as { token: string }).token, "Content-Type": "application/json", Accept: "text/event-stream", "X-Tenant-Id": tenant };
  };
  const me = await login(`founder-${RUN}@example.test`, TENANT), her = await login(`lorena-${RUN}@example.test`, TENANT), foreign = await login(`ajeno-${RUN}@example.test`, OTHER);
  const thread = async (headers = me) => (await (await app.request("/api/threads", { method: "POST", headers, body: "{}" })).json() as { id: string }).id;
  const say = async (threadId: string, text: string, state: Record<string, unknown> = {}, headers = me, before: { role: string; content: string }[] = []) => {
    const calls = fast.length;
    const res = await app.request("/api/copilotkit/run", { method: "POST", headers, body: JSON.stringify({ threadId, runId: randomUUID(), messages: [...before.map(m => ({ ...m, id: randomUUID() })), { id: randomUUID(), role: "user", content: text }], tools: [], context: [], state }) });
    const raw = await res.text(); assert.equal(res.status, 200, raw);
    const events = raw.split(/\r?\n\r?\n/).flatMap(b => b.split(/\r?\n/).filter(l => l.startsWith("data:")).map(l => JSON.parse(l.slice(5)) as Record<string, unknown>));
    assert.ok(!events.some(e => e.type === "RUN_ERROR"), raw.slice(0, 600));
    assert.equal(events[0]?.type, "RUN_STARTED"); assert.equal(events.filter(e => e.type === "RUN_STARTED").length, 1); assert.equal(events.at(-1)?.type, "RUN_FINISHED");
    const phases: InterlocutorPresentation[] = events.filter(e => e.type === "CUSTOM" && e.name === "agntia.interlocutor.v1").map(e => interlocutorPresentationSchema.parse(e.value));
    return { events, phases, prompt: fast.length > calls ? fast.at(-1)!.prompt : null, reply: events.filter(e => e.type === "TEXT_MESSAGE_CONTENT").map(e => e.delta).join("") };
  };
  const speaking = (prompt: string | null, name: string) => assert.match(prompt ?? "(Fast no habló)", new RegExp(`Perfil: \\{[^}]*"displayName":"${name}"`));
  const open = async (id: string, headers = me) => await (await app.request(`/api/threads/${id}`, { headers })).json() as { transversalInterlocutor?: { current: { personaId?: string }; display: { displayName: string } | null; revision: number } };

  const hilo = await thread();
  if (PARTS[part].includes(1)) await t.test("sin elegir a nadie, responde LAIA con su perfil", async () => {
    answer = "Claro, cuéntame más de la peluquería Rizos.";
    const r = await say(hilo, "Hola, quiero lanzar una campaña para la peluquería Rizos, con 400 euros.");
    speaking(r.prompt, "Laia"); assert.equal(r.phases.length, 0);
    assert.match(r.prompt!, /Ahora mismo son las \d\d:\d\d del /, "sabe qué hora es");
    assert.equal((await open(hilo)).transversalInterlocutor?.display?.displayName, "Laia");
  });
  let laia = "", marcos = "";
  if (PARTS[part].includes(2)) await t.test("«LAIA, pásame con Marcos»: cambia el interlocutor, el perfil, el conocimiento y conserva el tema", async () => {
    laia = fast.at(-1)!.prompt; answer = "Hola, soy Marcos. Veo lo de Rizos.";
    const r = await say(hilo, "LAIA, pásame con Marcos");
    marcos = r.prompt!; speaking(marcos, "Marcos"); assert.doesNotMatch(marcos, /Perfil: \{[^}]*"displayName":"Laia"/);
    assert.deepEqual(r.phases.map(p => p.phase), ["connecting", "connected"]);
    assert.equal(r.phases[0]!.line, "Conectando con Marcos…"); assert.equal(r.phases[1]!.revision, 1);
    assert.match(marcos, /Ahora mismo son las \d\d:\d\d del /);
    assert.match(marcos, /peluquería Rizos, con 400 euros/, "Marcos recibe lo hablado con LAIA");
    const publication = (p: string) => /"publicationId":"([a-f0-9]{64})"/.exec(p)?.[1];
    assert.ok(publication(marcos) && publication(laia)); assert.notEqual(publication(marcos), publication(laia), "cada uno con su publicación profesional");
    const at = r.events.findIndex(e => e.type === "CUSTOM"), text = r.events.findIndex(e => e.type === "TEXT_MESSAGE_CONTENT");
    assert.ok(at > 0 && at < text, "se ve «Conectando» antes de que Marcos hable");
    const state = await open(hilo); assert.equal(state.transversalInterlocutor?.current.personaId, "agntia-marcos"); assert.equal(state.transversalInterlocutor?.revision, 1);
  });
  if (PARTS[part].includes(3)) await t.test("el cambio dura: el turno siguiente sigue siendo Marcos, con su historial y el puente", async () => {
    const r = await say(hilo, "¿Y qué precio le pondrías?");
    speaking(r.prompt, "Marcos"); assert.equal(r.phases.length, 0); assert.match(r.prompt!, /peluquería Rizos, con 400 euros/);
  });
  if (PARTS[part].includes(4)) await t.test("se puede pedir por oficio: «pásame con la publicista»", async () => {
    answer = "Soy Ana."; const r = await say(hilo, "Perfecto. Pásame con la publicista, por favor.");
    speaking(r.prompt, "Ana"); assert.match(r.prompt!, /precio le pondrías/); assert.match(r.prompt!, /Veo lo de Rizos/);
  });
  if (PARTS[part].includes(5)) await t.test("«vuelve a ponerme con LAIA»: vuelve y sabe lo de Marcos y Ana", async () => {
    const r = await say(hilo, "Vuelve a ponerme con LAIA");
    speaking(r.prompt, "Laia"); assert.deepEqual(r.phases.map(p => p.phase), ["connecting", "returned"]);
    assert.match(r.prompt!, /Veo lo de Rizos/); assert.match(r.prompt!, /Soy Ana\./);
  });
  if (PARTS[part].includes(6)) await t.test("una frase normal que nombra a alguien no cambia nada", async () => {
    for (const text of ["Marcos me dijo que mañana lo mira", "Pásame con Marcos… mejor no"]) { const r = await say(hilo, text); speaking(r.prompt, "Laia"); assert.equal(r.phases.length, 0); }
  });
  if (PARTS[part].includes(6)) await t.test("en una llamada, LAIA dice cuánto ha tardado cada parte; por escrito, no", async () => {
    const other = await thread(), times = (r: Awaited<ReturnType<typeof say>>) => r.events.filter(e => e.type === "CUSTOM" && e.name === "agntia.call.timing").map(e => e.value as Record<string, number>);
    assert.deepEqual(times(await say(other, "Hola otra vez")), []);
    const [laiaTimes, turnTimes, ...rest] = times(await say(other, "¿Me oyes bien?", { call: true }));
    assert.equal(rest.length, 0); assert.ok(laiaTimes!.laiaMs! >= 0);
    assert.ok(turnTimes!.firstTokenMs! - turnTimes!.dispatchMs! >= laiaTimes!.laiaMs!, "su preparación está dentro de la espera al modelo");
  });
  if (PARTS[part].includes(7)) await t.test("alguien que no existe: no se finge, se dice y se ofrece a quién hay", async () => {
    const r = await say(hilo, "Pásame con Gustavo");
    assert.equal(r.phases[0]?.phase, "denied"); speaking(r.prompt, "Laia"); assert.match(r.prompt!, /No existe nadie disponible llamado «Gustavo»[^\n]*Marcos/);
  });
  if (PARTS[part].includes(8)) await t.test("encargo a Ana mientras sigues con LAIA; trabaja como Ana y el resultado te llega", async () => {
    // PREPARED_KNOWLEDGE_V1 - los workers reales preparan un documento y la historia validada de Ana.
    workers = runCognitionWorkers(server.agent.cognitionV2!, stop.signal);
    const form = new FormData(); form.set("file", new File(["Plantilla de propuesta: el plan ámbar cuesta 145 euros."], "plantilla.txt", { type: "text/plain" }));
    assert.equal((await app.request("/api/files", { method: "POST", headers: { Authorization: me.Authorization, "X-Tenant-Id": TENANT }, body: form })).status, 201);
    for (const [method, path, body] of [["PUT", "historia", { version: 0, text: "Relato turquesa de Ana." }], ["POST", "historia/validar", { version: 1 }]] as const)
      assert.equal((await app.request(`/api/profesionales/ana-publicista/${path}`, { method, headers: me, body: JSON.stringify(body) })).status, 200);
    for (const [method, path, body] of [["PUT", "historia", { version: 0, text: "Relato violeta de Laia." }], ["POST", "historia/validar", { version: 1 }]] as const)
      assert.equal((await app.request(`/api/profesionales/laia/${path}`, { method, headers: me, body: JSON.stringify(body) })).status, 200);
    const ready = async () => (await db.rawQuery("SELECT 1 FROM cognition_v2_objects WHERE tenant=$1 AND id LIKE 'rag:%' AND data->>'title'='plantilla.txt'", [TENANT])).length > 0 &&
      (await db.rawQuery("SELECT 1 FROM records WHERE kind='professional-dossiers' AND id='ana-publicista' AND data->>'story' LIKE '%turquesa%'")).length > 0 &&
      (await db.rawQuery("SELECT 1 FROM records WHERE kind='professional-dossiers' AND id='laia' AND data->>'story' LIKE '%violeta%'")).length > 0;
    for (let i = 0; i < 80 && !await ready(); i++) await new Promise(r => setTimeout(r, 250));
    assert.ok(await ready(), "el worker lo deja preparado sin que nadie pregunte");
    const r = await say(hilo, "Dile a Ana que prepare una propuesta con esto. Que sea breve.");
    assert.match(r.prompt!, /145 euros/, "LAIA también ve el documento preparado");
    assert.match(r.prompt!, /Relato violeta de Laia/, "y su propia ficha, que el SDK no debe descartar");
    speaking(r.prompt, "Laia"); assert.match(r.prompt!, /Encargo registrado para Ana: «prepare una propuesta con esto\. Que sea breve\.»/); assert.doesNotMatch(r.prompt!, /BORRADOR-DE-ANA/);
    let inbox: { deliveries: { deliveryId: string; summary: string; sourceName: string; effectState: string }[] } = { deliveries: [] };
    for (let i = 0; i < 120 && !inbox.deliveries.length; i++) { await new Promise(r => setTimeout(r, 250)); inbox = await (await app.request("/api/transversal/inbox", { headers: me })).json() as typeof inbox; }
    assert.equal(inbox.deliveries.length, 1); assert.match(inbox.deliveries[0]!.summary, /BORRADOR-DE-ANA/); assert.equal(inbox.deliveries[0]!.sourceName, "Ana"); assert.equal(inbox.deliveries[0]!.effectState, "not_applicable");
    const job = slow.find(j => j.prompt.startsWith("Encargo de una persona a Ana")); assert.ok(job);
    assert.ok(job.context?.some(c => /400 euros/.test(c.body)), "Ana trabaja con la conversación real");
    assert.ok(job.context?.some(c => /^Documento «plantilla\.txt»: .*145 euros/.test(c.body)), "y con el documento de la empresa");
    assert.match(job.prompt, /Relato turquesa de Ana/, "y con su propia historia");
    const { errands } = await (await app.request(`/api/transversal/threads/${hilo}/errands`, { headers: me })).json() as { errands: { state: string; receiptId: string }[] };
    assert.equal(errands.length, 1); assert.equal(errands[0]!.state, "completed"); assert.ok(errands[0]!.receiptId);
    const next = await say(hilo, "¿Cómo va lo de Ana?"); speaking(next.prompt, "Laia"); assert.match(next.prompt!, /terminado/); assert.match(next.prompt!, /BORRADOR-DE-ANA/);
    assert.equal((await app.request(`/api/transversal/deliveries/${encodeURIComponent(inbox.deliveries[0]!.deliveryId)}/read`, { method: "POST", headers: me })).status, 200);
    assert.deepEqual((await (await app.request("/api/transversal/inbox", { headers: me })).json() as typeof inbox).deliveries, []);
  });
  if (PARTS[part].includes(9)) await t.test("encenderlo no apaga nada: LAIA conserva las herramientas, los roles y el historial del chat de siempre", async () => {
    toolCall = { name: "create_goal", arguments: { title: "Lanzar Rizos", description: "", category: "Ventas", milestones: ["Propuesta"] } };
    answer = "Objetivo guardado."; const n = offered.length;
    const r = await say(hilo, "Guarda como objetivo lanzar Rizos", {}, me, [{ role: "user", content: "pásame con Marcos" }, { role: "assistant", content: "Hola, soy Marcos. Veo lo de Rizos." }]);
    assert.ok(r.events.some(e => e.type === "TOOL_CALL_START" && e.toolCallName === "create_goal")); assert.equal(r.reply, "Objetivo guardado.");
    const goals = await (await app.request("/api/agent", { headers: me })).json() as { goals?: { title: string }[] };
    assert.ok(goals.goals?.some(g => g.title === "Lanzar Rizos"), "la herramienta se ejecuta de verdad");
    const tools = offered[n]!;
    for (const name of ["search_mail", "read_mail_thread", "prepare_email", "check_availability", "prepare_event", "browse_web", "delegate_task", "agent_status", "search_drive_files", "read_drive_file", "create_goal",
      "watch_page", "remember_fact", "prepare_whatsapp", "list_pending_approvals", "recent_events", "system_health", "who_is_doing_what", "explain_previous_day", "create_briefing"]) assert.ok(tools.includes(name), name);
    assert.match(r.prompt!, /Eres Laia, la asistente personal/); speaking(r.prompt, "Laia");
    assert.match(bodies.at(-1)!, /\[Respondió Marcos, no tú\] Hola, soy Marcos/, "LAIA no se atribuye lo que dijo Marcos");
    // VISTAS_CHAT_V1 - LAIA enseña datos reales y solo los ve quien preguntó.
    const day = new Date(), dia = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    assert.equal((await app.request("/api/agenda", { method: "POST", headers: me, body: JSON.stringify({ id: randomUUID(), person: "marcos", title: "Llamar a Rizos", date: dia, time: "09:00", minutes: 30, category: "", priority: "media", repeat: "no" }) })).status, 201);
    toolCall = { name: "show_view", arguments: { vista: "agenda", filtros: { profesional: "marcos" } } };
    await say(hilo, "Enséñame la agenda de Marcos");
    const shown = async (headers: Record<string, string>) => (await (await app.request(`/api/chat-views?conversacion=${hilo}`, { headers })).json() as { views?: { person: string; messageId: string; envelope: { spec: { items?: { title: string }[] } } }[] }).views ?? [];
    const [view] = await shown(me); assert.equal(view?.person, "laia"); assert.ok(view.messageId); assert.equal(view.envelope.spec.items?.[0]?.title, "Llamar a Rizos");
    assert.deepEqual([await shown(her), await shown(foreign)], [[], []]);
    const next = await say(hilo, "¿Qué guardaste?", { roleId: "rol-inexistente" }); assert.equal(next.events.at(-1)?.type, "RUN_FINISHED");
    const largo = await say(hilo, "Resume esto: " + "dato ".repeat(5000)); assert.equal(largo.reply, "Objetivo guardado.");
  });
  if (PARTS[part].includes(10)) await t.test("una persona real del equipo recibe el mensaje aunque no esté", async () => {
    const r = await say(hilo, "Avisa a Lorena de que la reunión es a las cinco");
    speaking(r.prompt, "Laia"); assert.match(r.prompt!, /Mensaje enviado a Lorena Díaz[^\n]*la reunión es a las cinco/);
    const inbox = await (await app.request("/api/transversal/inbox", { headers: her })).json() as { messages: { messageId: string; text: string; fromName: string }[] };
    assert.deepEqual(inbox.messages.map(m => [m.fromName, m.text]), [["Founder", "la reunión es a las cinco"]]);
    assert.equal((await app.request(`/api/transversal/messages/${encodeURIComponent(inbox.messages[0]!.messageId)}/read`, { method: "POST", headers: me })).status, 404, "solo lo lee su destinataria");
    assert.equal((await app.request(`/api/transversal/messages/${encodeURIComponent(inbox.messages[0]!.messageId)}/read`, { method: "POST", headers: her })).status, 200);
    void lorena;
  });
  if (PARTS[part].includes(11)) await t.test("el selector de la web pide el cambio por la misma puerta", async () => {
    const r = await say(hilo, "Hola Pedro", { interlocutorChoice: { kind: "persona", personaId: "agntia-pedro" } });
    speaking(r.prompt, "Pedro"); assert.deepEqual(r.phases.map(p => p.phase), ["connecting", "connected"]);
  });
  if (PARTS[part].includes(12)) await t.test("quien no tiene acceso a Marcos no habla con él", async () => {
    const suyo = await thread(her); const r = await say(suyo, "Pásame con Marcos", {}, her);
    assert.ok(!r.phases.some(p => p.phase === "connected")); assert.doesNotMatch(r.prompt ?? "", /Perfil: \{[^}]*"displayName":"Marcos"/);
  });
  if (PARTS[part].includes(13)) await t.test("otra empresa no ve nada de esto", async () => {
    assert.equal((await app.request(`/api/threads/${hilo}`, { headers: foreign })).status, 404);
    assert.equal((await app.request("/api/transversal/inbox", { headers: foreign })).status, 404);
    assert.equal((await app.request("/api/transversal/inbox", { headers: { ...foreign, "X-Tenant-Id": TENANT } })).status, 403);
  });
  if (PARTS[part].includes(14)) await t.test("si apagas a Pedro, deja de hablar y vuelves con LAIA sin quedarte atrapado", async () => {
    const { publicationId } = (await db.get<{ id: string; publicationId: string }>(TENANT, "actor-professional-contexts", "agntia-pedro"))!;
    const activation = { publicationId, approvalId: "actor-activation:prueba-apagar-pedro", enabled: false, owners: [], sopIds: [] };
    const post = async (path: string, body: object) => { const res = await app.request("/api/actor-activation/" + path, { method: "POST", headers: me, body: JSON.stringify(body) }); assert.ok(res.ok, await res.clone().text()); return await res.json() as { payload: { digest: string } }; };
    const pending = await post("requests", { ...activation, reason: "Prueba de apagado" });
    await post("decisions", { owner: owner.id, approvalId: activation.approvalId, digest: pending.payload.digest, decision: "approve" });
    await post("apply", activation);
    const r = await say(hilo, "¿Sigues ahí?"); speaking(r.prompt, "Laia"); assert.deepEqual(r.phases.map(p => p.phase), ["denied", "connecting", "returned"]);
  });
  if (PARTS[part].includes(15)) await t.test("repetir la misma petición no transfiere ni responde dos veces", async () => {
    const id = await thread(), body = JSON.stringify({ threadId: id, runId: "run-fijo", messages: [{ id: "m1", role: "user", content: "Pásame con Antonio" }], tools: [], context: [], state: {} });
    const post = async () => (await app.request("/api/copilotkit/run", { method: "POST", headers: me, body })).text();
    assert.match(await post(), /RUN_FINISHED/); const calls = fast.length; assert.match(await post(), /RUN_ERROR/);
    assert.equal(fast.length, calls); assert.equal((await open(id)).transversalInterlocutor?.revision, 1);
  });
  if (PARTS[part].includes(16)) await t.test("cada agente tiene su chat: en el de Marcos solo habla Marcos", async () => {
    const abrir = async (agent: string) => await (await app.request(`/api/threads/agentes/${agent}/abrir`, { method: "POST", headers: me })).json() as { id: string; agent: string };
    const suyo = await abrir("marcos"); answer = "Soy Marcos, dime.";
    assert.equal((await open(suyo.id)).transversalInterlocutor?.display?.displayName, "Marcos", "se sabe de quién es antes de hablar");
    const hola = await say(suyo.id, "Hola, ¿cómo vas?"); speaking(hola.prompt, "Marcos");
    assert.doesNotMatch(hola.prompt!, /acaba de pasar de/, "no saluda como si le hubieran pasado la llamada");
    const sigue = await say(suyo.id, "¿Y lo de Rizos?"); speaking(sigue.prompt, "Marcos"); assert.deepEqual(sigue.phases, []);
    const calls = fast.length, r = await say(suyo.id, "Pásame con Antonio para que revise la web");
    assert.equal(fast.length, calls, "abrir otro chat no gasta modelo");
    assert.deepEqual(r.phases.map((p) => [p.phase, p.to, p.draft]), [["opens", { kind: "persona", personaId: "agntia-antonio" }, "revise la web"]]);
    assert.match(r.reply, /Te paso con Antonio/);
    assert.equal((await open(suyo.id)).transversalInterlocutor?.display?.displayName, "Marcos", "el chat sigue siendo de Marcos");
    const elegido = await say(suyo.id, "hola", { interlocutorChoice: { kind: "persona", personaId: "agntia-ana-publicista" } });
    assert.deepEqual(elegido.phases.map((p) => p.phase), ["opens"], "tampoco lo cambia una web antigua");
    const vuelve = await say(suyo.id, "vuelve con LAIA"); assert.deepEqual(vuelve.phases.map((p) => p.phase), ["opens"]); assert.match(vuelve.reply, /Te paso con Laia/i);
    speaking((await say(suyo.id, "¿Sigues tú?")).prompt, "Marcos");
    const laia = await abrir("laia"); speaking((await say(laia.id, "Buenos días")).prompt, "Laia");
    assert.deepEqual((await say(laia.id, "Pásame con Marcos")).phases.map((p) => p.phase), ["opens"]);
    const { agents } = await (await app.request("/api/threads/agentes", { headers: me })).json() as { agents: { agent: string; threadId: string | null }[] };
    assert.equal(agents.find((a) => a.agent === "marcos")?.threadId, suyo.id);
    assert.equal((await (await app.request("/api/threads/agentes", { headers: her })).json() as { agents: { threadId: string | null }[] }).agents.some((a) => a.threadId), false, "cada persona ve los suyos");
  });
});
