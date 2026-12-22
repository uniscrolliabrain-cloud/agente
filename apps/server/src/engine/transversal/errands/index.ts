// TRANSVERSAL_ERRANDS_V1 - «dile a Ana que…». El encargo se guarda durante el turno y
// avanza después, en el worker de Slow que ya existe: registrado -> en cola -> terminado.
// Cada paso es idempotente y se puede repetir tras una caída; el resultado sale de Slow,
// que propone y nunca ejecuta, y se entrega a la persona que lo pidió.
import { cognitiveIdentitySchema, type CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { errandSchema, type Errand, type TransversalDelivery } from "../../../../../../packages/domain/src/transversal.ts";
import type { SlowCognitionQueue, SlowInput } from "../../cognition/v2/slow.ts";
import { digest } from "../../cognition/v2/storage.ts";
import type { DeliveryInbox, ErrandService, HumanChannel, InterlocutorDirectory, TransversalClock, TransversalEventSink } from "../ports.ts";
import type { ErrandStorage } from "./storage.ts";
export { ErrandStorage, ensureSchema } from "./storage.ts";

type Input = Parameters<ErrandService["propose"]>[1];
export interface ErrandJob { id: string; state: string; result: { title: string; body: string; proposals: number } | null }
export interface ErrandDependencies {
  storage: Pick<ErrandStorage, "insert" | "read" | "listForThread" | "compareAndSet" | "pending">;
  clock: TransversalClock;
  directory: Pick<InterlocutorDirectory, "list">;
  humans: Pick<HumanChannel, "send">;
  deliveries: Pick<DeliveryInbox, "record">;
  events: TransversalEventSink;
  slow: Pick<SlowCognitionQueue, "enqueue">;
  /** Fresh identity of the human, or null when access ended. */
  identityFor(tenantId: string, actorId: string): Promise<CognitiveIdentity | null>;
  /** Run ambient scope of the human the errand belongs to. */
  asHuman<T>(identity: CognitiveIdentity, work: () => Promise<T>): Promise<T>;
  /** The human turn that asked for it: evidence only exists once it has a receipt. */
  origin(identity: CognitiveIdentity, errand: Errand): Promise<{ state: "pending" } | { state: "failed" } | { state: "completed"; origin: NonNullable<SlowInput["origin"]> }>;
  /** Assignee's authorized profile and the conversation, as Slow input. Null: no longer authorized. */
  brief(identity: CognitiveIdentity, errand: Errand, origin: NonNullable<SlowInput["origin"]>): Promise<Pick<SlowInput, "prompt" | "evidence"> | null>;
  job(identity: CognitiveIdentity, jobId: string): Promise<ErrandJob | null>;
}

const NEXT: Record<Errand["state"], readonly Errand["state"][]> = {
  proposed: ["accepted", "denied", "failed", "cancelled"], pending_approval: ["accepted", "denied", "cancelled"],
  accepted: ["running", "completed", "failed", "cancelled"], running: ["completed", "failed", "cancelled"],
  completed: [], failed: [], cancelled: [], denied: [],
};
/** Permanent refusals of the Slow queue; anything else is retried on the next tick. */
const REFUSED = new Set(["DENIED", "EVIDENCE_DENIED", "EVIDENCE_REVOKED", "SLOW_ORIGIN_DENIED", "REVOKED", "UNRESOLVABLE_EVIDENCE", "IDEMPOTENCY_CONFLICT"]);
const ORPHAN_MS = 10 * 60_000;

export class TransversalErrandService implements ErrandService {
  constructor(private readonly d: ErrandDependencies) {}

  async propose(raw: CognitiveIdentity, input: Input): Promise<Errand> {
    const identity = cognitiveIdentitySchema.parse(raw), d = this.d;
    if (identity.actorId !== identity.owner || identity.purpose !== "chat") throw Error("ERRAND_ORIGIN_DENIED");
    const now = d.clock.now().toISOString();
    const key = digest(["transversal-errand-v1", identity.tenantId, identity.actorId, input.threadId, input.originRunId, input.assignee, input.instruction]);
    const { errand, inserted } = await d.storage.insert(identity, errandSchema.parse({
      schemaVersion: 1, errandId: `errand:${key}`, idempotencyKey: key, tenantId: identity.tenantId, requestedBy: identity.actorId,
      threadId: input.threadId, originRunId: input.originRunId, from: input.from, assignee: input.assignee, instruction: input.instruction,
      contextBridgeDigest: input.bridge?.digest ?? null, deliverTo: { actorId: identity.actorId, threadId: input.threadId },
      state: "proposed", operationProposalId: null, receiptId: null, createdAt: now, updatedAt: now, authority: "none",
    }));
    if (inserted) await this.announce(identity, errand);
    if (errand.state !== "proposed") return errand;
    const permitted = input.assignee.kind !== "home" && (await d.directory.list(identity)).some(c => digest(c.ref) === digest(input.assignee));
    if (!permitted) return this.change(identity, errand, { state: "denied" });
    return errand.assignee.kind === "human" ? this.tell(identity, errand) : errand;
  }
  async read(identity: CognitiveIdentity, errandId: string) { return this.d.storage.read(cognitiveIdentitySchema.parse(identity), errandId); }
  async listForThread(identity: CognitiveIdentity, threadId: string) { return this.d.storage.listForThread(cognitiveIdentitySchema.parse(identity), threadId); }

  /** One bounded pass over a company's open errands. Safe to repeat and to run twice at once. */
  async advance(tenantId: string, limit = 20): Promise<number> {
    let moved = 0; const errors: unknown[] = [];
    for (const errand of await this.d.storage.pending(tenantId, limit)) {
      try {
        const identity = await this.d.identityFor(tenantId, errand.requestedBy);
        if (!identity) continue; // Access ended: nothing is read, done or delivered on that person's behalf.
        if (await this.d.asHuman(identity, () => this.step(identity, errand))) moved++;
      } catch (error) { if (!(error instanceof Error && error.message === "ERRAND_STALE_STATE")) errors.push(error); }
    }
    if (errors.length) throw new AggregateError(errors, "TRANSVERSAL_ERRANDS_INCOMPLETE");
    return moved;
  }
  private async step(identity: CognitiveIdentity, errand: Errand): Promise<boolean> {
    const d = this.d, jobId = digest([identity.tenantId, identity.actorId, errand.idempotencyKey]);
    if (errand.assignee.kind === "human") { await this.tell(identity, errand); return true; }
    if (errand.state === "proposed") {
      const origin = await d.origin(identity, errand);
      if (origin.state === "pending") {
        if (d.clock.now().getTime() - Date.parse(errand.createdAt) < ORPHAN_MS) return false;
        return this.close(identity, errand, null, "failed", "El turno en el que se pidió no llegó a completarse. Vuelve a pedirlo.");
      }
      if (origin.state === "failed") return this.close(identity, errand, null, "failed", "El turno en el que se pidió no llegó a completarse. Vuelve a pedirlo.");
      const brief = await d.brief(identity, errand, origin.origin);
      if (!brief) return this.close(identity, errand, null, "denied", "Ese profesional ya no está disponible.");
      try { await d.slow.enqueue({ identity, origin: origin.origin, ...brief }, errand.idempotencyKey); }
      catch (error) {
        // Queued just before a restart: the key belongs to this errand alone and the professional was
        // authorized again above. The first job keeps its evidence; fresher knowledge does not replace it.
        if (error instanceof Error && error.message === "IDEMPOTENCY_CONFLICT" && await d.job(identity, jobId)) {
          await this.change(identity, errand, { state: "accepted" }); return true;
        }
        if (!(error instanceof Error && REFUSED.has(error.message))) throw error;
        return this.close(identity, errand, null, "failed", "El perfil o los permisos cambiaron antes de empezar. Vuelve a pedirlo.");
      }
      await this.change(identity, errand, { state: "accepted" });
      return true;
    }
    const job = await d.job(identity, jobId);
    if (!job) return false;
    if (job.state === "running" && errand.state === "accepted") { await this.change(identity, errand, { state: "running" }); return true; }
    if (job.state === "failed" || job.state === "cancelled") return this.close(identity, errand, digest([jobId, job.state]), job.state, "No se ha podido completar el trabajo.");
    if (job.state !== "completed" || !job.result) return false;
    const extra = job.result.proposals ? `\n\nIncluye ${job.result.proposals} operación(es) propuesta(s): no se han ejecutado; están en Revisión a la espera de tu decisión.` : "";
    return this.close(identity, errand, digest([jobId, "completed"]), "completed", `${job.result.title}\n\n${job.result.body}`, extra);
  }
  /** The delivery is written first and is idempotent: a crash in between repeats, never loses it. */
  private async close(identity: CognitiveIdentity, errand: Errand, receiptId: string | null, state: "completed" | "failed" | "cancelled" | "denied", text: string, extra = ""): Promise<boolean> {
    const room = 7900 - extra.length, body = text.length <= room ? text : text.slice(0, room) + "… [recortado]";
    const delivery: TransversalDelivery = {
      deliveryId: `delivery:${errand.idempotencyKey}`, tenantId: identity.tenantId, recipientActorId: errand.deliverTo.actorId,
      humanOrigin: { threadId: errand.threadId, runId: errand.originRunId }, source: errand.assignee, kind: "errand_result", errandId: errand.errandId,
      summary: body + extra, receiptId, effectState: state === "completed" ? "not_applicable" : "failed", createdAt: this.d.clock.now().toISOString(), readAt: null,
    };
    await this.d.deliveries.record(identity, delivery);
    await this.change(identity, errand, { state, receiptId });
    return true;
  }
  private async tell(identity: CognitiveIdentity, errand: Errand): Promise<Errand> {
    if (errand.assignee.kind !== "human") throw Error("ERRAND_ASSIGNEE");
    const message = await this.d.humans.send(identity, { toActorId: errand.assignee.actorId, text: errand.instruction, idempotencyKey: errand.idempotencyKey, draftedBy: null });
    if (message.tenantId !== identity.tenantId || message.fromActorId !== identity.actorId || message.toActorId !== errand.assignee.actorId) throw Error("ERRAND_MESSAGE_SCOPE");
    return this.change(identity, errand, { state: "accepted", receiptId: message.messageId });
  }
  private async change(identity: CognitiveIdentity, previous: Errand, patch: Partial<Pick<Errand, "state" | "receiptId">>): Promise<Errand> {
    if (patch.state && !NEXT[previous.state].includes(patch.state)) throw Error("ERRAND_ILLEGAL_TRANSITION");
    if (patch.state === "completed" && !patch.receiptId) throw Error("ERRAND_RECEIPT_REQUIRED");
    const next = errandSchema.parse({ ...previous, ...patch, updatedAt: this.d.clock.now().toISOString() });
    if (!await this.d.storage.compareAndSet(identity, previous, next)) throw Error("ERRAND_STALE_STATE");
    await this.announce(identity, next);
    return next;
  }
  private announce(identity: CognitiveIdentity, errand: Errand) {
    return this.d.events.emit(identity, "transversal.errand.updated", { errandId: errand.errandId, threadId: errand.threadId, state: errand.state });
  }
}
