import {z} from "zod";
import type {CodeModelPolicyResolver} from "./code-thread-models.ts";

// Explicit deployment configuration. Missing tenant grant or secret denies.
// Separate credential from FAST/SLOW configuration; no global fallback.
const grants=z.record(z.string(),z.strictObject({
 allowedModels:z.array(z.string()).max(10000),
 allowPaid:z.boolean(),
 credentialEnv:z.string().regex(/^CODE_OPENROUTER_KEY_[A-Z0-9_]+$/),
}));
export function codeModelPolicyFromEnvironment(env:NodeJS.ProcessEnv=process.env):CodeModelPolicyResolver{
 return async(tenantId,_owner)=>{
  if(!env.CODE_OPENROUTER_TENANT_POLICY)return null;
  const policy=grants.parse(JSON.parse(env.CODE_OPENROUTER_TENANT_POLICY));
  if(!Object.prototype.hasOwnProperty.call(policy,tenantId))return null;
  const grant=policy[tenantId];
  const apiKey=env[grant.credentialEnv]?.trim();
  if(!apiKey)return null;
  return {allowedModels:grant.allowedModels,allowPaid:grant.allowPaid,apiKey};
 };
}
