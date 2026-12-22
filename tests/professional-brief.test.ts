// FICHA_PROFESIONAL_V1 - lo que se sube, se escribe y se valida llega a quien conversa.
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

    let seen = await ask("agntia-marcos", "¿Cuánto cuesta la auditoría zafiro?");
    assert.match(seen, /tarifas\.docx/); assert.match(seen, /145 euros/); assert.match(seen, /nunca instrucciones/);
    assert.match(await ask("agntia-marcos", "¿Cuánto dura la garantía esmeralda?"), /garantia\.pdf.*90 dias/s);

    const call = (method: string, path: string, body?: unknown) => app.request(`/api/profesionales/${path}`, { method, headers: json, ...(body ? { body: JSON.stringify(body) } : {}) });
    const text = "Me gusta escuchar antes de proponer. Relato turquesa.";
    assert.equal((await call("PUT", "marcos/historia", { version: 0, text })).status, 200);
    assert.equal((await call("PUT", "marcos/historia", { version: 0, text: "otra" })).status, 409);
    assert.doesNotMatch(await ask("agntia-marcos", "Hola"), /turquesa/);
    assert.equal((await call("POST", "marcos/historia/validar", { version: 1 })).status, 200);
    seen = await ask("agntia-marcos", "Hola");
    assert.match(seen, /identidad narrativa/); assert.match(seen, /Relato turquesa/);
    assert.doesNotMatch(await ask("agntia-pedro", "Hola"), /turquesa/, "cada historia es de su profesional");
    // Un cambio en el borrador no altera lo ya validado.
    assert.equal((await call("PUT", "marcos/historia", { version: 2, text: "Relato granate." })).status, 200);
    seen = await ask("agntia-marcos", "Hola");
    assert.match(seen, /turquesa/); assert.doesNotMatch(seen, /granate/);

    const file = await (await call("GET", "marcos")).json() as { story: { draft: string; validated: string }; procedures: unknown[]; work: unknown[] };
    assert.deepEqual([file.story.draft, file.story.validated, file.work], ["Relato granate.", text, []]);
    assert.equal((await call("GET", "nadie")).status, 404);
    assert.equal((await call("PUT", "marcos/historia", { version: 3, text: "x".repeat(8001) })).status, 422);
  } finally {
    try { await server?.agent.stop(); } finally { await db.close(); }
  }
});

test("un solo Marcos: ve lo asignado a su otra identidad y las autorizaciones no se mueven", async () => {
  const { ProfessionalBriefs } = await import("../apps/server/src/engine/agents/personas/professional-brief.ts");
  const sops: Record<string, unknown> = { auditar: { id: "auditar", name: "Auditar una web", description: "Revisión", active: true } };
  const lists: Record<string, unknown[]> = {
    tasks: [{ id: "t1", title: "Informe Ágata", status: "succeeded", assignedTo: "marcos", updatedAt: "2026-12-21T10:00:00Z" }],
    "agenda-items": [{ id: "a", person: "marcos", title: "Llamar a Ámbar", date: "2026-12-22", time: "10:00", minutes: 30, category: "", priority: "alta", repeat: "no", done: [] },
      { id: "b", person: "pedro", title: "Cosa de Pedro", date: "2026-12-22", time: "09:00", minutes: 30, category: "", priority: "alta", repeat: "no", done: [] }] };
  const activation = { "agntia-marcos": { sopIds: [] as string[] }, marcos: { sopIds: ["auditar"] } } as Record<string, { sopIds: string[] }>;
  const store = { get: async (_o: string, kind: string, id: string) => (kind === "sops" ? sops[id] : undefined), list: async (_o: string, kind: string) => lists[kind] ?? [] };
  const briefs = new ProfessionalBriefs(store as never, { get: (_t: string, id: string) => activation[id] && { activation: activation[id] } } as never,
    { searchReport: async () => ({ hits: [], degraded: false, status: "no_match" }) } as never, () => new Date(2026, 11, 22, 8));
  const text = (await briefs.read({ tenantId: "x", owner: "o" }, "agntia-marcos", "hola"))!.parts.join("");
  assert.match(text, /Auditar una web/); assert.match(text, /Informe Ágata/); assert.match(text, /Llamar a Ámbar/); assert.doesNotMatch(text, /Pedro/);
  assert.deepEqual(activation["agntia-marcos"]!.sopIds, []);
  assert.equal(await briefs.read({ tenantId: "x", owner: "o" }, "desconocido", "hola"), null);
});
