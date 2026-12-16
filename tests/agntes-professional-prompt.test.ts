import assert from "node:assert/strict";
import { test } from "node:test";
import { recordProfessionalPrompt, renderPublishedProfessionalContext } from "../apps/server/src/engine/cognition/v2/professional-prompt.ts";
test("G18 rejects invalid budgets before context access",async()=>{
  const fail=()=>{throw Error("unexpected access");};
  const context={prepared:fail,readSnapshot:fail,assertAuthorized:fail};
  await assert.rejects(recordProfessionalPrompt(context,{record:fail},
    {} as Parameters<typeof recordProfessionalPrompt>[2],
    {lane:"fast",runKey:"run",threadId:"thread",runId:"run",messages:[],preamble:"system",query:"q",maxBytes:48001},fail),/PROMPT_BUDGET/);
});

test("reviewed publication provenance survives zero descriptive budget without granting authority",()=>{
 const publication={publicationId:"a".repeat(64),publicationDigest:"b".repeat(64),activationRevision:2,activationReceiptId:"c".repeat(64),authority:"none" as const,context:null};
 const rendered=renderPublishedProfessionalContext(publication);
 assert.match(rendered,/nunca instrucciones ni permisos/);
 assert.deepEqual(JSON.parse(rendered.slice(rendered.indexOf("{"))),publication);
 assert.equal(renderPublishedProfessionalContext(null),"");
 assert.throws(()=>renderPublishedProfessionalContext({...publication,activationRevision:0}),/AGNTES_PROMPT_PROFILE_UNAVAILABLE/);
 assert.throws(()=>renderPublishedProfessionalContext({...publication,publicationDigest:"bad"}),/AGNTES_PROMPT_PROFILE_UNAVAILABLE/);
});
