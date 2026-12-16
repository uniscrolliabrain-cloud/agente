import type { TransversalPorts, TransversalOrchestrator } from "../../../apps/server/src/engine/transversal/ports.ts";
import type { ThreadInterlocutorState, InterlocutorCandidate, TransferReceipt, ConversationalIntent } from "../../../packages/domain/src/transversal.ts";

export const identity = { tenantId: "tenant", actorId: "actor" } as Parameters<TransversalOrchestrator["orchestrateTurn"]>[0];
const time = "2026-12-16T12:00:00.000Z";
const digest = "a".repeat(64);
export const marcos: InterlocutorCandidate = { ref: { kind: "persona", personaId: "marcos" }, display: { displayName: "Marcos", role: "Ventas", initials: "M", avatarUrl: null }, matchedBy: "name", score: 1 };

export const laia: InterlocutorCandidate = { ...marcos, ref: { kind: "persona", personaId: "laia" }, display: { ...marcos.display, displayName: "Laia", role: "Coordinación", initials: "L" } };
export const juan: InterlocutorCandidate = { ...marcos, ref: { kind: "human", actorId: "juan" }, display: { ...marcos.display, displayName: "Juan", role: "member", initials: "J" } };

export function makePorts(kind: ConversationalIntent["kind"] = "transfer", options: { denied?: boolean; bridgeFails?: boolean } = {}) {
  const calls: string[] = [];
  let state: ThreadInterlocutorState = { tenantId: "tenant", actorId: "actor", threadId: "thread", current: { kind: "persona", personaId: "laia" }, revision: 0, profileDigest: null, lastReceiptId: null, updatedAt: time };
  const receipts = new Map<string, TransferReceipt>();
  const ports: TransversalPorts = {
    directory: {
      async list() { calls.push("list"); return [laia, marcos]; },
      async resolve() { calls.push("resolve"); return { status: "resolved", candidate: marcos }; },
    },
    classifier: { async classify() { calls.push("classify"); return { schemaVersion: 1, kind, mentions: kind === "none" ? [] : [{ text: "Marcos", start: 0, end: 6 }], classifier: "lexicon", confidence: 1, inputDigest: digest, authority: "none" }; } },
    authority: { async decide(_identity, p) { calls.push("decide"); return options.denied ? { status: "denied", proposalId: p.proposalId, decisionId: "decision", reason: "POLICY_DENIED", decidedAt: time } : { status: "allowed", proposalId: p.proposalId, decisionId: "decision", policyRevision: "policy", profileDigest: digest, decidedAt: time }; } },
    threads: {
      async read() { calls.push("read"); return structuredClone(state); },
      async apply(_identity, p, d) {
        calls.push("apply");
        const prior = receipts.get(p.proposalId);
        if (prior) return { ...prior, state: "duplicate" };
        const receipt: TransferReceipt = { receiptId: "receipt", proposalId: p.proposalId, decisionId: d.decisionId, tenantId: p.tenantId, threadId: p.threadId, from: p.from, to: p.to, revisionBefore: state.revision, revisionAfter: state.revision + 1, state: "applied", appliedAt: time };
        state = { ...state, current: p.to, revision: receipt.revisionAfter, profileDigest: d.profileDigest, lastReceiptId: receipt.receiptId };
        receipts.set(p.proposalId, receipt);
        return receipt;
      },
      async history() { return [...receipts.values()]; },
    },
    bridge: {
      async build(_identity, input) { calls.push("bridge"); if (options.bridgeFails) throw Error("bridge unavailable"); return { schemaVersion: 1, tenantId: "tenant", actorId: "actor", threadId: input.threadId, from: input.receipt.from, to: input.receipt.to, transferReceiptId: input.receipt.receiptId, segments: [], omitted: [], budgetBytes: input.budgetBytes, digest, authority: "none" }; },
      render() { return ""; },
    },
    presenter: {
      present({ threadId, proposal, phase, target, decision, receipt }) { calls.push(phase); return { schemaVersion: 1, threadId, proposalId: proposal?.proposalId ?? null, phase, to: target?.ref ?? null, display: target?.display ?? null, line: phase, options: decision?.status === "clarify" ? decision.options : [], reason: decision?.status === "denied" ? decision.reason : null, revision: receipt?.revisionAfter ?? null, authority: "none" }; },
      toAgUi(value) { return { type: "CUSTOM", name: "agntia.interlocutor.v1", value }; },
    },
    errands: { async propose() { throw Error("unexpected errand"); }, async read() { return null; }, async listForThread() { return []; } },
    deliveries: { async record() { throw Error("unexpected delivery"); }, async unread() { return []; }, async markRead() { return false; } },
    humans: { async availability() { throw Error("unexpected human"); }, async send() { throw Error("unexpected human"); }, async inbox() { return []; } },
    events: { async emit() { calls.push("emit"); } },
    clock: { now: () => new Date(time), id: prefix => prefix + "-fixed" },
  };
  ports.home = async () => laia.ref;
  return { ports, calls, state: () => structuredClone(state) };
}
