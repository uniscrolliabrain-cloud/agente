import { test } from "node:test";
import assert from "node:assert/strict";
import { actorCardSchema, editorialCard, selectActorCard } from "../../packages/domain/src/actors/ui-projection.ts";
test("homonyms are selected by persistent identity, not display name",()=>{
 const a=editorialCard("agntia-juan-gestoria","Juan","Gestoría");
 const b=editorialCard("agntia-juan-finanzas","Juan","Finanzas");
 assert.equal(selectActorCard([a,b],b.identityId),b);
 assert.throws(()=>selectActorCard([a,a],a.identityId),/AMBIGUOUS/);
});
test("editorial and simulation cards cannot claim live presence",()=>{
 const a=editorialCard("agntia-laia","LAIA","Supervisión");
 assert.equal(actorCardSchema.safeParse({...a,presence:"online"}).success,false);
 assert.equal(actorCardSchema.safeParse({...a,source:"simulation",evidenceRef:"receipt"}).success,false);
});
test("operational claims require scope and evidence reference",()=>{
 const a=editorialCard("agntia-laia","LAIA","Supervisión");
 assert.equal(actorCardSchema.safeParse({...a,source:"operational",presence:"working"}).success,false);
 assert.ok(actorCardSchema.safeParse({...a,source:"operational",tenantId:"a",personaId:"laia",presence:"working",evidenceRef:"receipt-1"}).success);
});
