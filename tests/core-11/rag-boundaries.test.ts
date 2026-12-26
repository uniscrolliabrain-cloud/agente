import { test } from "node:test";
import assert from "node:assert/strict";
import { chunkText, RagService } from "../../apps/server/src/engine/rag.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import type { Store } from "../../apps/server/src/db.ts";

test("chunking rejects invalid overlap before processing even short text", () => {
  assert.throws(() => chunkText("short", 100, 100), /RAG_CHUNK_CONFIG_INVALID/);
  assert.throws(() => chunkText("short", 100, -1), /RAG_CHUNK_CONFIG_INVALID/);
  assert.throws(() => chunkText("short", 0, 0), /RAG_CHUNK_CONFIG_INVALID/);
  assert.ok(chunkText("a".repeat(300), 100, 20).every(c => c.length <= 100));
});

test("RAG rejects invalid limits before provider or storage access", async () => {
  const rag = new RagService({} as Store);
  for (const limit of [-1, 0, 1.5, Infinity, NaN]) {
    await assert.rejects(() => rag.searchReport("alice", "query", limit), /RAG_SEARCH_LIMIT_INVALID/);
  }
});

test("vector SQL uses the same scoped owner and applies source before LIMIT", async () => {
  let checked = false;
  const store = { pgvectorReady: true, transaction: async (work: () => Promise<unknown>) => work(), rawQuery: async (sql: string, params: unknown[] = []) => {
    if (sql.startsWith("SET LOCAL")) return [];
    assert.equal(params[0], "A:alice");
    assert.deepEqual(params[2], ["doc"]);
    assert.match(sql, /sourceId'=ANY\(\$3\)[\s\S]*LIMIT \$2/);
    checked = true;
    return [];
  }} as unknown as Store;
  const db = new TenantScopedStore(store, async () => "A");
  const rag = new RagService(db);
  const dimensions = Number(process.env.RAG_VECTOR_DIMENSIONS ?? "768") || 768;
  const vec = Array.from({length: dimensions}, (_, i) => i === 0 ? 1 : 0);
  // Exercise the SQL branch independently of extension discovery and provider.
  const result = await runInTenantScope({tenantId:"A",actorId:"alice"}, () =>
    (rag as unknown as {candidates(owner:string,vector:number[],words:string[],limit:number,options:{sourceIds:string[]}):Promise<unknown>})
      .candidates("alice", vec, ["precio"], 5, {sourceIds:["doc"]}));
  assert.equal(checked, true);
  assert.deepEqual(result, []);
});
