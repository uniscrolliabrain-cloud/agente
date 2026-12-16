import { z } from "zod";
import { capabilityContractSchema, type CapabilityContract } from "../../../../../packages/domain/src/capability.ts";
import { indexSemanticLexicon, semanticLexiconSchema, semanticIdentitySchema } from "../../../../../packages/domain/src/semantic-lexicon.ts";
import { digest } from "../cognition/v2/storage.ts";
import type { CapabilityProvider } from "./registry.ts";

const declaration = z.strictObject({
  id: z.string().min(1).max(200),
  semantic: semanticIdentitySchema.nullable(),
});

/** Bounded declarative metadata from the exact published contract. It does
 * not validate an input, establish a connection or grant dispatch. Legacy
 * schemas without an explicit object shape remain unknown. */
export interface ProfessionalCapabilityRequirements {
  requiredRootInputs: string[] | null;
  preconditions: string[];
  contractRequiresApproval: boolean;
  connectionState: "not-confirmed";
  omitted: boolean;
}
function describeRequirements(contract: CapabilityContract): ProfessionalCapabilityRequirements | undefined {
  const raw = contract.inputs.schema;
  const schema = raw && typeof raw === "object" && !Array.isArray(raw)
    ? raw as Record<string,unknown> : undefined;
  const hasInputs = Object.keys(contract.inputs).length > 0;
  if (!hasInputs && !contract.preconditions.length && !contract.requiresApproval) return undefined;
  const required = schema?.required;
  const known = schema?.type === "object" &&
    !["allOf","anyOf","oneOf","if","$ref","dependentRequired","dependentSchemas"].some(key => Object.hasOwn(schema,key)) &&
    (required === undefined || (Array.isArray(required) && required.every(value => typeof value === "string")));
  const names = known && Array.isArray(required) ? required as string[] : [];
  const selected = [...new Set(names.filter(value => value.length > 0 && value.length <= 200))].slice(0,20);
  // Never emit raw schemas, input values, account identifiers or provider responses.
  const preconditions = contract.preconditions.filter(value => value.length <= 250).slice(0,5);
  return {requiredRootInputs:known ? selected : null,preconditions,
    contractRequiresApproval:contract.requiresApproval,connectionState:"not-confirmed",
    omitted:(hasInputs && !known)||selected.length!==names.length||preconditions.length!==contract.preconditions.length};
}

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
    const requirements = contract ? describeRequirements(contract) : undefined;
    return {id:d.id,semantic:d.semantic,nativeId,status:contract?"registered-in-bundle":"unresolved",
      contractVersion:contract?.version??null,contractDigest:contract?digest(contract):null,
      ...(requirements ? {requirements} : {})};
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
