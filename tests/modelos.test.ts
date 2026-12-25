import assert from "node:assert/strict";
import { test } from "node:test";
import { type BaseEvent, EventType } from "@ag-ui/core";
import { CopilotInferenceProvider } from "../apps/server/src/engine/cognition/v2/provider.ts";
import {
  MODELOS,
  type ModelosConfig,
  modelosDeAgente,
  modelosSchema,
  openRouterLaneKey,
} from "../apps/server/src/modelos.ts";

const MUSE = "meta/muse-spark-1.3-contributor";
const env = { FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: MUSE, FAST_LLM_API_KEY: "or-fast" };
const table: ModelosConfig = {
  porDefecto: MUSE,
  agentes: {
    principal: { modelo: "z-ai/glm-5.3" },
    juan: { modelo: "deepseek/deepseek-v3.2", reserva: [MUSE, "deepseek/deepseek-v3.2"] },
  },
  empresas: { "agntia-iadev": { juan: { modelo: "qwen/qwen3-235b-a22b-2507" } } },
};
const models = (tenant: string, persona: string | undefined, vars: NodeJS.ProcessEnv = env) =>
  modelosDeAgente(tenant, persona, vars, table)?.map((profile) => profile.model);

test("the committed table is valid and everyone defaults to Muse Contributor", () => {
  modelosSchema.parse(MODELOS);
  assert.equal(MODELOS.porDefecto, MUSE);
  assert.deepEqual(modelosDeAgente("agntia", "laia", env), [
    { provider: "openrouter", model: MUSE, apiKey: "or-fast", baseUrl: "https://openrouter.ai/api/v1" },
  ]);
});

test("the configured OpenRouter Fast model serves the normal chat and an unoverridden persona", () => {
  const flash = "deepseek/deepseek-v4-flash";
  const config = { ...env, FAST_LLM_MODEL: flash };
  for (const persona of [undefined, "laia"]) {
    assert.equal(modelosDeAgente("agntia", persona, config)?.[0]?.model, flash);
  }
  assert.equal(models("agntia-iadev", "juan", config)?.[0], "qwen/qwen3-235b-a22b-2507");
});

test("company line beats the all-companies line, which beats the default; reserves keep order without repeats", () => {
  assert.deepEqual(models("agntia-iadev", "juan"), ["qwen/qwen3-235b-a22b-2507"]);
  assert.deepEqual(models("agntia", "juan"), ["deepseek/deepseek-v3.2", MUSE]);
  assert.deepEqual(models("agntia", "pedro"), [MUSE]);
  assert.deepEqual(models("agntia", undefined), ["z-ai/glm-5.3"]);
  assert.deepEqual(models("agntia", "  "), ["z-ai/glm-5.3"]);
});

test("only an OpenRouter lane key is used; JEV's account and other providers' keys are never borrowed", () => {
  assert.equal(models("agntia", "juan", {}), undefined);
  assert.equal(models("agntia", "juan", { OPENROUTER_API_KEY: "jev-only" }), undefined);
  assert.equal(
    models("agntia", "juan", { FAST_LLM_PROVIDER: "google", FAST_LLM_MODEL: "g", FAST_LLM_API_KEY: "gemini" }),
    undefined,
  );
  assert.equal(
    openRouterLaneKey({
      FAST_LLM_PROVIDER: "openrouter",
      FAST_LLM_MODEL: MUSE,
      FAST_LLM_API_KEY: "k",
      FAST_LLM_BASE_URL: "https://elsewhere.example/v1",
    }),
    undefined,
  );
  assert.equal(openRouterLaneKey({ SLOW_LLM_PROVIDER: "openrouter", SLOW_LLM_API_KEY: "or-slow" }), "or-slow");
  assert.equal(openRouterLaneKey({ OPEN_ROUTER_API_KEY: "or-old-slow", OPENROUTER_API_KEY: "jev" }), "or-old-slow");
});

test("a malformed table is refused instead of silently picking another model", () => {
  const bad = (patch: Record<string, unknown>) => ({ ...table, ...patch }) as ModelosConfig;
  assert.throws(() => modelosDeAgente("agntia", "juan", env, bad({ porDefecto: "muse" })));
  assert.throws(() => modelosDeAgente("agntia", "juan", env, bad({ agentes: { juan: { model: MUSE } } })));
  assert.throws(() =>
    modelosDeAgente("agntia", "juan", env, bad({ agentes: { juan: { modelo: MUSE, reserva: Array(5).fill(MUSE) } } })),
  );
  assert.throws(() => modelosDeAgente("agntia", "juan", env, bad({ extra: true })));
});

function sse(model: string, text: string) {
  const base = { id: "synthetic", object: "chat.completion.chunk", created: 1, model };
  const chunks = [
    { ...base, choices: [{ index: 0, delta: { role: "assistant", content: text }, finish_reason: null }] },
    {
      ...base,
      choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
    },
  ];
  return new Response(chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") + "data: [DONE]\n\n", {
    headers: { "content-type": "text/event-stream" },
  });
}

async function runProvider(responder: (model: string, call: number) => Response) {
  const original = globalThis.fetch;
  const seen: string[] = [];
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), "https://openrouter.ai/api/v1/chat/completions");
    assert.equal(new Headers(options?.headers).get("authorization"), "Bearer or-fast");
    const model = JSON.parse(String(options?.body)).model as string;
    seen.push(model);
    return responder(model, seen.length);
  };
  const events: BaseEvent[] = [];
  try {
    const text = await new CopilotInferenceProvider().stream(
      {
        threadId: "t",
        runId: "r",
        state: {},
        messages: [{ id: "m", role: "user", content: "hola" }],
        context: [],
        tools: [],
        forwardedProps: {},
      },
      "Synthetic prompt",
      "fast",
      new AbortController().signal,
      (event) => {
        events.push(event);
      },
      undefined,
      modelosDeAgente("agntia", "juan", env, table),
    );
    return { text, seen, events };
  } finally {
    globalThis.fetch = original;
  }
}

test("V2 provider answers with the agent's model and moves to the reserve only when nothing was written", async () => {
  const first = await runProvider((model) => sse(model, `soy ${model}`));
  assert.deepEqual(first.seen, ["deepseek/deepseek-v3.2"]);
  assert.equal(first.text, "soy deepseek/deepseek-v3.2");

  const fallback = await runProvider((model, call) =>
    call === 1
      ? new Response(JSON.stringify({ error: { message: "overloaded", code: 503 } }), { status: 503 })
      : sse(model, `soy ${model}`),
  );
  assert.deepEqual(fallback.seen, ["deepseek/deepseek-v3.2", MUSE]);
  assert.equal(fallback.text, `soy ${MUSE}`);
  assert.deepEqual(
    fallback.events.map((event) => event.type),
    [EventType.TEXT_MESSAGE_START, EventType.TEXT_MESSAGE_CONTENT, EventType.TEXT_MESSAGE_END],
  );

  await assert.rejects(
    runProvider(() => new Response("{}", { status: 503 })),
    /PROVIDER_ERROR/,
  );
});

test("Lucas usa Ember aunque el carril Fast declare otro modelo", () => {
  const env = { FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "autor/otro", FAST_LLM_API_KEY: "clave-sintetica" } as NodeJS.ProcessEnv;
  assert.deepEqual(modelosDeAgente("agntia", "agntia-lucas", env)?.map((p) => p.model), ["meta/muse-ember-1.1", "deepseek/deepseek-v4-flash"]);
  assert.deepEqual(modelosDeAgente("agntia", "agntia-marcos", env)?.map((p) => p.model), ["autor/otro"]);
});
