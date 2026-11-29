import { digest as canonicalDigest } from "../cognition/v2/storage.ts";
import { semanticIdentitySchema } from "../../../../../packages/domain/src/semantic-lexicon.ts";
import { z } from "zod";
import { sopSchema, sopStepSchema, type SOPStep } from "../../../../../packages/domain/src/sop.ts";
import { PatternCatalog } from "./pattern-catalog.ts";

const id = z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/);
const version = z.number().int().positive();
const step = z.strictObject({ kind: z.literal("step"), capabilityVersion: z.string().min(1).max(50), step: sopStepSchema });
const reference = z.strictObject({ kind: z.literal("pattern"), id, version });
const pattern = z.strictObject({ id, version, parts: z.array(z.discriminatedUnion("kind", [step, reference])).min(1).max(50) });
const request = z.strictObject({ id, name: z.string().min(1).max(160), root: reference,
  patterns: z.array(pattern).min(1).max(200), timestamp: z.string().datetime() });

/** Pure composition after catalog resolution. No persistence, approval or execution. */
export class PatternCompiler {
  constructor(private readonly catalog: PatternCatalog) {}
  async compile(tenantId: string, input: unknown) {
    const spec = request.parse(input);
    const key = (p: {id: string; version: number}) => p.id + ":" + p.version;
    const definitions = new Map<string, z.infer<typeof pattern>>();
    for (const p of spec.patterns) {
      if (definitions.has(key(p))) throw Error("PATTERN_DUPLICATE_REVISION");
      definitions.set(key(p), p);
    }
    const capabilities = new Map((await this.catalog.list(tenantId)).map(c => [c.capabilityId,c]));
    const steps: SOPStep[] = [];
    const dependencies = new Map<string, string>();
    const revisions = new Set<string>();
    const expand = (ref: z.infer<typeof reference>, stack: string[]) => {
      const k = key(ref);
      if (stack.includes(k) || stack.length >= 8) throw Error("PATTERN_CYCLE_OR_DEPTH");
      const p = definitions.get(k);
      if (!p) throw Error("PATTERN_REVISION_MISSING");
      revisions.add(k);
      for (const part of p.parts) {
        if (part.kind === "pattern") { expand(part, [...stack,k]); continue; }
        const capability = capabilities.get(part.step.tool);
        if (!capability || !capability.sopCompatible || capability.version !== part.capabilityVersion)
          throw Error("PATTERN_CAPABILITY_MISMATCH");
        if (steps.length >= 50 || steps.some(s => s.id === part.step.id)) throw Error("PATTERN_STEP_LIMIT_OR_DUPLICATE");
        steps.push(structuredClone(part.step));
        dependencies.set(capability.capabilityId, capability.version);
      }
    };
    expand(spec.root, []);
    if (revisions.size !== definitions.size) throw Error("PATTERN_UNUSED_DEFINITION");
    const sop = sopSchema.parse({ id: spec.id, name: spec.name, steps,
      allowedTools: [...new Set(steps.map(s => s.tool))], active: false,
      version: 1, createdAt: spec.timestamp, updatedAt: spec.timestamp });
    const draft = { tenantId, sop, patternRevisions: [...revisions].sort(),
      capabilityRevisions: [...dependencies].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0),
      capabilityIdentities: [...dependencies.keys()].sort().map(key=>semanticIdentitySchema.parse({family:"capability",key})),
      authority: "none" as const };
    return { ...draft, digest: canonicalDigest(draft) };
  }
}