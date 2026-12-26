import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { extractKnowledgeRecording } from "../apps/server/src/engine/knowledge-recording.ts";

const bytes = Buffer.from("synthetic bytes, not a real recording");
const source = { fileId: "file-1", sha256: createHash("sha256").update(bytes).digest("hex"), mimeType: "video/webm" as const };
const profile = { model: "gemini-2.5-flash", apiKey: "test-key-not-real" };
const signal = new AbortController().signal;
const valid = { speechStatus: "detected", transcript: [{ startMs: 0, endMs: 1234, text: "Esto es una prueba.", uncertain: false }], observations: [] };
const result = (data: unknown, finishReason = "STOP") => Response.json({
  candidates: [{ finishReason, content: { parts: [{ text: JSON.stringify(data) }] } }],
});

test("Gemini extraction preserves source and separates speech from observations", async () => {
  const output = await extractKnowledgeRecording(source, bytes, profile, signal, async (url, init) => {
    assert.equal(url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent");
    assert.equal(new Headers(init?.headers).get("x-goog-api-key"), profile.apiKey);
    const payload = JSON.parse(String(init?.body));
    assert.deepEqual(payload.contents[0].parts[0].inlineData, { mimeType: source.mimeType, data: bytes.toString("base64") });
    const schema = payload.generationConfig.responseSchema.properties;
    assert.deepEqual(schema.observations.items.required, ["startMs", "endMs", "text", "uncertain"], "sin formato fijo Gemini responde con otros nombres");
    return result(valid);
  });
  assert.deepEqual(output, { source, model: profile.model, extractionVersion: 1, extraction: valid });
});

test("segments out of order are sorted, never rewritten", async () => {
  const [a, b] = [{ startMs: 0, endMs: 5, text: "Uno", uncertain: false }, { startMs: 9, endMs: 12, text: "Dos", uncertain: true }];
  const output = await extractKnowledgeRecording(source, bytes, profile, signal, async () => result({ ...valid, transcript: [b, a] }));
  assert.deepEqual(output.extraction.transcript, [a, b]);
});

test("refuses tampered data, invalid provider and cancellation before transfer", async () => {
  const noCall: typeof fetch = async () => { assert.fail("unexpected network"); };
  await assert.rejects(extractKnowledgeRecording({ ...source, sha256: "0".repeat(64) }, bytes, profile, signal, noCall), /HASH_MISMATCH/);
  await assert.rejects(extractKnowledgeRecording(source, bytes, { ...profile, model: "gemini-embedding-2" }, signal, noCall), /PROFILE_REQUIRED/);
  await assert.rejects(extractKnowledgeRecording(source, bytes, { ...profile, apiKey: "" }, signal, noCall), /PROFILE_REQUIRED/);
  await assert.rejects(extractKnowledgeRecording(source, Buffer.alloc(15 * 1024 * 1024 + 1), profile, signal, noCall), /INLINE_LIMIT/);
  await assert.rejects(extractKnowledgeRecording(source, bytes, profile, AbortSignal.abort(), noCall), /CANCELLED/);
});

test("fails closed on truncated, contradictory, malformed or action-bearing responses", async () => {
  for (const response of [
    result(valid, "MAX_TOKENS"),
    result({ ...valid, speechStatus: "not_detected" }),
    result({ ...valid, executeSop: true }),
    result({ ...valid, transcript: [{ ...valid.transcript[0], endMs: 0 }] }),
    Response.json({ candidates: [] }),
  ]) {
    await assert.rejects(extractKnowledgeRecording(source, bytes, profile, signal, async () => response), /RESPONSE_INVALID/);
  }
  await assert.rejects(extractKnowledgeRecording(source, bytes, profile, signal, async () => new Response("private response", { status: 503 })), /PROVIDER_REJECTED/);
  await assert.rejects(extractKnowledgeRecording(source, bytes, profile, signal, async () => { throw Error("private response"); }), /PROVIDER_UNAVAILABLE/);
});

test("stored recordings use trusted scope and bind to the durable original revision", async () => {
  const { extractStoredKnowledgeRecording } = await import("../apps/server/src/engine/knowledge-recording.ts");
  const identity = { owner: "owner-a", tenantId: "tenant-a" };
  const input = { fileId: source.fileId, sha256: source.sha256 };
  const files = {
    async get(owner: string, id: string) {
      assert.equal(owner, identity.owner);
      assert.equal(id, input.fileId);
      return { id, mimeType: source.mimeType, contentSha256: source.sha256, size: bytes.length };
    },
    async bytes(owner: string, id: string, tenantId: string) {
      assert.deepEqual([owner, id, tenantId], [identity.owner, input.fileId, identity.tenantId]);
      return bytes;
    },
  };
  assert.deepEqual((await extractStoredKnowledgeRecording(files, identity, input, profile, signal, async () => result(valid))).source, source);
  const noCall: typeof fetch = async () => { assert.fail("unexpected network"); };
  await assert.rejects(extractStoredKnowledgeRecording(files, identity, { ...input, owner: "owner-b" }, profile, signal, noCall), /INPUT_INVALID/);
  await assert.rejects(extractStoredKnowledgeRecording(files, identity, { ...input, sha256: "0".repeat(64) }, profile, signal, noCall), /ORIGINAL_MISMATCH/);
  await assert.rejects(extractStoredKnowledgeRecording({ ...files, bytes: async () => Buffer.alloc(bytes.length) }, identity, input, profile, signal, noCall), /HASH_MISMATCH/);
});
