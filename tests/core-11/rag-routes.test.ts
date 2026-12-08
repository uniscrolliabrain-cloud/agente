import { test } from "node:test";
import assert from "node:assert/strict";
import { Hono } from "hono";
import { ragRoutes } from "../../apps/server/src/rag-routes.ts";

test("search rejects invalid limits without calling retrieval", async () => {
  let calls = 0;
  const rag = {searchReport:async()=>{calls++;return {hits:[]};}};
  const limiter = {takeForTenant:()=>({allowed:true})};
  const app = new Hono<{Variables:{owner:string}}>();
  app.use("*",async(c,next)=>{c.set("owner","alice");await next();});
  app.onError((_e,c)=>c.json({error:"invalid"},400));
  app.route("/",ragRoutes(rag as never,{} as never,{} as never,limiter as never));
  for (const limit of ["-1","0","1.5","21","Infinity","foo"]) {
    assert.equal((await app.request("/search?q=contract&limit="+limit)).status,400);
  }
  assert.equal(calls,0);
  assert.equal((await app.request("/search?q=contract")).status,200);
  assert.equal(calls,1);
});

test("reingest does not decode PDF bytes as text",async()=>{
  let ingested = 0, bytesRead = 0;
  const app = new Hono<{Variables:{owner:string}}>();
  app.use("*",async(c,next)=>{c.set("owner","alice");await next();});
  app.onError((_e,c)=>c.json({error:"invalid"},422));
  app.route("/",ragRoutes({ingestText:async()=>{ingested++;}} as never,
    {get:async()=>({name:"contract.pdf",mimeType:"application/pdf"})} as never,
    {bytes:async()=>{bytesRead++;return new TextEncoder().encode("%PDF-1.7");}} as never,{} as never));
  assert.equal((await app.request("/reingest/file",{method:"POST"})).status,422);
  assert.equal(bytesRead,0);
  assert.equal(ingested,0);
});
