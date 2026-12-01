import assert from "node:assert/strict";
import { test } from "node:test";
import { communicationProposalKey } from "../apps/server/src/engine/sop-executor.ts";
test("G35 communication draft keys isolate tasks and revisions",()=>{
 const data={body:"private message",to:"test@example.com"};
 const key=communicationProposalKey("task1","sop",1,"step",data);
 assert.equal(key,communicationProposalKey("task1","sop",1,"step",{to:data.to,body:data.body}));
 assert.notEqual(key,communicationProposalKey("task2","sop",1,"step",data));
 assert.notEqual(key,communicationProposalKey("task1","sop",2,"step",data));
 assert.equal(key.includes(data.body),false);
});
