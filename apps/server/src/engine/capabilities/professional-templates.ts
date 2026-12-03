import { z } from "zod";
import { skillPackageSchema } from "../skills/marketplace.ts";
import { workspaceTemplateSchema } from "../workspace/registry.ts";
import { digest } from "../cognition/v2/storage.ts";

const templateSchema=z.strictObject({
  tenantId:z.string().min(1).max(100).refine(v=>v!=="system"&&!v.includes(":")),
  package:skillPackageSchema.strict(),
  workspaces:z.array(workspaceTemplateSchema.strict()).max(50),
});

/** Compile a reusable descriptive package from native contracts.
 * No installation, role creation, cross-tenant copying or execution. */
export function compileProfessionalTemplate(raw:unknown, registeredSkillIds:readonly string[], registeredRoleIds:readonly string[]){
  const input=templateSchema.parse(raw);
  const pkg=input.package;
  const skills=new Set(registeredSkillIds),roles=new Set(registeredRoleIds);
  if(skills.size!==registeredSkillIds.length||roles.size!==registeredRoleIds.length||
    new Set(pkg.skillIds).size!==pkg.skillIds.length||new Set(pkg.roleIds).size!==pkg.roleIds.length)
    throw Error("AGNTES_TEMPLATE_DUPLICATE");
  if(pkg.skillIds.some(id=>!skills.has(id))||pkg.roleIds.some(id=>!roles.has(id)))
    throw Error("AGNTES_TEMPLATE_REFERENCE");
  const workspaceRoles=new Set<string>();
  for(const w of input.workspaces){
    if(!pkg.roleIds.includes(w.roleId)||workspaceRoles.has(w.roleId))throw Error("AGNTES_TEMPLATE_WORKSPACE");
    workspaceRoles.add(w.roleId);
  }
  const plan={tenantId:input.tenantId,package:{...pkg,active:false,skillIds:[...pkg.skillIds].sort(),roleIds:[...pkg.roleIds].sort()},
    workspaces:[...input.workspaces].sort((a,b)=>a.roleId<b.roleId?-1:a.roleId>b.roleId?1:0),
    authority:"none",installable:false} as const;
  return {...plan,digest:digest(plan)};
}
