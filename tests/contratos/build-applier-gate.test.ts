import test from "node:test";
import assert from "node:assert/strict";
import { BuildApplier, previewBuildArtifact } from "../../apps/server/src/engine/build-applier.ts";
test("review-only and cross-tenant artifacts cannot write",async()=>{
 for(const artifact of [{tenantId:"alpha",status:"ready_for_review"},{tenantId:"beta",status:"approved"}]){
  let writes=0;
  const db={get:async()=>({id:"build",kind:"schema",payload:{id:"default"},...artifact}),put:async()=>{writes++;}};
  await assert.rejects(()=>new BuildApplier(db as never).apply("alpha","build","human"));
  assert.equal(writes,0);
 }
});

test("approved status alone never authorizes publication",async()=>{
 let writes=0;
 const db={get:async()=>({id:"build",tenantId:"alpha",owner:"human",kind:"schema",status:"approved",payload:{id:"default",tenantId:"alpha",entities:[]}}),put:async()=>{writes++;}};
 await assert.rejects(()=>new BuildApplier(db as never).apply("alpha","build","human"),/BUILD_REVIEW_REQUIRED/);
 assert.equal(writes,0);
});

test("preview binds exact artifact bytes and rejects foreign view sources",()=>{
 const build={id:"build",tenantId:"alpha",owner:"human",kind:"view" as const,status:"approved" as const,createdAt:"2026-12-12T00:00:00Z",updatedAt:"2026-12-12T00:00:00Z",payload:{id:"view",kind:"table",title:"View",dataSource:[{kind:"business-graph",query:"lead",tenantId:"alpha"}]}};
 const a=previewBuildArtifact(build,"alpha");
 assert.equal(a.authority,"none");assert.equal(a.installable,false);
 assert.equal(a.digest,previewBuildArtifact(structuredClone(build),"alpha").digest);
 assert.notEqual(a.digest,previewBuildArtifact({...build,payload:{...build.payload,title:"Changed"}},"alpha").digest);
 assert.throws(()=>previewBuildArtifact({...build,payload:{...build.payload,dataSource:[{kind:"business-graph",query:"lead",tenantId:"beta"}]}},"alpha"),/BUILD_VIEW_SCOPE_MISMATCH/);
 assert.throws(()=>previewBuildArtifact(build,"beta"),/BUILD_SCOPE_MISMATCH/);
 assert.throws(()=>previewBuildArtifact({...build,kind:"role",payload:{id:"role"}},"alpha"));
});
