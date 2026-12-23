import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { embed } from "../apps/server/src/engine/embeddings.ts";
import { testConfig } from "./helpers/config.ts";

test("a signed Stripe event enters without a session, once; anything else is refused", async () => {
  const saved = process.env.STRIPE_WEBHOOK_SECRET, secret = process.env.STRIPE_WEBHOOK_SECRET = "whsec_synthetic";
  const dataDir = await mkdtemp(join(tmpdir(), "stripe-")), db = await createStore();
  const server = await createApp(db, testConfig({ dataDir }));
  try {
    const body = JSON.stringify({ id: "evt_1", type: "invoice.paid", data: { object: { customer: "cus_1" } } });
    const send = (at: number, key = secret) => server.app.request("/api/billing/webhook", { method: "POST", body,
      headers: { "Content-Type": "application/json", "stripe-signature": `t=${at},v1=${createHmac("sha256", key).update(`${at}.${body}`).digest("hex")}` } });
    const now = Math.floor(Date.now() / 1000);
    const first = await send(now);
    assert.equal(first.status, 200);
    assert.deepEqual(await first.json(), { ok: true, deduped: false });
    assert.deepEqual(await (await send(now)).json(), { ok: true, deduped: true });
    assert.equal((await send(now, "other")).status, 403);
    assert.equal((await send(now - 600)).status, 401);
    assert.equal((await server.app.request("/api/billing/webhook", { method: "POST", body })).status, 401);
    assert.equal((await server.app.request("/api/billing/invoices?customerId=cus_1")).status, 401, "reading invoices still needs a session");
  } finally {
    await server.agent.stop(); await db.close(); await rm(dataDir, { recursive: true, force: true });
    if (saved === undefined) delete process.env.STRIPE_WEBHOOK_SECRET; else process.env.STRIPE_WEBHOOK_SECRET = saved;
  }
});

test("an old .env naming a retired embeddings model uses its replacement at the stored size", async () => {
  const model = process.env.EMBEDDINGS_LLM_MODEL, real = globalThis.fetch;
  process.env.EMBEDDINGS_LLM_MODEL = "text-embedding-004";
  let url = "", body: { outputDimensionality?: number } = {};
  globalThis.fetch = (async (input: unknown, init?: RequestInit) => { url = String(input); body = JSON.parse(String(init?.body)); return Response.json({ embedding: { values: [1] } }); }) as typeof fetch;
  try {
    assert.deepEqual(await embed("hola", "synthetic"), [1]);
    assert.match(url, /models\/gemini-embedding-001:embedContent/);
    assert.equal(body.outputDimensionality, 768);
  } finally { globalThis.fetch = real; if (model === undefined) delete process.env.EMBEDDINGS_LLM_MODEL; else process.env.EMBEDDINGS_LLM_MODEL = model; }
});
