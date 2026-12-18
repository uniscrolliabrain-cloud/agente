import assert from "node:assert/strict";
import { test } from "node:test";
import { PreparedRagContext, matchesProfessionalRagPin, preparedRagSourceVersion } from "../apps/server/src/engine/cognition/v2/rag.ts";
import type { RagSourceRecord } from "../apps/server/src/engine/rag.ts";
test("G16 pins exact indexed source version",()=>{
  const source: RagSourceRecord={id:"doc",sourceId:"doc",sourceName:"Manual",kind:"upload",revision:"1",status:"indexed",chunks:1,embedded:1,attempts:1,indexedAt:"2026-12-01T00:00:00Z",updatedAt:"2026-12-01T00:00:00Z"};
  const pins=[{sourceId:source.id,sourceVersion:preparedRagSourceVersion(source)}];
  assert.equal(matchesProfessionalRagPin(source,pins),true);
  assert.equal(matchesProfessionalRagPin({...source,revision:"2"},pins),false);
  assert.equal(matchesProfessionalRagPin({...source,status:"failed"},pins),false);
  assert.equal(matchesProfessionalRagPin(source,[]),false);
});

test("G16 professional preparation denies missing or changed publication before retrieval",async()=>{
  const {createStore}=await import("../apps/server/src/db.ts");
  const {installCognitionV2,CognitiveProjectionStore,DurableEventSink}=await import("../apps/server/src/engine/cognition/v2/storage.ts");
  const {ContextServingFacade}=await import("../apps/server/src/engine/cognition/v2/context.ts");
  const db=await createStore();
  try{
    await installCognitionV2(db);
    const context=new ContextServingFacade(new CognitiveProjectionStore(db),{authorize:async()=>true});
    const sink=new DurableEventSink(db,db,new Set(["A"]));
    let searches=0;
    const source:RagSourceRecord={id:"doc",sourceId:"doc",sourceName:"Manual",kind:"upload",revision:"1",status:"indexed",chunks:1,embedded:1,attempts:1,indexedAt:"2026-12-01T00:00:00Z",updatedAt:"2026-12-01T00:00:00Z"};
    const rag=new PreparedRagContext(context,sink,{
      source:async()=>source,
      searchReport:async(_owner,_query,_limit,options)=>{
        searches++;
        assert.deepEqual(options?.sourceIds,["doc"]);
        return {hits:[],degraded:false,status:"no_match"};
      },
    });
    const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
    const publication={identityId:"agntia-marcos",publicationId:"a".repeat(64),publicationDigest:"b".repeat(64),activationRevision:1,activationReceiptId:"c".repeat(64),
      pins:[{sourceId:"doc",sourceVersion:preparedRagSourceVersion(source)}]};
    await assert.rejects(rag.prepareProfessional(identity,"manual",async()=>null),/RAG_PROFESSIONAL_PUBLICATION_UNAVAILABLE/);
    let reads=0;
    await assert.rejects(rag.prepareProfessional(identity,"manual",async()=>({...publication,activationRevision:++reads})),/RAG_PROFESSIONAL_PUBLICATION_CHANGED/);
    assert.equal(searches,0);
    const empty=await rag.prepareProfessional(identity,"manual",async()=>({...publication,pins:[]}));
    assert.deepEqual(empty.ids,[]);assert.equal(searches,0);
    const result=await rag.prepareProfessional(identity,"manual",async()=>publication);
    assert.equal(searches,1);assert.equal(result.status,"no_match");
    const stale=await rag.prepareProfessional(identity,"manual",async()=>({...publication,pins:[{sourceId:"doc",sourceVersion:"d".repeat(64)}]}));
    assert.equal(stale.excludedStale,1);assert.equal(searches,1);
  }finally{await db.close();}
});

test("professional references cannot be served by a different department or general context", async () => {
  const {createStore}=await import("../apps/server/src/db.ts");
  const {installCognitionV2,CognitiveProjectionStore,DurableEventSink}=await import("../apps/server/src/engine/cognition/v2/storage.ts");
  const {ContextServingFacade}=await import("../apps/server/src/engine/cognition/v2/context.ts");
  const {scopedProfessionalRagReferenceId}=await import("../apps/server/src/engine/cognition/v2/professional-rag-scope.ts");
  const db=await createStore();
  try {
    await installCognitionV2(db);
    const context=new ContextServingFacade(new CognitiveProjectionStore(db),{authorize:async()=>true});
    const sink=new DurableEventSink(db,db,new Set(["A"]));
    const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
    const source:RagSourceRecord={id:"doc",sourceId:"doc",sourceName:"Manual",kind:"upload",revision:"1",status:"indexed",chunks:1,embedded:1,attempts:1,indexedAt:"2026-12-01T00:00:00Z",updatedAt:"2026-12-01T00:00:00Z"};
    const rag=new PreparedRagContext(context,sink,{source:async()=>source,searchReport:async()=>({hits:[],degraded:false,status:"no_match"})});
    const scope={tenantId:"A",actorId:"alice",identityId:"agntia-marcos",publicationId:"a".repeat(64),publicationDigest:"b".repeat(64),activationRevision:1,activationReceiptId:"c".repeat(64)};
    const version=preparedRagSourceVersion(source);
    const id=scopedProfessionalRagReferenceId(scope,source.id,version);
    await db.rawQuery("INSERT INTO cognition_v2_rag_refs(tenant,id,actor,source_id,source_version,professional_scope) VALUES($1,$2,$3,$4,$5,$6::jsonb)",["A",id,"alice",source.id,version,JSON.stringify(scope)]);
    const authorize=async()=>{};
    assert.equal(await rag.valid(identity,id),false);
    assert.equal(await rag.valid(identity,id,{scope:{...scope,identityId:"agntia-laia"},pins:[{sourceId:source.id,sourceVersion:version}],assertAuthorized:authorize}),false);
    const pins=[{sourceId:source.id,sourceVersion:version}];
    assert.equal(await rag.valid(identity,id,{scope,assertAuthorized:authorize}),false);
    assert.equal(await rag.valid(identity,id,{scope,pins:[],assertAuthorized:authorize}),false);
    assert.equal(await rag.valid(identity,id,{scope,pins:[{sourceId:source.id,sourceVersion:"d".repeat(64)}],assertAuthorized:authorize}),false);
    assert.equal(await rag.valid(identity,id,{scope,pins,assertAuthorized:authorize}),true);
    assert.equal(await rag.valid(identity,id,{scope:{...scope,activationRevision:2},pins,assertAuthorized:authorize}),false);
    assert.equal(await rag.valid({...identity,tenantId:"B"},id,{scope,pins,assertAuthorized:authorize}),false);
    await assert.rejects(rag.valid(identity,id,{scope,pins,assertAuthorized:async()=>{throw Error("REVOKED")}}),/REVOKED/);
  } finally { await db.close(); }
});
