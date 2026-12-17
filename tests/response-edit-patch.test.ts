import { test } from "node:test";
import assert from "node:assert/strict";
import { projectResponseEdit, responseDigest } from "../apps/server/src/engine/response-edit-patch.ts";
import { appendResponseRevision } from "../apps/server/src/engine/response-revisions.ts";

const snapshot = {threadId:"thread",messageId:"message",revisionId:null,content:"Hola mundo"};
const proposal = {threadId:"thread",messageId:"message",baseRevisionId:null,baseDigest:responseDigest(snapshot.content),authority:"none",patches:[{start:5,end:10,expected:"mundo",replacement:"Alfonso"}]};

test("selective patch preserves surrounding text",()=>{
  assert.equal(projectResponseEdit(snapshot,proposal),"Hola Alfonso");
});
test("rejects stale revision, wrong message, digest and authority",()=>{
  for(const changed of [{baseRevisionId:"old"},{messageId:"other"},{baseDigest:"0".repeat(64)},{authority:"allow"}])
    assert.throws(()=>projectResponseEdit(snapshot,{...proposal,...changed}));
});
test("rejects mismatched range and overlapping patches",()=>{
  assert.throws(()=>projectResponseEdit(snapshot,{...proposal,patches:[{...proposal.patches[0],expected:"wrong"}]}));
  assert.throws(()=>projectResponseEdit(snapshot,{...proposal,patches:[...proposal.patches,...proposal.patches]}));
});
test("rejects splitting a Unicode surrogate pair",()=>{
  const source={...snapshot,content:"A😀B"};
  assert.throws(()=>projectResponseEdit(source,{...proposal,baseDigest:responseDigest(source.content),patches:[{start:1,end:2,expected:source.content.slice(1,2),replacement:"X"}]}));
});
test("original remains immutable; retry does not append another revision",()=>{
  const original={id:"message",content:"Hola mundo"};
  const rev={id:"r1",actorId:"owner",createdAt:"2026-12-17T00:00:00Z",content:"Hola Alfonso"};
  const series=appendResponseRevision(undefined,original,original.content,rev);
  assert.equal(series.originalContent,original.content);
  assert.deepEqual(appendResponseRevision(series,original,original.content,rev),series);
  assert.throws(()=>appendResponseRevision(series,original,original.content,{...rev,id:"r2",content:"Otro texto"}));
  assert.throws(()=>appendResponseRevision(series,original,rev.content,{...rev,content:"Manipulado"}));
});
