import { z } from "zod";
import { actorIdSchema } from "./manifest.ts";
import { canonical, sha256 } from "./compiler.ts";

const nodeSchema = z.object({
 identityId: actorIdSchema,
 displayName: z.string().min(1).max(200),
 primaryParent: actorIdSchema.nullable(),
 focus: z.string().min(1).max(200),
 taxonomyCandidates: z.array(z.number().int().min(1).max(18)).max(18),
 workspaceOrdinalCandidates: z.array(z.string().regex(/^(0[1-9]|[12][0-9]|3[0-4])$/)).max(34),
 status: z.enum(["proposed","quarantined-conflict"]),
 authority: z.literal("none"),
 activation: z.literal(false)
}).strict();
const peerSchema = z.object({from:actorIdSchema,to:actorIdSchema,purpose:actorIdSchema,authority:z.literal("none")}).strict();
export const fractalOrganizationSchema = z.object({
 sourceRevision:z.string().regex(/^[a-f0-9]{40}$/),
 status:z.literal("editorial-proposal"),
 nodes:z.array(nodeSchema).min(1).max(1000),
 peerRelations:z.array(peerSchema).max(10000)
}).strict();

export function compileFractalOrganization(raw:unknown, expectedDigest:string) {
 const input=fractalOrganizationSchema.parse(raw);
 const digest=sha256(canonical(input));
 if(digest!==expectedDigest) throw new Error("FRACTAL_DIGEST");
 const map=new Map(input.nodes.map(n=>[n.identityId,n]));
 if(map.size!==input.nodes.length) throw new Error("FRACTAL_DUPLICATE_ID");
 const active=input.nodes.filter(n=>n.status==="proposed");
 const roots=active.filter(n=>n.primaryParent===null);
 if(roots.length!==1) throw new Error("FRACTAL_ROOT");
 for(const n of input.nodes){
  if(new Set(n.taxonomyCandidates).size!==n.taxonomyCandidates.length || new Set(n.workspaceOrdinalCandidates).size!==n.workspaceOrdinalCandidates.length) throw new Error("FRACTAL_DUPLICATE_REFERENCE");
  if(n.status==="quarantined-conflict" && n.primaryParent!==null) throw new Error("FRACTAL_QUARANTINE");
  if(n.status!=="proposed") continue;
  const seen=new Set<string>();
  let current:typeof n|undefined=n;
  while(current){
   if(seen.has(current.identityId)) throw new Error("FRACTAL_CYCLE");
   seen.add(current.identityId);
   if(current.primaryParent===null) break;
   current=map.get(current.primaryParent);
   if(!current || current.status!=="proposed") throw new Error("FRACTAL_PARENT");
  }
 }
 const relations=new Set<string>();
 for(const e of input.peerRelations){
  if(e.from===e.to || map.get(e.from)?.status!=="proposed" || map.get(e.to)?.status!=="proposed") throw new Error("FRACTAL_PEER");
  const key=canonical([e.from,e.to,e.purpose]);
  if(relations.has(key)) throw new Error("FRACTAL_DUPLICATE_PEER");
  relations.add(key);
 }
 return {kind:"fractal-organization-plan",digest,authority:"none",installable:false,root:roots[0].identityId,
 nodes:active.map(n=>({identityId:n.identityId,parent:n.primaryParent,children:active.filter(c=>c.primaryParent===n.identityId).map(c=>c.identityId).sort()})).sort((a,b)=>a.identityId<b.identityId?-1:a.identityId>b.identityId?1:0),
 quarantined:input.nodes.filter(n=>n.status==="quarantined-conflict").map(n=>n.identityId).sort(),
 checksPending:["identity-review","manifest-integrity","semantic-reference-resolution","tenant-authorization","policy-review"]} as const;
}
