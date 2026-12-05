// PENDING(2027-03-31) API de referencias semánticas sin consumidores tipados: SemanticReference.
import { z } from "zod";
import { isCanonicalSlug } from "./ontology.ts";

export const semanticFamilySchema = z.enum([
  "tenant","domain","entity","actor","capability","skill","pattern","sop",
  "pipeline","event","card","app","metaapp","workspace","view","component",
  "intent","interaction","ui-state","evidence"
]);
export const semanticIdentitySchema = z.strictObject({
  family: semanticFamilySchema,
  key: z.string().min(1).max(200).refine(isCanonicalSlug),
});
export const semanticReferenceSchema = z.strictObject({
  semantic: semanticIdentitySchema,
  tenantId: z.string().min(1).max(200),
  instanceId: z.string().min(1).max(200),
  revision: z.string().min(1).max(100),
});
export type SemanticIdentity = z.infer<typeof semanticIdentitySchema>;
export type SemanticReference = z.infer<typeof semanticReferenceSchema>;
export function semanticKey(input: SemanticIdentity): string {
  const identity = semanticIdentitySchema.parse(input);
  return identity.family + ":" + identity.key;
}

// Existing identifiers remain opaque. Aliases are declared, never guessed.
// Native IDs are opaque: preserve case, punctuation and internal spaces. Reject
// empty/outer-whitespace and control characters instead of normalizing them.
const nativeIdSchema = z.string().min(1).max(200).refine(id=>id.trim()===id && !/[\u0000-\u001f\u007f]/.test(id), "Invalid native identity");
const sourceSchema = z.string().min(1).max(200).refine(source=>isCanonicalSlug(source)||/^\d{2}-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(source));
const revisionSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
export const semanticBindingSchema = z.strictObject({
  semantic: semanticIdentitySchema,
  // Numbered workspace source IDs are opaque, existing namespaces, not semantic keys.
  source: sourceSchema,
  nativeId: nativeIdSchema,
});
export const semanticLexiconSchema = z.strictObject({
  schemaVersion: z.literal("1.0"),
  revision: revisionSchema,
  bindings: z.array(semanticBindingSchema).max(10000),
}).superRefine((lexicon,ctx)=>{
  const native = new Set<string>(), semantic = new Set<string>();
  lexicon.bindings.forEach((binding,index)=>{
    const n = JSON.stringify([binding.source,binding.semantic.family,binding.nativeId]);
    const s = JSON.stringify([binding.source,binding.semantic.family,binding.semantic.key]);
    if(native.has(n)||semantic.has(s)) ctx.addIssue({code:"custom",path:["bindings",index],message:"Ambiguous semantic binding"});
    native.add(n); semantic.add(s);
  });
});
export type SemanticLexicon = z.infer<typeof semanticLexiconSchema>;
/** Build an exact lookup once per validated revision. No implicit aliases,
 * fallback to another source/family, or normalization of native IDs. */
export function indexSemanticLexicon(raw:unknown) {
  const lexicon: SemanticLexicon = semanticLexiconSchema.parse(raw);
  const forward=new Map<string,string>(),reverse=new Map<string,SemanticIdentity>();
  for(const binding of lexicon.bindings){
    forward.set(JSON.stringify([binding.source,semanticKey(binding.semantic)]),binding.nativeId);
    reverse.set(JSON.stringify([binding.source,binding.semantic.family,binding.nativeId]),binding.semantic);
  }
  const resolve=(source:string,identity:SemanticIdentity)=>{
    sourceSchema.parse(source);
    return forward.get(JSON.stringify([source,semanticKey(identity)]))??null;
  };
  const reverseResolve=(source:string,family:SemanticIdentity["family"],nativeId:string)=>{
    sourceSchema.parse(source);semanticFamilySchema.parse(family);nativeIdSchema.parse(nativeId);
    const identity=reverse.get(JSON.stringify([source,family,nativeId]));
    return identity?{...identity}:null;
  };
  return {revision:lexicon.revision,resolve,reverseResolve};
}
export function resolveSemanticBinding(raw:unknown,source:string,identity:SemanticIdentity):string|null {
  return indexSemanticLexicon(raw).resolve(source,identity);
}
export function resolveNativeSemanticBinding(raw:unknown,source:string,family:SemanticIdentity["family"],nativeId:string):SemanticIdentity|null {
  return indexSemanticLexicon(raw).reverseResolve(source,family,nativeId);
}
function atRevision(raw:unknown,revision:number){
  revisionSchema.parse(revision);
  const index=indexSemanticLexicon(raw);
  if(index.revision!==revision)throw Error("SEMANTIC_LEXICON_REVISION_MISMATCH");
  return index;
}
export function resolveSemanticBindingAtRevision(raw:unknown,revision:number,source:string,identity:SemanticIdentity):string|null {
  return atRevision(raw,revision).resolve(source,identity);
}
export function resolveNativeSemanticBindingAtRevision(raw:unknown,revision:number,source:string,family:SemanticIdentity["family"],nativeId:string):SemanticIdentity|null {
  return atRevision(raw,revision).reverseResolve(source,family,nativeId);
}
