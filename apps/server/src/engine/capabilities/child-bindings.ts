import { z } from "zod";
import { childRepositoryNames } from "../../../../../packages/domain/src/child-inventory.ts";
import { compileChildSelection } from "../../../../../packages/domain/src/child-selection.ts";
import type { CapabilityProvider } from "./registry.ts";
import { digest } from "../cognition/v2/storage.ts";
const hash=z.string().regex(/^[a-f0-9]{64}$/);
const bindingSchema=z.object({repository:z.enum(childRepositoryNames),capabilityId:z.string().min(1).max(200),contractDigest:hash,commit:z.string().regex(/^[a-f0-9]{40}$/),version:z.string().min(1).max(80)}).strict();
/** Read-only reconciliation; no registry mutation, installation or execution. */
export async function reconcileChildBindings(provider:CapabilityProvider,rawSelection:unknown,rawInventory:unknown,rawBindings:unknown,expectedPublication:string,assertAuthorized:()=>Promise<void>){
 const selection=compileChildSelection(rawSelection,rawInventory);
 hash.parse(expectedPublication);
 const bindings=z.array(bindingSchema).max(1000).parse(rawBindings);
 if(new Set(bindings.map(b=>b.capabilityId)).size!==bindings.length)throw Error("CHILD_BINDING_DUPLICATE");
 if(!provider.resolveBundle)throw Error("CHILD_BUNDLE_REQUIRED");
 await assertAuthorized();
 const bundle=await provider.resolveBundle(selection.tenantId,true);
 if(bundle.publicationDigest!==expectedPublication||new Set(bundle.capabilities.map(c=>c.id)).size!==bundle.capabilities.length)throw Error("CHILD_BUNDLE_MISMATCH");
 const rows=bindings.map(b=>{
  const selected=selection.selections.find(s=>s.repository===b.repository);
  const contract=bundle.capabilities.find(c=>c.id===b.capabilityId);
  if(!selected||selected.commit!==b.commit||selected.version!==b.version||!contract||digest(contract)!==b.contractDigest)throw Error("CHILD_BINDING_MISMATCH");
  return b;
 }).sort((a,b)=>a.capabilityId.localeCompare(b.capabilityId));
 const fresh=await provider.resolveBundle(selection.tenantId,true);
 if(digest(fresh)!==digest(bundle))throw Error("CHILD_BUNDLE_CHANGED");
 await assertAuthorized();
 const plan={tenantId:selection.tenantId,selectionRevision:selection.revision,selectionDigest:digest(selection),publicationDigest:expectedPublication,bundleVersion:bundle.version,rows,authority:"none" as const,installable:false as const,implementationVerified:false as const};
 return {...plan,digest:digest(plan)};
}
