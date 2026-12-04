import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readControls, writeControls, defaultControls, sprintSchema, nextSprintAction } from "../control.ts";
test("bridge policy persists and rejects malformed policy",async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-control-"));
 try{
  assert.deepEqual(await readControls(root),defaultControls);
  const policy={engineRuns:false,terminal:false,sprints:true};
  await writeControls(root,policy);
  assert.deepEqual(await readControls(root),policy);
  await assert.rejects(writeControls(root,{...policy,fly:true}));
  await writeFile(join(root,"controls.json"),"invalid");
  await assert.rejects(readControls(root));
 }finally{await rm(root,{recursive:true,force:true});}
});
test("sprint requires explicit continuation and bounded duration and turns",()=>{
 assert.equal(sprintSchema.safeParse({minutes:20,maxTurns:4,continuation:"Next patch"}).success,true);
 for(const bad of [{minutes:10,maxTurns:4,continuation:"Next"},{minutes:90,maxTurns:13,continuation:"Next"},{minutes:90,maxTurns:4,continuation:" "}])assert.equal(sprintSchema.safeParse(bad).success,false);
});
test("sprint decisions never continue past deadline, cancellation, failure or turn cap",()=>{
 const base={deadline:100,now:20,turn:1,maxTurns:4,exit:0,cancelled:false,enabled:true};
 assert.equal(nextSprintAction(base),"continue");
 assert.equal(nextSprintAction({...base,now:100}),"expired");
 assert.equal(nextSprintAction({...base,cancelled:true}),"cancelled");
 assert.equal(nextSprintAction({...base,enabled:false}),"cancelled");
 assert.equal(nextSprintAction({...base,exit:1}),"failed");
 assert.equal(nextSprintAction({...base,exit:null}),"failed");
 assert.equal(nextSprintAction({...base,turn:4}),"turn_limit");
});
