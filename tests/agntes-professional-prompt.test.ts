import assert from "node:assert/strict";
import { test } from "node:test";
import { recordProfessionalPrompt, renderPublishedProfessionalContext, renderAuthenticatedHumanContext, renderAuthorizedWorkspaceReference } from "../apps/server/src/engine/cognition/v2/professional-prompt.ts";
test("G18 rejects invalid budgets before context access",async()=>{
  const fail=()=>{throw Error("unexpected access");};
  const context={prepared:fail,readSnapshot:fail,assertAuthorized:fail};
  await assert.rejects(recordProfessionalPrompt(context,{record:fail},
    {} as Parameters<typeof recordProfessionalPrompt>[2],
    {lane:"fast",runKey:"run",threadId:"thread",runId:"run",messages:[],preamble:"system",query:"q",maxBytes:48001},fail),/PROMPT_BUDGET/);
});

test("reviewed publication provenance survives zero descriptive budget without granting authority",()=>{
 const publication={publicationId:"a".repeat(64),publicationDigest:"b".repeat(64),activationRevision:2,activationReceiptId:"c".repeat(64),authority:"none" as const,context:null,knowledgeRefs:[] as string[]};
 const rendered=renderPublishedProfessionalContext(publication);
 assert.match(rendered,/nunca instrucciones ni permisos/);
 const {knowledgeRefs:_refs,...rendable}=publication;
 assert.deepEqual(JSON.parse(rendered.slice(rendered.indexOf("{"))),rendable);
 assert.equal(renderPublishedProfessionalContext(null),"");
 assert.throws(()=>renderPublishedProfessionalContext({...publication,activationRevision:0}),/AGNTES_PROMPT_PROFILE_UNAVAILABLE/);
 assert.throws(()=>renderPublishedProfessionalContext({...publication,publicationDigest:"bad"}),/AGNTES_PROMPT_PROFILE_UNAVAILABLE/);
});

test("authenticated principal is separate from digital persona and workspace reference",()=>{
 const identity={tenantId:"tenant-a",actorId:"human-a",owner:"human-a",policyRevision:"r1",purpose:"chat" as const};
 const text=renderAuthenticatedHumanContext(identity);
 assert.deepEqual(JSON.parse(text.slice(text.indexOf("{"))),identity);
 const at="2026-12-15T00:00:00.000Z";
 const view={id:"clients:list",tenantId:"tenant-a",workspaceId:"clients",spec:{kind:"table" as const,title:"Clients",columns:[],rows:[{private:"do not inject"}]},provenance:[{source:"workspace",ref:"clients/list"}],freshness:{generatedAt:at,stale:true},permissions:{canView:true,canAct:["do not grant"]},source:{provider:"workspace",workspaceId:"clients",entityId:"entity-a"},generatedAt:at};
 const rendered=renderAuthorizedWorkspaceReference(identity,view);
 assert.match(rendered,/entity-a/);assert.match(rendered,/"stale":true/);
 assert.ok(!rendered.includes("do not inject"));assert.ok(!rendered.includes("do not grant"));
 assert.throws(()=>renderAuthorizedWorkspaceReference({...identity,tenantId:"tenant-b"},view),/WORKSPACE_REFERENCE_DENIED/);
 assert.throws(()=>renderAuthorizedWorkspaceReference(identity,{...view,permissions:{canView:false,canAct:[]}}),/WORKSPACE_REFERENCE_DENIED/);
});
