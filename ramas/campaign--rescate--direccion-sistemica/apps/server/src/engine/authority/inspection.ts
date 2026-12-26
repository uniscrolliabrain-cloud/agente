import { z } from "zod";
import { operationTargetSchema } from "../../../../../packages/domain/src/operation-proposal.ts";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { PolicyContext } from "../authz/pdp.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { digest as contractDigest } from "../cognition/v2/storage.ts";
import { defaultAuthorityRules } from "./defaults.ts";
import { evaluateAuthority } from "./policy.ts";
import { digest, type GatePorts } from "./gate.ts";
import { singleStep, operationStateSchema } from "./operations.ts";

/** Only read ports: no store mutation, enqueue, release, audit or runner. */
export type InspectionPorts = Pick<GatePorts,"member"|"resolveTarget"|"validateInput"|"executorRole"|"rules">;
export const inspectionRequestSchema = z.strictObject({
  target: operationTargetSchema,
  input: z.record(z.string(),z.unknown()),
  executorRoleId: z.string().min(1).max(200).optional(),
});
export type InspectionRequest = z.infer<typeof inspectionRequestSchema>;

export function inspectionPrincipal(ctx: PolicyContext): string {
  const scope = currentTenantScope();
  if (!scope || !ctx?.actor || ctx.actor.kind !== "human" || !ctx.actor.active ||
      ctx.actor.id !== ctx.actor.userId || ctx.actor.tenantId !== ctx.tenantId ||
      scope.tenantId !== ctx.tenantId || scope.actorId !== ctx.actor.id)
    throw Error("INSPECTION_SCOPE_DENIED");
  return ctx.actor.id;
}

/** No call to authorize(): that method persists even denied proposals.
 * This is a hypothetical human request, never an AuthorityDecision. */
export async function inspectOperation(ports: InspectionPorts,ctx: PolicyContext,raw: unknown) {
  const actorId = inspectionPrincipal(ctx);
  const request = inspectionRequestSchema.parse(raw);
  if (Buffer.byteLength(JSON.stringify(request),"utf8") > 65536) throw Error("INSPECTION_INPUT_LIMIT");
  const checks: string[] = [];
  const finish = (status:"denied"|"incomplete"|"review_required"|"prepared", reason:string,
      detail: Record<string,unknown> = {}) => ({
    mode:"inspection" as const, authority:"none" as const, status,reason,checks:[...checks],
    stoppedBefore:"admission" as const, dispatched:false, ...detail,
  });
  const member = await ports.member(ctx.tenantId,actorId);
  if (!member) return finish("denied","PRINCIPAL_NOT_MEMBER");
  checks.push("membership");
  const target = await ports.resolveTarget(ctx.tenantId,actorId,request.target);
  if (!target) return finish("denied","TARGET_UNAVAILABLE_OR_STALE");
  checks.push("target_resolution");
  const roleId = request.executorRoleId;
  if (!roleId) return finish("incomplete","EXECUTOR_ROLE_REQUIRED");
  if (!await ports.executorRole(ctx.tenantId,roleId,target)) return finish("denied","EXECUTOR_ROLE_DENIED");
  checks.push("executor_role");
  if (!await ports.validateInput(ctx.tenantId,target,request.input)) return finish("denied","INPUT_INVALID");
  checks.push("kernel_input_validation");
  const stored = await ports.rules(ctx.tenantId);
  const rules = stored.length ? stored : defaultAuthorityRules(ctx.tenantId);
  const verdict = evaluateAuthority(rules,{tenantId:ctx.tenantId,proposer:"human",actorId,roles:member.roles,
    target:{kind:target.kind,id:target.id,tags:target.tags,risk:target.risk,effects:target.effects}});
  if (verdict.effect === "deny") return finish("denied","POLICY_DENIED");
  checks.push("authority_policy");
  const detail = {target:{kind:target.kind,id:target.id,digest:target.digest,risk:target.risk,
    effects:target.effects,requiresApproval:target.requiresApproval},policy:verdict.effect};
  if (target.kind === "sop" && !target.procedure)
    return finish("incomplete","LEGACY_SOP_RUNTIME_PREPARATION_NOT_CHECKED",detail);
  // Same state schema and single-step builder as the runtime; no task identity
  // is minted, no interpreter is run, and no step output is fabricated.
  const procedure = target.procedure ?? singleStep(target.id);
  const digests = target.procedure ? target.digests ?? {} : {[target.id]:target.digest};
  if (procedure.steps.some(step=>!digests[step.capabilityId]))
    return finish("incomplete","RUNTIME_CONTRACT_NOT_PINNED",detail);
  // Validate only the fields that can be prepared before admission.
  const prepared = operationStateSchema.omit({decisionId:true}).safeParse({
    procedure,digests,input:request.input,operation:target.operation,
    requiresApproval:target.requiresApproval,reads:target.reads??[],step:0,results:{},
  });
  if (!prepared.success) return finish("incomplete","RUNTIME_STATE_INVALID",detail);
  const freshMember = await ports.member(ctx.tenantId,actorId);
  const freshTarget = await ports.resolveTarget(ctx.tenantId,actorId,request.target);
  const freshRules = await ports.rules(ctx.tenantId);
  if (!freshMember || digest(freshMember)!==digest(member) || !freshTarget || digest(freshTarget)!==digest(target) ||
      digest(freshRules.length?freshRules:defaultAuthorityRules(ctx.tenantId))!==digest(rules) ||
      !await ports.executorRole(ctx.tenantId,roleId,freshTarget))
    return finish("denied","INSPECTION_CONTEXT_CHANGED");
  checks.push("runtime_state_shape","freshness_recheck");
  const review = verdict.effect==="review" || target.requiresApproval;
  return finish(review?"review_required":"prepared",review?"REVIEW_WOULD_BE_REQUIRED":"PRE_ADMISSION_CHECKS_ONLY",{
    ...detail,steps:procedure.steps.map(step=>({id:step.id,capabilityId:step.capabilityId,contractDigest:digests[step.capabilityId]})),
    notChecked:["runtime_pdp","step_outputs","connector_preconditions","claim","dispatch"],
  });
}

export interface CatalogReadPorts {
  installed(): Promise<unknown[]>;
  bundle(tenantId:string): Promise<{capabilities:unknown[];version:number;publicationDigest?:string}>;
  mode:"legacy"|"tenant"|"published";
  hasExecutor(id:string):boolean;
}
/** Only disclose contracts in the tenant bundle, not other installed IDs.
 * Availability is not execution permission; actor role/policy checked by inspect. */
export async function inspectCapabilityCatalog(ports:CatalogReadPorts,ctx:PolicyContext) {
  inspectionPrincipal(ctx);
  const installed=(await ports.installed()).map(c=>capabilityContractSchema.parse(c));
  const snapshot=await ports.bundle(ctx.tenantId);
  const selected=snapshot.capabilities.map(c=>capabilityContractSchema.parse(c));
  const index=new Map(installed.map(c=>[c.id,c]));
  if(index.size!==installed.length || new Set(selected.map(c=>c.id)).size!==selected.length)
    throw Error("INSPECTION_CATALOG_DUPLICATE");
  if(ports.mode==="published"&&!snapshot.publicationDigest)throw Error("INSPECTION_PUBLICATION_REQUIRED");
  const items=selected.slice(0,200).map(c=>{
    const installedContract=index.get(c.id);
    const matches=!!installedContract&&contractDigest(installedContract)===contractDigest(c);
    return {id:c.id,name:c.name,version:c.version,contractDigest:contractDigest(c),
      installed:matches,publication:ports.mode==="published"?"published":ports.mode==="tenant"?"tenant_bundle":"legacy_unpublished",
      executorRegistered:matches&&ports.hasExecutor(c.id),actorAvailability:"not_checked" as const,
      risk:c.risk,requiresApproval:c.requiresApproval};
  });
  return {mode:"inspection" as const,authority:"none" as const,bundleVersion:snapshot.version,
    publicationDigest:snapshot.publicationDigest??null,items,truncated:selected.length>200};
}

/** Display only contract metadata from an exact current selection. The caller
 * must authorize the reference and filter the resulting DTO before disclosure.
 * No raw input values, connection identities or provider configuration. */
export async function describeInspectionCapability(ports:CatalogReadPorts,ctx:PolicyContext,
  reference:{capabilityId:string;contractDigest:string}) {
  inspectionPrincipal(ctx);
  const snapshot=await ports.bundle(ctx.tenantId);
  if(ports.mode==="published"&&!snapshot.publicationDigest)throw Error("INSPECTION_PUBLICATION_REQUIRED");
  const matches=snapshot.capabilities.map(c=>capabilityContractSchema.parse(c)).filter(c=>c.id===reference.capabilityId);
  if(matches.length!==1 || contractDigest(matches[0])!==reference.contractDigest)return null;
  const c=matches[0]!;
  const installed=(await ports.installed()).map(row=>capabilityContractSchema.parse(row)).filter(row=>row.id===c.id);
  if(installed.length!==1||contractDigest(installed[0])!==reference.contractDigest)return null;
  const fresh=await ports.bundle(ctx.tenantId);
  if(fresh.version!==snapshot.version||fresh.publicationDigest!==snapshot.publicationDigest||
      fresh.capabilities.filter(row=>capabilityContractSchema.safeParse(row).success &&
        capabilityContractSchema.parse(row).id===c.id &&
        contractDigest(capabilityContractSchema.parse(row))===reference.contractDigest).length!==1)return null;
  // Only field names and types, never schema defaults/examples/enum values.
  const schema=typeof c.inputs.schema==="object"&&c.inputs.schema!==null?c.inputs.schema:c.inputs;
  const shape=z.object({properties:z.record(z.string(),z.unknown()).optional(),required:z.array(z.string()).optional()}).safeParse(schema);
  const fields=shape.success?Object.entries(shape.data.properties??{}).slice(0,100).map(([name,value])=>{
    const v=z.object({type:z.enum(["string","number","integer","boolean","array","object","null"]).optional()}).safeParse(value);
    return {name,type:v.success?v.data.type??"unspecified":"unspecified",required:shape.data.required?.includes(name)??false};
  }):[];
  return {id:c.id,name:c.name,version:c.version,contractDigest:reference.contractDigest,
    inputFields:fields,inputSchemaDescribed:shape.success&&shape.data.properties!==undefined,
    risk:c.risk,requiresApproval:c.requiresApproval,permissions:c.permissions,
    preconditions:c.preconditions,effects:c.sideEffects.map(e=>({kind:e.kind,reversible:e.reversible})),
    executorRegistered:ports.hasExecutor(c.id)};
}
