import assert from "node:assert/strict";
import { test } from "node:test";
import { GoogleClient } from "../../packages/integrations/src/google.ts";

test("Google Drive HTTP cancellation propagates from the execution signal", async()=>{
  const controller=new AbortController();
  let started!:()=>void;
  const dispatch=new Promise<void>(resolve=>{started=resolve;});
  let observed:AbortSignal|undefined;
  const fetcher:typeof fetch=async (_input,init)=>{
    observed=init?.signal??undefined;
    started();
    return new Promise<Response>((_resolve,reject)=>{
      if(observed?.aborted)reject(observed.reason);
      else observed?.addEventListener("abort",()=>reject(observed!.reason),{once:true});
    });
  };
  const client=new GoogleClient({getAccessToken:async()=>"fixture",fetch:fetcher,signal:controller.signal});
  const pending=client.listDriveFiles("fixture");
  await dispatch;
  const result=assert.rejects(pending);
  controller.abort();
  assert.equal(observed?.aborted,true);
  await result;
});

test("cancelled Google client never obtains token or dispatches",async()=>{
  const controller=new AbortController();
  controller.abort();
  let calls=0;
  const client=new GoogleClient({signal:controller.signal,getAccessToken:async()=>{calls++;return "fixture";},
    fetch:async()=>{calls++;throw Error("unexpected dispatch");}});
  await assert.rejects(client.listDriveFiles("fixture"));
  assert.equal(calls,0);
});
