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
export const semanticBindingSchema = z.strictObject({
  semantic: semanticIdentitySchema,
  // Numbered workspace source IDs are opaque, existing namespaces, not semantic keys.
  source: z.string().min(1).max(200).refine(source=>isCanonicalSlug(source)||/^\d{2}-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(source)),
  nativeId: z.string().min(1).max(200),
});
export const semanticLexiconSchema = z.strictObject({
  schemaVersion: z.literal("1.0"),
  revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  bindings: z.array(semanticBindingSchema).max(10000),
}).superRefine((lexicon,ctx)=>{
  const native = new Set<string>(), semantic = new Set<string>();
  lexicon.bindings.forEach((binding,index)=>{
    const n = JSON.stringify([binding.source,binding.semantic.family,binding.nativeId]);
    const s = JSON.stringify([binding.source,semanticKey(binding.semantic)]);
    if(native.has(n)||semantic.has(s)) ctx.addIssue({code:"custom",path:["bindings",index],message:"Ambiguous semantic binding"});
    native.add(n); semantic.add(s);
  });
});
export type SemanticLexicon = z.infer<typeof semanticLexiconSchema>;
export function resolveSemanticBinding(raw: unknown, source: string, identity: SemanticIdentity): string | null {
  const lexicon: SemanticLexicon = semanticLexiconSchema.parse(raw);
  const key = semanticKey(identity);
  return lexicon.bindings.find(b=>b.source===source && semanticKey(b.semantic)===key)?.nativeId ?? null;
}

// Exact reverse lookup within a source and family. Native IDs are opaque;
// no case-folding, name matching or cross-family coercion.
export function resolveNativeSemanticBinding(raw: unknown, source: string, family: SemanticIdentity["family"], nativeId: string): SemanticIdentity | null {
  const lexicon = semanticLexiconSchema.parse(raw);
  return lexicon.bindings.find(b=>b.source===source && b.semantic.family===family && b.nativeId===nativeId)?.semantic ?? null;
}

export function resolveSemanticBindingAtRevision(raw: unknown, revision: number, source: string, identity: SemanticIdentity): string | null {
  const lexicon = semanticLexiconSchema.parse(raw);
  if (lexicon.revision!==revision) throw Error("SEMANTIC_LEXICON_REVISION_MISMATCH");
  return resolveSemanticBinding(lexicon,source,identity);
}
