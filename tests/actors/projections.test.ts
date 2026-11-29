import { test } from "node:test";
import assert from "node:assert/strict";
import { projectActor, actorMemoryClasses } from "../../packages/domain/src/actors/projections.ts";
const m={schemaVersion:"1.0",identityId:"agntia-laia",revision:1,family:"agntia",status:"draft",displayName:"LAIA",aliases:[],provenance:[{path:"README.md",commit:"a".repeat(40)}],components:{identity:{path:"identity.json",sha256:"a".repeat(64)}}};
test("projection never asserts authority, presence or provider connection",()=>{
 const p=projectActor(m,{});
 assert.equal(p.authority,"none");assert.equal(p.verified,false);assert.equal(p.representation.presence,"unknown");assert.equal(p.representation.providerConnected,false);
});
test("narrative relationship is not operational authorization",()=>{
 const p=projectActor(m,{relationships:{relationships:[{targetIdentityId:"agntia-marcos",kind:"supervisor",context:"narrative"}]}});
 assert.equal(p.graphProposal.edges[0]?.authority,"none");assert.equal(p.graphProposal.edges[0]?.verified,false);
});
test("six distinct memory categories and strict cognition",()=>{
 assert.equal(new Set(actorMemoryClasses).size,6);
 assert.throws(()=>projectActor(m,{cognition:{topics:[],knowledgeRefs:[],memoryBoundary:"tenant-authorized-only",authority:"admin"}}));
});
