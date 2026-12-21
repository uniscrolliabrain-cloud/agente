import test from "node:test";
import assert from "node:assert/strict";
import {groupMessages,searchConversations,selectedConversation,partitionDrafts} from "../src/product/communications/inbox.ts";
import type {WhatsAppInboxMessage,WhatsAppDraft} from "../src/api/whatsapp.ts";
const a:WhatsAppInboxMessage={id:"a",from:"+341",text:"Información",receivedAt:"2026-12-16T01:00:00Z",provider:"meta",accountId:"agntia-wa",status:"received",canReply:true};
const b={...a,id:"b",receivedAt:"2026-12-16T02:00:00Z"};
test("grouping preserves chronological messages, deduplicates and never mutates input",()=>{
 const rows=[b,a,a];const groups=groupMessages(rows);
 assert.deepEqual(groups[0]?.items,[a,b]);assert.equal(groups[0]?.identity,"sender-provider-only");assert.deepEqual(rows,[b,a,a]);
});
test("messages without receiving account are never merged with others",()=>{
 const legacy={...a,accountId:undefined},other={...b,accountId:undefined};
 assert.equal(groupMessages([legacy,other]).length,2);
});
test("same sender on different providers remains separate",()=>{
 assert.equal(groupMessages([a,{...b,provider:"evolution"}]).length,2);
});
test("search is accent insensitive and selection never falls back to another contact",()=>{
 const groups=groupMessages([a]);assert.equal(searchConversations(groups,"informacion").length,1);assert.equal(selectedConversation(groups,"missing"),undefined);
});
test("only explicit inbound reference links drafts; recipient alone never links",()=>{
 const d:WhatsAppDraft={id:"d",to:a.from,text:"Respuesta",status:"awaiting_review",revision:"1",needsReprepare:false,requiresReconciliation:false};
 const result=partitionDrafts([d,{...d,id:"linked",inboxId:a.id},{...d,id:"other",inboxId:"other"}],groupMessages([a])[0]);
 assert.deepEqual(result.linked.map(x=>x.id),["linked"]);assert.deepEqual(result.other.map(x=>x.id),["d","other"]);
});
