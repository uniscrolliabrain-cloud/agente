import { z } from "zod";
import { semanticReferenceSchema } from "./semantic-lexicon.ts";
import { canonical, sha256 } from "./actors/compiler.ts";

const id = z.string().min(1).max(200);
const binding = z.object({
  reference: semanticReferenceSchema,
  source: id,
  nativeId: id,
}).strict();
const schema = z.object({ tenantId: id, bindings: z.array(binding).max(10000) }).strict();

/** Descriptive source index, not a second entity store or authorization layer.
 * Sources must be selected by the native adapter, not by an LLM or request.
 */
export function compileEntitySourceIndex(raw: unknown, allowedSources: readonly string[]) {
  const input = schema.parse(raw);
  if (input.tenantId === "system" || input.tenantId.includes(":")) throw Error("AGNTES_ENTITY_SCOPE");
  const sources = new Set(allowedSources);
  const byInstance = new Map<string, z.infer<typeof binding>>();
  const byNative = new Map<string, string>();
  for (const b of input.bindings) {
    if (b.reference.tenantId !== input.tenantId || b.reference.semantic.family !== "entity")
      throw Error("AGNTES_ENTITY_SCOPE");
    if (!sources.has(b.source)) throw Error("AGNTES_ENTITY_SOURCE");
    const key = b.reference.instanceId;
    const native = canonical([b.source, b.nativeId]);
    if (byInstance.has(key) || byNative.has(native)) throw Error("AGNTES_ENTITY_DUPLICATE");
    byInstance.set(key, b);
    byNative.set(native, key);
  }
  const bindings = [...byInstance.values()].sort((a,b) => a.reference.instanceId < b.reference.instanceId ? -1 : 1);
  const plan = { tenantId: input.tenantId, bindings, authority: "none", evidence: "declared-source" } as const;
  return { ...plan, digest: sha256(canonical(plan)) };
}
