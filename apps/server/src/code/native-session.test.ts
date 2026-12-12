import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  NativeSessionScanner, readNativeBinding, readSessionNative, resumeArguments,
  withResume, writeNativeBinding,
} from "./native-session.ts";

const opencodeId = "ses_dcbcbbd51ffefpl6krSSpH5Ex8";
const piId = "01a23434-4b91-73c3-9b4c-06144a6d1d77";

describe("native engine continuity", () => {
  it("reads opencode session ids from split JSONL chunks and ignores noise", () => {
    const seen: string[] = [];
    const scanner = new NativeSessionScanner("opencode", id => seen.push(id));
    scanner.push("not json\n{\"type\":\"step_start\",\"sess");
    assert.deepEqual(seen, []);
    scanner.push(`ionID":"${opencodeId}"}\n`);
    scanner.push(`{"type":"text","sessionID":"${opencodeId}"}\n`);
    assert.deepEqual(seen, [opencodeId, opencodeId]);
  });

  it("reads pi session ids only from its session event", () => {
    const seen: string[] = [];
    const scanner = new NativeSessionScanner("pi", id => seen.push(id));
    scanner.push(`{"type":"agent_start"}\n{"type":"session","id":"${piId}"}\n`);
    scanner.push('{"type":"message_update","id":"not-a-session"}\n');
    scanner.push('{"type":"session","id":"ses_abcdefgh12345678"}\n');
    assert.deepEqual(seen, [piId]);
  });

  it("accepts only paired OpenHands summary lines on successful completion", () => {
    const seen: string[] = [];
    const id = "d7b072dd-b783-4378-ba4b-fdfadbeb7ae3";
    const scanner = new NativeSessionScanner("openhands", value => seen.push(value));
    scanner.push(JSON.stringify({kind:"MessageEvent",id}) + "\n");
    scanner.push("Conversation ID: d7b072ddb7834378ba4bfdfadbeb7ae3\nHint: run openhands --res");
    scanner.push("ume " + id + " to resume this\nconversation.\n");
    assert.deepEqual(seen, []);
    scanner.finish(false);
    assert.deepEqual(seen, []);
    scanner.finish(true);
    assert.deepEqual(seen, [id]);
    assert.deepEqual(withResume("openhands", ["--headless","--json","--task","prompt"], id), ["--resume",id,"--headless","--json","--task","prompt"]);
  });
  it("rejects mismatching OpenHands summary and hint", () => {
    const seen: string[] = [];
    const scanner = new NativeSessionScanner("openhands", value => seen.push(value));
    scanner.push("Conversation ID: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\nHint: run openhands --resume d7b072dd-b783-4378-ba4b-fdfadbeb7ae3 to resume this\n");
    scanner.finish(true);
    assert.deepEqual(seen, []);
  });

  it("resumes with the flag of the installed CLI", () => {
    assert.deepEqual(resumeArguments("opencode", opencodeId), ["--session", opencodeId]);
    assert.deepEqual(resumeArguments("pi", piId), ["--session-id", piId]);
    assert.throws(() => resumeArguments("pi", "--continue"), /CODE_NATIVE_SESSION_ID_INVALID/);
  });

  it("keeps the engine subcommand first and the prompt last", () => {
    const opencode = withResume("opencode", ["run", "--format", "json", "prompt"], opencodeId);
    assert.deepEqual(opencode, ["run", "--session", opencodeId, "--format", "json", "prompt"]);
    const pi = withResume("pi", ["--mode", "json", "-p", "prompt"], piId);
    assert.deepEqual(pi, ["--session-id", piId, "--mode", "json", "-p", "prompt"]);
  });

  it("binds one native conversation per session, engine and checkout", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-native-"));
    try {
      const identity = { sessionId: "s1", engine: "pi" as const, checkout: "/workspace/repos/agente" };
      assert.equal(await readNativeBinding(root, identity), undefined);
      await writeNativeBinding(root, { ...identity, nativeId: piId });
      assert.equal((await readNativeBinding(root, identity))?.nativeId, piId);
      assert.equal(await readNativeBinding(root, { ...identity, engine: "opencode" }), undefined);
      assert.equal(await readNativeBinding(root, { ...identity, checkout: "/workspace/repos/other" }), undefined);
      assert.equal(await readNativeBinding(root, { ...identity, sessionId: "s2" }), undefined);
      assert.equal((await readSessionNative(root, "s1"))?.checkout, identity.checkout);
    } finally { await rm(root, { recursive: true, force: true }); }
  });

  it("starts fresh instead of trusting a corrupt binding", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-native-"));
    try {
      const directory = join(root, "sessions", "s1");
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, "native.json"), "{not json");
      const identity = { sessionId: "s1", engine: "opencode" as const, checkout: "/r/a" };
      assert.equal(await readNativeBinding(root, identity), undefined);
      await writeNativeBinding(root, { ...identity, nativeId: opencodeId });
      const stored = JSON.parse(await readFile(join(directory, "native.json"), "utf8"));
      assert.equal(stored.nativeId, opencodeId);
      assert.equal(stored.engine, "opencode");
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});

it("rejects foreign native binding even when copied into another session directory", async () => {
 const root=await mkdtemp(join(tmpdir(),"code-native-scope-"));
 try {
  await writeNativeBinding(root,{sessionId:"alpha",engine:"pi",checkout:"/r/a",nativeId:piId});
  await mkdir(join(root,"sessions","beta"),{recursive:true});
  await writeFile(join(root,"sessions","beta","native.json"),await readFile(join(root,"sessions","alpha","native.json")));
  assert.equal(await readSessionNative(root,"beta"),undefined);
  assert.equal(await readSessionNative(root,"../alpha"),undefined);
 } finally {await rm(root,{recursive:true,force:true});}
});
it("never replaces a previously bound native conversation with a different id",async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-native-immutable-"));
 try {
  const identity={sessionId:"s1",engine:"pi" as const,checkout:"/r/a"};
  await writeNativeBinding(root,{...identity,nativeId:piId});
  await assert.rejects(()=>writeNativeBinding(root,{...identity,nativeId:"d7b072dd-b783-4378-ba4b-fdfadbeb7ae3"}),/CODE_NATIVE_SESSION_CHANGED/);
  assert.equal((await readNativeBinding(root,identity))?.nativeId,piId);
 }finally{await rm(root,{recursive:true,force:true});}
});

it("recovers final native session event without trailing newline", () => {
 const seen:string[]=[];
 const scanner=new NativeSessionScanner("pi",id=>seen.push(id));
 scanner.push(Buffer.from(JSON.stringify({type:"session",id:piId})));
 scanner.finish(true);
 assert.deepEqual(seen,[piId]);
 scanner.finish(true);
 assert.deepEqual(seen,[piId]);
});
it("recovers OpenHands native session from final unterminated hint", () => {
 const seen:string[]=[];
 const id="d7b072dd-b783-4378-ba4b-fdfadbeb7ae3";
 const scanner=new NativeSessionScanner("openhands",value=>seen.push(value));
 scanner.push("Conversation ID: "+id.replaceAll("-","")+"\nHint: run openhands --resume "+id+" to resume this");
 scanner.finish(true);
 assert.deepEqual(seen,[id]);
});
it("never parses suffix of an oversized discarded JSONL line as a session event", () => {
 const seen:string[]=[];
 const scanner=new NativeSessionScanner("pi",id=>seen.push(id));
 scanner.push("x".repeat(1_000_001));
 scanner.push(JSON.stringify({type:"session",id:piId})+"\n");
 assert.deepEqual(seen,[]);
 scanner.push(JSON.stringify({type:"session",id:piId})+"\n");
 assert.deepEqual(seen,[piId]);
});
