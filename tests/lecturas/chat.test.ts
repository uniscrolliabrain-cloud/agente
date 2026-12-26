// READING_TOOLS_V1 - un profesional consulta datos reales mientras habla, sin darle de alta ningún permiso.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { EventType } from "@ag-ui/core";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";
import type { ChatTool } from "../../apps/server/src/engine/chat-tool.ts";

test("los profesionales consultan lo de su empresa y se ve qué hacen", { timeout: 120000 }, async (t) => {
  const env: Record<string, string> = {
    COGNITION_V2_PERSONA_TENANTS: Object.values(EMPRESAS).join(","), COGNITION_V2_TENANTS: "", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    TENANT_CAPABILITY_BUNDLES: "legacy", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false", TASK_WORKER_ENABLED: "false",
    OBSERVER_LLM_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true",
    FAST_LLM_PROVIDER: "openai", FAST_LLM_MODEL: "m", FAST_LLM_API_KEY: "k",
  };
  const old = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  let names: string[] = [], read: any, prompt = "";
  const h = await arrancar({
    config: { model: "openai/m", agentBackend: "builtin" } as never,
    preparar: async (db, email) => {
      await publicar(EMPRESAS.a, email, db, "agntia-iadev");
      await publicar(EMPRESAS.b, email, db, "agntia-sevende");
    },
    app: { cognitionProvider: {
      async stream(_input: unknown, text: string, _lane: unknown, _signal: unknown, emit: (e: never) => void, _usage: unknown, _models: unknown, tools?: readonly ChatTool[]) {
        prompt = text; names = (tools ?? []).map((x) => x.name);
        read = await tools!.find((x) => x.name === "read_work")!.execute({});
        emit({ type: EventType.TOOL_CALL_START, toolCallId: "1", toolCallName: "read_work" } as never);
        emit({ type: EventType.TOOL_CALL_ARGS, toolCallId: "1", delta: "SECRETO" } as never);
        emit({ type: EventType.TOOL_CALL_END, toolCallId: "1" } as never);
        const messageId = randomUUID();
        emit({ type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" } as never);
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: "ok" } as never);
        emit({ type: EventType.TEXT_MESSAGE_END, messageId } as never);
        return "ok";
      },
    } as never },
  });
  t.after(async () => { await h.cerrar(); for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  const talk = async (empresa: "a" | "b", personaId: string) => {
    const response = await h.pedir(empresa, "/api/copilotkit/run", { method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS[empresa] },
      body: { threadId: randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: "¿Cómo vamos?" }], tools: [], context: [], state: { personaId } } });
    const text = await response.text();
    assert.doesNotMatch(text, /RUN_ERROR/, text);
    return text;
  };
  const made = await h.pedir("a", "/api/projects", { method: "POST", headers: { "X-Tenant-Id": EMPRESAS.a }, body: { name: "Web de prueba", description: "d" } });
  assert.ok(made.ok, await made.clone().text());
  const text = await talk("a", "agntia-iadev-antonia");
  assert.ok(names.includes("search_company"));
  // HERRAMIENTAS_COMUNES_V1 - preparar deja algo por aprobar; enviar, borrar o encargar sigue sin estar en su mano.
  const prepara = names.filter((n) => /prepare|delegate|delete|send/.test(n)); assert.deepEqual(prepara.filter((n) => n !== "prepare_event" && n !== "prepare_whatsapp"), [], names.join());
  assert.equal(names.includes("browse_web"), false, "sin navegador no se ofrece");
  assert.equal(names.includes("search_mail"), !prompt.includes("Google no está conectado"));
  assert.deepEqual(read.projects.map((p: any) => p.name), ["Web de prueba"]);
  assert.match(text, /TOOL_CALL_START/);
  assert.doesNotMatch(text, /SECRETO/);
  await talk("b", "agntia-sevende-marcos");
  assert.deepEqual(read.projects, [], "otra empresa no ve lo de la primera");
});
