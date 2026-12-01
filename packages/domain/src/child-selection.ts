import { z } from "zod";
import { childRepositoryNames, compileChildInventory } from "./child-inventory.ts";
const selectionSchema=z.object({
 tenantId:z.string().min(1).max(200).refine(v=>v!=="system"&&!v.includes(":")),
 revision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
 selections:z.array(z.object({
 repository:z.enum(childRepositoryNames),
 priority:z.number().int().min(1).max(16),
 commit:z.string().regex(/^[a-f0-9]{40}$/),
 version:z.string().min(1).max(80),
 }).strict()).max(16),
}).strict();
/** A founder selection is a proposal, never a deployment or capability grant. */
export function compileChildSelection(raw:unknown,rawInventory:unknown){
 const input=selectionSchema.parse(raw);
 const inventory=compileChildInventory(rawInventory);
 if(new Set(input.selections.map(s=>s.repository)).size!==input.selections.length||
 new Set(input.selections.map(s=>s.priority)).size!==input.selections.length)throw Error("CHILD_SELECTION_DUPLICATE");
 const selections=input.selections.map(s=>{
 const observed=inventory.rows.find(r=>r.repository===s.repository);
 if(!observed||observed.status!=="manifest-observed"||observed.commit!==s.commit||observed.version!==s.version)
 throw Error("CHILD_SELECTION_PIN_UNVERIFIED");
 return {...s,packageName:observed.packageName,distribution:observed.distribution,status:"manifest-pinned" as const};
 }).sort((a,b)=>a.priority-b.priority);
 return {tenantId:input.tenantId,revision:input.revision,selections,authority:"none" as const,installable:false as const,operationsVerified:0 as const};
}
