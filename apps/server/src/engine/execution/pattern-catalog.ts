import { governedSopPath } from "./sop-fence.ts";
import { z } from "zod";
import { digest } from "../cognition/v2/storage.ts";
import { semanticLexiconSchema, resolveSemanticBinding } from "../../../../../packages/domain/src/semantic-lexicon.ts";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import { sopStepSchema } from "../../../../../packages/domain/src/sop.ts";
import type { CapabilityProvider } from "../capabilities/registry.ts";
import { reconcileCapabilityInventory, residualSchema } from "./capability-inventory.ts";
import type { WorkspaceModule } from "../../../../../packages/workspaces/src/contracts/index.ts";

/** A discovery projection, never an execution grant or a registration API. */
export class PatternCatalog {
  constructor(private readonly provider: CapabilityProvider, private readonly hasExecutor:(id:string)=>boolean=()=>false) {}
  async reconcileInventory(tenantId:string, inventory:unknown, candidates:unknown, workspaces:readonly WorkspaceModule[], lexicon:unknown) {
    const report=reconcileCapabilityInventory(inventory,candidates,workspaces,await this.list(tenantId),lexicon);
    return {tenantId,report,authority:"none" as const};
  }
  async reconcileCandidates(tenantId:string, raw:unknown, rawLexicon:unknown) {
    const id=z.string().min(1).max(200);
    const input=z.strictObject({sourceRevision:z.string().regex(/^[a-f0-9]{40}$/),status:z.literal("design-only"),
      candidates:z.array(z.strictObject({documentKey:id,title:id,actors:z.array(id),references:z.array(z.strictObject({nativeId:id,sources:z.array(id).min(1)})),
        status:z.literal("design-only"),ordered:z.literal(false),authority:z.literal("none"),requiredDesign:z.array(id)})).max(1000),residual:z.array(residualSchema).max(10000).optional()}).parse(raw);
    const lexicon=semanticLexiconSchema.parse(rawLexicon);
    const catalog=new Map((await this.list(tenantId)).map(c=>[c.capabilityId,c]));
    const keys=new Set<string>();
    return input.candidates.map(candidate=>{
      if(keys.has(candidate.documentKey))throw Error("PATTERN_CANDIDATE_DUPLICATE");
      keys.add(candidate.documentKey);
      return {...candidate,sourceRevision:input.sourceRevision,lexiconRevision:lexicon.revision,
        reconciliation:candidate.references.flatMap(ref=>ref.sources.map(source=>{
          const binding=lexicon.bindings.find(b=>b.source===source&&b.nativeId===ref.nativeId&&b.semantic.family==="capability");
          const nativeId=binding?resolveSemanticBinding(lexicon,"capability-registry",binding.semantic):null;
          const contract=nativeId?catalog.get(nativeId):undefined;
          return {source,nativeId:ref.nativeId,semantic:binding?.semantic??null,capabilityId:nativeId,
            version:contract?.version??null,status:!binding?"unmapped":!contract?"unavailable":!contract.sopCompatible?"not-sop-compatible":contract.sopGovernedPath?"catalog-match":"not-sop-executable"};
        })),authority:"none" as const};
    });
  }
  async list(tenantId: string) { return (await this.snapshot(tenantId)).entries; }
  async snapshot(tenantId: string) {
    if (!tenantId.trim()) throw Error("PATTERN_TENANT_REQUIRED");
    const bundle = this.provider.resolveBundle ? await this.provider.resolveBundle(tenantId,true) : null;
    const contracts = (bundle ? bundle.capabilities : await this.provider.list(tenantId)).map(raw => capabilityContractSchema.parse(raw));
    const ids = new Set<string>();
    for (const contract of contracts) {
      if (ids.has(contract.id)) throw Error("PATTERN_DUPLICATE_CAPABILITY");
      ids.add(contract.id);
    }
    const entries = contracts.sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0).map(contract => ({
      capabilityId: contract.id, version: contract.version, name: contract.name, contractDigest:digest(contract),
      executorInstalled: this.hasExecutor(contract.id),
      kind: contract.kind, inputs: structuredClone(contract.inputs), outputs: structuredClone(contract.outputs),
      risk: contract.risk, sideEffects: structuredClone(contract.sideEffects),
      permissions: [...contract.permissions], requiresApproval: contract.requiresApproval,
      preconditions: [...contract.preconditions], idempotency: contract.idempotency,
      retryable: contract.retryable, compensatable: contract.compensatable,
      compensationId: contract.compensationId,
      sopCompatible: sopStepSchema.shape.tool.safeParse(contract.id).success,
      // SOP_GOVERNED_PATH_V1 - camino real en el executor gobernado; null = se deniega.
      sopGovernedPath: governedSopPath({ capabilityId: contract.id, requiresApproval: contract.requiresApproval,
        idempotency: contract.idempotency, sideEffects: contract.sideEffects, kind:contract.kind, risk:contract.risk,
        executorInstalled:this.hasExecutor(contract.id) }),
      authority: "none" as const,
    }));
    return {entries,bundleRevision:bundle?.version??null,publicationDigest:bundle?.publicationDigest??null};
  }
}