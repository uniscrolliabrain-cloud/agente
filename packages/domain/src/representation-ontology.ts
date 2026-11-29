import { z } from "zod";
import { semanticIdentitySchema, semanticKey, semanticLexiconSchema, indexSemanticLexicon } from "./semantic-lexicon.ts";
import { viewKindSchema } from "./workspace-spec.ts";

const surfaceFamily = z.enum(["app","metaapp","workspace","view","component"]);
const surface = z.strictObject({
  identity: semanticIdentitySchema,
  revision: z.string().min(1).max(100).refine(value=>value.trim()===value && !/[\u0000-\u001f\u007f]/.test(value)),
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
  revision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  lexicon:semanticLexiconSchema,
  surfaces:z.array(surface).max(10000),
  relations:z.array(relation).max(20000),
}).superRefine((value,ctx)=>{
  const keyOf=(identity:z.infer<typeof semanticIdentitySchema>)=>identity.family+":"+identity.key;
  const declared = new Set(value.lexicon.bindings.map(b=>keyOf(b.semantic)));
  const nodes = new Map<string,z.infer<typeof surface>>();
  const edges = new Set<string>();
  const children = new Map<string,string[]>();
  const connected = new Set<string>();
  const issue=(message:string)=>ctx.addIssue({code:"custom",message});
  for(const node of value.surfaces){
    const key=keyOf(node.identity);
    if(!surfaceFamily.safeParse(node.identity.family).success || !declared.has(key) || nodes.has(key))
      issue("Invalid or duplicate surface: "+key);
    if(node.viewKind && node.identity.family!=="view") issue("View kind requires view identity");
    nodes.set(key,node);
  }
  for(const edge of value.relations){
    const from=keyOf(edge.from),to=keyOf(edge.to);
    const key=JSON.stringify([from,edge.kind,to]);
    if(edges.has(key)||!nodes.has(from)||!declared.has(to)) issue("Invalid or duplicate relation: "+key);
    edges.add(key);
    if(edge.kind==="contains"){
      if(!nodes.has(to)||!containment[edge.from.family]?.includes(edge.to.family)) issue("Invalid containment: "+key);
      const list=children.get(from)??[];list.push(to);children.set(from,list);
      connected.add(from);connected.add(to);
    }else{
      const allowed=edge.kind==="represents"?["domain","entity","capability","skill","sop","card","evidence","ui-state","actor"]:
        edge.kind==="supports-intent"?["intent"]:["interaction"];
      if(!allowed.includes(edge.to.family)) issue("Invalid semantic target: "+key);
      connected.add(from);
    }
  }
  // Standalone workspaces/views may explicitly represent a target or contain
  // children. A bare isolated non-root surface is not a usable declaration.
  // Multiple parents remain valid for reusable components; do not infer a tree.
  for(const [key,node] of nodes) if(!connected.has(key) && !["app","metaapp"].includes(node.identity.family))
    issue("Orphan representation surface: "+key);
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
  const surfaces=ontology.surfaces.filter(s=>matches.has(semanticKey(s.identity))).sort((a,b)=>{
    const left=semanticKey(a.identity),right=semanticKey(b.identity);
    return left<right?-1:left>right?1:0;
  });
  return {revision:ontology.revision,surfaces,authority:"none" as const};
}

/** Resolve a native representation against explicitly pinned ontology, lexicon
 * and surface revisions. This is identity resolution, NOT routing or access. */
export function resolveRepresentationNative(raw:unknown,input:{
  ontologyRevision:number;lexiconRevision:number;source:string;
  family:z.infer<typeof surfaceFamily>;nativeId:string;surfaceRevision:string;
}){
  const request=z.strictObject({
    ontologyRevision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    lexiconRevision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    source:z.string().min(1).max(200),family:surfaceFamily,
    nativeId:z.string().min(1).max(200),surfaceRevision:z.string().min(1).max(100),
  }).parse(input);
  const ontology=representationOntologySchema.parse(raw);
  if(ontology.revision!==request.ontologyRevision)throw Error("REPRESENTATION_ONTOLOGY_REVISION_MISMATCH");
  const index=indexSemanticLexicon(ontology.lexicon);
  if(index.revision!==request.lexiconRevision)throw Error("SEMANTIC_LEXICON_REVISION_MISMATCH");
  const identity=index.reverseResolve(request.source,request.family,request.nativeId);
  if(!identity)return null;
  const found=ontology.surfaces.find(s=>semanticKey(s.identity)===semanticKey(identity));
  if(!found)return null;
  if(found.revision!==request.surfaceRevision)throw Error("REPRESENTATION_SURFACE_REVISION_MISMATCH");
  return {surface:found,source:request.source,nativeId:request.nativeId,ontologyRevision:ontology.revision,
    lexiconRevision:index.revision,authority:"none" as const};
}
