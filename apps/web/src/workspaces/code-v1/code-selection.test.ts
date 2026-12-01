import {test} from "node:test";
import assert from "node:assert/strict";
import {changeCodeSelection,acceptsCodeResponse,type CodeSelection} from "./code-selection.ts";
const initial:CodeSelection={generation:1,scope:{tenantId:"a",projectId:"p",repositoryId:"123",revision:"a".repeat(40),sessionId:"s"}};
test("tenant switch invalidates old revision and session",()=>{
 const next=changeCodeSelection(initial,{...initial.scope,tenantId:"b"});
 assert.equal(next.scope.revision,null);assert.equal(next.scope.sessionId,null);assert.equal(acceptsCodeResponse(next,initial),false);
});
test("revision switch invalidates session",()=>{
 const next=changeCodeSelection(initial,{...initial.scope,revision:"b".repeat(40)});
 assert.equal(next.scope.sessionId,null);assert.equal(acceptsCodeResponse(next,initial),false);
});
test("same immutable identity preserves selection",()=>assert.equal(changeCodeSelection(initial,{...initial.scope}),initial));
