import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { EventType, type RunAgentInput } from "@ag-ui/core";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2, rankingWords } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { completedTurnPrompt, isCourtesy } from "../apps/server/src/engine/cognition/v2/slow-observation.ts";
import { jevPoliciesFromEnvironment, openRouterJevFactory } from "../apps/server/src/engine/cognition/v2/jev-composition.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import type { SlowInferenceInput } from "../apps/server/src/engine/cognition/v2/slow.ts";
import { emptyOntologyProposal } from "../apps/server/src/engine/cognition/chromatic/card-ontology.ts";
import { testConfig } from "./helpers/config.ts";
import { persistentKernel } from "./fixtures/cognition-v2/kernel.ts";

const env = { JEV_TENANTS: "A", OPENROUTER_API_KEY: "synthetic-key" };

test("Slow receives both sides of the conversation, JEV classifies the note and Fast gets it back", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const memberships = new TenantService(db, testConfig());
    await memberships.addMembership("alice", "A", "member");
    await db.put("system", "users", { id: "alice", data: { active: true } });
    const seen: SlowInferenceInput[] = [], prompts: string[] = [], sent: string[] = [];
    const transport = (async (_url: unknown, init?: RequestInit) => {
      const request = JSON.parse(String(init?.body)); sent.push(JSON.stringify(request.state));
      return Response.json({ model: request.model, usage: { input_tokens: 1, output_tokens: 1 },
        answers: Object.fromEntries(Object.entries(request.questions as Record<string, { criteria: object }>).map(([name, q]) => {
          const choice = name === "family" ? "decision" : "unknown";
          return [name, { type: "choice", choice, confidence: .9, probabilities: Object.fromEntries(Object.keys(q.criteria).map(k => [k, Number(k === choice)])) }];
        })) });
    }) as typeof fetch;
    const replies: Record<string, string> = { "¿Publicamos la oferta de Navidad el viernes?": "Propongo el viernes a las 10, con 20 % de descuento.", "Sí, adelante": "Hecho el borrador." };
    const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, {
      infer: async input => {
        seen.push(input);
        const ontology = emptyOntologyProposal(input.evidence);
        ontology.contextDigest = input.contextDigest; ontology.dimensions.relevance = .9;
        return { title: "Oferta de Navidad", body: "Alice aprueba publicar la oferta de Navidad el viernes. Escribir a ana@empresa.es o +34 600 111 222.",
          epistemic: "inference", evidence: input.evidence, ontology };
      },
      stream: async (request, prompt, _lane, _signal, emit) => {
        prompts.push(prompt);
        const delta = replies[String(request.messages.at(-1)?.content)] ?? "De nada";
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "r", delta }); return delta;
      },
    }, openRouterJevFactory(jevPoliciesFromEnvironment(env)!, env, transport));
    const kernel = persistentKernel(db);
    runtime.slow.capture = (identity, input) => kernel.captureAsyncResult({ tenantId: identity.tenantId, owner: identity.owner, actorId: identity.actorId, role: "system", requestId: input.operationId }, input);
    const say = (content: string, threadId = "thread") => new Promise<void>((resolve, reject) => runInTenantScope({ tenantId: "A", actorId: "alice" }, () => runtime.chat("alice", {
      threadId, runId: randomUUID(), state: {}, context: [], tools: [], forwardedProps: {}, messages: [{ id: randomUUID(), role: "user", content }] } as RunAgentInput))
      .subscribe({ error: reject, complete: resolve }));
    await say("Un asunto privado de otra conversación", "other");
    await runtime.observeCompletedTurn("A", 60); await runtime.slow.tick("A"); seen.length = 0; sent.length = 0;
    await say("¿Publicamos la oferta de Navidad el viernes?");
    await say("Sí, adelante");
    assert.equal(await runtime.observeCompletedTurn("A", 60), true);
    assert.equal(await runtime.slow.tick("A"), true);
    assert.match(seen[0].context![0].body, /oferta de Navidad/, "turns are observed in the order they happened");
    assert.equal(await runtime.observeCompletedTurn("A", 60), true);
    assert.equal(await runtime.slow.tick("A"), true);
    const last = seen[1];
    assert.deepEqual(last.context!.map(c => c.body), ["Sí, adelante", "¿Publicamos la oferta de Navidad el viernes?"]);
    assert.match(last.prompt, /"LAIA"/);
    assert.match(last.prompt, /Hecho el borrador/);
    assert.match(last.prompt, /Propongo el viernes a las 10/);
    assert.doesNotMatch(JSON.stringify(last), /asunto privado/, "another conversation never enters");
    const jobs = await db.rawQuery<{ id: string; state: string; classification: { classifier: string } }>("SELECT id,state,classification FROM cognition_v2_slow_jobs WHERE data->'evidence' @> jsonb_build_array(jsonb_build_object('id',$1::text)) AND jsonb_array_length(data->'evidence')=2", [last.evidence[0].id]);
    assert.equal(jobs[0].state, "completed");
    assert.equal(jobs[0].classification.classifier, "jev", "earlier turns with their own receipt do not block JEV");
    assert.doesNotMatch(sent.join(""), /ana@empresa|600 111/);
    while (await runtime.projector.tick("A"));
    const identity = await runtime.identity("A", "alice", "alice", "chat");
    const card = await runtime.context.resolve(identity, `slow:${jobs[0].id}`);
    assert.equal(card?.signals.relevance, .9);
    assert.equal(card?.ontology?.family, "decision");
    assert.equal(card?.epistemic, "inference");
    await say("¿Qué hacemos con la oferta de Navidad?");
    assert.match(prompts.at(-1)!, /Alice aprueba publicar la oferta de Navidad el viernes/);
    // Forgetting the earlier message also forgets what was concluded from it.
    await runtime.context.projections.revoke("A", last.evidence[1].id);
    assert.equal(await runtime.context.resolve(identity, `slow:${jobs[0].id}`), null);
    await runtime.observeCompletedTurn("A", 60);
    const before = (await db.rawQuery("SELECT id FROM cognition_v2_slow_jobs")).length;
    await say("¡Muchas gracias!");
    assert.equal(await runtime.observeCompletedTurn("A", 60), true);
    assert.equal((await db.rawQuery("SELECT id FROM cognition_v2_slow_jobs")).length, before, "a thank-you costs no inference");
  } finally { await db.close(); }
});

test("the prompt never exceeds the job limit and keeps the essentials first", () => {
  const long = "ñ🙂".repeat(3000);
  const prompt = completedTurnPrompt({ professional: { name: "Sara", role: "marketing", knowledge: long }, answer: long, known: [long],
    previous: [1, 2, 3, 4].map(i => ({ evidence: { tenantId: "A", kind: "event" as const, id: `human:${i}`, revision: 1 }, answer: long })) }, 1, "x".repeat(700));
  assert.ok(prompt.length <= 4000);
  assert.doesNotMatch(JSON.stringify(prompt), /\\ud[89a-f]/, "half an emoji cannot be stored");
  assert.match(prompt, /"Sara"/);
});

test("courtesy is skipped but a short approval is not", () => {
  for (const text of ["Hola", "¡Buenos días!", "Muchas gracias.", "hola, qué tal?"]) assert.equal(isCourtesy(text), true, text);
  for (const text of ["Sí", "vale", "ok", "Hola, publica la oferta", "gracias, mándalo a Ana"]) assert.equal(isCourtesy(text), false, text);
});

test("ranking keeps accented words whole and drops filler", () => {
  assert.deepEqual(rankingWords("¿Qué política de devolución tenemos?"), ["política", "devolución", "tenemos"]);
  assert.deepEqual(rankingWords("qué es"), ["qué", "es"]);
});

test("JEV needs the company named by the operator and a key", () => {
  assert.equal(jevPoliciesFromEnvironment({ OPENROUTER_API_KEY: "k" }), undefined);
  assert.equal(jevPoliciesFromEnvironment({ JEV_TENANTS: "agntia" }), undefined);
  assert.deepEqual([...jevPoliciesFromEnvironment({ JEV_TENANTS: "agntia", JEV_OPENROUTER_API_KEY: "k" })!.keys()], ["agntia"]);
  assert.throws(() => jevPoliciesFromEnvironment({ JEV_TENANTS: "a:b", OPENROUTER_API_KEY: "k" }), /JEV_TENANTS_INVALID/);
});
