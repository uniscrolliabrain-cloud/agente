import { test } from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import { TRANSVERSAL_LATENCY_BUDGET_MS, interlocutorResolutionSchema } from "../../../packages/domain/src/transversal.ts";
import { createInterlocutorDirectory, type DirectorySources, type LocalHumanMember } from "../../../apps/server/src/engine/transversal/directory/index.ts";

const identity: CognitiveIdentity = {tenantId:"company-a",actorId:"founder",owner:"founder",policyRevision:"1",purpose:"chat"};
type Entry = ReturnType<DirectorySources["registry"]["list"]>[number];
function persona(id:string, name:string, role:string, enabled=true, owners=["founder"]): Entry {
  return {persona:{id,displayName:name,role,language:"es",metadata:{},personality:{tone:"professional",formality:"neutral",traits:[],quirks:[]}},activation:{enabled,owners,sopIds:[]}} as unknown as Entry;
}
function member(actorId:string, displayName:string, tenantId="company-a", active=true): LocalHumanMember {
  return {tenantId,actorId,displayName,role:"member",active};
}
function setup(entries:Entry[], humans:LocalHumanMember[]=[member("founder","Founder")]) {
  const local = (tenantId:string)=>tenantId===identity.tenantId?entries:[];
  return createInterlocutorDirectory({
    registry:{
      list:local,
      get:(tenantId,id)=>local(tenantId).find(e=>e.persona.id===id),
      canStartWork:(tenantId,id,work)=>({allowed:local(tenantId).some(e=>e.persona.id===id&&e.activation.enabled&&e.activation.owners.includes(work.owner))}),
    },
    members:()=>humans,
    aliases:(_identity,id)=>id==="marcos"?["comercial"]:[],
    publicAvatar:()=>null,
  });
}
test("resolves name, alias, role and accents",async()=>{
  const directory=setup([persona("marcos","Marcos","Ventas"),persona("ana-publicista","Ana Publicista","Publicista"),persona("laia","LAIA","Manager")]);
  for(const [mention,expected] of [["MÁRCOS","marcos"],["comercial","marcos"],["ventas","marcos"],["la publicista","ana-publicista"],["LAIA","laia"]]){
    const result=interlocutorResolutionSchema.parse(await directory.resolve(identity,mention!));
    assert.equal(result.status,"resolved");
    if(result.status==="resolved")assert.deepEqual(result.candidate.ref,{kind:"persona",personaId:expected});
  }
});
test("homonyms ana and ana-publicista stay ambiguous",async()=>{
  const result=await setup([persona("ana","Ana","Diseño"),persona("ana-publicista","Ana Publicista","Publicidad")]).resolve(identity,"Ana");
  assert.equal(result.status,"ambiguous");
  if(result.status==="ambiguous")assert.equal(result.candidates.length,2);
});
test("human and digital homonym remain ambiguous",async()=>{
  const directory=setup([persona("juan","Juan","Finanzas")],[member("founder","Founder"),member("human-juan","Juan")]);
  assert.equal((await directory.resolve(identity,"Juan")).status,"ambiguous");
});
test("inactive, unauthorized, foreign and self are excluded",async()=>{
  const directory=setup([persona("off","Off","Ventas",false),persona("denied","Denied","Ventas",true,["other"])],
    [member("founder","Founder"),member("foreign","Foreign","company-b"),member("inactive","Inactive","company-a",false),member("local","Local")]);
  assert.deepEqual((await directory.list(identity)).map(c=>c.ref),[{kind:"human",actorId:"local"}]);
  for(const mention of ["Off","Denied","Foreign","Inactive","Founder"]) assert.equal((await directory.resolve(identity,mention)).status,"not_found");
  assert.deepEqual(await directory.list({...identity,tenantId:"company-b"}),[]);
  assert.deepEqual(await directory.list({...identity,actorId:"revoked"}),[]);
});
test("unknown and empty mentions are schema valid not_found",async()=>{
  const directory=setup([]);
  for(const mention of ["","   ","unknown"])assert.equal(interlocutorResolutionSchema.parse(await directory.resolve(identity,mention)).status,"not_found");
});
test("50 interlocutors: local resolution budget (test doubles only)",async()=>{
  const directory=setup(Array.from({length:50},(_,i)=>persona("person-"+i,"Professional "+i,"Role "+i)));
  await directory.resolve(identity,"person-49");
  const start=performance.now();
  const result=await directory.resolve(identity,"person-49");
  assert.equal(result.status,"resolved");
  assert.ok(performance.now()-start<TRANSVERSAL_LATENCY_BUDGET_MS.lexicon);
});

test("duplicate membership and non-chat principals are denied",async()=>{
  const directory=setup([persona("marcos","Marcos","Ventas")],[member("founder","Founder"),member("duplicate","Duplicate"),member("duplicate","Duplicate")]);
  assert.equal((await directory.resolve(identity,"Duplicate")).status,"not_found");
  assert.deepEqual(await directory.list({...identity,owner:"other"}),[]);
  assert.deepEqual(await directory.list({...identity,purpose:"task"}),[]);
});
test("revocation between directory calls is reflected in the next lookup",async()=>{
  const humans=[member("founder","Founder"),member("juan","Juan")];
  const directory=setup([persona("marcos","Marcos","Ventas")],humans);
  assert.equal((await directory.resolve(identity,"Juan")).status,"resolved");
  humans[1]!.active=false;
  assert.equal((await directory.resolve(identity,"Juan")).status,"not_found");
  humans[0]!.active=false;
  assert.equal((await directory.resolve(identity,"Marcos")).status,"not_found");
});
