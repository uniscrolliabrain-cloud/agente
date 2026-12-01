import { z } from "zod";
import { semanticReferenceSchema } from "./semantic-lexicon.ts";
const instant = z.string().datetime({ offset: true });
const base = z.object({
  subject: semanticReferenceSchema,
  effectiveAt: instant,
  recordedAt: instant,
  source: z.string().min(1).max(200),
  value: z.union([z.string().max(2000), z.number().finite(), z.boolean(), z.null()]),
  money: z.object({ minorUnits: z.string().regex(/^-?(0|[1-9][0-9]*)$/).max(40),
    currency: z.string().regex(/^[A-Z]{3}$/) }).strict().optional(),
});
export const businessFactSchema = z.discriminatedUnion("modality", [
  base.extend({ modality: z.literal("observed"), evidenceId: z.string().min(1).max(200) }).strict(),
  base.extend({ modality: z.literal("planned") }).strict(),
  base.extend({ modality: z.literal("forecast") }).strict(),
  base.extend({ modality: z.literal("simulated") }).strict(),
  base.extend({ modality: z.literal("narrative") }).strict(),
]);
export type BusinessFact = z.infer<typeof businessFactSchema>;

/** Classification of supplied facts, not verification of external effects. */
export function partitionBusinessFacts(tenantId: string, raw: readonly unknown[], asOf: string) {
  const cutoff = Date.parse(instant.parse(asOf));
  if (!tenantId || tenantId === "system" || tenantId.includes(":") || raw.length > 10000)
    throw Error("AGNTES_FACT_SCOPE");
  const groups: Record<BusinessFact["modality"], BusinessFact[]> = {
    observed: [], planned: [], forecast: [], simulated: [], narrative: [],
  };
  for (const item of raw) {
    const fact = businessFactSchema.parse(item);
    if (fact.subject.tenantId !== tenantId) throw Error("AGNTES_FACT_SCOPE");
    if (Date.parse(fact.recordedAt) > cutoff) continue;
    if (fact.modality === "observed" && Date.parse(fact.effectiveAt) > Date.parse(fact.recordedAt))
      throw Error("AGNTES_FACT_FUTURE_OBSERVATION");
    groups[fact.modality].push(fact);
  }
  return { tenantId, asOf: new Date(cutoff).toISOString(), groups,
    authority: "none" as const, evidence: "unverified-references" as const };
}

/** Exact arithmetic over an explicitly selected modality and currency.
 * References are not verified; this is a calculation, not an accounting balance.
 */
export function calculateMonetaryFacts(tenantId:string,raw:readonly unknown[],asOf:string,modality:"observed"|"planned"|"forecast",currency:string){
 if(!["observed","planned","forecast"].includes(modality)||! /^[A-Z]{3}$/.test(currency))throw Error("AGNTES_MONEY_SCOPE");
 const partition=partitionBusinessFacts(tenantId,raw,asOf);
 const seen=new Set<string>();let total=0n;let count=0;
 for(const fact of partition.groups[modality]){
  if(!fact.money||fact.money.currency!==currency)throw Error("AGNTES_MONEY_CURRENCY");
  const key=JSON.stringify([fact.subject.semantic.family,fact.subject.semantic.key,fact.subject.instanceId]);
  if(seen.has(key))throw Error("AGNTES_MONEY_DUPLICATE_SUBJECT");
  seen.add(key);total+=BigInt(fact.money.minorUnits);count++;
 }
 return {tenantId,asOf:partition.asOf,modality,currency,minorUnits:total.toString(),count,authority:"none" as const,evidence:"unverified-references" as const};
}
