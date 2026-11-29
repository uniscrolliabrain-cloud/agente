import assert from "node:assert/strict";
import {test} from "node:test";
import {semanticLexiconSchema,indexSemanticLexicon,resolveNativeSemanticBindingAtRevision,resolveSemanticBindingAtRevision} from "../packages/domain/src/semantic-lexicon.ts";
import {representationOntologySchema,discoverRepresentations,resolveRepresentationNative} from "../packages/domain/src/representation-ontology.ts";
import type {SemanticIdentity} from "../packages/domain/src/semantic-lexicon.ts";
const app={family:"app",key:"agntia"} as const;
const workspace={family:"workspace",key:"principal-chat"} as const;
const view={family:"view",key:"chat-main"} as const;
const component={family:"component",key:"composer"} as const;
const intent={family:"intent",key:"read"} as const;
const capability={family:"capability",key:"mail.read"} as const;
const bind=(semantic:SemanticIdentity,source:string,nativeId:string)=>({semantic,source,nativeId});
const surface=(identity:SemanticIdentity)=>({identity,revision:"r1",mode:"static"});
const edge=(from:SemanticIdentity,to:SemanticIdentity,kind:string)=>({from,to,kind});
function fixture(){
  return {schemaVersion:"1.0",revision:2,
    lexicon:{schemaVersion:"1.0",revision:3,bindings:[
      bind(app,"web","App"),bind(workspace,"web","chat"),bind(view,"web","ChatMain"),
      bind(component,"web","Composer"),bind(intent,"runtime","read"),bind(capability,"runtime","mail.read"),
      bind(workspace,"01-gmail","chat-local"),bind(view,"legacy","ChatMain"),
    ]},
    surfaces:[surface(app),surface(workspace),{...surface(view),viewKind:"detail"},surface(component)],
    relations:[edge(app,workspace,"contains"),edge(workspace,view,"contains"),edge(view,component,"contains"),
      edge(view,intent,"supports-intent"),edge(workspace,capability,"represents")],
  };
}
test("exact native bindings distinguish source, case, family and revision",()=>{
  const {lexicon}=fixture();
  const index=indexSemanticLexicon(lexicon);
  assert.equal(index.resolve("web",workspace),"chat");
  assert.equal(index.resolve("01-gmail",workspace),"chat-local");
  assert.equal(index.reverseResolve("web","view","chatmain"),null);
  assert.equal(index.reverseResolve("web","workspace","ChatMain"),null);
  assert.equal(index.resolve("unknown",workspace),null);
  assert.deepEqual(resolveNativeSemanticBindingAtRevision(lexicon,3,"web","view","ChatMain"),view);
  assert.equal(resolveSemanticBindingAtRevision(lexicon,3,"web",workspace),"chat");
  assert.throws(()=>resolveNativeSemanticBindingAtRevision(lexicon,2,"web","view","ChatMain"),/SEMANTIC_LEXICON_REVISION_MISMATCH/);
  const returned=index.reverseResolve("web","view","ChatMain")!;
  returned.key="tampered";
  assert.deepEqual(index.reverseResolve("web","view","ChatMain"),view);
});
test("ambiguous bindings, malformed IDs and implicit aliases are rejected",()=>{
  const {lexicon}=fixture();
  for(const binding of [
    bind({...workspace,key:"other"},"web","chat"),
    bind(workspace,"web","chat-alias"),
    bind({...workspace,key:"other"},"web"," "),
    bind({...workspace,key:"other"},"web","chat "),
    bind({...workspace,key:"other"},"web","chat\nmain"),
  ])assert.equal(semanticLexiconSchema.safeParse({...lexicon,bindings:[...lexicon.bindings,binding]}).success,false);
  assert.equal(semanticLexiconSchema.safeParse({...lexicon,bindings:[bind({...workspace,key:"INVALID"},"web","chat")]}).success,false);
  assert.equal(semanticLexiconSchema.safeParse({...lexicon,bindings:[...lexicon.bindings,bind(view,"different","ChatMain")]}).success,true);
});
test("ontology rejects invalid containment, orphan surfaces and unsupported relation families",()=>{
  const value=fixture();
  assert.equal(representationOntologySchema.safeParse(value).success,true);
  const bad=[
    edge(workspace,{family:"workspace",key:"other"},"contains"),
    edge(view,workspace,"contains"),
    edge(component,component,"contains"),
    edge(view,capability,"supports-intent"),
    edge(view,intent,"represents"),
    edge(view,{family:"intent",key:"missing"},"supports-intent"),
    value.relations[0]!,
  ];
  for(const relation of bad)assert.equal(representationOntologySchema.safeParse({...value,relations:[...value.relations,relation]}).success,false);
  assert.equal(representationOntologySchema.safeParse({...value,relations:value.relations.filter(r=>r.to.key!==component.key)}).success,false);
  assert.equal(representationOntologySchema.safeParse({...value,surfaces:value.surfaces.map(s=>s.identity.key===workspace.key?{...s,viewKind:"detail"}:s)}).success,false);
  // An explicitly declared standalone workspace remains valid, not an orphan.
  assert.equal(representationOntologySchema.safeParse({...value,relations:value.relations.filter(r=>r.from.key!==app.key)}).success,true);
});
test("native representation requires all three pinned revisions; never grants authority",()=>{
  const value=fixture();
  const input={ontologyRevision:2,lexiconRevision:3,source:"web",family:"view" as const,nativeId:"ChatMain",surfaceRevision:"r1"};
  assert.deepEqual(resolveRepresentationNative(value,input)?.surface.identity,view);
  assert.equal(resolveRepresentationNative(value,input)?.authority,"none");
  assert.equal(resolveRepresentationNative(value,{...input,source:"unknown"}),null);
  assert.throws(()=>resolveRepresentationNative(value,{...input,ontologyRevision:3}),/REPRESENTATION_ONTOLOGY_REVISION_MISMATCH/);
  assert.throws(()=>resolveRepresentationNative(value,{...input,lexiconRevision:4}),/SEMANTIC_LEXICON_REVISION_MISMATCH/);
  assert.throws(()=>resolveRepresentationNative(value,{...input,surfaceRevision:"r2"}),/REPRESENTATION_SURFACE_REVISION_MISMATCH/);
});
test("discovery is deterministic and bounded by declared semantic relations, not containment",()=>{
  const value=fixture();
  value.relations.push(edge(component,intent,"supports-intent"));
  const before=discoverRepresentations(value,intent);
  const after=discoverRepresentations({...value,surfaces:[...value.surfaces].reverse(),relations:[...value.relations].reverse()},intent);
  assert.deepEqual(before,after);
  assert.deepEqual(before.surfaces.map(s=>s.identity.key),["composer","chat-main"]);
  assert.equal(before.authority,"none");
  assert.equal(discoverRepresentations(value,{family:"intent",key:"unlisted"}).surfaces.length,0);
});
