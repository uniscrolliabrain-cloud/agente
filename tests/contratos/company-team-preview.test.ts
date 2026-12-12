import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { procedureSchema } from "../../packages/domain/src/kernel-contracts.ts";
import { compileCompanyTeamPreview } from "../../scripts/lib/company-c9-preview.ts";
const pin=(id:string)=>({id,revision:1,digest:digest({fixture:id})});
for(const tenantId of ["agntia","agntia-iadev","agntia-sevende"]){
 test("C9 real team references: "+tenantId,()=>{
  const team=JSON.parse(readFileSync(new URL("../../clientes/"+tenantId+"/team.json",import.meta.url),"utf8")) as {personas:{id:string;sopIds:string[]}[]};
  // Synthetic reviewed native records for testing resolver only; not a publication.
  const procedures=[...new Set(team.personas.flatMap(p=>p.sopIds))].map(id=>procedureSchema.parse({schemaVersion:2,id,version:1,name:id,steps:[{id:"fixture",capabilityId:"read_workspace"}]}));
  const bindings=team.personas.flatMap(p=>p.sopIds.map(sopId=>({personaId:p.id,positionId:p.id,sopId,procedure:{id:sopId,revision:1,digest:digest(procedures.find(q=>q.id===sopId))}})));
  const native={tenantId,revision:1,profile:pin("profile"),businessSchema:pin("schema"),enterpriseDomain:pin("domain"),organization:pin("org"),positionIds:team.personas.map(p=>p.id),bindings,procedures};
  const result=compileCompanyTeamPreview(tenantId,team,native);
  assert.equal(result.professionalCount,5);
  assert.equal(result.assignmentCount,bindings.length);
  assert.equal(result.installable,false);
  assert.equal(result.authority,"none");
  assert.equal(result.definitionDigest,compileCompanyTeamPreview(tenantId,team,{...native,bindings:[...bindings].reverse(),procedures:[...procedures].reverse()}).definitionDigest);
  assert.throws(()=>compileCompanyTeamPreview(tenantId,team,{...native,bindings:bindings.slice(1)}),/C9_ASSIGNMENT_UNRESOLVED/);
  assert.throws(()=>compileCompanyTeamPreview(tenantId,team,{...native,bindings:[...bindings,bindings[0]]}),/C9_AMBIGUOUS_ASSIGNMENT/);
  assert.throws(()=>compileCompanyTeamPreview(tenantId,team,{...native,procedures:procedures.map(p=>({...p,version:2}))}),/C9_PROCEDURE_DRIFT/);
  assert.throws(()=>compileCompanyTeamPreview(tenantId,team,{...native,tenantId:"maitreya"}),/C9_NATIVE_SCOPE/);
 });
}
