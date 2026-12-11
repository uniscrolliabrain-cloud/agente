import {test} from "node:test";
import assert from "node:assert/strict";
import {candidateDeltaFromCard} from "../../apps/server/src/engine/cognition/v2/longitudinal/proposal.ts";
test("longitudinal candidate is add-only, scoped and evidence bound",()=>{
 const scope={identity:{tenantId:"A",actorId:"alice",owner:"alice",purpose:"chat" as const,policyRevision:"1"},threadId:"thread"};
 const skill={id:"strategy",version:"1.0.0"};
 const ref={tenantId:"A",kind:"card" as const,id:"card",revision:1};
 const delta=candidateDeltaFromCard(scope,skill,"Hipótesis",[ref],"7");
 assert.equal(delta.expectedRevision,0);assert.equal(delta.proposals[0].op,"add");
 assert.deepEqual(delta.proposals[0].evidence,[ref]);
 assert.throws(()=>candidateDeltaFromCard(scope,skill,"Hipótesis",[{...ref,tenantId:"B"}],"7"),/SCOPE_MISMATCH/);
});
