import { z } from "zod";
import { actorIdSchema } from "../../../../../packages/domain/src/actors/manifest.ts";
import type { compileMixedOrganization } from "../../../../../packages/domain/src/actors/mixed-organization.ts";
import type { reconcileCapabilityInventory } from "./professional-inventory.ts";
import { digest } from "../cognition/v2/storage.ts";

const assignmentSchema=z.strictObject({
  positionId:actorIdSchema,
  declarationIds:z.array(z.string().min(1).max(200)).max(1000),
});
type Organization=ReturnType<typeof compileMixedOrganization>;
type Inventory=Awaited<ReturnType<typeof reconcileCapabilityInventory>>;

/** Descriptive position assignments, not grants or proof of individual competence. */
export function compileProfessionalAssignments(org:Organization, inventory:Inventory, raw:readonly unknown[]) {
  if(org.tenantId!==inventory.tenantId || !org.tenantId || org.tenantId==="system" || org.tenantId.includes(":") || raw.length>1000)
    throw Error("AGNTES_ASSIGNMENT_SCOPE");
  const {digest:inventoryDigest,...body}=inventory;
  if(digest(body)!==inventoryDigest) throw Error("AGNTES_ASSIGNMENT_INVENTORY_CHANGED");
  const positions=new Map(org.positions.map(p=>[p.id,p]));
  const declarations=new Map(inventory.rows.map(r=>[r.id,r]));
  const seen=new Set<string>();
  const assignments=raw.map(value=>{
    const a=assignmentSchema.parse(value);
    const position=positions.get(a.positionId);
    if(!position || seen.has(a.positionId)) throw Error("AGNTES_ASSIGNMENT_POSITION");
    seen.add(a.positionId);
    if(new Set(a.declarationIds).size!==a.declarationIds.length) throw Error("AGNTES_ASSIGNMENT_DUPLICATE");
    const capabilities=[...a.declarationIds].sort().map(id=>{
      const row=declarations.get(id);
      if(!row) throw Error("AGNTES_ASSIGNMENT_DECLARATION");
      return {declarationId:id,nativeId:row.nativeId,contractDigest:row.contractDigest,status:row.status};
    });
    return {positionId:a.positionId,occupants:structuredClone(position.occupants),capabilities};
  }).sort((a,b)=>a.positionId<b.positionId?-1:a.positionId>b.positionId?1:0);
  const plan={tenantId:org.tenantId,organizationDigest:org.digest,inventoryDigest,assignments,authority:"none",installable:false} as const;
  return {...plan,digest:digest(plan)};
}
