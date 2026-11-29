import { z } from "zod";
import { semanticIdentitySchema, semanticKey, semanticLexiconSchema } from "./semantic-lexicon.ts";
import { viewKindSchema } from "./workspace-spec.ts";

const surfaceFamily = z.enum(["app","metaapp","workspace","view","component"]);
const surface = z.strictObject({
  identity: semanticIdentitySchema,
  revision: z.string().min(1).max(100),
  mode: z.enum(["static","adaptive","served"]),
  viewKind: viewKindSchema.optional(),
});
const relation = z.strictObject({
  from: semanticIdentitySchema,
  to: semanticIdentitySchema,
  kind: z.enum(["contains","represents","supports-intent","offers-interaction"]),
});
const containment: Record<string,readonly string[]> = {
  app:["metaapp","workspace","view","component"],
  metaapp:["workspace","view","component"],
  workspace:["view","component"],view:["component"],component:["component"]
};
export const representationOntologySchema = z.strictObject({
  schemaVersion:z.literal("1.0"),
  revision:z.number().int().positive(),
  lexicon:semanticLexiconSchema,
  surfaces:z.array(surface).max(10000),
  relations:z.array(relation).max(20000),
}).superRefine((value,ctx)=>{
  const declared = new Set(value.lexicon.bindings.map(b=>semanticKey(b.semantic)));
  const nodes = new Map<string,z.infer<typeof surface>>();
  const edges = new Set<string>();
  const children = new Map<string,string[]>();
  const issue=(message:string)=>ctx.addIssue({code:"custom",message});
  for(const node of value.surfaces){
    const key=semanticKey(node.identity);
    if(!surfaceFamily.safeParse(node.identity.family).success || !declared.has(key) || nodes.has(key))
      issue("Invalid or duplicate surface: "+key);
    if(node.viewKind && node.identity.family!=="view") issue("View kind requires view identity");
    nodes.set(key,node);
  }
  for(const edge of value.relations){
    const from=semanticKey(edge.from),to=semanticKey(edge.to);
    const key=JSON.stringify([from,edge.kind,to]);
    if(edges.has(key)||!nodes.has(from)||!declared.has(to)) issue("Invalid or duplicate relation: "+key);
    edges.add(key);
    if(edge.kind==="contains"){
      if(!nodes.has(to)||!containment[edge.from.family]?.includes(edge.to.family)) issue("Invalid containment: "+key);
      const list=children.get(from)??[];list.push(to);children.set(from,list);
    }else{
      const allowed=edge.kind==="represents"?["domain","entity","capability","skill","sop","card","evidence","ui-state","actor"]:
        edge.kind==="supports-intent"?["intent"]:["interaction"];
      if(!allowed.includes(edge.to.family)) issue("Invalid semantic target: "+key);
    }
  }
  // Iterative topological check avoids recursion on untrusted manifests.
  const degree=new Map([...nodes.keys()].map(k=>[k,0]));
  for(const list of children.values()) for(const child of list) if(degree.has(child)) degree.set(child,degree.get(child)!+1);
  const queue=[...degree].filter(([,n])=>n===0).map(([k])=>k);
  for(let i=0;i<queue.length;i++) for(const child of children.get(queue[i]!)??[]){
    if(!degree.has(child)) continue;
    const n=degree.get(child)!-1;degree.set(child,n);if(n===0)queue.push(child);
  }
  if(queue.length!==nodes.size) issue("Representation containment cycle");
});
export type RepresentationOntology=z.infer<typeof representationOntologySchema>;

// Discovery only: no data access, rendering, permission or action grant.
export function discoverRepresentations(raw:unknown,target:z.infer<typeof semanticIdentitySchema>){
  const ontology=representationOntologySchema.parse(raw);
  const key=semanticKey(target);
  const matches=new Set(ontology.relations.filter(r=>r.kind!=="contains"&&semanticKey(r.to)===key).map(r=>semanticKey(r.from)));
  return {revision:ontology.revision,surfaces:ontology.surfaces.filter(s=>matches.has(semanticKey(s.identity))),authority:"none" as const};
}