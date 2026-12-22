// PREPARED_KNOWLEDGE_V1 - lo que se sube, se escribe y se valida llega preparado a Fast y a Slow.
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { deflateRawSync } from "node:zlib";
import { EventType } from "@ag-ui/core";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { readableText } from "../apps/server/src/file-text.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { appendWithinFastBudget, assembleFastPromptWithinBudget } from "../apps/server/src/engine/cognition/v2/prompts.ts";
import { UserService } from "../apps/server/src/users.ts";
import { publicar } from "../scripts/pmv-agentes.ts";
import { testConfig } from "./helpers/config.ts";

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
/** Word mínimo: un zip con una sola entrada comprimida. */
function docx(text: string): Uint8Array {
  const name = Buffer.from("word/document.xml"), raw = Buffer.from(`<w:document><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`), data = deflateRawSync(raw);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(8, 10); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(raw.length, 24); central.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(30 + name.length + data.length, 16);
  return Buffer.concat([local, name, data, central, name, end]);
}
async function pdf(text: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.addPage().drawText(text, { x: 40, y: 700, size: 12, font: await doc.embedFont(StandardFonts.Helvetica) });
  return doc.save();
}

test("lectura: Word y PDF dan texto; lo ilegible no inventa nada ni destruye el original", async () => {
  assert.equal(await readableText(DOCX, docx("Limpieza &amp; brillo &#8364;")), "Limpieza & brillo €");
  const bytes = await pdf("Tarifa zafiro 145 euros"), size = bytes.length;
  assert.match((await readableText("application/pdf", bytes))!, /Tarifa zafiro 145 euros/);
  assert.equal(bytes.length, size);
  assert.equal(await readableText(DOCX, Buffer.from("esto no es un zip")), null);
  assert.equal(await readableText("application/pdf", Buffer.from("%PDF-roto")), null);
  assert.equal(await readableText("image/png", Buffer.from("x")), null);
});

test("Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos", { timeout: 120000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "ficha-"));
  const old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); await rm(directory, { recursive: true, force: true }); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  const tenantId = "empresa-ficha";
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2", COGNITION_V2_PERSONA_TENANTS: tenantId,
    OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const db = await createStore({ dataDir: join(directory, "db") });
  const config = testConfig({ dataDir: directory });
  let server: Awaited<ReturnType<typeof createApp>> | undefined;
  try {
    const email = "founder@example.test", password = randomBytes(18).toString("base64url");
    const user = await new UserService(db).create({ email, password, name: "Founder", role: "admin", authProviderId: "synthetic:founder" });
    const tenants = new TenantService(db, config);
    await tenants.setMembership(user.id, tenantId);
    await tenants.addMembership(user.id, tenantId, "owner");
    await publicar(tenantId, email, db);
    let prompt = "";
    server = await createApp(db, config, { cognitionProvider: { async stream(_input, text, _lane, _signal, emit) {
      prompt = text;
      emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "Vale." });
      emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
      return "Vale.";
    } } });
    const { app } = server;
    const v2 = server.agent.cognitionV2!;
    // Lo que hace el worker en segundo plano, hasta que no queda nada pendiente.
    const work = async () => { for (let i = 0; i < 60; i++) {
      (v2.knowledge as unknown as { restUntil: Map<string, number> }).restUntil.clear();
      const more = await runInTenantScope({ tenantId, actorId: "cognition-worker" }, () => v2.knowledge!.tick(tenantId));
      while (await v2.projector.tick(tenantId));
      if (!more) return;
    } throw Error("la preparación no termina"); };
    const login = await app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const auth = { Authorization: `Bearer ${(await login.json() as { token: string }).token}` };
    const json = { ...auth, "Content-Type": "application/json" };
    const ask = async (personaId: string, text: string) => {
      prompt = "";
      const res = await app.request("/api/copilotkit/run", { method: "POST", headers: { ...json, Accept: "text/event-stream" }, body: JSON.stringify({
        threadId: `t-${randomUUID()}`, runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: text }], tools: [], context: [], state: { personaId } }) });
      assert.match(await res.text(), /Vale\./);
      return prompt;
    };
    const upload = async (name: string, type: string, bytes: Uint8Array) => {
      const form = new FormData(); form.set("file", new File([bytes as BlobPart], name, { type }));
      const res = await app.request("/api/files", { method: "POST", headers: auth, body: form });
      assert.equal(res.status, 201, await res.clone().text());
    };
    await upload("tarifas.docx", DOCX, docx("La auditoria zafiro cuesta 145 euros."));
    await upload("garantia.pdf", "application/pdf", await pdf("La garantia esmeralda dura 90 dias."));

    const media = async (name: string, bytes: Uint8Array) => {
      const form = new FormData(); form.set("file", new File([bytes as BlobPart], name, { type: DOCX }));
      return (await (await app.request("/api/mediateca", { method: "POST", headers: auth, body: form })).json() as { readable?: boolean }).readable;
    };
    assert.deepEqual([await media("bien.docx", docx("Texto legible")), await media("vacio.docx", docx(""))], [true, false]);

    // Fast no busca: hasta que el worker no lo prepara, el documento no está.
    assert.doesNotMatch(await ask("agntia-marcos", "¿Cuánto cuesta la auditoría zafiro?"), /145 euros/);
    // Un archivo de antes, guardado sin leer, también se incorpora.
    const [old] = (await db.rawQuery<{ owner: string; id: string }>("SELECT owner,id FROM records WHERE kind='rag-sources' AND data->>'sourceName'='garantia.pdf'"));
    await db.rawQuery("DELETE FROM records WHERE owner=$1 AND kind IN ('rag-sources','rag-chunks') AND (id=$2 OR data->>'sourceId'=$2)", [old!.owner, old!.id]);
    await work();
    let seen = await ask("agntia-marcos", "¿Cuánto cuesta la auditoría zafiro?");
    assert.match(seen, /tarifas\.docx/); assert.match(seen, /145 euros/); assert.match(seen, /reported_fact/);
    assert.doesNotMatch(await ask("agntia-marcos", "Hola"), /90 dias/, "lo que no viene al caso no entra");
    assert.match(await ask("agntia-marcos", "¿Cuánto dura la garantía esmeralda?"), /90 dias.*garantia\.pdf/s);

    const call = (method: string, path: string, body?: unknown) => app.request(`/api/profesionales/${path}`, { method, headers: json, ...(body ? { body: JSON.stringify(body) } : {}) });
    const text = "Me gusta escuchar antes de proponer. Relato turquesa.";
    assert.equal((await call("PUT", "marcos/historia", { version: 0, text })).status, 200);
    assert.equal((await call("PUT", "marcos/historia", { version: 0, text: "otra" })).status, 409);
    await work(); assert.doesNotMatch(await ask("agntia-marcos", "Hola"), /turquesa/);
    assert.equal((await call("POST", "marcos/historia/validar", { version: 1 })).status, 200);
    await work();
    await work();
    seen = await ask("agntia-marcos", "Hola");
    assert.match(seen, /identidad narrativa/); assert.match(seen, /Relato turquesa/);
    assert.doesNotMatch(await ask("agntia-pedro", "Hola"), /turquesa/, "cada historia es de su profesional");
    // Un cambio en el borrador no altera lo ya validado.
    assert.equal((await call("PUT", "marcos/historia", { version: 2, text: "Relato granate." })).status, 200);
    await work();
    seen = await ask("agntia-marcos", "Hola");
    assert.match(seen, /turquesa/); assert.doesNotMatch(seen, /granate/);

    // MI_EMPRESA_VIVA_V1 - lo escrito en Mi Empresa llega a Marcos cuando se le pregunta por ello.
    const headers = json;
    const notebook = await app.request("/api/company/notebook/procesos-04", { method: "PUT", headers, body: JSON.stringify({ expectedVersion: 0, blocks: [{ id: "guide-question-0", kind: "heading", text: "¿Cómo vendemos?" }, { id: "guide-answer-0", kind: "text", text: "Las ventas empiezan con la visita amatista." }] }) });
    assert.equal(notebook.status, 200); await work();
    assert.match(await ask("agntia-marcos", "¿Cómo hacemos las ventas?"), /visita amatista/);
    assert.doesNotMatch(await ask("agntia-marcos", "Gracias, buen trabajo"), /amatista/, "si no viene a cuento, no ocupa contexto");
    const learned = await (await app.request("/api/company/knowledge", { headers })).json() as { exercises: unknown[] };
    assert.deepEqual(learned.exercises, [{ id: "procesos-04", version: 1, answered: 1, pending: 0 }]);
    const today = await (await app.request("/api/profesionales", { headers })).json() as { team: { person: string }[] }; assert.equal(today.team.length, 7);
    // CARTERA_VIVA_V1 - un proyecto creado en Cartera lo conoce el equipo, y solo se detalla si se pregunta.
    assert.equal((await app.request("/api/projects", { method: "POST", headers, body: JSON.stringify({ name: "Local Turmalina" }) })).status, 201); await work();
    assert.match(await ask("agntia-marcos", "¿Qué proyectos tenemos?"), /Local Turmalina/);
    const idle = await ask("agntia-marcos", "Gracias"); assert.match(idle, /1 proyectos y 0 oportunidades/); assert.doesNotMatch(idle, /Turmalina/);
    const file = await (await call("GET", "marcos")).json() as { story: { draft: string; validated: string }; procedures: unknown[]; work: unknown[] };
    assert.deepEqual([file.story.draft, file.story.validated, file.work], ["Relato granate.", text, []]);
    // Slow delibera con los mismos fragmentos que tuvo delante Fast, y queda en su trabajo durable.
    const identity = await v2.identity(tenantId, user.id, user.id, "chat");
    await ask("agntia-marcos", "Resume la garantía esmeralda");
    await runInTenantScope({ tenantId, actorId: user.id }, async () => { while (await v2.observeCompletedTurn(tenantId, 0)); });
    await ask("agntia-marcos", "¿Y la tarifa de la auditoría zafiro?");
    await runInTenantScope({ tenantId, actorId: user.id }, async () => { while (await v2.observeCompletedTurn(tenantId, 60)); });
    const jobs = await db.rawQuery<{ data: { evidence: { kind: string; id: string; revision: number; tenantId: string }[] } }>("SELECT data FROM cognition_v2_slow_jobs WHERE tenant=$1", [tenantId]);
    const document = jobs.flatMap((j) => j.data.evidence).find((e) => e.kind === "memory" && e.id.startsWith("rag:"));
    assert.ok(document, "el trabajo de Slow lleva el documento como evidencia");
    await runInTenantScope({ tenantId, actorId: user.id }, async () => {
      assert.match((await v2.context.resolveInferenceEvidence(identity, document))!.body, /^Documento «tarifas\.docx»: .*145 euros/);
      // Atención compite sobre la misma selección, y el grafo conserva de dónde sale.
      assert.ok((await v2.attention.select(identity, "auditoría zafiro", 8000, 10)).selected.some((x) => x.id === document.id));
      assert.ok((await db.rawQuery("SELECT id FROM cognition_v2_edges WHERE tenant=$1 AND data->'from'->>'id'=$2 AND data->'to'->>'kind'='document'", [tenantId, document.id])).length);
    });
    // Repetir el trabajo no duplica nada; quitar la fuente lo retira de la conversación.
    const count = async () => (await db.rawQuery<{ n: number }>("SELECT count(*)::int AS n FROM cognition_v2_objects WHERE tenant=$1 AND id LIKE 'rag:%'", [tenantId]))[0]!.n;
    const before = await count();
    await db.rawQuery("DELETE FROM records WHERE kind='prepared-knowledge'");
    (v2.knowledge as unknown as { settled: Map<string, string> }).settled.clear();
    await work(); assert.equal(await count(), before);
    await db.rawQuery("DELETE FROM records WHERE kind IN ('rag-sources','rag-chunks') AND data->>'sourceName'='tarifas.docx'");
    assert.doesNotMatch(await ask("agntia-marcos", "¿Cuánto cuesta la auditoría zafiro?"), /145 euros/);

    assert.equal((await call("GET", "nadie")).status, 404);
    assert.equal((await call("PUT", "marcos/historia", { version: 3, text: "x".repeat(8001) })).status, 422);
  } finally {
    try { await server?.agent.stop(); } finally { await db.close(); }
  }
});

test("un solo Marcos: ve lo asignado a su otra identidad y las autorizaciones no se mueven", async () => {
  const { buildDossier, renderDossier } = await import("../apps/server/src/engine/agents/personas/professional-brief.ts");
  const sops: Record<string, unknown> = { auditar: { id: "auditar", name: "Auditar una web", description: "Revisión", active: true } };
  const lists: Record<string, unknown[]> = {
    tasks: [{ id: "t1", title: "Informe Ágata", status: "succeeded", assignedTo: "marcos", updatedAt: "2026-12-21T10:00:00Z" }],
    "agenda-items": [{ id: "a", person: "marcos", title: "Llamar a Ámbar", date: "2026-12-22", time: "10:00", minutes: 30, category: "", priority: "alta", repeat: "no", done: [] },
      { id: "b", person: "pedro", title: "Cosa de Pedro", date: "2026-12-22", time: "09:00", minutes: 30, category: "", priority: "alta", repeat: "no", done: [] }] };
  const activation = { "agntia-marcos": { sopIds: [] as string[] }, marcos: { sopIds: ["auditar"] } } as Record<string, { sopIds: string[] }>;
  const store = { get: async (_o: string, kind: string, id: string) => (kind === "sops" ? sops[id] : undefined), list: async (_o: string, kind: string) => lists[kind] ?? [] };
  const now = new Date(2026, 11, 22, 8);
  const dossier = await buildDossier(store as never, { get: (_t: string, id: string) => activation[id] && { activation: activation[id] } } as never, { tenantId: "x", owner: "o" }, "marcos", "s", now);
  const text = renderDossier(dossier, now).flat().join("");
  assert.match(text, /Auditar una web/); assert.match(text, /Informe Ágata/); assert.match(text, /Llamar a Ámbar/); assert.doesNotMatch(text, /Pedro/);
  assert.doesNotMatch(renderDossier(dossier, new Date(2026, 11, 23, 8)).flat().join(""), /Ámbar/, "la agenda de ayer no es la de hoy");
  assert.deepEqual(activation["agntia-marcos"]!.sopIds, []);
});

test("la ficha solo ocupa lo que sobra: nunca desplaza recibos ni pantalla", () => {
  const messages = [{ role: "user", content: "x".repeat(9000) }], core = ["R".repeat(4000), "N".repeat(6000)];
  const before = assembleFastPromptWithinBudget("b".repeat(9000), messages, core);
  const after = appendWithinFastBudget(before, messages, [["t".repeat(5000), "u".repeat(900)], ["h".repeat(8300), "i".repeat(1200)]]);
  assert.ok(after.startsWith(before)); assert.equal(after.slice(before.length), "u".repeat(900) + "i".repeat(1200));
  const full = assembleFastPromptWithinBudget("b".repeat(12900), messages, core);
  assert.equal(digest(appendWithinFastBudget(full, messages, [["h".repeat(8300)]])), digest(full));
});
