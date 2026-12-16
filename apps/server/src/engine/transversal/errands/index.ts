import { cognitiveIdentitySchema, type CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { operationProposalSchema, type OperationProposal } from "../../../../../../packages/domain/src/operation-proposal.ts";
import { errandSchema, contextBridgeSchema, type Errand } from "../../../../../../packages/domain/src/transversal.ts";
import type { AuthorityPort } from "../../authority/contract.ts";
import type { SlowCognitionQueue, SlowInput } from "../../cognition/v2/slow.ts";
import { digest } from "../../cognition/v2/storage.ts";
import type { ErrandService, HumanChannel, InterlocutorDirectory, TransversalClock, TransversalEventSink } from "../ports.ts";
import type { ErrandStorage } from "./storage.ts";
export { ErrandStorage, ensureSchema } from "./storage.ts";

type Input = Parameters<ErrandService["propose"]>[1];
type Plan = { kind:"operation"; proposal:OperationProposal; context:Parameters<AuthorityPort["authorize"]>[1] }
  | { kind:"slow"; input:SlowInput } | { kind:"denied" };
export interface ErrandDependencies {
  storage: Pick<ErrandStorage,"insert"|"read"|"listForThread"|"compareAndSet">;
  clock: TransversalClock;
  directory: InterlocutorDirectory;
  authority: Pick<AuthorityPort,"authorize">;
  slow: Pick<SlowCognitionQueue,"enqueue">;
  humans: HumanChannel;
  events: TransversalEventSink;
  // Trusted composition, not model output. Must bind published role, origin, evidence and bridge.
  authorizeOrigin(identity:CognitiveIdentity,input:Input):Promise<boolean>;
  plan(identity:CognitiveIdentity,errand:Errand,bridge:Input["bridge"]):Promise<Plan>;
}
export class TransversalErrandService implements ErrandService {
  constructor(private readonly deps?: ErrandDependencies) {}
  private get d():ErrandDependencies {
    if (!this.deps) throw Error("ERRAND_DEPENDENCIES_REQUIRED");
    return this.deps;
  }
  async propose(raw:CognitiveIdentity,input:Input):Promise<Errand> {
    const identity=cognitiveIdentitySchema.parse(raw);
    const d=this.d;
    if (!await d.authorizeOrigin(identity,input)) throw Error("ERRAND_ORIGIN_DENIED");
    const bridge=input.bridge ? contextBridgeSchema.parse(input.bridge):null;
    if (bridge && (bridge.tenantId!==identity.tenantId || bridge.actorId!==identity.actorId ||
        bridge.threadId!==input.threadId || digest(bridge.to)!==digest(input.assignee))) throw Error("ERRAND_BRIDGE_DENIED");
    const key=digest([identity.tenantId,identity.actorId,input.threadId,input.originRunId,input.from,input.assignee,input.instruction,bridge?.digest??null]);
    const now=d.clock.now().toISOString();
    const initial=errandSchema.parse({schemaVersion:1,errandId:d.clock.id("errand"),idempotencyKey:key,
      tenantId:identity.tenantId,requestedBy:identity.actorId,threadId:input.threadId,originRunId:input.originRunId,
      from:input.from,assignee:input.assignee,instruction:input.instruction,contextBridgeDigest:bridge?.digest??null,
      deliverTo:{actorId:identity.actorId,threadId:input.threadId},state:"proposed",operationProposalId:null,
      receiptId:null,createdAt:now,updatedAt:now,authority:"none"});
    const {errand,inserted}=await d.storage.insert(identity,initial);
    if (!inserted) return errand;
    await d.events.emit(identity,"transversal.errand.updated",{errandId:errand.errandId,state:errand.state});
    const permitted=(await d.directory.list(identity)).some(candidate=>digest(candidate.ref)===digest(input.assignee));
    if (!permitted || input.assignee.kind==="default") return this.change(identity,errand,{state:"denied"});
    if (input.assignee.kind==="human") {
      const message=await d.humans.send(identity,{toActorId:input.assignee.actorId,text:input.instruction,
        idempotencyKey:key,draftedBy:input.from.kind==="persona"?input.from:null});
      if (message.tenantId!==identity.tenantId || message.fromActorId!==identity.actorId || message.toActorId!==input.assignee.actorId) throw Error("ERRAND_MESSAGE_SCOPE");
      return this.change(identity,errand,{state:"accepted"});
    }
    const plan=await d.plan(identity,errand,bridge);
    if (plan.kind==="denied") return this.change(identity,errand,{state:"denied"});
    if (plan.kind==="slow") {
      if (plan.input.identity.tenantId!==identity.tenantId || plan.input.identity.actorId!==identity.actorId ||
          plan.input.origin?.threadId!==input.threadId || plan.input.origin?.runId!==input.originRunId) throw Error("ERRAND_SLOW_SCOPE");
      await d.slow.enqueue(plan.input,key);
      return this.change(identity,errand,{state:"accepted"});
    }
    const proposal=operationProposalSchema.parse({...plan.proposal,idempotencyKey:key});
    if (proposal.tenantId!==identity.tenantId || proposal.proposer.kind!=="human" ||
        proposal.proposer.actorId!==identity.actorId || proposal.proposer.surface!=="chat-transversal" ||
        proposal.schemaVersion!==2 || !proposal.executorRoleId || plan.context.tenantId!==identity.tenantId) throw Error("ERRAND_OPERATION_SCOPE");
    const result=await d.authority.authorize(proposal,plan.context);
    if (result.proposalId!==proposal.id) throw Error("ERRAND_DECISION_MISMATCH");
    return this.change(identity,errand,{state:result.status,operationProposalId:proposal.id});
  }
  private async change(identity:CognitiveIdentity,previous:Errand,patch:Partial<Pick<Errand,"state"|"operationProposalId">>):Promise<Errand> {
    const next=errandSchema.parse({...previous,...patch,updatedAt:this.d.clock.now().toISOString()});
    if (!await this.d.storage.compareAndSet(identity,previous,next)) throw Error("ERRAND_STALE_STATE");
    await this.d.events.emit(identity,"transversal.errand.updated",{errandId:next.errandId,state:next.state});
    return next;
  }
  async read(identity:CognitiveIdentity,errandId:string):Promise<Errand|null> {
    return this.d.storage.read(cognitiveIdentitySchema.parse(identity),errandId);
  }
  async listForThread(identity:CognitiveIdentity,threadId:string):Promise<Errand[]> {
    return this.d.storage.listForThread(cognitiveIdentitySchema.parse(identity),threadId);
  }
}
