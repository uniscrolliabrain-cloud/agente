import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import { indexSemanticLexicon, semanticLexiconSchema, semanticIdentitySchema } from "../../../../../packages/domain/src/semantic-lexicon.ts";
import { digest } from "../cognition/v2/storage.ts";
import type { CapabilityProvider } from "./registry.ts";

const declaration = z.strictObject({
  id: z.string().min(1).max(200),
  semantic: semanticIdentitySchema.nullable(),
});

/** Descriptive inventory of candidates against the current native tenant bundle.
 * Caller authorizes discovery; neither inventory nor registration grants dispatch. */
export async function reconcileCapabilityInventory(
  provider: CapabilityProvider, tenantId: string, rawDeclarations: readonly unknown[],
  rawLexicon: unknown, expected: {revision:number;digest:string;publicationDigest:string},
  assertAuthorized: () => Promise<void>,
) {
  if (!tenantId || tenantId === "system" || tenantId.includes(":") || rawDeclarations.length > 10000 ||
      !provider.resolveBundle) throw Error("AGNTES_CAPABILITY_SCOPE");
  const lexicon = semanticLexiconSchema.parse(rawLexicon);
  if (lexicon.revision !== expected.revision || digest(lexicon) !== expected.digest ||
      !/^[a-f0-9]{64}$/.test(expected.publicationDigest)) throw Error("AGNTES_CAPABILITY_LEXICON");
  const index = indexSemanticLexicon(lexicon);
  const declarations = rawDeclarations.map(d => declaration.parse(d));
  if (new Set(declarations.map(d=>d.id)).size !== declarations.length) throw Error("AGNTES_CAPABILITY_DUPLICATE");
  await assertAuthorized();
  const read = async () => {
    const bundle = await provider.resolveBundle!(tenantId,true);
    if (bundle.version !== lexicon.revision || bundle.publicationDigest !== expected.publicationDigest)
      throw Error("AGNTES_CAPABILITY_PUBLICATION");
    const contracts = bundle.capabilities.map(c=>capabilityContractSchema.parse(c)).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
    if (new Set(contracts.map(c=>c.id)).size !== contracts.length) throw Error("AGNTES_CAPABILITY_DUPLICATE");
    return contracts;
  };
  const contracts = await read();
  const byId = new Map(contracts.map(c=>[c.id,c]));
  const rows = declarations.map(d=>{
    const nativeId = d.semantic?.family === "capability" ? index.resolve("capability-registry",d.semantic) : null;
    const contract = nativeId === null ? undefined : byId.get(nativeId);
    return {id:d.id,semantic:d.semantic,nativeId,status:contract?"registered-in-bundle":"unresolved",
      contractVersion:contract?.version??null,contractDigest:contract?digest(contract):null};
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  if (digest(await read()) !== digest(contracts)) throw Error("AGNTES_CAPABILITY_CHANGED");
  await assertAuthorized();
  const plan={tenantId,revision:lexicon.revision,publicationDigest:expected.publicationDigest,lexiconDigest:expected.digest,
    rows,registeredCount:contracts.length,
    coverage:{
      declarationCount:rows.length,
      resolvedDeclarationCount:rows.filter(r=>r.status==="registered-in-bundle").length,
      unresolvedDeclarationCount:rows.filter(r=>r.status==="unresolved").length,
      distinctResolvedNativeCount:new Set(rows.filter(r=>r.status==="registered-in-bundle").map(r=>r.nativeId)).size,
      declarationDigest:digest([...declarations].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)),
    },authority:"none",installable:false} as const;
  return {...plan,digest:digest(plan)};
}
