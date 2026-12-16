import { createHash } from "node:crypto";
import type { TransversalOrchestrator, TransversalPorts } from "../ports.ts";
import { turnOrchestrationSchema } from "../../../../../../packages/domain/src/transversal.ts";
import type { ConversationalIntent, TransferProposal, TurnOrchestration, InterlocutorPresentation } from "../../../../../../packages/domain/src/transversal.ts";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

export function createTransversalOrchestrator(ports: TransversalPorts): TransversalOrchestrator {
  return {
    async orchestrateTurn(identity, turn) {
      const check = () => turn.signal?.throwIfAborted();
      check();
      let state = await ports.threads.read(identity, turn.threadId);
      check();
      if (state.tenantId !== identity.tenantId || state.actorId !== identity.actorId || state.threadId !== turn.threadId) throw Error("TENANT_MISMATCH");
      const presentations: InterlocutorPresentation[] = [];
      let intent: ConversationalIntent = { schemaVersion: 1, kind: "none", mentions: [], classifier: "none", confidence: 1, inputDigest: digest(turn.text), authority: "none" };
      let bridge: TurnOrchestration["bridge"] = null;
      const finish = (continueWithFast = true) => turnOrchestrationSchema.parse({
        schemaVersion: 1, intent, presentations, nextInterlocutor: state.current,
        revision: state.revision, profileDigest: state.profileDigest, bridge,
        errand: null, humanMessage: null, continueWithFast, authority: "none",
      });
      const manual = turn.selectedPersonaId && !(state.current.kind === "persona" && state.current.personaId === turn.selectedPersonaId);
      if (manual) {
        intent = { ...intent, kind: "transfer", mentions: [{ text: turn.selectedPersonaId!, start: 0, end: 0 }] };
      } else {
        const entries = await ports.directory.list(identity);
        check();
        intent = await ports.classifier.classify(identity, { text: turn.text, current: state.current, names: entries.map(e => e.display.displayName), signal: turn.signal });
        check();
      }
      if (intent.kind === "none") return finish();
      if (intent.kind !== "transfer" && intent.kind !== "return") return finish();
      const mention = intent.mentions[0]?.text ?? (intent.kind === "return" ? "LAIA" : "");
      const resolved = await ports.directory.resolve(identity, mention);
      check();
      if (resolved.status !== "resolved") {
        presentations.push({ schemaVersion: 1, threadId: turn.threadId, proposalId: null, phase: resolved.status === "ambiguous" ? "clarify" : "denied", to: null, display: null, line: resolved.status === "ambiguous" ? "¿Con quién quieres hablar?" : "No encuentro ese interlocutor.", options: resolved.status === "ambiguous" ? resolved.candidates : [], reason: resolved.status === "ambiguous" ? "TARGET_AMBIGUOUS" : "TARGET_NOT_FOUND", revision: null, authority: "none" });
        return finish(resolved.status !== "ambiguous");
      }
      const target = resolved.candidate;
      if (manual && (target.ref.kind !== "persona" || target.ref.personaId !== turn.selectedPersonaId)) throw Error("TARGET_NOT_AUTHORIZED");
      if (target.ref.kind === "human") return finish();
      const key = digest(JSON.stringify([identity.tenantId, identity.actorId, turn.threadId, turn.runId]));
      const proposal: TransferProposal = { schemaVersion: 1, proposalId: key, idempotencyKey: key, tenantId: identity.tenantId, actorId: identity.actorId, threadId: turn.threadId, originRunId: turn.runId, from: state.current, to: target.ref, reason: intent.kind === "return" ? "return_request" : "human_request", intent, expectedRevision: state.revision, createdAt: ports.clock.now().toISOString(), authority: "none" };
      const decision = await ports.authority.decide(identity, proposal);
      check();
      if (decision.proposalId !== proposal.proposalId) throw Error("POLICY_DENIED");
      const present = (phase: InterlocutorPresentation["phase"], receipt: Parameters<TransversalPorts["presenter"]["present"]>[0]["receipt"] = null) => {
        presentations.push(ports.presenter.present({ threadId: turn.threadId, proposal, phase, target, decision, receipt }));
      };
      if (decision.status !== "allowed") {
        present(decision.status === "clarify" ? "clarify" : "denied");
        return finish(decision.status !== "clarify");
      }
      present("connecting");
      check();
      const receipt = await ports.threads.apply(identity, proposal, decision);
      check();
      state = await ports.threads.read(identity, turn.threadId);
      check();
      if (receipt.state === "stale") {
        presentations.push({ schemaVersion: 1, threadId: turn.threadId, proposalId: proposal.proposalId, phase: "denied", to: target.ref, display: target.display, line: "La conversación ha cambiado.", options: [], reason: "STALE_REVISION", revision: null, authority: "none" });
        return finish();
      }
      if (receipt.tenantId !== identity.tenantId || receipt.threadId !== turn.threadId || receipt.proposalId !== proposal.proposalId || receipt.decisionId !== decision.decisionId || JSON.stringify(receipt.to) !== JSON.stringify(state.current) || state.revision !== receipt.revisionAfter) throw Error("STALE_REVISION");
      bridge = await ports.bridge.build(identity, { threadId: turn.threadId, receipt, budgetBytes: 12000 });
      check();
      present(intent.kind === "return" ? "returned" : "connected", receipt);
      return finish();
    },
  };
}
