import {test} from "node:test";
import assert from "node:assert/strict";
import {GlobalAttentionWorkspace} from "../../apps/server/src/engine/cognition/v2/attention.ts";
import {digest} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type {ContextServingFacade,ContextSnapshotV2} from "../../apps/server/src/engine/cognition/v2/context.ts";
test("attention retains authorized longitudinal references and fails closed on revocation",async()=>{
 const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
 const snapshot:ContextSnapshotV2={schemaVersion:"2.0",id:"snap",identity,refs:[{id:"longitudinal:one",revision:1,sourceEventId:"human:one",kind:"longitudinal"}],
 segments:[{refId:"longitudinal:one",text:"experiencia",trust:"untrusted_data",tokens:11}],watermark:"1",usedTokens:11,maxTokens:100,
 createdAt:"2026-12-11T12:00:00Z",expiresAt:"2026-12-11T12:01:00Z",digest:"digest",truncated:false,queryDigest:digest("experiencia")};
 let stored:unknown;let revoked=false;let revokeOnInsert=false;
 const context={getSnapshot:async()=>snapshot,readSnapshot:async()=>revoked?null:snapshot,
 assertAuthorized:async()=>{},resolve:async()=>{throw Error("not a card");},
 projections:{db:{rawQuery:async(sql:string,args:unknown[])=>{
 if(sql.startsWith("INSERT")){stored=JSON.parse(String(args[3]));if(revokeOnInsert)revoked=true;return [];}
 return [{data:stored}];
 }}}} as unknown as ContextServingFacade;
 const workspace=new GlobalAttentionWorkspace(context);
 const view=await workspace.select(identity,"experiencia",100);
 assert.equal(view.selected[0].kind,"longitudinal");
 assert.equal(view.selected[0].epistemic,"reported_fact");
 assert.equal(view.selected[0].signals.confidence,0);
 assert.ok(await workspace.read(identity,view.id));
 revoked=true;assert.equal(await workspace.read(identity,view.id),null);
 revoked=false;revokeOnInsert=true;
 await assert.rejects(workspace.select(identity,"experiencia",100),/ATTENTION_SOURCE_CHANGED/);
});
