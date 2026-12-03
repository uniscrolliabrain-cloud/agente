import { z } from "zod";
import { digest } from "../cognition/v2/storage.ts";
import { semanticLexiconSchema, resolveNativeSemanticBinding, resolveSemanticBinding } from "../../../../../packages/domain/src/semantic-lexicon.ts";
import { capabilityDeclarationSchema } from "../../../../../packages/workspaces/src/contracts/capability-declaration.ts";

const id=z.string().min(1).max(200);
const sha=z.string().regex(/^[a-f0-9]{40}$/);
const source=z.string().regex(/^\d{2}-[a-z0-9-]+$/);
const inventorySchema=z.strictObject({sourceCommit:sha,status:z.literal("manifest-declarations-only"),authority:z.literal("none"),
  declarations:z.number().int().nonnegative(),unique:z.number().int().nonnegative(),
  workspaces:z.array(z.strictObject({workspace:source,source:id,capabilities:z.array(id).max(1000)})).max(100)});
export const candidateSchema=z.strictObject({documentKey:id,title:id,actors:z.array(id).max(100),
  references:z.array(z.strictObject({nativeId:id,sources:z.array(source).min(1).max(100)})).max(1000),
  status:z.literal("design-only"),ordered:z.literal(false),authority:z.literal("none"),requiredDesign:z.array(id).max(100)});
export const residualSchema=z.strictObject({source,nativeId:id,status:z.literal("unassigned-to-candidate")});
export const candidateInventorySchema=z.strictObject({sourceRevision:sha,status:z.literal("design-only"),
  candidates:z.array(candidateSchema).max(1000),residual:z.array(residualSchema).max(10000)});
type Workspace={manifest:{slug:string;capabilities:readonly string[]};capabilities:readonly unknown[]};
type CatalogEntry={capabilityId:string;version:string;sopCompatible:boolean};
const pair=(source:string,nativeId:string)=>JSON.stringify([source,nativeId]);
const ordered=<T extends string>(values:Iterable<T>)=>[...values].sort();
const equalSet=(a:Iterable<string>,b:Iterable<string>)=>digest(ordered(a))===digest(ordered(b));

/** Reconcile a fixed editorial inventory with current code and a scoped
 * catalog. No registrations, installs, name inference or grants. */
export function reconcileCapabilityInventory(raw:unknown,rawCandidates:unknown,workspaces:readonly Workspace[],
  catalog:readonly CatalogEntry[],rawLexicon:unknown) {
  const inventory=inventorySchema.parse(raw);
  const candidates=candidateInventorySchema.parse(rawCandidates);
  const lexicon=semanticLexiconSchema.parse(rawLexicon);
  const declarations=new Map<string,{source:string;nativeId:string;sourcePath:string}>();
  const workspaceIds=new Set<string>();
  for(const w of inventory.workspaces){
    if(workspaceIds.has(w.workspace)||w.source!==`packages/workspaces/${w.workspace}/src/contract.ts`)throw Error("CAPABILITY_INVENTORY_SOURCE");
    workspaceIds.add(w.workspace);
    for(const nativeId of w.capabilities){
      const key=pair(w.workspace,nativeId);
      if(declarations.has(key))throw Error("CAPABILITY_INVENTORY_DUPLICATE");
      declarations.set(key,{source:w.workspace,nativeId,sourcePath:w.source});
    }
  }
  if(declarations.size!==inventory.declarations||new Set([...declarations.values()].map(x=>x.nativeId)).size!==inventory.unique)
    throw Error("CAPABILITY_INVENTORY_COUNT");
  const actual=new Map<string,ReturnType<typeof capabilityDeclarationSchema.parse>>();
  const live=new Map<string,Workspace>();
  for(const w of workspaces){
    if(!workspaceIds.has(w.manifest.slug))continue;
    if(live.has(w.manifest.slug))throw Error("CAPABILITY_WORKSPACE_DUPLICATE");
    live.set(w.manifest.slug,w);
    const manifestIds=w.manifest.capabilities;
    const declared=w.capabilities.map(x=>capabilityDeclarationSchema.parse(x));
    if(new Set(manifestIds).size!==manifestIds.length||new Set(declared.map(x=>x.id)).size!==declared.length||
      !equalSet(manifestIds,declared.map(x=>x.id)))throw Error("CAPABILITY_WORKSPACE_CONTRACT_DRIFT");
    for(const c of declared)actual.set(pair(w.manifest.slug,c.id),c);
  }
  if(!equalSet(workspaceIds,live.keys())||!equalSet(declarations.keys(),actual.keys()))throw Error("CAPABILITY_INVENTORY_DRIFT");
  const covered=new Map<string,Set<string>>();
  const candidateIds=new Set<string>();
  for(const candidate of candidates.candidates){
    if(candidateIds.has(candidate.documentKey))throw Error("PATTERN_CANDIDATE_DUPLICATE");
    candidateIds.add(candidate.documentKey);
    const seen=new Set<string>();
    for(const ref of candidate.references)for(const source of ref.sources){
      const key=pair(source,ref.nativeId);
      if(!declarations.has(key)||seen.has(key))throw Error("PATTERN_CANDIDATE_REFERENCE_INVALID");
      seen.add(key);
      const matches=covered.get(key)??new Set<string>();
      matches.add(candidate.documentKey);covered.set(key,matches);
    }
  }
  const residual=new Set<string>();
  for(const r of candidates.residual){
    const key=pair(r.source,r.nativeId);
    if(!declarations.has(key)||covered.has(key)||residual.has(key))throw Error("PATTERN_RESIDUAL_INVALID");
    residual.add(key);
  }
  if(!equalSet(declarations.keys(),[...covered.keys(),...residual]))throw Error("PATTERN_INVENTORY_INCOMPLETE");
  const registered=new Map(catalog.map(c=>[c.capabilityId,c]));
  if(registered.size!==catalog.length)throw Error("PATTERN_DUPLICATE_CAPABILITY");
  const rows=[...declarations].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([key,d])=>{
    const semantic=resolveNativeSemanticBinding(lexicon,d.source,"capability",d.nativeId);
    const capabilityId=semantic?resolveSemanticBinding(lexicon,"capability-registry",semantic):null;
    const contract=capabilityId?registered.get(capabilityId):undefined;
    const maturity=!semantic?"unmapped":!capabilityId?"registry-binding-missing":!contract?"unavailable":
      !contract.sopCompatible?"not-sop-compatible":"catalog-match";
    return {...d,declarationDigest:digest(actual.get(key)),candidateKeys:ordered(covered.get(key)??[]),
      destination:residual.has(key)?"residual-design":"candidate-design",semantic,capabilityId,
      contractVersion:contract?.version??null,maturity,authority:"none" as const};
  });
  const byPair=new Map(rows.map(r=>[pair(r.source,r.nativeId),r]));
  const reconciledCandidates=candidates.candidates.map(c=>{
    const references=c.references.flatMap(r=>r.sources.map(s=>byPair.get(pair(s,r.nativeId))!));
    return {documentKey:c.documentKey,title:c.title,references:references.map(r=>({source:r.source,nativeId:r.nativeId,maturity:r.maturity})),
      // Even all matching capabilities do not make an unordered design a SOP.
      status:"design-only" as const,compileReady:false,authority:"none" as const};
  });
  const report={sourceCommit:inventory.sourceCommit,sourceRevision:candidates.sourceRevision,
    lexiconRevision:lexicon.revision,counts:{declarations:rows.length,unique:inventory.unique,candidates:reconciledCandidates.length,
      covered:covered.size,residual:residual.size},rows,candidates:reconciledCandidates,authority:"none" as const};
  return {...report,digest:digest(report)};
}
