import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compileFractalOrganization } from "../../packages/domain/src/actors/fractal.ts";
import { canonical,sha256 } from "../../packages/domain/src/actors/compiler.ts";
const fixture=()=>JSON.parse(readFileSync(new URL("../../docs/manual/resources/actors/fractal/organization-candidate.json",import.meta.url),"utf8"));
const compile=(x:unknown)=>compileFractalOrganization(x,sha256(canonical(x)));
test("actual editorial organization compiles to disabled plan",()=>{
 const x=fixture(); const p=compile(x);
 assert.equal(p.nodes.length,24);assert.equal(p.root,"agntia-laia");assert.equal(p.installable,false);assert.equal(p.authority,"none");assert.deepEqual(p.quarantined,["agntia-juan-finanzas"]);assert.deepEqual(p,compile(x));
});
test("reject digest mismatch and activation",()=>{
 const x=fixture();assert.throws(()=>compileFractalOrganization(x,"0".repeat(64)),/DIGEST/);
 x.nodes[0].activation=true;assert.throws(()=>compile(x));
});
test("reject duplicate identities, missing parents and cycles",()=>{
 let x=fixture();x.nodes.push(x.nodes[0]);assert.throws(()=>compile(x),/DUPLICATE_ID/);
 x=fixture();x.nodes[0].primaryParent="missing";assert.throws(()=>compile(x),/PARENT/);
 x=fixture();x.nodes[0].primaryParent=x.nodes[0].identityId;assert.throws(()=>compile(x),/CYCLE/);
});
test("reject quarantine references and duplicate peers",()=>{
 let x=fixture();x.nodes[0].primaryParent="agntia-juan-finanzas";assert.throws(()=>compile(x),/PARENT/);
 x=fixture();x.peerRelations[0].to="agntia-juan-finanzas";assert.throws(()=>compile(x),/PEER/);
 x=fixture();x.peerRelations.push(x.peerRelations[0]);assert.throws(()=>compile(x),/DUPLICATE_PEER/);
});
