import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { stageCodeAttachment, inspectCodeAttachment, inspectCodeAttachments } from "./attachment-store.ts";

test("staging verifies scope, integrity, replay and collection uniqueness", async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-attachment-"));
 try {
  const run=randomUUID(), id=randomUUID(), session="session-a";
  const bytes=Buffer.from("source code");
  const sha=createHash("sha256").update(bytes).digest("hex");
  await assert.rejects(stageCodeAttachment(root,"../escape",run,id,sha,bytes));
  await assert.rejects(stageCodeAttachment(root,session,run,id,"0".repeat(64),bytes));
  const first=await stageCodeAttachment(root,session,run,id,sha,bytes);
  const replay=await stageCodeAttachment(root,session,run,id,sha,bytes);
  assert.deepEqual(first,replay);
  assert.equal((await inspectCodeAttachment(root,session,run,id)).sha256,sha);
  await assert.rejects(inspectCodeAttachment(root,"session-b",run,id));
  await assert.rejects(inspectCodeAttachments(root,session,run,[{id,sha256:sha},{id,sha256:sha}]));
  const other=Buffer.from("different");
  const otherSha=createHash("sha256").update(other).digest("hex");
  await assert.rejects(stageCodeAttachment(root,session,run,id,otherSha,other));
  await writeFile(first.path,other);
  await assert.rejects(inspectCodeAttachments(root,session,run,[{id,sha256:sha}]));
 } finally {await rm(root,{recursive:true,force:true});}
});
