import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStore } from "../apps/server/src/db.ts";
import { installCognitionV2, CognitiveProjectionStore } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { ContextServingFacade } from "../apps/server/src/engine/cognition/v2/context.ts";
import { VoiceTurnCoordinator, installVoiceV2 } from "../apps/server/src/engine/voice-v2/coordinator.ts";
import { UnavailableAvatarProvider, type SharedFastVoicePort } from "../apps/server/src/engine/voice-v2/contracts.ts";
import type { CognitiveIdentity } from "../packages/domain/src/cognition-v2.ts";
const identity: CognitiveIdentity = { tenantId: "A", actorId: "alice", owner: "alice", policyRevision: "1", purpose: "chat" };
const authority = { authorizeAgent: async (_identity: CognitiveIdentity, agent: string, role: string) => agent === "laia" && role === "employee" };
const fast: SharedFastVoicePort = { stream: async (_identity, _input, _signal, emit) => { await emit("Respuesta factual"); return { receiptId: "fast-receipt", text: "Respuesta factual" }; } };
test("C13 durable consent/session/final transcript survive restart; private scope and provider gate are enforced", async () => {
  const path = await mkdtemp(join(tmpdir(), "cognition-v2-voice-"));
  let db = await createStore({ dataDir: path });
  const now = Date.now();
  try {
    await installCognitionV2(db); await installVoiceV2(db);
    let context = new ContextServingFacade(new CognitiveProjectionStore(db), { authorize: async () => true }, () => now);
    let coordinator = new VoiceTurnCoordinator(db, context, authority, fast, undefined, () => now);
    const snapshot = await context.getSnapshot(identity, { query: "", maxTokens: 1000, maxRefs: 5 });
    await assert.rejects(coordinator.grantConsent(identity, { transcript: true, recording: true, purpose: "conversation" }));
    const consent = await coordinator.grantConsent(identity, { transcript: true, recording: false, purpose: "conversation" });
    const input = { agentId: "laia", roleId: "employee", threadId: "shared-chat-thread", consentReceiptId: consent.id, contextSnapshotId: snapshot.id };
    await assert.rejects(coordinator.create(identity, { ...input, roleId: "admin" }), /VOICE_AGENT_DENIED/);
    await assert.rejects(coordinator.create(identity, { ...input, consentReceiptId: "unknown" }), /VOICE_CONSENT_REQUIRED/);
    const session = await coordinator.create(identity, input);
    assert.equal(session.state, "authorized", "local authorization never claims media connected");
    assert.equal(await coordinator.inspect({ ...identity, tenantId: "B" }, session.sessionId), null);
    assert.equal(await coordinator.inspect({ ...identity, actorId: "bob", owner: "bob" }, session.sessionId), null);
    assert.equal(await coordinator.acceptTranscript(identity, session.sessionId, { utteranceId: "utterance", revision: 1, status: "partial", text: "secreto oral" }), null);
    const turn = await coordinator.acceptTranscript(identity, session.sessionId, { utteranceId: "utterance", revision: 1, status: "final", text: "secreto oral" });
    assert.ok(turn);
    assert.deepEqual(await coordinator.acceptTranscript(identity, session.sessionId, { utteranceId: "utterance", revision: 1, status: "final", text: "secreto oral" }), turn);
    await assert.rejects(coordinator.acceptTranscript(identity, session.sessionId, { utteranceId: "utterance", revision: 2, status: "final", text: "otra orden" }), /VOICE_UTTERANCE_CONFLICT/);
    const [persisted] = await db.rawQuery<{ data: unknown }>("SELECT data FROM cognition_v2_voice_turns WHERE tenant=$1 AND id=$2", ["A", turn.turnId]);
    assert.equal(JSON.stringify(persisted.data).includes("secreto oral"), false);
    await db.close(); db = await createStore({ dataDir: path });
    context = new ContextServingFacade(new CognitiveProjectionStore(db), { authorize: async () => true }, () => now);
    coordinator = new VoiceTurnCoordinator(db, context, authority, fast, undefined, () => now);
    assert.equal((await coordinator.inspect(identity, session.sessionId))?.threadId, "shared-chat-thread");
    const text: string[] = [];
    const completed = await coordinator.renderTurn(identity, session.sessionId, turn.turnId, "secreto oral", new AbortController().signal, async (chunk) => { text.push(chunk); });
    assert.equal(completed.state, "completed"); assert.equal(completed.receiptId, "fast-receipt");
    assert.deepEqual(text, ["Respuesta factual"]);
    assert.equal((await coordinator.inspect(identity, session.sessionId))?.state, "authorized", "Fast completion does not claim media ready");
    await assert.rejects(coordinator.renderTurn(identity, session.sessionId, turn.turnId, "secreto oral", new AbortController().signal, async () => {}), /VOICE_TURN_INVALID/);
    const blocked = new UnavailableAvatarProvider();
    assert.equal(blocked.verified, false);
    await assert.rejects(blocked.createSession(), /BLOCKED_EXTERNAL_PROVIDER/);
    await coordinator.revokeConsent(identity, consent.id);
    assert.equal(await coordinator.acceptsOutput(identity, session.sessionId, 0), false);
  } finally { await db.close(); await rm(path, { recursive: true, force: true }); }
});
test("C13 concurrent renderer is fenced and late text after barge-in is rejected", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db); await installVoiceV2(db);
    const context = new ContextServingFacade(new CognitiveProjectionStore(db), { authorize: async () => true });
    let entered!: () => void, release!: () => void;
    const ready = new Promise<void>((resolve) => { entered = resolve; });
    const provider: SharedFastVoicePort = { stream: async (_identity, _input, _signal, emit) => {
      entered(); await new Promise<void>((resolve) => { release = resolve; });
      await emit("obsolete speech"); return { receiptId: "never", text: "obsolete speech" };
    } };
    const coordinator = new VoiceTurnCoordinator(db, context, authority, provider);
    const snapshot = await context.getSnapshot(identity, { query: "", maxTokens: 1000, maxRefs: 5 });
    const consent = await coordinator.grantConsent(identity, { transcript: true, recording: false, purpose: "conversation" });
    const session = await coordinator.create(identity, { agentId: "laia", roleId: "employee", threadId: "thread", consentReceiptId: consent.id, contextSnapshotId: snapshot.id });
    const turn = (await coordinator.acceptTranscript(identity, session.sessionId, { utteranceId: "u", revision: 1, status: "final", text: "hola" }))!;
    let delivered = false;
    const render = coordinator.renderTurn(identity, session.sessionId, turn.turnId, "hola", new AbortController().signal, async () => { delivered = true; });
    await ready;
    await assert.rejects(coordinator.renderTurn(identity, session.sessionId, turn.turnId, "hola", new AbortController().signal, async () => {}), /VOICE_TURN_INVALID/);
    const interrupted = await coordinator.interrupt(identity, session.sessionId);
    assert.equal(interrupted.epoch, 1);
    release(); await assert.rejects(render, /VOICE_STALE_EPOCH/);
    assert.equal(delivered, false);
    const [stored] = await db.rawQuery<{ data: { state: string } }>("SELECT data FROM cognition_v2_voice_turns WHERE tenant=$1 AND id=$2", ["A", turn.turnId]);
    assert.equal(stored.data.state, "interrupted");
  } finally { await db.close(); }
});
test("C13 expiry/silence are recovered from durable timestamps, no timer or provider pricing assumption", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db); await installVoiceV2(db);
    let now = Date.now();
    const context = new ContextServingFacade(new CognitiveProjectionStore(db), { authorize: async () => true }, () => now);
    const coordinator = new VoiceTurnCoordinator(db, context, authority, fast, { maxSessionMs: 10000, silenceMs: 1000, maxConcurrentSessions: 1 }, () => now);
    const snapshot = await context.getSnapshot(identity, { query: "", maxTokens: 1000, maxRefs: 5 });
    const consent = await coordinator.grantConsent(identity, { transcript: true, recording: false, purpose: "conversation" });
    const input = { agentId: "laia", roleId: "employee", threadId: "thread", consentReceiptId: consent.id, contextSnapshotId: snapshot.id };
    const session = await coordinator.create(identity, input);
    await assert.rejects(coordinator.create(identity, input), /VOICE_CONCURRENT_LIMIT/);
    now += 1001;
    const restarted = new VoiceTurnCoordinator(db, context, authority, fast, { maxSessionMs: 10000, silenceMs: 1000, maxConcurrentSessions: 1 }, () => now);
    assert.equal(await restarted.reap(identity), 1);
    assert.equal(await restarted.acceptsOutput(identity, session.sessionId, 0), false);
    const [stored] = await db.rawQuery<{ data: { state: string; closedReason: string } }>("SELECT data FROM cognition_v2_voice_sessions WHERE tenant=$1 AND id=$2", ["A", session.sessionId]);
    assert.equal(stored.data.closedReason, "silence");
  } finally { await db.close(); }
});
test("C13 Fast voice adapter reuses the shared runtime and cancels subscription when output is rejected", async () => {
  const { Observable } = await import("rxjs");
  const { EventType } = await import("@ag-ui/core");
  const { CognitionFastVoiceAdapter } = await import("../apps/server/src/engine/voice-v2/fast-adapter.ts");
  const { currentTenantScope } = await import("../apps/server/src/tenant-scope.ts");
  let called = 0, stopped = 0;
  const runtime = {
    context: { readSnapshot: async () => ({ id: "snapshot" }) },
    chat: (owner: string, input: { tools: unknown[]; threadId: string }) => {
      called++; assert.equal(owner, "alice"); assert.equal(currentTenantScope()?.tenantId, "A");
      assert.deepEqual(input.tools, []); assert.equal(input.threadId, "shared-thread");
      return new Observable<import("@ag-ui/core").BaseEvent>((subscriber) => {
        subscriber.next({ type: EventType.TEXT_MESSAGE_CONTENT, delta: "texto" });
        return () => { stopped++; };
      });
    },
  } as unknown as import("../apps/server/src/engine/cognition/v2/runtime.ts").CognitionV2Runtime;
  const adapter = new CognitionFastVoiceAdapter(runtime);
  await assert.rejects(adapter.stream(identity, { threadId: "shared-thread", turnId: "turn", text: "hola", contextSnapshotId: "snapshot" },
    new AbortController().signal, async () => { throw Error("stale epoch"); }), /VOICE_OUTPUT_REJECTED/);
  assert.equal(called, 1); assert.equal(stopped, 1);
});


test("AG5 A15: cancellation during output drain suppresses queued voice chunks", async () => {
  const { Observable } = await import("rxjs");
  const { EventType } = await import("@ag-ui/core");
  const { CognitionFastVoiceAdapter } = await import("../apps/server/src/engine/voice-v2/fast-adapter.ts");
  const controller = new AbortController();
  const delivered: string[] = [];
  let release!: () => void;
  let entered!: () => void;
  const started = new Promise<void>(resolve => { entered = resolve; });
  const blocked = new Promise<void>(resolve => { release = resolve; });
  const runtime = {
    context: { readSnapshot: async () => ({ id: "snapshot" }) },
    chat: (_owner: string, _input: unknown, options: { onReceipt: (receipt: {id:string;contextSnapshotId:string}) => void }) =>
      new Observable<import("@ag-ui/core").BaseEvent>(subscriber => {
        subscriber.next({type: EventType.TEXT_MESSAGE_CONTENT, delta: "first"});
        subscriber.next({type: EventType.TEXT_MESSAGE_CONTENT, delta: "late"});
        options.onReceipt({id:"receipt",contextSnapshotId:"snapshot"});
        subscriber.next({type: EventType.RUN_FINISHED});
        subscriber.complete();
      }),
  } as unknown as import("../apps/server/src/engine/cognition/v2/runtime.ts").CognitionV2Runtime;
  const adapter = new CognitionFastVoiceAdapter(runtime);
  const output = adapter.stream(identity, {threadId:"shared-thread",turnId:"turn",text:"hola",contextSnapshotId:"snapshot"}, controller.signal, async chunk => {
    delivered.push(chunk);
    if(chunk === "first"){entered(); await blocked;}
  });
  const rejected = assert.rejects(output,/VOICE_INTERRUPTED/);
  await started;
  controller.abort();
  release();
  await rejected;
  await new Promise<void>(resolve => setImmediate(resolve));
  assert.deepEqual(delivered,["first"]);
});

test("P02 late cancellation never completes a durable voice turn",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);await installVoiceV2(db);
  const context=new ContextServingFacade(new CognitiveProjectionStore(db),{authorize:async()=>true});
  const controller=new AbortController();
  const provider:SharedFastVoicePort={stream:async(_i,_input,_signal,emit)=>{
   await emit("texto");controller.abort(Error("late cancellation"));return {receiptId:"late",text:"texto"};
  }};
  const coordinator=new VoiceTurnCoordinator(db,context,authority,provider);
  const snapshot=await context.getSnapshot(identity,{query:"",maxTokens:1000,maxRefs:5});
  const consent=await coordinator.grantConsent(identity,{transcript:true,recording:false,purpose:"conversation"});
  const session=await coordinator.create(identity,{agentId:"laia",roleId:"employee",threadId:"thread",consentReceiptId:consent.id,contextSnapshotId:snapshot.id});
  const turn=(await coordinator.acceptTranscript(identity,session.sessionId,{utteranceId:"u",revision:1,status:"final",text:"hola"}))!;
  await assert.rejects(coordinator.renderTurn(identity,session.sessionId,turn.turnId,"hola",controller.signal,async()=>{}),/late cancellation/);
  const [stored]=await db.rawQuery<{data:{state:string;receiptId?:string}}>("SELECT data FROM cognition_v2_voice_turns WHERE tenant=$1 AND id=$2",["A",turn.turnId]);
  assert.notEqual(stored.data.state,"completed");assert.equal(stored.data.receiptId,undefined);
 }finally{await db.close();}
});

test("P03 voice revocation during callback prevents completion and preserves interrupted receipt",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);await installVoiceV2(db);
  const context=new ContextServingFacade(new CognitiveProjectionStore(db),{authorize:async()=>true});
  const coordinator=new VoiceTurnCoordinator(db,context,authority,fast);
  const snapshot=await context.getSnapshot(identity,{query:"",maxTokens:1000,maxRefs:5});
  const consent=await coordinator.grantConsent(identity,{transcript:true,recording:false,purpose:"conversation"});
  const session=await coordinator.create(identity,{agentId:"laia",roleId:"employee",threadId:"thread",consentReceiptId:consent.id,contextSnapshotId:snapshot.id});
  const turn=(await coordinator.acceptTranscript(identity,session.sessionId,{utteranceId:"u",revision:1,status:"final",text:"hola"}))!;
  await assert.rejects(coordinator.renderTurn(identity,session.sessionId,turn.turnId,"hola",new AbortController().signal,async()=>{
    await coordinator.revokeConsent(identity,consent.id);
  }),/VOICE_STALE_EPOCH/);
  const [stored]=await db.rawQuery<{data:{state:string;receiptId?:string}}>("SELECT data FROM cognition_v2_voice_turns WHERE tenant=$1 AND id=$2",["A",turn.turnId]);
  assert.equal(stored.data.state,"interrupted");assert.equal(stored.data.receiptId,undefined);
 }finally{await db.close();}
});
test("P03 Fast output budget rejects oversized chunk before consumer delivery",async()=>{
 const {Observable}=await import("rxjs");
 const {EventType}=await import("@ag-ui/core");
 const {CognitionFastVoiceAdapter}=await import("../apps/server/src/engine/voice-v2/fast-adapter.ts");
 const runtime={context:{readSnapshot:async()=>({id:"snapshot"})},chat:()=>new Observable<import("@ag-ui/core").BaseEvent>(s=>{
   s.next({type:EventType.TEXT_MESSAGE_CONTENT,delta:"x".repeat(16001)});
   s.complete();
 })} as unknown as import("../apps/server/src/engine/cognition/v2/runtime.ts").CognitionV2Runtime;
 await assert.rejects(new CognitionFastVoiceAdapter(runtime).stream(identity,{threadId:"thread",turnId:"turn",text:"hola",contextSnapshotId:"snapshot"},new AbortController().signal,async()=>assert.fail("oversized output delivered")),/VOICE_OUTPUT_TOO_LARGE/);
});
