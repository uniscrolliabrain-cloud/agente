import assert from "node:assert/strict";
import {test} from "node:test";
import {mergeJourneyPage,selectedJourney,candidateReference,type JourneyPage} from "../src/workspaces/command-center-editorial/reality-journey-model.ts";
const p:JourneyPage={tenantId:"A",packageVersion:"v",packageCommit:"sha",authority:"none",classification:"untrusted-editorial-content",items:[{id:"a",kind:"candidate",title:"A",sourceIds:[]}],nextCursor:"next"};
test("foreign tenant and version rejected",()=>{assert.throws(()=>mergeJourneyPage([],p,"B","v","sha"));assert.throws(()=>mergeJourneyPage([],p,"A","other","sha"));});
test("selection is pure and page may contain fewer than requested",()=>{const rows=mergeJourneyPage([],p,"A","v","sha");assert.equal(selectedJourney(rows,"a")?.id,"a");assert.equal(selectedJourney(rows,"missing"),undefined);assert.equal(p.nextCursor,"next");assert.equal(mergeJourneyPage(rows,p,"A","v","sha").length,1);});

test("candidate continuity preserves source revision without operational authority",()=>{const scope={tenantId:"A",packageVersion:"v",packageCommit:"sha"};const item=selectedJourney(mergeJourneyPage([],p,"A","v","sha"),"a");assert.deepEqual(candidateReference(item,scope),{...scope,externalKey:"a",classification:"designed-work-not-operational-fact",authority:"none"});assert.equal(candidateReference({...p.items[0],kind:"knowledge"},scope),undefined);assert.equal(candidateReference(undefined,scope),undefined);assert.equal(candidateReference(item,{...scope,packageCommit:""}),undefined);});
