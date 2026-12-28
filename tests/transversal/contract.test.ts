// TRANSVERSAL_V3_CONTRACT_TEST (MT00) - fija el contrato congelado y la regla de
// propiedad de carriles. Si este test falla en una rama de carril, el carril ha
// cambiado el contrato: no está permitido.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  INTERLOCUTOR_EVENT_NAME,
  TRANSVERSAL_CONTRACT_VERSION,
  interlocutorPresentationSchema,
  transferDecisionSchema,
  transferProposalSchema,
  turnOrchestrationSchema,
} from "../../packages/domain/src/transversal.ts";
// @ts-expect-error módulo .mjs sin tipos
import { laneAllows } from "../../scripts/transversal/check-ownership.mjs";

const hex = "a".repeat(64);
const now = "2026-12-16T12:00:00.000Z";
const intent = { schemaVersion: 1, kind: "transfer", mentions: [{ text: "Marcos", start: 9, end: 15 }], classifier: "lexicon", confidence: 0.95, inputDigest: hex, authority: "none" } as const;

test("una propuesta de transferencia nunca lleva autoridad", () => {
  const proposal = { schemaVersion: 1, proposalId: "p1", idempotencyKey: "k1", tenantId: "t", actorId: "alfonso", threadId: "th", originRunId: "r1",
    from: { kind: "persona", personaId: "laia" }, to: { kind: "persona", personaId: "marcos" }, reason: "human_request", intent,
    expectedRevision: 0, createdAt: now, authority: "none" };
  assert.equal(transferProposalSchema.parse(proposal).to.kind, "persona");
  assert.throws(() => transferProposalSchema.parse({ ...proposal, authority: "granted" }));
  assert.throws(() => transferProposalSchema.parse({ ...proposal, extra: 1 }));
});

test("la decisión del kernel es allowed, denied o clarify, nada más", () => {
  assert.equal(transferDecisionSchema.parse({ status: "denied", proposalId: "p", decisionId: "d", reason: "TARGET_NOT_AUTHORIZED", decidedAt: now }).status, "denied");
  assert.throws(() => transferDecisionSchema.parse({ status: "executed", proposalId: "p", decisionId: "d", decidedAt: now }));
});

test("la presentación del chat es un evento CUSTOM con nombre fijo", () => {
  assert.equal(INTERLOCUTOR_EVENT_NAME, "agntia.interlocutor.v1");
  const p = interlocutorPresentationSchema.parse({ schemaVersion: 1, threadId: "th", proposalId: "p", phase: "connecting", to: { kind: "persona", personaId: "marcos" },
    display: { displayName: "Marcos", role: "Ventas", initials: "M", avatarUrl: null }, line: "Conectando con Marcos…", options: [], reason: null, revision: null, authority: "none" });
  assert.equal(p.phase, "connecting");
});

test("el resultado por turno del orquestador valida un turno normal", () => {
  const r = turnOrchestrationSchema.parse({ schemaVersion: 1, intent: { ...intent, kind: "none", mentions: [], classifier: "none", confidence: 1 },
    presentations: [], nextInterlocutor: { kind: "home" }, revision: 0, profileDigest: null, bridge: null, errand: null, humanMessage: null,
    continueWithFast: true, authority: "none" });
  assert.equal(r.continueWithFast, true);
});

test("cada carril solo puede tocar su carpeta y nadie el contrato ni el código existente", () => {
  assert.equal(laneAllows("AG04", "apps/server/src/engine/transversal/thread/store.ts"), true);
  assert.equal(laneAllows("AG04", "tests/transversal/ag04/store.test.ts"), true);
  assert.equal(laneAllows("AG04", "docs/operaciones/2026-12-16/transversal-v3/agentes/AG04/FINAL.md"), true);
  assert.equal(laneAllows("AG04", "apps/server/src/engine/transversal/bridge/x.ts"), false);
  assert.equal(laneAllows("AG04", "docs/operaciones/2026-12-16/transversal-v3/agentes/AG05/FINAL.md"), false);
  assert.equal(laneAllows("AG04", "apps/server/src/engine/cognition/v2/runtime.ts"), false);
  assert.equal(laneAllows("AG11", "apps/server/src/engine/transversal/ports.ts"), false);
  assert.equal(laneAllows("AG07", "apps/web/src/hooks/useChat.ts"), false);
  assert.equal(laneAllows("AG07", "apps/web/src/transversal/useInterlocutor.ts"), true);
});

test("versión del contrato", () => {
  assert.equal(TRANSVERSAL_CONTRACT_VERSION, "transversal-v3.1");
  // Huella del contrato congelado: si cambia, alguien editó el contrato fuera del cableado.
  // 28-12-2026, UN_CHAT_POR_AGENTE_V1: se añade la fase «opens» y el campo opcional `draft`; lo anterior sigue igual.
  const source = readFileSync(new URL("../../packages/domain/src/transversal.ts", import.meta.url), "utf8");
  assert.equal(createHash("sha256").update(source).digest("hex"), "c4d1fb1c549af372679e29cf3319729a3da9293c5eb1d616ab2e72e08c410f40");
});
