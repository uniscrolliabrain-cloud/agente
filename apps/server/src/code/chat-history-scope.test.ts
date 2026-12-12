import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, copyFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { saveChatTurn, findChatReceipt, chatTurns } from "./chat-history.ts";
test("foreign transcript cannot be replayed as a local accepted receipt", async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-receipt-scope-"));
 try{
  const id=randomUUID();
  await saveChatTurn(root,{sessionId:"alpha",text:"hello",engine:"pi",checkout:"agente",provider:"openrouter",model:"m"},{id,digest:"digest"});
  assert.equal((await findChatReceipt(root,"alpha",id))?.turn.sessionId,"alpha");
  await mkdir(join(root,"chat","beta"),{recursive:true});
  await copyFile(join(root,"chat","alpha",id+".json"),join(root,"chat","beta",id+".json"));
  await assert.rejects(()=>findChatReceipt(root,"beta",id),/CODE_TURN_SCOPE_MISMATCH/);
  await assert.rejects(()=>chatTurns(root,"beta"),/CODE_TURN_SCOPE_MISMATCH/);
  await assert.rejects(()=>findChatReceipt(root,"../alpha",id),/INVALID_CODE_RECEIPT_ID/);
 }finally{await rm(root,{recursive:true,force:true});}
});
