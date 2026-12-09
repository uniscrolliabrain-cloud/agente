import {test} from "node:test";
import assert from "node:assert/strict";
import {validateJourney,mergeJourney,type Journey} from "../src/workspaces/observability-v1/observability-read-model.ts";
const p={sequence:"1",eventId:"e",at:"2026-12-09T00:00:00Z",jobId:"j",state:"completed" as const,receiptId:"r"};
const page:Journey={schemaVersion:"2.0",phases:[p],nextCursor:"1",hasMore:false,authority:"none"};
test("cursor must advance and match last event",()=>{assert.equal(validateJourney(page,"0").nextCursor,"1");assert.throws(()=>validateJourney(page,"1"));assert.throws(()=>validateJourney({...page,nextCursor:"2"},"0"));});
test("empty page is not an error and replay deduplicates",()=>{assert.equal(validateJourney({...page,phases:[],nextCursor:"0"},"0").phases.length,0);assert.equal(mergeJourney([p],page).length,1);assert.throws(()=>mergeJourney([{...p,state:"failed"}],page));});
