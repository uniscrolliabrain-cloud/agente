import { z } from "zod";
import { actorIdSchema } from "./manifest.ts";
export const actorCardSchema = z.object({
 identityId: actorIdSchema,
 displayName: z.string().min(1).max(80),
 role: z.string().min(1).max(200),
 source: z.enum(["editorial","simulation","operational"]),
 tenantId: z.string().min(1).max(200).optional(),
 personaId: actorIdSchema.optional(),
 presence: z.enum(["unknown","online","offline","working","idle"]),
 evidenceRef: z.string().min(1).max(200).optional(),
}).strict().superRefine((v,ctx)=>{
 if(v.source!=="operational" && (v.presence!=="unknown" || v.evidenceRef || v.tenantId || v.personaId)) ctx.addIssue({code:"custom",message:"Non-operational cards cannot claim operational state"});
 if(v.source==="operational" && (!v.tenantId || !v.personaId || (v.presence!=="unknown" && !v.evidenceRef))) ctx.addIssue({code:"custom",message:"Operational scope and evidence required"});
});
export type ActorCard = z.infer<typeof actorCardSchema>;
export function editorialCard(identityId:string,displayName:string,role:string): ActorCard {
 return actorCardSchema.parse({identityId,displayName,role,source:"editorial",presence:"unknown"});
}
export function selectActorCard(cards: readonly ActorCard[], identityId:string): ActorCard | undefined {
 const matches=cards.filter(c=>c.identityId===identityId);
 if(matches.length>1) throw new Error("ACTOR_CARD_AMBIGUOUS");
 return matches[0];
}
// Structural validation is not authorization or verification of evidence.
