import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
import { compileEnterpriseDomain, compileTenantDomain } from "../scripts/lib/viva-domain-plan.ts";
test("G13 composes native domain with descriptive enterprise metadata", async () => {
  const tenantId = "company-a";
  const catalog = JSON.parse(await readFile(new URL("../docs/manual/resources/agntes/fractal/identity-reconciliation.json", import.meta.url), "utf8"));
  const input = {tenantId, ontology:{version:1,tenantScope:tenantId,frozen:true,entities:["invoice"],relations:[],capabilities:[]},
    entities:[{id:"invoice-1",tenantId,kind:"invoice"}],relations:[],capabilityIds:[]};
  const source = {reference:{semantic:{family:"entity",key:"invoice"},tenantId,instanceId:"invoice-1",revision:"1"},source:"fixture",nativeId:"INV-1"};
  const editorial = {catalog,catalogDigest:sha256(canonical(catalog)),profiles:[],
    organization:{tenantId,revision:1,positions:[{id:"direction",title:"Dirección",parent:null,occupants:[]}]},
    domains:{tenantId,revision:1,domains:[{id:"finanzas",label:"Finanzas",parent:null}],assignments:[{positionId:"direction",domainIds:["finanzas"]}]},
    taxonomies:{tenantId,bindings:[{ordinal:9,entities:["invoice"],relations:[]}]},
    sources:{tenantId,bindings:[source]}};
  const compile = (e=editorial) => compileEnterpriseDomain(input,[],e,["fixture"]);
  const plan = compile();
  assert.deepEqual(plan.native,compileTenantDomain(input,[]));
  assert.deepEqual(plan,compile());
  assert.equal(plan.installable,false);
  assert.throws(()=>compile({...editorial,domains:{...editorial.domains,tenantId:"company-b"}}),/ENTERPRISE_SCOPE/);
  assert.throws(()=>compile({...editorial,sources:{tenantId,bindings:[{...source,reference:{...source.reference,instanceId:"missing"}}]}}),/ENTERPRISE_ENTITY_REFERENCE/);
});
