// Orchestration only: the existing runner owns authorization and the durable
// save_artifact claim. Compiling is pure and must not pretend to be an effect.
import { z } from "zod";
import { createHash } from "node:crypto";
import type { ExecutionContext, PlanStep } from "../../../../../packages/domain/src/index.ts";
import type { CapabilityRunner, CapabilityStepReceipt } from "../execution/capability-runner.ts";
import { canonical, sha256 } from "../../../../../packages/domain/src/actors/compiler.ts";
import { BRANDING_TOKEN_CAPABILITY, type BrandingTokenRequest } from "./branding-package.ts";

const brandingDigest = (value: unknown) => sha256(canonical(value));
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const artifact = z.strictObject({ name:z.string().regex(/^[a-z][a-z0-9-]*\.tokens\.(css|json)$/),
  content:z.string(),sha256:hash,mediaType:z.enum(["text/css","application/json"]) });
const outputSchema = z.object({
  status:z.enum(["compiled","needs_review"]), artifacts:z.array(artifact).max(2),
  report:z.object({passed:z.boolean()}).passthrough(),
  manifest:z.object({tenantId:z.string(),sourceRef:z.string(),sourceDigest:hash,revision:z.number().int(),artifacts:z.array(z.unknown())}).passthrough(),
  manifestDigest:hash,
}).strict();

export async function executeBrandingVertical(
  runner: Pick<CapabilityRunner,"readWithResult"|"runWithResult">,
  ctx: ExecutionContext,
  steps: {compile:PlanStep; save:PlanStep},
  request: BrandingTokenRequest,
  pins: {compile:string;save:string},
  assertCurrent:()=>Promise<void>,
  signal?:AbortSignal,
): Promise<{result:z.infer<typeof outputSchema>;receipt:CapabilityStepReceipt|null}> {
  if (!ctx.taskId || steps.compile.id===steps.save.id ||
      steps.compile.capabilityId!==BRANDING_TOKEN_CAPABILITY || steps.save.capabilityId!=="save_artifact")
    throw Error("BRANDING_VERTICAL_BINDING_INVALID");
  const check=async()=>{signal?.throwIfAborted();await assertCurrent();signal?.throwIfAborted();};
  if (!steps.save.dependsOn.includes(steps.compile.id)) throw Error("BRANDING_STEP_DEPENDENCY_REQUIRED");
  await check();
  const read=await runner.readWithResult(ctx,{...steps.compile,inputs:{...request}},
    {expectedContractDigest:hash.parse(pins.compile),beforeDispatch:check,signal});
  if(read.contractDigest!==pins.compile)throw Error("BRANDING_READ_CONTRACT_MISMATCH");
  const result=outputSchema.parse(read.value);
  const manifest=result.manifest;
  if(manifest.tenantId!==ctx.tenantId||manifest.sourceRef!==request.sourceRef||
     manifest.sourceDigest!==request.sourceDigest||manifest.revision!==request.revision)
    throw Error("BRANDING_OUTPUT_SCOPE_MISMATCH");
  if(brandingDigest(manifest)!==result.manifestDigest || brandingDigest(manifest.artifacts)!==brandingDigest(result.artifacts.map(({content,...a})=>a)))
    throw Error("BRANDING_MANIFEST_INTEGRITY");
  for(const a of result.artifacts) {
    if(createHash("sha256").update(a.content,"utf8").digest("hex")!==a.sha256 ||
       a.mediaType!==(a.name.endsWith(".css")?"text/css":"application/json"))
      throw Error("BRANDING_ARTIFACT_INTEGRITY");
  }
  if(result.status==="needs_review") {
    if(result.report.passed||result.artifacts.length)throw Error("BRANDING_REVIEW_RESULT_INVALID");
    return {result,receipt:null};
  }
  if(!result.report.passed||!result.artifacts.length||new Set(result.artifacts.map(a=>a.name)).size!==result.artifacts.length)
    throw Error("BRANDING_COMPILE_RESULT_INVALID");
  await check();
  const data={title:"Brand design tokens "+request.revision,summary:"Compiled design tokens "+result.manifestDigest,data:result};
  if(Buffer.byteLength(JSON.stringify(data),"utf8")>64000)throw Error("BRANDING_ARTIFACT_BUDGET");
  const receipt=await runner.runWithResult(ctx,{...steps.save,inputs:data},
    {expectedContractDigest:hash.parse(pins.save),beforeDispatch:check,signal});
  if(receipt.tenantId!==ctx.tenantId||receipt.operationId!==ctx.taskId||receipt.stepId!==steps.save.id||
     receipt.owner!==ctx.owner||receipt.contractDigest!==pins.save||receipt.capabilityId!=="save_artifact"||receipt.outcome!=="confirmed")throw Error("BRANDING_RECEIPT_INVALID");
  return {result,receipt};
}
