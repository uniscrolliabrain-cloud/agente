import {z} from "zod";
const digest=z.string().regex(/^[a-f0-9]{64}$/);
const evidence=z.strictObject({stage:z.enum(["build","test"]),operationKey:digest,revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:digest,units:z.array(z.strictObject({root:z.string(),toolchain:z.string(),lockDigest:digest,command:z.array(z.string().min(1).max(256)).min(1).max(32),exitCode:z.number().int().min(0).max(255),logDigest:digest,logBytes:z.number().int().min(0).max(131072),artifactDigest:digest.optional(),testsExecuted:z.number().int().nonnegative().optional()})).min(1).max(128)});
type Expected={stage:"build"|"test";operationKey:string;revision:string;planDigest:string;units:readonly {root:string;toolchain:string;lockDigest?:string|null}[]};
export function verifyCodeBuildEvidence(raw:unknown,expected:Expected){
 const e=evidence.parse(raw);
 if(e.stage!==expected.stage||e.operationKey!==expected.operationKey||e.revision!==expected.revision||e.planDigest!==expected.planDigest||e.units.length!==expected.units.length)throw Error("CODE_BUILD_EVIDENCE_BINDING");
 const observed=new Map(e.units.map(u=>[JSON.stringify([u.root,u.toolchain]),u]));
 if(observed.size!==expected.units.length)throw Error("CODE_BUILD_DUPLICATE_UNIT");
 for(const unit of expected.units){
  const u=observed.get(JSON.stringify([unit.root,unit.toolchain]));
  if(!u||u.lockDigest!==unit.lockDigest||u.exitCode!==0)throw Error("CODE_BUILD_UNIT_UNCONFIRMED");
  if(e.stage==="build"&&!u.artifactDigest)throw Error("CODE_BUILD_ARTIFACT_MISSING");
  if(e.stage==="test"&&(!u.testsExecuted||u.testsExecuted<1))throw Error("CODE_TEST_EXECUTION_MISSING");
 }
 return e;
}
