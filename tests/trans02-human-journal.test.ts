import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import type { Observable } from "rxjs";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";
const collect = (source: Observable<BaseEvent>) =>
  new Promise<BaseEvent[]>((resolve, reject) => {
    const events: BaseEvent[] = [];
    source.subscribe({ next: (event) => events.push(event), error: reject, complete: () => resolve(events) });
  });
function input(runId: string, threadId = "thread", content = "No ejecutes sin mi aprobación."): RunAgentInput {
  return {
    runId,
    threadId,
    messages: [{ id: "message-" + runId, role: "user", content }],
    state: { tenantId: "forged", permissions: ["admin"] },
    tools: [],
    context: [],
    forwardedProps: {},
  };
}
async function fixture() {
  const db = await createStore();
  await installCognitionV2(db);
  const memberships = new TenantService(db, testConfig());
  for (const actor of ["alice", "bob"]) {
    await memberships.addMembership(actor, "A", "member");
    await db.put("system", "users", { id: actor, data: { active: true } });
  }
  let calls = 0,
    observedInput: RunAgentInput | undefined,
    observedPrompt: string | undefined;
  const runtime = new CognitionV2Runtime(db, db, new Set(["A"]), memberships, {
    stream: async (request, _prompt, _profile, _signal, emit) => {
      calls++;
      observedInput = request;
      observedPrompt = _prompt;
      const runs = await db.rawQuery<{ input_event_id: string }>(
        "SELECT input_event_id FROM cognition_v2_chat_runs WHERE state='accepted'",
      );
      assert.ok(
        runs.some((run) => run.input_event_id?.startsWith("human:")),
        "human input is durable before inference",
      );
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "response", delta: "Respuesta" });
      return "Respuesta";
    },
  });
  const chat = (actor: string, request: RunAgentInput) =>
    collect(runInTenantScope({ tenantId: "A", actorId: actor }, () => runtime.chat(actor, request)));
  return { db, runtime, chat, calls: () => calls, observed: () => observedInput, observedPrompt: () => observedPrompt };
}

test("Fast admission captures a scoped human root before inference without operational authority", async () => {
  const f = await fixture();
  try {
    const request = input("first");
    assert.equal((await f.chat("alice", request)).at(-1)?.type, EventType.RUN_FINISHED);
    const identity = await f.runtime.identity("A", "alice", "alice", "chat");
    const entries = await f.runtime.humanTurns.thread(identity, "thread");
    assert.equal(entries.length, 1);
    assert.equal(entries[0].event.payload.text, request.messages[0].content);
    assert.equal(entries[0].event.actorId, "alice");
    assert.equal(entries[0].event.causalKind, "root");
    assert.equal(entries[0].event.payload.identity.tenantId, "A");
    assert.deepEqual(f.observed()?.tools, []);
    assert.deepEqual(f.observed()?.state, {});
    assert.equal(f.calls(), 1);
    const query = { threadId: request.threadId, runId: request.runId, inputEventId: entries[0].event.id };
    const evidence = await f.runtime.turnEvidence.readConversation(identity, query);
    assert.equal(evidence?.humanText, request.messages[0].content);
    assert.equal(evidence?.assistantText, "Respuesta");
    assert.equal(evidence?.receipt?.kind, "server_consumer");
    assert.ok(evidence?.fastPromptEvent);
    assert.equal(evidence.fastPromptEvent.digestStatus, "verified");
    const promptEvent = evidence.fastPromptEvent;
    assert.equal(promptEvent.promptDigest, evidence.prompts[0]?.digest);
    assert.equal(promptEvent.snapshotId, evidence.prompts[0]?.snapshotId);
    assert.equal(await f.runtime.prompts.readFastPromptEvent(identity, evidence.runKey, "unbound"), null);
    await f.db.rawQuery(
      `UPDATE cognition_v2_events SET event=jsonb_set(event, '{payload,digest}', to_jsonb($3::text))
       WHERE tenant=$1 AND event_id=$2`,
      ["A", promptEvent.eventId, "0".repeat(64)],
    );
    await assert.rejects(f.runtime.turnEvidence.readConversation(identity, query), /TURN_EVIDENCE_FAST_BINDING_INVALID/);
    await assert.rejects(f.runtime.turnEvidence.read(identity, query), /TURN_EVIDENCE_FAST_BINDING_INVALID/);
    await f.db.rawQuery(
      `UPDATE cognition_v2_events SET event=jsonb_set(event, '{payload,digest}', to_jsonb($3::text))
       WHERE tenant=$1 AND event_id=$2`,
      ["A", promptEvent.eventId, promptEvent.promptDigest],
    );
    await f.db.rawQuery(
      `UPDATE cognition_v2_prompts SET data=jsonb_set(data, '{expiresAt}', to_jsonb($3::text))
       WHERE tenant=$1 AND id=$2`,
      ["A", promptEvent.promptId, "2000-01-01T00:00:00.000Z"],
    );
    assert.equal((await f.runtime.turnEvidence.readConversation(identity, query))?.fastPromptEvent?.digestStatus, "event_only");
    await f.runtime.context.projections.revoke("A", promptEvent.eventId);
    assert.equal(await f.runtime.prompts.readFastPromptEvent(identity, evidence.runKey, query.inputEventId), null);
    const observer = await f.runtime.turnEvidence.read(identity, query);
    assert.ok(observer);
    assert.equal(Object.hasOwn(observer, "humanText"), false);
    assert.equal(Object.hasOwn(observer, "assistantText"), false);
    assert.equal(Object.hasOwn(observer, "fastPromptEvent"), false);
    const bob = await f.runtime.identity("A", "bob", "bob", "chat");
    assert.equal(await f.runtime.turnEvidence.readConversation(bob, query), null);

  } finally {
    await f.db.close();
  }
});

test("journal failure rolls back both captured event and run claim before any provider call", async () => {
  const f = await fixture();
  try {
    const write = f.runtime.sink.write.bind(f.runtime.sink);
    f.runtime.sink.write = async (event) => {
      await write(event);
      throw Error("synthetic storage failure");
    };
    const request = input("storage-failure");
    const events = await f.chat("alice", request);
    assert.deepEqual(
      events.map((event) => event.type),
      [EventType.RUN_ERROR],
    );
    assert.equal((await f.db.rawQuery("SELECT id FROM cognition_v2_chat_runs")).length, 0);
    assert.equal((await f.db.rawQuery("SELECT event_id FROM cognition_v2_events")).length, 0);
    assert.equal((await f.db.list("alice", "system-events")).length, 0);
    assert.equal(f.calls(), 0);
    f.runtime.sink.write = write;
    assert.equal((await f.chat("alice", request)).at(-1)?.type, EventType.RUN_FINISHED);
    assert.equal(f.calls(), 1);
  } finally {
    await f.db.close();
  }
});

test("concurrent replay of the same run produces one input event and one inference", async () => {
  const f = await fixture();
  try {
    const request = input("concurrent");
    const results = await Promise.all([f.chat("alice", request), f.chat("alice", request)]);
    assert.equal(results.filter((events) => events.at(-1)?.type === EventType.RUN_FINISHED).length, 1);
    assert.equal(f.calls(), 1);
    assert.equal((await f.db.rawQuery("SELECT id FROM cognition_v2_chat_runs")).length, 1);
    const persisted = await f.db.rawQuery<{ type: string }>(
      "SELECT event->>'type' AS type FROM cognition_v2_events ORDER BY sequence",
    );
    assert.deepEqual(persisted.map(({ type }) => type), [
      "cognition.v2.turn.admitted",
      "cognition.v2.prompt.rendered",
    ]);
  } finally {
    await f.db.close();
  }
});

test("private journal reads isolate actors and threads, verify payload binding and honor revocation", async () => {
  const f = await fixture();
  try {
    await f.chat("alice", input("a1", "thread-one", "alpha"));
    await f.chat("alice", input("a2", "thread-two", "beta"));
    await f.chat("bob", input("b1", "thread-one", "bob-private"));
    const alice = await f.runtime.identity("A", "alice", "alice", "chat"),
      bob = await f.runtime.identity("A", "bob", "bob", "chat");
    const [first] = await f.runtime.humanTurns.thread(alice, "thread-one");
    assert.equal(first.event.payload.text, "alpha");
    assert.equal((await f.runtime.humanTurns.resolve(alice, "thread-one", first.event.id))?.payload.text, "alpha");
    assert.equal(await f.runtime.humanTurns.resolve(alice, "thread-two", first.event.id), null);
    assert.equal(await f.runtime.humanTurns.resolve(bob, "thread-one", first.event.id), null);
    assert.deepEqual(
      (await f.runtime.humanTurns.thread(bob, "thread-one")).map((row) => row.event.payload.text),
      ["bob-private"],
    );
    assert.equal((await f.runtime.humanTurns.thread(alice, "thread-one", first.sequence)).length, 0);
    await assert.rejects(f.runtime.humanTurns.thread(alice, "thread-one", "9223372036854775808"), /QUERY_INVALID/);
    await f.db.rawQuery(
      "UPDATE cognition_v2_events SET event=jsonb_set(event,'{payload,text}','\"tampered\"'::jsonb) WHERE tenant='A' AND event_id=$1",
      [first.event.id],
    );
    await assert.rejects(f.runtime.humanTurns.thread(alice, "thread-one"), /EVIDENCE_UNAVAILABLE/);
    await f.runtime.context.projections.revoke("A", first.event.id);
    assert.equal((await f.runtime.humanTurns.thread(alice, "thread-one")).length, 0);
    assert.equal(await f.runtime.humanTurns.resolve(alice, "thread-one", first.event.id), null);
  } finally {
    await f.db.close();
  }
});

test("the admitted input snapshot survives caller mutation during identity lookup", async () => {
  const f = await fixture();
  try {
    let release!: () => void;
    const barrier = new Promise<void>((resolve) => {
      release = resolve;
    });
    const identity = f.runtime.identity.bind(f.runtime);
    f.runtime.identity = async (...args) => {
      await barrier;
      return identity(...args);
    };
    const request = input("mutation", "thread", "original");
    const pending = f.chat("alice", request);
    request.messages[0] = { id: "changed", role: "user", content: "mutated" };
    release();
    assert.equal((await pending).at(-1)?.type, EventType.RUN_FINISHED);
    assert.equal(f.observed()?.messages[0].content, "original");
    const who = await identity("A", "alice", "alice", "chat");
    assert.equal((await f.runtime.humanTurns.thread(who, "thread"))[0].event.payload.text, "original");
  } finally {
    await f.db.close();
  }
});

const postgres = process.env.COGNITION_TEST_POSTGRES_URL;
test("Postgres human journal: two connections admit one run and rollback a failed capture", {
  skip: !postgres,
}, async () => {
  const { randomUUID } = await import("node:crypto");
  const db = await createStore({ databaseUrl: postgres }),
    rival = await createStore({ databaseUrl: postgres });
  const tenant = "journal-" + randomUUID(),
    actor = "actor-" + randomUUID();
  try {
    await installCognitionV2(db);
    const membership = new TenantService(db, testConfig());
    await membership.addMembership(actor, tenant, "member");
    await db.put("system", "users", { id: actor, data: { active: true } });
    let calls = 0;
    const provider = {
      stream: async (
        _request: RunAgentInput,
        _prompt: string,
        _profile: "fast" | "slow",
        _signal: AbortSignal,
        emit: (event: BaseEvent) => void,
      ) => {
        calls++;
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "response", delta: "Respuesta" });
        return "Respuesta";
      },
    };
    const runtimes = [
      new CognitionV2Runtime(db, db, new Set([tenant]), membership, provider),
      new CognitionV2Runtime(rival, rival, new Set([tenant]), new TenantService(rival, testConfig()), provider),
    ];
    const request = input("run-" + randomUUID());
    const results = await Promise.all(
      runtimes.map((runtime) =>
        collect(runInTenantScope({ tenantId: tenant, actorId: actor }, () => runtime.chat(actor, request))),
      ),
    );
    assert.equal(results.filter((events) => events.at(-1)?.type === EventType.RUN_FINISHED).length, 1);
    assert.equal(calls, 1);
    const [row] = await db.rawQuery<{ input_event_id: string }>(
      "SELECT input_event_id FROM cognition_v2_chat_runs WHERE tenant=$1",
      [tenant],
    );
    const readJournal = () => db.rawQuery<{ event_id: string; type: string }>(
      "SELECT event_id, event->>'type' AS type FROM cognition_v2_events WHERE tenant=$1 ORDER BY sequence",
      [tenant],
    );
    const journal = await readJournal();
    assert.deepEqual(journal.map(({ type }) => type), [
      "cognition.v2.turn.admitted",
      "cognition.v2.prompt.rendered",
    ]);
    assert.equal(journal[0].event_id, row.input_event_id);
    assert.ok(await db.get(actor, "system-events", row.input_event_id));
    const identity = await runtimes[0].identity(tenant, actor, actor, "chat");
    assert.equal((await runtimes[0].humanTurns.thread(identity, request.threadId)).length, 1);
    assert.equal(
      (await runtimes[0].humanTurns.resolve(identity, request.threadId, row.input_event_id))?.payload.runId,
      request.runId,
    );
    const write = runtimes[1].sink.write.bind(runtimes[1].sink);
    runtimes[1].sink.write = async (event) => {
      await write(event);
      throw Error("synthetic post-write failure");
    };
    const failed = await collect(
      runInTenantScope({ tenantId: tenant, actorId: actor }, () =>
        runtimes[1].chat(actor, input("failed-" + randomUUID())),
      ),
    );
    assert.equal(failed.at(-1)?.type, EventType.RUN_ERROR);
    assert.equal(calls, 1);
    assert.deepEqual(await readJournal(), journal, "the failed run adds no event");
    assert.equal((await db.rawQuery("SELECT id FROM cognition_v2_chat_runs WHERE tenant=$1", [tenant])).length, 1);
  } finally {
    await db.close();
    await rival.close();
  }
});

test("an empty request cannot fabricate a human input event or call inference", async () => {
  const f = await fixture();
  try {
    const request = input("empty");
    request.messages = [];
    assert.deepEqual(
      (await f.chat("alice", request)).map((event) => event.type),
      [EventType.RUN_ERROR],
    );
    assert.equal(f.calls(), 0);
    assert.equal((await f.db.rawQuery("SELECT id FROM cognition_v2_chat_runs")).length, 0);
    assert.equal((await f.db.rawQuery("SELECT event_id FROM cognition_v2_events")).length, 0);
  } finally {
    await f.db.close();
  }
});

test("AG12 Fast consumes prior scoped business receipts, never client-supplied origin",async()=>{
  const f=await fixture();
  try{
    assert.equal((await f.chat("alice",input("ag12-first"))).at(-1)?.type,EventType.RUN_FINISHED);
    const identity=await f.runtime.identity("A","alice","alice","chat");
    const [entry]=await f.runtime.humanTurns.thread(identity,"thread");
    const origin={threadId:"thread",runId:"ag12-first",inputEventId:entry.event.id};
    await f.db.put("alice","tasks",{id:"ag12-task",tenantId:"A",assignedBy:"alice",state:{humanOrigin:origin}});
    await f.db.put("A","idempotency-claims",{id:"ag12-claim",tenantId:"A",owner:"alice",
      operation:{kind:"task",id:"ag12-task"},stepId:"step",capabilityId:"search_drive_files",status:"accepted",outcome:"accepted",fence:1,attemptId:"attempt",keyVersion:2});
    const stored=await f.runtime.businessReceipts.readTurn(identity,origin);
    assert.equal(stored.tasks[0]?.receipts[0]?.effectState,"accepted_unconfirmed");
    assert.equal((await f.chat("alice",input("ag12-second"))).at(-1)?.type,EventType.RUN_FINISHED);
    assert.ok(f.observedPrompt()?.includes("accepted_unconfirmed"));
    assert.ok(f.observedPrompt()?.includes("ag12-claim"));
    assert.deepEqual(f.observed()?.tools,[]);
    const other=input("ag12-other");
    other.state={origin};
    assert.equal((await f.chat("bob",other)).at(-1)?.type,EventType.RUN_FINISHED);
    assert.ok(!f.observedPrompt()?.includes("ag12-claim"));
  }finally{await f.db.close();}
});

 test("AG08: retained history respects persona revision and publishes no partial origins after revocation", async () => {
  const f = await fixture();
  try {
    assert.equal((await f.chat("alice", input("history-first"))).at(-1)?.type, EventType.RUN_FINISHED);
    assert.equal((await f.chat("alice", input("history-second"))).at(-1)?.type, EventType.RUN_FINISHED);
    const identity = await f.runtime.identity("A", "alice", "alice", "chat");
    const journal = f.runtime.humanTurns;
    const entries = await journal.thread(identity, "thread");
    assert.equal(entries.length, 2);
    const origins: {threadId:string;runId:string;inputEventId:string}[] = [];
    assert.deepEqual(await journal.recentCompleted(identity, "thread", "new", "another-persona", "another-digest", 9, origins), []);
    assert.equal(origins.length, 0);
    const history = await journal.recentCompleted(identity, "thread", "new", null, null, 9, origins);
    assert.equal(history.length, 4);
    assert.equal(origins.length, 2);
    assert.equal(origins[0].runId, "history-second");
    const read = journal.readCompletedResponse.bind(journal);
    let reads = 0;
    journal.readCompletedResponse = async (...args) => {
      const completed = await read(...args);
      if (++reads === 2) await f.runtime.context.projections.revoke("A", entries[1].event.id);
      return completed;
    };
    const failedOrigins: typeof origins = [];
    await assert.rejects(journal.recentCompleted(identity, "thread", "new", null, null, 9, failedOrigins),
      /HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE/);
    assert.deepEqual(failedOrigins, []);
  } finally { await f.db.close(); }
});

test("DEEP-006: una conversación larga sigue aceptando mensajes; solo se mide el turno actual", async () => {
  const f = await fixture();
  try {
    const long = input("long");
    const last = long.messages[0]!;
    // 120 mensajes y más de 24 KB que el servidor descarta: su historial es el del diario.
    long.messages = [...Array.from({ length: 120 }, (_, i) => ({ id: "old-" + i, role: i % 2 ? "assistant" as const : "user" as const, content: "x".repeat(400) })), last];
    assert.equal((await f.chat("alice", long)).at(-1)?.type, EventType.RUN_FINISHED);
    assert.deepEqual(f.observed()?.messages.map((m) => m.id), [last.id]);
    const events = await f.chat("alice", input("huge", "thread-2", "x".repeat(24_001)));
    assert.equal(events.at(-1)?.type, EventType.RUN_ERROR);
    assert.equal(f.calls(), 1);
  } finally {
    await f.db.close();
  }
});
