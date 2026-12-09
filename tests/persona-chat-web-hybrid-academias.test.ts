// COGNITION_V2_PERSONA_TENANTS_V1 - las dos academias del founder (agntia-sevende y
// agntia-iadev) hablan con sus cinco profesionales gobernados desde el chat normal,
// cada empresa con los suyos, sin pasar el tenant entero a V2.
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
import { testConfig } from "./helpers/config.ts";
import { publicar } from "../scripts/pmv-agentes.ts";

const FAST_REPLY = "Respuesta del perfil gobernado.";
const ACADEMIAS = {
  "agntia-sevende": { team: ["antonio", "ana", "laia", "marcos", "marta"], offer: /academia profesional de ventas/ },
  "agntia-iadev": { team: ["ana", "antonia", "juan", "laia", "pedro"], offer: /academia agéntica de desarrollo de software/ },
} as const;

test("academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1", { timeout: 180000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "persona-chat-academias-"));
  const old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); await rm(directory, { recursive: true, force: true }); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    COGNITION_V2_PERSONA_TENANTS: Object.keys(ACADEMIAS).join(","), OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false",
    AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const db = await createStore({ dataDir: join(directory, "db") });
  const config = testConfig({ dataDir: directory });
  let server: Awaited<ReturnType<typeof createApp>> | undefined;
  try {
    const users = new UserService(db);
    const tenants = new TenantService(db, config);
    const password = randomBytes(18).toString("base64url");
    const make = (email: string) => users.create({ email, password, name: email.split("@")[0]!, role: "user", authProviderId: `synthetic:${email}` });
    // Owner propio por academia, el founder como admin de las dos y un miembro que no se incluye.
    const founder = await make("founder@example.test");
    const member = await make("member@example.test");
    const owners: Record<string, string> = {};
    for (const slug of Object.keys(ACADEMIAS)) {
      const owner = await make(`owner@${slug}.test`);
      owners[slug] = owner.email;
      await tenants.addMembership(owner.id, slug, "owner");
      await tenants.setMembership(owner.id, slug);
      await tenants.addMembership(founder.id, slug, "admin");
      await tenants.addMembership(member.id, slug, "member");
      await publicar(slug, [owner.email, founder.email], db, slug);
      await publicar(slug, [owner.email, founder.email], db, slug); // idempotente
    }
    await tenants.setMembership(founder.id, "agntia-sevende");
    await tenants.setMembership(member.id, "agntia-sevende");

    const prompts: string[] = [];
    server = await createApp(db, config, { cognitionProvider: {
      async stream(_input, prompt, lane, signal, emit) {
        signal.throwIfAborted(); assert.equal(lane, "fast"); prompts.push(prompt);
        emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: FAST_REPLY });
        emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
        return FAST_REPLY;
      },
    } });
    const runtime = server.agent.cognitionV2;
    assert.ok(runtime, "los tenants de persona crean el runtime V2");
    for (const slug of Object.keys(ACADEMIAS)) assert.equal(runtime.fullTenants?.has(slug), false, `${slug} no pasa entero a V2`);
    const app = server.app;

    const session = async (email: string) => {
      const login = await app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      assert.equal(login.status, 200);
      const { token } = await login.json() as { token: string };
      // La empresa activa la elige la sesion, igual que el selector de empresa de la web.
      return async (tenantId: string) => {
        const base = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
        const switched = await app.request("/api/auth/switch-tenant", { method: "POST", headers: base, body: JSON.stringify({ tenantId }) });
        assert.equal(switched.status, 200, await switched.clone().text());
        const scoped = (await switched.json() as { token: string }).token;
        return { Authorization: "Bearer " + scoped, "Content-Type": "application/json", Accept: "text/event-stream", "X-Tenant-Id": tenantId };
      };
    };
    const selectable = async (headers: Record<string, string>) => {
      const list = await app.request("/api/agent-personas", { headers });
      assert.equal(list.status, 200, await list.clone().text());
      return (await list.json() as { personas: { personaId: string; chatSelectable?: boolean }[] }).personas
        .filter(p => p.chatSelectable).map(p => p.personaId).sort();
    };
    const run = async (headers: Record<string, string>, state: Record<string, unknown>, text: string) => {
      const res = await app.request("/api/copilotkit/run", { method: "POST", headers, body: JSON.stringify({
        threadId: "t-" + randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: text }],
        tools: [], context: [], state }) });
      assert.equal(res.status, 200, await res.clone().text());
      // CHAT_STREAM_TENANT_HEADER_V1 (integracion conexion-20): la web (api/chat.ts)
      // descarta un stream cuya cabecera X-Tenant-Id no sea la empresa de la sesion.
      assert.equal(res.headers.get("X-Tenant-Id"), headers["X-Tenant-Id"], "el stream del chat declara la empresa que lo atiende");
      return res.text();
    };

    const asFounder = await session(founder.email);
    const asMember = await session(member.email);
    for (const [slug, academia] of Object.entries(ACADEMIAS)) {
      const expected = academia.team.map(id => `${slug}-${id}`).sort();
      const asOwner = await session(owners[slug]!);
      assert.deepEqual(await selectable(await asOwner(slug)), expected, `${slug}: el owner ve a sus cinco`);
      assert.deepEqual(await selectable(await asFounder(slug)), expected, `${slug}: el founder (admin) ve a los cinco`);
      assert.deepEqual(await selectable(await asMember(slug)), [], `${slug}: un miembro no incluido no ve ninguno`);

      const before = prompts.length;
      const laia = await run(await asOwner(slug), { personaId: `${slug}-laia` }, "Hola Laia, ¿por dónde empiezo?");
      assert.ok(laia.includes(FAST_REPLY), laia.slice(0, 400));
      assert.equal(prompts.length, before + 1);
      assert.match(prompts.at(-1)!, /"displayName":"Laia"/);
      assert.match(prompts.at(-1)!, academia.offer);

      assert.ok(!(await run(await asOwner(slug), {}, "Hola")).includes(FAST_REPLY), `${slug}: sin persona, V1`);
      assert.ok(!(await run(await asOwner(slug), { personaId: "laia" }, "Hola")).includes(FAST_REPLY), `${slug}: persona operativa, V1`);
      const other = slug === "agntia-sevende" ? "agntia-iadev" : "agntia-sevende";
      assert.ok(!(await run(await asOwner(slug), { personaId: `${other}-laia` }, "Hola")).includes(FAST_REPLY), `${slug}: una persona de otra empresa no responde aqui`);
      assert.equal(prompts.length, before + 1, `${slug}: V2 Fast solo corre para la persona gobernada de la empresa`);
    }

    const health = await app.request("/api/health");
    const body = await health.json() as { ok: boolean; checks: { cognitionV2Worker?: boolean } };
    assert.equal(body.checks.cognitionV2Worker, false);
    assert.equal(health.status, 200, "sin worker, los tenants hibridos no tumban el health");
    assert.equal(body.ok, true);
  } finally {
    try { await server?.agent.stop(); } finally { await db.close(); }
  }
});
