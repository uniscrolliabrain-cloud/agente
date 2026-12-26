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
  const store = { select: async (sql: string, params: unknown[]) => {
    assert.equal(params[0], "A:alice");
    assert.equal(params[4], "doc");
    assert.match(sql, /sourceId[^\n]*\$5/);
    assert.match(sql, /ANY\(\$6::text\[\]\)/);
    assert.match(sql, /EXISTS[\s\S]*indexedAt[\s\S]*LIMIT/);
    checked = true;
    return [];
  }} as unknown as Store;
  const db = new TenantScopedStore(store, async () => "A");
  const rag = new RagService(db);
  const dimensions = Number(process.env.RAG_VECTOR_DIMENSIONS ?? "768") || 768;
  const vec = Array.from({length: dimensions}, (_, i) => i === 0 ? 1 : 0);
  // Exercise the SQL branch independently of extension discovery and provider.
  const result = await runInTenantScope({tenantId:"A",actorId:"alice"}, () =>
    (rag as unknown as {searchVector(owner:string,vector:number[],limit:number,sourceId?:string):Promise<unknown>})
      .searchVector("alice", vec, 5, "doc"));
  assert.equal(checked, true);
  assert.deepEqual(result, []);
});


test("unregistered legacy chunks are never verified citations",async()=>{
 const rag=new RagService({} as Store);
 const cite=(rag as unknown as {citeable(chunk:unknown, registry:Map<string,unknown>):unknown}).citeable;
 assert.deepEqual(cite({sourceId:"legacy"},new Map()),{verified:false});
 assert.equal(cite({sourceId:"drive:revoked"},new Map()),null);
 assert.equal(cite({sourceId:"doc",createdAt:"old"},new Map([["doc",{status:"indexed",indexedAt:"new"}]])),null);
});


test("vector query rejects zero and nonfinite values before SQL",async()=>{
 const rag=new RagService({select:async()=>{throw Error("UNEXPECTED_SQL");}} as unknown as Store);
 const dims=Number(process.env.RAG_VECTOR_DIMENSIONS??"768")||768;
 const call=(rag as unknown as {searchVector(owner:string,vec:number[],limit:number):Promise<unknown>}).searchVector.bind(rag);
 assert.equal(await call("alice",Array(dims).fill(0),5),null);
 assert.equal(await call("alice",Array(dims).fill(Infinity),5),null);
});
