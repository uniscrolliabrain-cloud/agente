import test from "node:test";
import assert from "node:assert/strict";
import { previewCompanyDefinition } from "../../scripts/lib/viva-domain-plan.ts";
const pin = (id: string, digest = "a".repeat(64)) => ({id, revision:1, digest});
const build = (tenantId:string) => {
 const definition = {schemaVersion:"1.0",tenantId,revision:1,authority:"none",
 profile:pin("profile"),businessSchema:pin("schema"),enterpriseDomain:pin("domain"),organization:pin("org"),
 processes:[{id:"p",label:"P",objective:"O",responsiblePositionId:"sales",sopRefs:[pin("sop")]}]};
 const catalog = [{kind:"profile",tenantId,...pin("profile")},{kind:"businessSchema",tenantId,...pin("schema")},
 {kind:"enterpriseDomain",tenantId,...pin("domain")},{kind:"organization",tenantId,...pin("org"),positionIds:["sales"]},
 {kind:"sop",tenantId,...pin("sop")}];
 return {definition,catalog};
};
test("C9 preview is reproducible and never executable",()=>{
 for(const tenantId of ["agntia","agntia-iadev","agntia-sevende"]){
 const {definition,catalog}=build(tenantId);
 const a=previewCompanyDefinition(definition,tenantId,catalog);
 const b=previewCompanyDefinition(definition,tenantId,[...catalog].reverse(),a);
 assert.equal(a.definitionDigest,b.definitionDigest);
 assert.equal(b.change,"unchanged");
 assert.equal(a.authority,"none");assert.equal(a.installable,false);
 }
});
test("C9 preview rejects foreign base, stale revision, same revision drift",()=>{
 const a=build("agntia"), b=build("agntia-iadev");
 const prior=previewCompanyDefinition(a.definition,"agntia",a.catalog);
 assert.throws(()=>previewCompanyDefinition(b.definition,"agntia-iadev",b.catalog,prior));
 assert.throws(()=>previewCompanyDefinition({...a.definition,processes:[]},"agntia",a.catalog,prior));
 const next=previewCompanyDefinition({...a.definition,revision:2},"agntia",a.catalog,prior);
 assert.equal(next.change,"update");
 assert.throws(()=>previewCompanyDefinition(a.definition,"agntia",a.catalog,next));
});
