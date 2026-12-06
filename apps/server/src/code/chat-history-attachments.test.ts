import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { saveChatTurn, chatTurns, findChatReceipt } from "./chat-history.ts";

test("attachment history preserves legacy rows and binds metadata to receipts",async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-history-"));
 try {
  const base={sessionId:"session-a",text:"Review",engine:"pi",checkout:"repo",provider:"openrouter",model:"model"} as const;
  const legacy=await saveChatTurn(root,base);
  const attachments=[{id:randomUUID(),metadata:{name:"App.tsx",mimeType:"text/plain",size:123}},{id:randomUUID()}];
  const receipt={id:randomUUID(),digest:"a".repeat(64)};
  await assert.rejects(saveChatTurn(root,{...base,attachments}));
  await assert.rejects(saveChatTurn(root,{...base,attachments:[attachments[0]!,attachments[0]!]},receipt));
  const turn=await saveChatTurn(root,{...base,attachments},receipt);
  assert.deepEqual(turn.attachments,attachments);
  assert.deepEqual(await findChatReceipt(root,base.sessionId,receipt.id),{turn,digest:receipt.digest});
  const rows=await chatTurns(root,base.sessionId);
  assert.equal(rows.length,2);
  assert.deepEqual(rows.find(row=>row.id===legacy.id),legacy);
  assert.deepEqual(rows.find(row=>row.id===receipt.id),turn);
  const raw=JSON.parse(await readFile(join(root,"chat",base.sessionId,receipt.id+".json"),"utf8"));
  assert.equal(raw.attachments,undefined);
  await assert.rejects(saveChatTurn(root,{...base,attachments},{...receipt,digest:"b".repeat(64)}));
  assert.deepEqual(await findChatReceipt(root,base.sessionId,receipt.id),{turn,digest:receipt.digest});
 } finally {await rm(root,{recursive:true,force:true});}
});
