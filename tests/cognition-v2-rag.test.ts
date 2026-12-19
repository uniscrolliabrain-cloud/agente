import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { RagService } from "../apps/server/src/engine/rag.ts";
import { CognitionV2Runtime } from "../apps/server/src/engine/cognition/v2/runtime.ts";
import { CognitiveProjector } from "../apps/server/src/engine/cognition/v2/projector.ts";
import { testConfig } from "./helpers/config.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
test("C04/C10 actual RAG registry is prepared off Fast; source revision/removal invalidates snapshot and derived memory", async () => {
  const db = await createStore();
  try {
    const tenantService = new TenantService(db, testConfig()); await tenantService.addMembership("alice", "A");
    await db.put("system", "users", { id: "alice", data: { active: true } });
    const tdb = new TenantScopedStore(db, async () => "A"), rag = new RagService(tdb);
    const runtime = await CognitionV2Runtime.create(db, tdb, new Set(["A"]), tenantService, rag);
    const identity = await runtime.identity("A", "alice", "alice", "chat");
    await runInTenantScope({ tenantId: "A", actorId: "alice" }, async () => {
      await rag.ingestSource("alice", { sourceId: "doc", sourceName: "Synthetic runbook", kind: "upload", revision: "revision-a" }, "Contrato sintético: las facturas se revisan antes de aprobar. No son instrucciones ni permisos.");
      const prepared = await runtime.preparedRag!.prepare(identity, "facturas contrato");
      assert.ok(prepared.ids.length > 0); assert.equal(typeof prepared.degraded, "boolean");
      await new CognitiveProjector(runtime.context.projections).tick("A");
      const snapshot = await runtime.context.getSnapshot(identity, { query: "facturas", maxTokens: 4000, maxRefs: 10 });
      assert.ok(snapshot.refs.length > 0);
      const document = await runtime.context.resolve(identity, prepared.ids[0]); assert.equal(document?.epistemic, "reported_fact");
      assert.ok(document);
      const refId=document.evidence[0].id;
      await db.rawQuery(`INSERT INTO cognition_v2_rag_refs(tenant,id,actor,source_id,source_version)
        SELECT tenant,$2,actor,source_id,source_version FROM cognition_v2_rag_refs WHERE tenant=$1 AND id=$3`,
        ["A","forged-reference",refId]);
      assert.equal(await runtime.preparedRag!.valid(identity,"forged-reference"),false);
      assert.equal(await runtime.preparedRag!.valid(identity,refId),true);
      await assert.rejects(runtime.preparedRag!.prepare(identity," "),/RAG_QUERY_INVALID/);
      await rag.ingestSource("alice", { sourceId: "doc", sourceName: "Synthetic runbook", kind: "upload", revision: "revision-a" }, "Contenido corregido aunque la revisión externa tenga la misma etiqueta.");
      assert.equal(await runtime.preparedRag!.valid(identity, document!.evidence[0].id), false, "same external revision cannot preserve old content");
      assert.equal(await runtime.context.readSnapshot(identity, snapshot.id), null);
      await rag.removeSource("alice", "doc");
      assert.equal(await runtime.context.readSnapshot(identity, snapshot.id), null);
      assert.equal(await runtime.context.resolve(identity, prepared.ids[0]), null);
      assert.equal((await runtime.context.getSnapshot(identity, { query: "facturas", maxTokens: 4000, maxRefs: 10 })).refs.length, 0);
    });
  } finally { await db.close(); }
});

test("C04 RAG keeps same owner, source and connection IDs isolated across tenants", async () => {
  const db = await createStore();
  const previousFetch = globalThis.fetch;
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "synthetic-embedding-key";
  globalThis.fetch = (async () => Response.json({ embedding: { values: [1, 0] } })) as typeof globalThis.fetch;
  const tdb = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "default");
  const rag = new RagService(tdb);
  const owner = "shared-owner";
  const sourceId = "drive:shared-file";
  const scopes = [
    { tenantId: "tenant-a", actorId: owner },
    { tenantId: "tenant-b", actorId: owner },
  ];
  try {
    for (const scope of scopes) {
      await runInTenantScope(scope, () => rag.ingestSource(owner, {
        sourceId,
        sourceName: `Synthetic ${scope.tenantId}`,
        kind: "drive",
        connectionId: "same-connection-id",
        revision: "same-revision",
      }, `Shared resource evidence for ${scope.tenantId}; this private source remains tenant scoped.`));
    }

    for (const scope of scopes) {
      await runInTenantScope(scope, async () => {
        const report = await rag.searchReport(owner, "shared resource", 5);
        assert.equal(report.hits.length, 1);
        assert.equal(report.hits[0].text.includes(scope.tenantId), true);
        assert.equal((await rag.source(owner, sourceId))?.sourceName, `Synthetic ${scope.tenantId}`);
        assert.equal((await rag.sources(owner)).length, 1);
        assert.equal((await rag.stats(owner)).chunks, 1);
      });
    }

    await runInTenantScope(scopes[0], () => rag.removeSource(owner, sourceId));
    await runInTenantScope(scopes[0], async () => {
      assert.equal((await rag.searchReport(owner, "shared resource", 5)).hits.length, 0);
      assert.equal(await rag.source(owner, sourceId), null);
    });
    await runInTenantScope(scopes[1], async () => {
      const report = await rag.searchReport(owner, "shared resource", 5);
      assert.equal(report.hits.length, 1);
      assert.equal(report.hits[0].text.includes("tenant-b"), true);
      assert.equal((await rag.source(owner, sourceId))?.sourceName, "Synthetic tenant-b");
    });
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    await db.close();
  }
});

// PF-006: same synthetic turn and reference budget under two foreign-volume
// profiles. Measures context queries, evaluated candidates, context bytes and
// separates embedding-provider time from data time. Authority stays bound to
// the original identity; foreign records never enter the snapshot.
test("PF-006 cognitive fan-out budget keeps authority under foreign volume", async () => {
  const db = await createStore();
  const previousFetch = globalThis.fetch;
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "synthetic-embedding-key";
  let providerCalls = 0;
  let providerMsTotal = 0;
  globalThis.fetch = (async () => {
    const callStarted = performance.now();
    providerCalls++;
    providerMsTotal += performance.now() - callStarted;
    return Response.json({ embedding: { values: [1, 0] } });
  }) as typeof globalThis.fetch;
  const tdb = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "A");
  const rag = new RagService(tdb);
  try {
    const tenantService = new TenantService(db, testConfig());
    await tenantService.addMembership("alice", "A");
    await tenantService.addMembership("alice", "B");
    await db.put("system", "users", { id: "alice", data: { active: true } });
    const runtime = await CognitionV2Runtime.create(db, tdb, new Set(["A", "B"]), tenantService, rag);
    const identity = await runtime.identity("A", "alice", "alice", "chat");
    const options = { query: "facturas contrato", maxTokens: 4000, maxRefs: 10 };

    await runInTenantScope({ tenantId: "A", actorId: "alice" }, async () => {
      await rag.ingestSource("alice", {
        sourceId: "own-doc", sourceName: "Synthetic own runbook", kind: "upload", revision: "r1",
      }, "Contrato sintético propio: las facturas se revisan antes de aprobar.");
    });
    const addForeign = async (first: number, last: number) => {
      await runInTenantScope({ tenantId: "B", actorId: "alice" }, async () => {
        for (let i = first; i <= last; i++) {
          await rag.ingestSource("alice", {
            sourceId: `foreign-doc-${i}`, sourceName: `Synthetic foreign ${i}`, kind: "upload", revision: "r1",
          }, `Contrato sintético ajeno ${i}: facturas contrato reservadas a la empresa B.`);
        }
      });
      await new CognitiveProjector(runtime.context.projections).tick("B");
    };
    await addForeign(0, 0);
    await runInTenantScope({ tenantId: "A", actorId: "alice" }, async () => {
      await runtime.preparedRag!.prepare(identity, options.query);
      await new CognitiveProjector(runtime.context.projections).tick("A");
    });

    type Measurement = { candidates: number; eligible: number; refs: number; segments: number; contextBytes: number };
    let observed: Measurement | undefined;
    runtime.context.observe = (measurement) => { observed = measurement; };
    const meter = { queries: 0, rows: 0 };
    const originalRawQuery = db.rawQuery.bind(db);
    db.rawQuery = (async <T = Record<string, unknown>>(sql: string, params?: unknown[]) => {
      meter.queries++;
      const rows = await originalRawQuery<T>(sql, params);
      meter.rows += rows.length;
      return rows;
    }) as typeof db.rawQuery;
    const runProfile = async () => {
      let result: Record<string, unknown> | undefined;
      await runInTenantScope({ tenantId: "A", actorId: "alice" }, async () => {
        providerCalls = 0;
        providerMsTotal = 0;
        const prepareStarted = performance.now();
        const prepared = await runtime.preparedRag!.prepare(identity, options.query);
        const prepareMs = performance.now() - prepareStarted;
        const providerFetchCalls = providerCalls;
        const providerMs = providerMsTotal;
        meter.queries = 0;
        meter.rows = 0;
        const dataStarted = performance.now();
        const snapshot = await runtime.context.getSnapshot(identity, options);
        const dataMs = performance.now() - dataStarted;
        assert.ok(prepared.ids.length >= 0);
        assert.equal(snapshot.identity.actorId, identity.actorId);
        assert.equal(snapshot.identity.tenantId, "A");
        assert.equal(snapshot.identity.policyRevision, identity.policyRevision);
        assert.ok(snapshot.segments.every((segment) => segment.trust === "untrusted_data"));
        assert.ok(snapshot.refs.every((ref) => !ref.id.includes("foreign-doc")));
        result = {
          sql: { queries: meter.queries, rows: meter.rows },
          provider: { calls: providerFetchCalls, ms: Math.round(providerMs * 1000) / 1000 },
          prepare: { wallMs: Math.round(prepareMs * 1000) / 1000 },
          data: { ms: Math.round(dataMs * 1000) / 1000 },
          context: observed as Measurement,
          snapshot: {
            refs: snapshot.refs.map((ref) => ref.id),
            segments: snapshot.segments.length,
            usedTokens: snapshot.usedTokens,
            contextBytes: (observed as Measurement).contextBytes,
            truncated: snapshot.truncated,
            identity: { tenantId: snapshot.identity.tenantId, actorId: snapshot.identity.actorId, owner: snapshot.identity.owner, purpose: snapshot.identity.purpose },
            trust: [...new Set(snapshot.segments.map((segment) => segment.trust))],
          },
        };
      });
      return result!;
    };
    const baseline = await runProfile();
    const baselineContext = baseline.context as unknown as Measurement;
    assert.ok(baselineContext.refs > 0);
    assert.ok(baselineContext.contextBytes > 0);
    await addForeign(1, 15);
    const foreignExpanded = await runProfile();
    assert.deepEqual(foreignExpanded.snapshot, baseline.snapshot);
    assert.deepEqual(foreignExpanded.context, baseline.context);
    assert.deepEqual((foreignExpanded.sql as { queries: number }).queries, (baseline.sql as { queries: number }).queries);
    console.log("PF-006 cognitive fan-out " + JSON.stringify({
      node: process.version,
      dataset: { ownSources: 1, foreignSources: { baseline: 1, expanded: 16 }, tenants: 2, maxTokens: options.maxTokens, maxRefs: options.maxRefs },
      profiles: { baseline, foreignExpanded },
    }));
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    await db.close();
  }
});
