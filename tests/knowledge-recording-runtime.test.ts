import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { KNOWLEDGE_RECORDING_CAPABILITY, knowledgeRecordingCapability, knowledgeRecordingExecutor } from "../apps/server/src/engine/knowledge-recording-runtime.ts";
const bytes = Buffer.from("synthetic original");
const input = { fileId: "video-1", sha256: createHash("sha256").update(bytes).digest("hex") };
const ctx = { owner: "owner", tenantId: "company", actorId: "owner", taskId: "task", roleId: "juan" };
const signal = new AbortController().signal;
const key = { key: "claim" };
const files = {
  async get(owner: string, id: string) { assert.equal(owner, ctx.owner); return { id, contentSha256: input.sha256, size: bytes.length, mimeType: "video/webm" }; },
  async bytes(owner: string, id: string, tenant: string) { assert.deepEqual([owner,id,tenant], [ctx.owner,input.fileId,ctx.tenantId]); return bytes; },
};
const profile = { provider: "google", model: "gemini-2.5-flash", apiKey: "test-key" };
const result = { speechStatus: "detected", transcript: [{ startMs: 0, endMs: 1500, text: "Evidencia", uncertain: false }], observations: [] };

test("external recording capability requires durable claim and authorized operation", async () => {
  let contacted = 0; const published: string[] = [];
  const executor = knowledgeRecordingExecutor({
    files, verifyOperation: async (actual, data) => actual.tenantId === ctx.tenantId && data.fileId === input.fileId,
    profile: async () => profile,
    publish: async (who, data) => { published.push(`${who.owner}:${data.fileId}`); throw Error("sin sitio"); },
    transport: async () => { contacted++; return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(result) }] } }] }); },
  });
  assert.equal(knowledgeRecordingCapability.sideEffects.some(e => e.kind === "external_write"), true);
  await assert.rejects(executor.run(ctx, KNOWLEDGE_RECORDING_CAPABILITY, input, undefined, signal), /CLAIM_REQUIRED/);
  await assert.rejects(executor.run({ ...ctx, tenantId: "other" }, KNOWLEDGE_RECORDING_CAPABILITY, input, key, signal), /OPERATION_DENIED/);
  await assert.rejects(executor.run(ctx, KNOWLEDGE_RECORDING_CAPABILITY, { ...input, apiKey: "client" }, key, signal), /INPUT_INVALID/);
  assert.equal(contacted, 0);
  const output = await executor.run(ctx, KNOWLEDGE_RECORDING_CAPABILITY, input, key, signal);
  assert.equal(output.outcome, "confirmed");
  assert.deepEqual(output.value.extraction, result);
  assert.equal(contacted, 1, "un fallo al guardar el texto no lo envía otra vez");
  assert.deepEqual(published, ["owner:video-1"]);
});

test("wrong provider and custom endpoint fail before disclosure", async () => {
  for (const binding of [undefined, {...profile, provider:"openrouter"}, {...profile, baseUrl:"https://other.invalid"}]) {
    const executor = knowledgeRecordingExecutor({files, verifyOperation: async () => true, profile: async () => binding, publish: async () => assert.fail("publish"), transport: async () => {assert.fail("disclosure");}});
    await assert.rejects(executor.run(ctx, KNOWLEDGE_RECORDING_CAPABILITY, input, key, signal), /GOOGLE_PROFILE_REQUIRED/);
  }
});
