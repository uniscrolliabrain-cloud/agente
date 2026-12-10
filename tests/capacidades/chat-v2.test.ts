// C1: turno de una persona publicada y activada, con proveedor Fast de prueba.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { EventType } from "@ag-ui/core";
import { arrancar, EMPRESAS } from "./harness.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";

test("chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas", { timeout: 120000 }, async (t) => {
  const keys = ["COGNITION_V2_PERSONA_TENANTS", "COGNITION_V2_TENANTS", "CAPABILITY_RUNNER_PROFILE",
    "TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "MULTI_TENANT_SHARED",
    "TASK_WORKER_ENABLED", "OBSERVER_LLM_ENABLED", "AGENTE_OTEL_ENABLED", "AGENTE_SENTRY_ENABLED",
    "COPILOTKIT_TELEMETRY_DISABLED"] as const;
  const old = Object.fromEntries(keys.map(k => [k, process.env[k]]));
  t.after(() => { for (const k of keys) {
    if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k];
  } });
  Object.assign(process.env, {
    COGNITION_V2_PERSONA_TENANTS: Object.values(EMPRESAS).join(","), COGNITION_V2_TENANTS: "",
    CAPABILITY_RUNNER_PROFILE: "governed_v2", TENANT_CAPABILITY_BUNDLES: "legacy",
    VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false",
    TASK_WORKER_ENABLED: "false", OBSERVER_LLM_ENABLED: "false",
    AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true",
  });
  const prompts: string[] = [];
  const reply = "Respuesta de prueba C1.";
  const h = await arrancar({
    preparar: async (db, email) => {
      await publicar(EMPRESAS.a, email, db, "agntia-iadev");
      await publicar(EMPRESAS.b, email, db, "agntia-sevende");
    },
    app: { cognitionProvider: {
      async stream(input, prompt, lane, signal, emit) {
        signal.throwIfAborted();
        assert.equal(lane, "fast");
        assert.deepEqual(input.tools, []);
        prompts.push(prompt);
        const messageId = randomUUID();
        emit({ type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" });
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: reply });
        emit({ type: EventType.TEXT_MESSAGE_END, messageId });
        return reply;
      },
    } },
  });
  t.after(() => h.cerrar());
  const persona = { a: "agntia-iadev-antonia", b: "agntia-sevende-marcos" } as const;
  const threadId = randomUUID(), runId = randomUUID();
  for (const empresa of ["a", "b"] as const) {
    const list = await h.json<{ personas: { personaId: string; chatSelectable?: boolean }[] }>(empresa, "/api/agent-personas");
    assert.ok(list.personas.some(p => p.personaId === persona[empresa] && p.chatSelectable));
    const other = empresa === "a" ? "b" : "a";
    assert.ok(!list.personas.some(p => p.personaId === persona[other] && p.chatSelectable));
    const response = await h.pedir(empresa, "/api/copilotkit/run", {
      method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS[empresa] },
      body: { threadId, runId, messages: [{ id: randomUUID(), role: "user", content: "Hola profesional" }],
        tools: [], context: [], state: { personaId: persona[empresa] } },
    });
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal(response.headers.get("X-Tenant-Id"), EMPRESAS[empresa]);
    const sse = await response.text();
    assert.ok(sse.includes(reply));
    assert.ok(sse.includes("RUN_FINISHED"), sse.slice(-1000));
    assert.ok(!sse.includes("TOOL_CALL_START"));
  }
  assert.equal(prompts.length, 2);
  assert.match(prompts[0]!, /"displayName":"Antonia"/);
  assert.match(prompts[1]!, /"displayName":"Marcos"/);
  const rows = await h.db.rawQuery<{ tenant: string; actor: string; state: string; receipt_id: string; input_event_id: string; response: string }>(
    "SELECT tenant,actor,state,receipt_id,input_event_id,response FROM cognition_v2_chat_runs WHERE actor=$1 ORDER BY tenant",
    [h.ownerId],
  );
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map(row => row.tenant), [EMPRESAS.a, EMPRESAS.b]);
  for (const row of rows) {
    assert.equal(row.state, "completed");
    assert.ok(row.receipt_id && row.input_event_id);
    assert.equal(row.response, reply);
  }
  assert.notEqual(rows[0]!.receipt_id, rows[1]!.receipt_id);
  const denied = await h.pedir("a", "/api/copilotkit/run", {
    method: "POST", headers: { "X-Tenant-Id": EMPRESAS.b },
    body: { threadId, runId: randomUUID(), messages: [], tools: [], context: [], state: {} },
  });
  assert.equal(denied.status, 403);
});
