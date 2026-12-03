import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveProfessionalReferences } from "../packages/domain/src/actors/professional-references.ts";
import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
test("G12 resolves explicit aliases without rewriting opaque native IDs", () => {
  const binding = {source:"capability-registry",nativeId:"invoice.create_draft",semantic:{family:"capability",key:"invoice.create_draft"}};
  const lexicon = {schemaVersion:"1.0",revision:1,bindings:[binding]};
  const digest = sha256(canonical(lexicon));
  const professional = {role:"Finanzas",responsibilities:[],domainRefs:[],capabilityRefs:["invoice-draft"],sopRefs:[],skillRefs:[]};
  const mapping = {tenantId:"company-a",lexiconRevision:1,aliases:[{ref:"invoice-draft",binding}]};
  const resolve = (m:unknown, d=digest) => resolveProfessionalReferences(professional,m,lexicon,d);
  assert.equal(resolve(mapping).resolved[0].binding.nativeId,"invoice.create_draft");
  assert.equal(resolve(mapping).authority,"none");
  assert.throws(()=>resolve({...mapping,aliases:[]}),/REF_UNRESOLVED/);
  assert.throws(()=>resolve({...mapping,aliases:[...mapping.aliases,...mapping.aliases]}),/ALIAS_AMBIGUOUS/);
  assert.throws(()=>resolve({...mapping,lexiconRevision:2}),/LEXICON_PIN/);
  assert.throws(()=>resolve(mapping,"wrong"),/LEXICON_PIN/);
});
