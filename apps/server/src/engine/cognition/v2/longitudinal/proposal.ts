import { z } from "zod";
import {
  type AnchorAnnotation,
  type LongitudinalDelta,
  type LongitudinalScope,
  anchorAnnotationSchema,
  longitudinalDeltaSchema,
  longitudinalScopeSchema,
} from "../../../../../../../packages/domain/src/longitudinal.ts";
import { cognitiveRefSchema } from "../../../../../../../packages/domain/src/cognitive-reference.ts";
const bindingSchema = z.strictObject({
  scope: longitudinalScopeSchema,
  expectedRevision: z.number().int().nonnegative(),
  watermark: z.string().regex(/^(0|[1-9][0-9]*)$/),
  skillId: z.string().min(1).max(200),
  skillVersion: z.string().min(1).max(200),
  evidence: z.array(cognitiveRefSchema).min(1).max(30),
  anchors: z.array(anchorAnnotationSchema).max(1000),
});
type ProposalBinding = Omit<z.input<typeof bindingSchema>, "scope" | "anchors"> & {
  scope: LongitudinalScope;
  anchors: readonly AnchorAnnotation[];
};
const key = (ref: z.infer<typeof cognitiveRefSchema>) => JSON.stringify([ref.tenantId, ref.kind, ref.id, ref.revision]);
/** Validate model information against server-owned, freshly authorized job bindings. No persistence. */
export function validateLongitudinalProposal(raw: unknown, serverBinding: ProposalBinding): LongitudinalDelta {
  const binding = bindingSchema.parse(serverBinding),
    delta = longitudinalDeltaSchema.parse(raw);
  if (
    delta.expectedRevision !== binding.expectedRevision ||
    delta.watermark !== binding.watermark ||
    delta.skillId !== binding.skillId ||
    delta.skillVersion !== binding.skillVersion
  )
    throw Error("LONGITUDINAL_BINDING_MISMATCH");
  const allowed = new Set(
    binding.evidence.map((ref) => {
      if (ref.tenantId !== binding.scope.identity.tenantId) throw Error("LONGITUDINAL_SCOPE_MISMATCH");
      return key(ref);
    }),
  );
  const anchors = new Map<string, z.infer<typeof anchorAnnotationSchema>>();
  for (const anchor of binding.anchors) {
    if (JSON.stringify(anchor.scope) !== JSON.stringify(binding.scope)) throw Error("LONGITUDINAL_SCOPE_MISMATCH");
    const id = key(anchor.cardRef);
    if (anchors.has(id)) throw Error("LONGITUDINAL_DUPLICATE_ANCHOR");
    anchors.set(id, anchor);
  }
  for (const proposal of delta.proposals) {
    if (proposal.evidence.some((ref) => !allowed.has(key(ref)))) throw Error("LONGITUDINAL_UNANCHORED_EVIDENCE");
    if (proposal.target) {
      const anchor = anchors.get(key(proposal.target));
      if (!anchor || anchor.state === "superseded") throw Error("LONGITUDINAL_TARGET_UNAVAILABLE");
      if (anchor.authority === "user_stated" && proposal.op !== "dispute")
        throw Error("LONGITUDINAL_USER_PREMISE_PROTECTED");
    }
  }
  return delta;
}

/** Bridge a completed cognitive card to a reviewable delta: it adds, and says which earlier card it touches. Revision 0
 * explicitly means no anchor revision has been read or mutated. */
export function candidateDeltaFromCard(scope:LongitudinalScope,skill:{id:string;version:string},body:string,
 evidence:z.infer<typeof cognitiveRefSchema>[],watermark:string,
 touches:readonly {to:z.infer<typeof cognitiveRefSchema>;relation:"precisa"|"discute"|"sustituye";stated:boolean}[]=[]):LongitudinalDelta{
 const binding={scope,expectedRevision:0,watermark,skillId:skill.id,skillVersion:skill.version,evidence,
  anchors:touches.map(({to,stated}):AnchorAnnotation=>({scope,cardRef:to,kind:"finding",authority:stated?"user_stated":"model_proposed",state:"active",sourceRefs:[to]}))};
 return validateLongitudinalProposal({expectedRevision:0,watermark,skillId:skill.id,skillVersion:skill.version,
   proposals:[{op:"add",body,evidence},...touches.map(({to,relation,stated})=>({
    // What a person said is only ever disputed: they decide which one stands.
    op:stated||relation==="discute"?"dispute" as const:relation==="precisa"?"refine" as const:"supersede" as const,target:to,body,evidence}))]},binding);
}
