import { digest as canonicalDigest } from "../cognition/v2/storage.ts";
import { semanticIdentitySchema } from "../../../../../packages/domain/src/semantic-lexicon.ts";
import { z } from "zod";
import { sopSchema, sopStepSchema, extensionSopToolSchema, type SOPStep } from "../../../../../packages/domain/src/sop.ts";
import { PatternCatalog } from "./pattern-catalog.ts";

const id = z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/);
const version = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const step = z.strictObject({ kind: z.literal("step"), capabilityVersion: z.string().min(1).max(50), step: sopStepSchema.strict().extend({tool:sopStepSchema.shape.tool.removeDefault()}) });
const reference = z.strictObject({ kind: z.literal("pattern"), id, version });
const pattern = z.strictObject({ id, version, parts: z.array(z.discriminatedUnion("kind", [step, reference])).min(1).max(50) });
const request = z.strictObject({ id, name: z.string().min(1).max(160), root: reference,
  patterns: z.array(pattern).min(1).max(200), timestamp: z.string().datetime() });

/** Pure composition after catalog resolution. No persistence, approval or execution. */
export class PatternCompiler {
  constructor(private readonly catalog: PatternCatalog) {}
  async compile(tenantId: string, input: unknown) {
    const spec = request.parse(input);
    if (Buffer.byteLength(JSON.stringify(spec),"utf8")>128000) throw Error("PATTERN_INPUT_BUDGET");
    const key = (p: {id: string; version: number}) => p.id + ":" + p.version;
    const definitions = new Map<string, z.infer<typeof pattern>>();
    for (const p of spec.patterns) {
      if (definitions.has(key(p))) throw Error("PATTERN_DUPLICATE_REVISION");
      definitions.set(key(p), p);
    }
    const snapshot=await this.catalog.snapshot(tenantId);
    const capabilities = new Map(snapshot.entries.map(c => [c.capabilityId,c]));
    const steps: SOPStep[] = [];
    const dependencies = new Map<string, string>();
    const contractDigests = new Map<string,string>();
    const expanded = new Set<string>();
    let expansions=0;
    const revisions = new Set<string>();
    const expand = (ref: z.infer<typeof reference>, stack: string[]) => {
      const k = key(ref);
      if (stack.includes(k) || stack.length >= 8) throw Error("PATTERN_CYCLE_OR_DEPTH");
      if (++expansions>200 || expanded.has(k)) throw Error("PATTERN_REUSED_DEFINITION");
      expanded.add(k);
      const p = definitions.get(k);
      if (!p) throw Error("PATTERN_REVISION_MISSING");
      revisions.add(k);
      for (const part of p.parts) {
        if (part.kind === "pattern") { expand(part, [...stack,k]); continue; }
        const capability = capabilities.get(part.step.tool);
        if (!capability || !capability.sopCompatible || capability.version !== part.capabilityVersion)
          throw Error("PATTERN_CAPABILITY_MISMATCH");
        // SOP_GOVERNED_PATH_V1 - no se compila un paso que el executor gobernado
        // denegara siempre (C14); antes se publicaba y fallaba en ejecucion.
        if (!capability.sopGovernedPath) throw Error("PATTERN_CAPABILITY_NOT_EXECUTABLE");
        if (steps.length >= 50 || steps.some(s => s.id === part.step.id)) throw Error("PATTERN_STEP_LIMIT_OR_DUPLICATE");
        assertStepReferences(part.step,steps);
        steps.push(structuredClone(part.step));
        dependencies.set(capability.capabilityId, capability.version);
        contractDigests.set(capability.capabilityId,capability.contractDigest);
      }
    };
    expand(spec.root, []);
    if (revisions.size !== definitions.size) throw Error("PATTERN_UNUSED_DEFINITION");
    const sop = sopSchema.parse({ id: spec.id, name: spec.name, steps,
      allowedTools: [...new Set(steps.map(s => s.tool))], active: false,
      version: 1, createdAt: spec.timestamp, updatedAt: spec.timestamp });
    const draft = { tenantId, sop, patternRevisions: [...revisions].sort(),
      capabilityRevisions: [...dependencies].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0),
      capabilityDigests:[...contractDigests].sort(([a],[b])=>a<b?-1:a>b?1:0),
      bundleRevision:snapshot.bundleRevision,publicationDigest:snapshot.publicationDigest,
      patternDigests:[...definitions].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([id,value])=>({id,digest:canonicalDigest(value)})),
      capabilityIdentities: [...dependencies.keys()].sort().map(key=>semanticIdentitySchema.parse({family:"capability",key})),
      authority: "none" as const };
    return { ...draft, digest: canonicalDigest(draft) };
  }
}

/** Templates follow the existing sequential SOP executor, not an invented DAG.
 * A reference can name input/state or an earlier step. No implicit missing
 * value may silently turn a forward dependency into an empty string. */
function assertStepReferences(step:SOPStep,previous:readonly SOPStep[]) {
  if(!/^[a-zA-Z0-9_-]+$/.test(step.id)||["input","state","__proto__","constructor","prototype"].includes(step.id))
    throw Error("PATTERN_STEP_ID_INVALID");
  if(step.stateMachine!==undefined&&step.tool!=="transition_entity")throw Error("PATTERN_STATE_MACHINE_INVALID");
  const available=new Set(["input","state",...previous.map(s=>s.id)]);
  let visited=0;
  const extension=extensionSopToolSchema.safeParse(step.tool).success;
  const check=(value:unknown,depth=0,typed=false):void=>{
    if(++visited>10000||depth>20)throw Error("PATTERN_PARAMETER_BUDGET");
    if(typeof value==="string"){
      for(const match of value.matchAll(/\{\{\s*([^}]+)\s*\}\}/g)){
        const path=match[1]!.trim().split(".");
        const validRoot=typed?(path[0]==="input"||(path[0]==="steps"&&path.length>1&&previous.some(s=>s.id===path[1]))):available.has(path[0]!);
        if(!validRoot||path.some(p=>!p||["__proto__","constructor","prototype"].includes(p)))
          throw Error("PATTERN_REFERENCE_UNAVAILABLE");
      }
      if(value.replace(/\{\{\s*([^}]+)\s*\}\}/g,"").includes("{{"))throw Error("PATTERN_TEMPLATE_INVALID");
    }else if(Array.isArray(value)){for(const v of value)check(v,depth+1,typed);}
    else if(value!==null&&typeof value==="object"){for(const [k,v] of Object.entries(value)){
      if(["__proto__","constructor","prototype"].includes(k))throw Error("PATTERN_PARAMETER_KEY_INVALID");
      check(v,depth+1,typed);
    }}
  };
  check(step.params,0,extension);check(step.prompt);check(step.when);
}
