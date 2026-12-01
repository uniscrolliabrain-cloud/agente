import {z} from "zod";
const digest=z.string().regex(/^[a-f0-9]{64}$/);
const admission=z.strictObject({
 tenantId:z.string().min(1),owner:z.string().min(1),repositoryId:z.string().min(1),
 revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:digest,sessionId:z.uuid(),
 image:z.string().regex(/^[a-z0-9][a-z0-9._:/-]*@sha256:[a-f0-9]{64}$/),
 limits:z.strictObject({memoryMiB:z.number().int().min(128).max(8192),cpus:z.number().min(.25).max(4),pids:z.number().int().min(16).max(512),workspaceMiB:z.number().int().min(64).max(4096)}),
 network:z.literal("none"),dependencyFetch:z.literal("separate_review_required"),productionSecrets:z.literal(false)
});
export type CodeSandboxAdmission=z.infer<typeof admission>;
// Structural validation only. The canonical runner and trusted provider must
// independently authorize, provision, inspect and reconcile the actual resource.
export function parseCodeSandboxAdmission(raw:unknown){return admission.parse(raw);}

import {codeSandboxSessionSchema} from "../../../../../packages/domain/src/code-sandbox-session.ts";
import {toSandboxSession} from "./code-sandbox-adapter.ts";
import type {CodeOnboardingPlanStore} from "./code-onboarding-plan-store.ts";
type Plan=Awaited<ReturnType<CodeOnboardingPlanStore["get"]>>;
// Trusted host supplies the stored plan and resolved session, never client claims.
export function bindCodeSandboxAdmission(raw:unknown,sessionRaw:unknown,plan:Plan,now=Date.now()){
 const a=parseCodeSandboxAdmission(raw),s=codeSandboxSessionSchema.parse(sessionRaw);
 if(a.sessionId!==s.id||a.tenantId!==s.scope.tenantId||a.owner!==s.scope.owner||a.repositoryId!==s.scope.repositoryId||a.revision!==s.scope.revision)throw Error("CODE_SANDBOX_SCOPE_MISMATCH");
 if(plan.state!=="candidate"||plan.tenantId!==a.tenantId||plan.repositoryId!==a.repositoryId||plan.revision!==a.revision||plan.planDigest!==a.planDigest||plan.missingManifestInspection.length||plan.units.some(u=>u.toolchain==="python"))throw Error("CODE_SANDBOX_PLAN_MISMATCH");
 return {admission:a,session:toSandboxSession(s,now)};
}

const dependencyReceipt=z.strictObject({
 tenantId:z.string().min(1),owner:z.string().min(1),repositoryId:z.string().min(1),
 revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:digest,image:z.string(),
 unitRoot:z.string(),toolchain:z.string(),lockDigest:digest,artifactDigest:digest,
 receiptId:z.string().min(1),state:z.literal("confirmed"),productionSecrets:z.literal(false),
 scriptsExecuted:z.literal(false)
});
// Receipts must be resolved from trusted custody by the host. This function
// only checks bindings; it does not fetch dependencies or attest their bytes.
export function bindCodeDependencyReceipts(a:CodeSandboxAdmission,plan:Plan,raw:unknown){
 const receipts=z.array(dependencyReceipt).max(256).parse(raw);
 if(plan.state!=="candidate"||plan.planDigest!==a.planDigest||plan.tenantId!==a.tenantId||plan.repositoryId!==a.repositoryId||plan.revision!==a.revision||receipts.length!==plan.units.length)throw Error("CODE_DEPENDENCY_PLAN_MISMATCH");
 const byUnit=new Map(receipts.map(r=>[JSON.stringify([r.unitRoot,r.toolchain]),r]));
 if(byUnit.size!==receipts.length||new Set(receipts.map(r=>r.receiptId)).size!==receipts.length)throw Error("CODE_DEPENDENCY_RECEIPT_DUPLICATE");
 return plan.units.map(u=>{
  const r=byUnit.get(JSON.stringify([u.root,u.toolchain]));
  if(!r||!u.lockDigest||r.lockDigest!==u.lockDigest||r.tenantId!==a.tenantId||r.owner!==a.owner||r.repositoryId!==a.repositoryId||r.revision!==a.revision||r.planDigest!==a.planDigest||r.image!==a.image)throw Error("CODE_DEPENDENCY_RECEIPT_MISMATCH");
  return r;
 });
}
