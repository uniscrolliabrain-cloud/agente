import { test } from "node:test";
import assert from "node:assert/strict";
import { createTransversalOrchestrator } from "../../../apps/server/src/engine/transversal/orchestrator/index.ts";
import type { TransversalPorts, TransversalOrchestrator } from "../../../apps/server/src/engine/transversal/ports.ts";

import { identity, juan, laia, makePorts, marcos } from "./fakes.ts";
import type { InterlocutorPresentation } from "../../../packages/domain/src/transversal.ts";

type Identity = Parameters<TransversalOrchestrator["orchestrateTurn"]>[0];

test("exports an orchestrator conforming to the frozen port", () => {
  const orchestrator = createTransversalOrchestrator({} as TransversalPorts);
  assert.equal(typeof orchestrator.orchestrateTurn, "function");
});

test("cancelled turn does not read thread state", async () => {
  let reads = 0;
  const controller = new AbortController();
  controller.abort();
  const ports = { threads: { read: async () => { reads++; throw new Error("unexpected read"); } } } as unknown as TransversalPorts;
  await assert.rejects(createTransversalOrchestrator(ports).orchestrateTurn({} as Identity, {
    threadId: "thread", runId: "run", text: "hola", signal: controller.signal,
  }));
  assert.equal(reads, 0);
});

const turn = { threadId: "thread", runId: "run", text: "Pásame con Marcos" };

test("normal turn avoids authority and writes", async () => {
  const f = makePorts("none");
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.deepEqual(f.calls, ["read", "list", "classify"]);
  assert.deepEqual(result.nextInterlocutor, { kind: "persona", personaId: "laia" });
  assert.equal(result.continueWithFast, true);
});

test("authorized transfer returns durable receipt and bridge", async () => {
  const f = makePorts();
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.deepEqual(f.calls, ["read", "list", "classify", "resolve", "decide", "connecting", "apply", "read", "connected", "bridge"]);
  assert.deepEqual(result.nextInterlocutor, { kind: "persona", personaId: "marcos" });
  assert.equal(result.revision, 1);
  assert.equal(result.bridge?.transferReceiptId, "receipt");
  assert.equal(result.continueWithFast, true);
});

test("denied transfer preserves interlocutor", async () => {
  const f = makePorts("transfer", { denied: true });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.equal(result.presentations[0]?.phase, "denied");
  assert.equal(f.calls.includes("apply"), false);
  assert.equal(result.revision, 0);
});

test("si el puente falla, el cambio es real y Fast sabe que no tiene el contexto", async () => {
  const f = makePorts("transfer", { bridgeFails: true });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.equal(result.revision, 1);
  assert.deepEqual(result.nextInterlocutor, f.state().current);
  assert.equal(result.bridge, null);
  assert.ok(result.facts.some(x => /No se ha podido recuperar lo hablado/.test(x)));
});

test("duplicate run preserves durable revision", async () => {
  const f = makePorts();
  const orchestrator = createTransversalOrchestrator(f.ports);
  await orchestrator.orchestrateTurn(identity, turn);
  await orchestrator.orchestrateTurn(identity, turn);
  assert.equal(f.state().revision, 1);
});

test("la selección manual cambia de interlocutor aunque el texto no lo pida", async () => {
  const f = makePorts("none");
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, selectedPersonaId: "marcos" });
  assert.deepEqual(result.nextInterlocutor, { kind: "persona", personaId: "marcos" });
});

test("ambiguous target requires clarification", async () => {
  const f = makePorts();
  const original = await f.ports.directory.resolve(identity, "Marcos");
  assert.equal(original.status, "resolved");
  if (original.status !== "resolved") throw Error("fixture");
  const candidate = original.candidate;
  f.ports.directory.resolve = async () => ({ status: "ambiguous", candidates: [candidate, { ...candidate, ref: { kind: "persona", personaId: "other" } }] });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.equal(result.continueWithFast, false);
  assert.match(result.reply ?? "", /¿A quién te refieres\?/);
  assert.equal(result.presentations[0]?.phase, "clarify");
  assert.equal(f.calls.includes("apply"), false);
});

test("stale revision reconciles durable state", async () => {
  const f = makePorts();
  f.ports.threads.apply = async (_identity, p, d) => ({ receiptId: "stale", proposalId: p.proposalId, decisionId: d.decisionId, tenantId: p.tenantId, threadId: p.threadId, from: p.from, to: p.to, revisionBefore: 0, revisionAfter: 0, state: "stale", appliedAt: "2026-12-16T12:00:00.000Z" });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.equal(result.revision, 0);
  assert.equal(result.presentations.at(-1)?.reason, "STALE_REVISION");
  assert.equal(f.calls.includes("bridge"), false);
});

test("cancellation between ports prevents transfer", async () => {
  const f = makePorts();
  const controller = new AbortController();
  const original = f.ports.classifier.classify;
  f.ports.classifier.classify = async (...args) => { const result = await original(...args); controller.abort(); return result; };
  await assert.rejects(createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, signal: controller.signal }));
  assert.equal(f.calls.includes("apply"), false);
});

test("foreign tenant state cannot proceed to classification", async () => {
  const f = makePorts();
  f.ports.threads.read = async () => ({ ...f.state(), tenantId: "foreign" });
  await assert.rejects(createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn), /TENANT_MISMATCH/);
  assert.equal(f.calls.includes("classify"), false);
});

test("cada fase sale hacia el chat cuando ocurre: conectar se ve antes de aplicar", async () => {
  const f = makePorts(); const seen: string[] = [];
  const apply = f.ports.threads.apply;
  f.ports.threads.apply = async (...args) => { seen.push("apply"); return apply(...args); };
  await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, emit: (p: InterlocutorPresentation) => seen.push(p.phase) });
  assert.deepEqual(seen, ["connecting", "apply", "connected"]);
});
test("el botón de aclaración resuelve una mención ambigua sin volver a preguntar", async () => {
  const f = makePorts(); const other = { ...marcos, ref: { kind: "persona" as const, personaId: "otro" } };
  f.ports.directory.list = async () => [laia, marcos, other];
  f.ports.directory.resolve = async () => ({ status: "ambiguous", candidates: [marcos, other] });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, selected: marcos.ref });
  assert.deepEqual(result.nextInterlocutor, marcos.ref); assert.equal(result.reply, null);
});
test("«vuelve» sin nombre lleva con quien estabas antes", async () => {
  const f = makePorts(); const o = createTransversalOrchestrator(f.ports);
  await o.orchestrateTurn(identity, turn);
  f.ports.classifier.classify = async () => ({ schemaVersion: 1, kind: "return", mentions: [], classifier: "lexicon", confidence: 1, inputDigest: "a".repeat(64), authority: "none" });
  const result = await o.orchestrateTurn(identity, { ...turn, runId: "run-2", text: "Vuelve" });
  assert.deepEqual(result.nextInterlocutor, laia.ref); assert.equal(result.presentations.at(-1)?.phase, "returned");
});
test("hablar con una persona real envía su texto y no cambia quién responde", async () => {
  const f = makePorts("human_contact"); const sent: string[] = [];
  f.ports.directory.list = async () => [laia, juan];
  f.ports.directory.resolve = async () => ({ status: "resolved", candidate: juan });
  f.ports.classifier.classify = async () => ({ schemaVersion: 1, kind: "human_contact", mentions: [{ text: "Juan", start: 8, end: 12 }], classifier: "lexicon", confidence: 1, inputDigest: "a".repeat(64), authority: "none" });
  f.ports.humans.availability = async () => ({ actorId: "juan", state: "offline", acceptsMessages: true });
  f.ports.humans.send = async (_i, m) => { sent.push(m.text); return { messageId: "m", idempotencyKey: m.idempotencyKey, tenantId: "tenant", conversationId: "c", fromActorId: "actor", toActorId: "juan", text: m.text, draftedBy: null, createdAt: "2026-12-16T12:00:00.000Z", deliveredAt: null, readAt: null }; };
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, text: "Avisa a Juan de que llego tarde" });
  assert.deepEqual(sent, ["llego tarde"]); assert.deepEqual(result.nextInterlocutor, laia.ref); assert.equal(result.revision, 0);
  assert.ok(result.facts.some(x => /todavía no lo ha leído/.test(x)));
});
test("quien ya no está autorizado no habla y la persona vuelve con LAIA", async () => {
  const f = makePorts("none"); await createTransversalOrchestrator(makePorts().ports).orchestrateTurn(identity, turn);
  const transfer = makePorts(); await createTransversalOrchestrator(transfer.ports).orchestrateTurn(identity, turn);
  f.ports.threads = transfer.ports.threads; f.ports.directory.list = async () => [laia];
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, runId: "run-3", text: "¿Sigues ahí?" });
  assert.deepEqual(result.nextInterlocutor, laia.ref);
});
test("preguntar por un encargo cuenta solo lo registrado", async () => {
  const f = makePorts("status");
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, text: "¿Cómo va lo de Ana?" });
  assert.ok(result.facts.some(x => /No hay ningún encargo registrado/.test(x)));
});
for (const port of ["directory", "authority", "apply"] as const) test(`si falla ${port}, nunca se dice «conectado»`, async () => {
  const f = makePorts(); const fail = async () => { throw Error("caída"); };
  if (port === "directory") f.ports.directory.resolve = fail; else if (port === "authority") f.ports.authority.decide = fail; else f.ports.threads.apply = fail;
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, turn);
  assert.equal(result.presentations.some(p => p.phase === "connected"), false); assert.equal(result.presentations.at(-1)?.phase, "denied");
  assert.deepEqual(result.nextInterlocutor, laia.ref); assert.ok(result.facts.some(x => /no consta como hecha/.test(x)));
});

test("AUD-001: una decisión de otra propuesta no envía mensajes a una persona", async () => {
  for (const [proposalId, expected] of [["otra", 0], [undefined, 0], ["propia", 1]] as const) {
    const f = makePorts("human_contact");
    let sent = 0;
    f.ports.directory.resolve = async () => ({ status: "resolved", candidate: juan });
    f.ports.authority.decide = async (_identity, p) => ({ status: "allowed", proposalId: proposalId === "propia" ? p.proposalId : proposalId as string, decisionId: "d", policyRevision: "p", profileDigest: null, decidedAt: "2026-12-16T12:00:00.000Z" });
    f.ports.humans.availability = async () => ({ actorId: "juan", state: "online", acceptsMessages: true }) as never;
    f.ports.humans.send = async () => { sent++; throw Error("fin del ensayo"); };
    await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, text: "Escribe a Marcos: hola" });
    assert.equal(sent, expected, String(proposalId));
  }
});

test("AUD-002: un encargo de más de 2.000 caracteres se explica y no llega al registro", async () => {
  for (const [length, reaches] of [[1999, true], [2000, true], [2001, false]] as const) {
    const f = makePorts("human_contact");
    let received = 0;
    f.ports.errands.propose = async (_identity, e) => { received = e.instruction.length; throw Error("fin del ensayo"); };
    const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, text: "Marcos " + "a".repeat(length) });
    assert.equal(received, reaches ? length : 0);
    assert.equal(result.facts.some(x => /supera 2000 caracteres/.test(x)), !reaches);
  }
});

test("AUD-002: un mensaje a una persona de más de 4.000 caracteres se explica y no se envía", async () => {
  const f = makePorts("human_contact");
  f.ports.directory.resolve = async () => ({ status: "resolved", candidate: juan });
  const result = await createTransversalOrchestrator(f.ports).orchestrateTurn(identity, { ...turn, text: "Marcos " + "a".repeat(4001) });
  assert.equal(f.calls.includes("decide"), false);
  assert.ok(result.facts.some(x => /supera 4000 caracteres/.test(x)));
});
