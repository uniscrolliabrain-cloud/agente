import { z } from "zod";
import { professionalComponentSchema, actorIdSchema } from "./manifest.ts";
import { indexSemanticLexicon, semanticBindingSchema, semanticLexiconSchema } from "../semantic-lexicon.ts";
import { canonical, sha256 } from "./compiler.ts";

const alias = z.object({ ref: actorIdSchema, binding: semanticBindingSchema }).strict();
const schema = z.object({
  tenantId: z.string().min(1).max(200).refine(v => v !== "system" && !v.includes(":")),
  lexiconRevision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  aliases: z.array(alias).max(400),
}).strict();

/** Resolve reviewed explicit manifest aliases against one pinned native lexicon.
 * Caller supplies the tenant's authorized lexicon; no grants are inferred.
 */
export function resolveProfessionalReferences(rawProfessional: unknown, rawMapping: unknown, rawLexicon: unknown, expectedDigest: string) {
  const professional = professionalComponentSchema.parse(rawProfessional);
  const mapping = schema.parse(rawMapping);
  const lexicon = semanticLexiconSchema.parse(rawLexicon);
  const digest = sha256(canonical(lexicon));
  if (digest !== expectedDigest || lexicon.revision !== mapping.lexiconRevision)
    throw Error("AGNTES_LEXICON_PIN");
  const index = indexSemanticLexicon(lexicon);
  const aliases = new Map<string, z.infer<typeof alias>>();
  for (const a of mapping.aliases) {
    const key = canonical([a.binding.semantic.family, a.ref]);
    if (aliases.has(key)) throw Error("AGNTES_ALIAS_AMBIGUOUS");
    aliases.set(key, a);
  }
  const groups = [["domain", professional.domainRefs], ["capability", professional.capabilityRefs],
    ["sop", professional.sopRefs], ["skill", professional.skillRefs]] as const;
  const resolved: z.infer<typeof alias>[] = [];
  const used = new Set<string>();
  for (const [family, refs] of groups) {
    if (new Set(refs).size !== refs.length) throw Error("AGNTES_REF_DUPLICATE");
    for (const ref of refs) {
      const key = canonical([family, ref]);
      const a = aliases.get(key);
      if (!a || index.resolve(a.binding.source, a.binding.semantic) !== a.binding.nativeId)
        throw Error("AGNTES_REF_UNRESOLVED");
      const reverse = index.reverseResolve(a.binding.source, family, a.binding.nativeId);
      if (!reverse || reverse.key !== a.binding.semantic.key) throw Error("AGNTES_REF_UNRESOLVED");
      used.add(key);
      resolved.push(a);
    }
  }
  if (used.size !== aliases.size) throw Error("AGNTES_ALIAS_UNUSED");
  resolved.sort((a,b) => canonical(a) < canonical(b) ? -1 : canonical(a) > canonical(b) ? 1 : 0);
  const plan = { tenantId: mapping.tenantId, lexiconRevision: lexicon.revision, lexiconDigest: digest,
    professionalDigest: sha256(canonical(professional)), resolved, authority: "none", installable: false } as const;
  return { ...plan, digest: sha256(canonical(plan)) };
}
