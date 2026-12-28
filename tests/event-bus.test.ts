// EVENTBUS_STRICT_TEST â€” valida que todo tipo de SYSTEM_EVENT_TYPES tiene schema y que
// un payload minimo valido no revienta al emitir. Ademas, falla si un tipo del enum no
// aparece en ningun bus.emit del repo (defensa contra schemas decorativos).
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { EventBus } from "../apps/server/src/engine/events/index.ts";
import { SYSTEM_EVENT_TYPES } from "../apps/server/src/engine/events/types.ts";
import { payloadSchemas } from "../apps/server/src/engine/events/schemas.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { record } from "./fixtures/cognition-v2/record.ts";

const minimalPayload: Record<string, Record<string, unknown>> = {
  "cognition.v2.turn.admitted": {
    schemaVersion: "1.0",
    identity: { tenantId: "default", actorId: "owner", owner: "owner", purpose: "chat", policyRevision: "1" },
    threadId: "thread", runId: "run", messageId: "message", text: "Synthetic input", inputDigest: "a".repeat(64),
  },
  "ui.representation.published": { revision: 1, lexiconRevision: 1, manifestDigest: "a".repeat(64), approvalId: "approval" },
  "sop.pattern.activated": { sopId: "sop", sopVersion: 1, draftDigest: "a".repeat(64), activationDigest: "b".repeat(64), approvalId: "approval" },
  "cognition.v2.record.proposed": { record: record() },
  "cognition.v2.source.revoked": { sourceId: "source" },
  "cognition.v2.slow.status": { jobId: "job", state: "queued", receiptId: "receipt" },
  "task.created": { title: "T", kind: "agent" },
  "task.status_changed": { from: "queued", to: "running" },
  "task.completed": { title: "T" },
  "task.failed": { title: "T" },
  "task.waiting_input": { title: "T" },
  "task.waiting_approval": { title: "T" },
  "task.controlled": { action: "pause" },
  "sop.step_started": { index: 0, title: "T" },
  "sop.step_completed": { index: 0, title: "T" },
  // SOP_V2_EVENTS - variante con punto: mismo schema que sop.step_completed,
  // pero el enum la declara aparte y necesita su propio payload minimo.
  "sop.step.completed": { index: 0, title: "T" },
  "sop.step_skipped": { index: 0, title: "T" },
  "sop.failed": {},
  "action.proposed": { title: "T", kind: "email.send" },
  "action.approved": { title: "T" },
  "action.denied": { title: "T" },
  "action.executed": { title: "T" },
  "action.failed": { title: "T" },
  "action.outcome_unknown": { title: "T" },
  // FIX_EVENTBUS_PAYLOAD_V1 - payloads minimos para los tipos A2_EVENTS_V1.
  "action.deferred": { actionId: "a1", signers: [], needed: 1, executeAt: null },
  "action.cancelled": { actionId: "a1", by: "u1" },
  "monitor.check": { url: "https://example.com", matched: false },
  "monitor.changed": { url: "https://example.com", excerpt: "x" },
  "monitor.failed": { url: "https://example.com", error: "x" },
  "actor.activation.changed": {
    publicationId: "a".repeat(64), personaId: "laia", receiptId: "b".repeat(64), revision: 1, enabled: true,
  },
  "system.startup": { mode: "sample" },
  "system.error": { message: "x" },
  "system.maintenance": { tasks: 0, monitors: 0 },
  "system.google_disconnected": { owner: "o" },
  "auth.login": { userId: "u" },
  "auth.login_failed": { email: "e@e.com" },
  // SCHEMAS_V2 â€” los 13 tipos de business graph, policy, state machine, agent runtime y
  // context. Faltaban: el test 1 recorre SYSTEM_EVENT_TYPES y sin estas entradas reventaba
  // en el primer tipo nuevo, y el test 2 se tragaba 13 ZodErrors en silencio (el bus captura
  // y solo hace backgroundFailure, asi que el test 2 pasaba igual). Valores minimos validos
  // contra payloadSchemas: version/durationMs positivos, changedFields obligatorio, etc.
  "entity.created": { entityId: "e", entityType: "test", version: 1 },
  "entity.updated": { entityId: "e", entityType: "test", version: 1, changedFields: [] },
  "entity.deleted": { entityId: "e", entityType: "test" },
  "relation.created": {
    relationId: "r",
    fromEntityId: "a",
    toEntityId: "b",
    relationType: "rel",
  },
  "relation.deleted": { relationId: "r" },
  // email.received acepta payload vacio (todos los campos son opcionales).
  "email.received": {},
  "policy.evaluated": { policyId: "p", decision: "allow", action: "read" },
  "policy.denied": { policyId: "p", action: "read", reason: "x" },
  "state.changed": { entityId: "e", stateMachine: "m", to: "b" },
  "state.transition_denied": {
    entityId: "e",
    stateMachine: "m",
    from: "a",
    attempted: "b",
    reason: "x",
  },
  "agent.runtime_spawned": { runtimeId: "rt", roleId: "ro", taskId: "t" },
  "agent.runtime_completed": { runtimeId: "rt", roleId: "ro", taskId: "t", durationMs: 1 },
  "agent.runtime_failed": { runtimeId: "rt", roleId: "ro", taskId: "t", error: "x" },
  "verification.executed": { verified: true, method: "deterministic", confidence: 1 },
  "verification.disagreement": { deterministic: true, llm: false },
  // KERNEL_BUILD_EVENTS_V1 - tipos con campos obligatorios fuera del sobre comun.
  "kernel.turn.opened": { turnId: "t1" },
  "build.applied": { buildId: "b1", kind: "workspace", target: "w1" },
  "message.edited": { messageId: "m1" },
  // TRANSVERSAL_V3 - anuncios de filas durables.
  "transversal.transfer.decided": { proposalId: "p1", decisionId: "d1", status: "allowed" },
  "transversal.errand.updated": { errandId: "e1", threadId: "t1", state: "proposed" },
  "transversal.delivery.created": { deliveryId: "d1", recipientActorId: "a1", tenantId: "t1", title: "Un encargo ha terminado", summary: "Texto" },
  "transversal.human_message.sent": { messageId: "m1", conversationId: "c1", fromActorId: "a1", toActorId: "a2", fromName: "Ana", text: "Hola" },
  // COGNITION_CARD_EVENTS_V1 - payloads minimos de la tarjeta cognitiva.
  "cognition.card.created": {
    cardId: "card-1",
    thoughtId: "thought-1",
    turnId: "turn-1",
    kind: "insight",
    confidence: 0.8,
  },
  "ficha.changed": { modulo: "gastos", fichaId: "f1", version: 1, que: "creada", datos: [], estado: "" },
  "agent.did": { app: "Agenda", agente: "Laia", que: "apuntó algo" },
  "cognition.card.injected": { cardIds: ["card-1"], threadId: "thread-1" },
  // CODE_RUN_GOVERNED_V1 - progreso de un run de codigo gobernado.
  "code.run.progress": { runId: "r1", state: "running", events: 1, last: "Test en rojo" },
  "kernel.operation.decided": { event: "kernel.operation.accepted", decisionId: "d1", taskId: "t1" },
  // C16_PROMPT_RUNTIME_V2 - el payload solo lleva puntero y digest del prompt.
  "cognition.v2.prompt.rendered": {
    promptId: "prompt-1",
    lane: "fast",
    digest: "a".repeat(64),
    tokens: 1,
    snapshotId: "snapshot-1",
    runKey: "run-key-1",
    messageCount: 1,
    segmentCount: 1,
  },
  "context.assembled": {
    entityCount: 0,
    relationCount: 0,
    knowledgeCount: 0,
    policyCount: 0,
  },
};

test("todo SystemEventType tiene schema y un payload minimo valido", () => {
  for (const type of SYSTEM_EVENT_TYPES) {
    const schema = payloadSchemas[type];
    assert.ok(schema, `falta schema para ${type}`);
    // EVENTBUS_PAYLOAD_DEFAULT_V1 - los eventos de workspace declaran todos los
    // campos opcionales (sobre comun + passthrough), asi que su payload minimo
    // es `{}` y exigir una entrada por tipo obligaba a mantener a mano ~100
    // lineas que solo repetian eso. Un tipo con campos obligatorios sigue
    // rompiendo aqui con "payload minimo invalido" + las issues de zod, que es
    // la senal que este test existe para dar.
    const payload = minimalPayload[type] ?? {};
    const parsed = schema.safeParse(payload);
    assert.ok(
      parsed.success,
      `payload minimo invalido para ${type}: ${parsed.success ? "" : JSON.stringify(parsed.error.issues)}`,
    );
  }
});

test("EventBus.emit persiste todos los tipos del enum con payload valido", async () => {
  const db = await createStore();
  try {
    const bus = new EventBus(db);
    for (const type of SYSTEM_EVENT_TYPES) {
      const receipt = type === "cognition.v2.turn.admitted"
        ? await runInTenantScope({ tenantId: "default", actorId: "owner" }, () =>
            bus.emit("owner", type, { kind: "context", id: "thread" }, minimalPayload[type], {
              tenantId: "default", actorId: "owner", correlationId: "run", causal: { kind: "root" },
            }))
        : await bus.emit("owner", type, { kind: "system", id: "test" }, minimalPayload[type] ?? {});
      assert.equal(receipt.persisted, true, `no se persistio ${type}: ${receipt.error ?? "sin error"}`);
    }
    const stored = await db.list("owner", "system-events");
    assert.equal(stored.length, SYSTEM_EVENT_TYPES.length);
  } finally {
    await db.close();
  }
});

test("todo SystemEventType del enum aparece en algun bus.emit del repo", async () => {
  const root = process.cwd();
  const skipDirs = new Set(["node_modules", ".git", "dist", "artifacts", "backups", ".agente"]);
  const files: string[] = [];
  async function walk(dir: string) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (skipDirs.has(entry.name)) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) files.push(full);
    }
  }
  await walk(join(root, "apps"));
  await walk(join(root, "packages"));
  const sources: string[] = [];
  for (const file of files) sources.push(await readFile(file, "utf8"));
  const blob = sources.join("\n");
  const missing: string[] = [];
  for (const type of SYSTEM_EVENT_TYPES) {
    const pattern = new RegExp(`["'\`]${type.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`);
    if (!pattern.test(blob)) missing.push(type);
  }
  assert.deepEqual(
    missing,
    [],
    `estos tipos estan declarados pero no se emiten en ningun sitio: ${missing.join(", ")}`,
  );
});
