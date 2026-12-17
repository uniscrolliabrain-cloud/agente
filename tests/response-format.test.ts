import { test } from "node:test";
import assert from "node:assert/strict";
import { formatResponseRange } from "../apps/web/src/components/chat/response-format.ts";

test("inline formatting preserves the surrounding response",()=>{
  assert.deepEqual(formatResponseRange("Hola mundo",5,10,"bold"),{content:"Hola **mundo**",start:7,end:12});
});
test("line formatting does not include the next unselected line",()=>{
  assert.equal(formatResponseRange("uno\ndos\ntres",0,4,"bullet")?.content,"- uno\ndos\ntres");
});
test("leading newline is preserved",()=>{
  assert.equal(formatResponseRange("\nuno",0,4,"quote")?.content,"\n> uno");
});
test("invalid ranges and unsupported multiline inline formatting are rejected",()=>{
  assert.throws(()=>formatResponseRange("abc",-1,2,"bold"));
  assert.equal(formatResponseRange("a\nb",0,3,"italic"),null);
});
