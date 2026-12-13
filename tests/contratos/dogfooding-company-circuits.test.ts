import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { sops as iadev } from "../../clientes/agntia-iadev/sops.ts";
import { sops as sevende } from "../../clientes/agntia-sevende/sops.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";

const companies = [
  ["agntia", agencySops], ["agntia-iadev", iadev], ["agntia-sevende", sevende],
] as const;
function team(tenantId:string) {
  return JSON.parse(readFileSync(new URL("../../clientes/"+tenantId+"/team.json",import.meta.url),"utf8")) as {personas:{id:string;sopIds:string[]}[]};
}
test("DOG-01: every declared assignment resolves to exactly one real tenant SOP",()=>{
 let count=0, professionals=0;
 for(const [tenant,sops] of companies){
  const persons=team(tenant).personas;
  assert.equal(new Set(persons.map(p=>p.id)).size,persons.length);
  professionals+=persons.length;
  for(const person of persons){
   assert.equal(new Set(person.sopIds).size,person.sopIds.length);
   for(const id of person.sopIds){
    assert.equal(sops.filter(s=>s.id===id).length,1,tenant+":"+person.id+":"+id);
    count++;
   }
  }
 }
 assert.equal(professionals,15);
 assert.equal(count,36);
});
test("DOG-01: shared academy SOP IDs do not imply shared tenant identity",()=>{
 const a=iadev.find(s=>s.id==="resumen-academia")!;
 const b=sevende.find(s=>s.id==="resumen-academia")!;
 assert.ok(a && b);
 assert.notEqual(digest(["agntia-iadev",a.id,a.version]),digest(["agntia-sevende",b.id,b.version]));
});
const circuits: readonly [string,readonly SOP[],string][]=[
 ["agntia",agencySops,"investigar-leads"],
 ["agntia",agencySops,"follow-up-3-dias"],
 ["agntia",agencySops,"agendar-discovery-call"],
 ["agntia-iadev",iadev,"bienvenida-alumno"],
 ["agntia-sevende",sevende,"bienvenida-miembro"],
];
test("DOG-01: five source circuits exist and contain no direct outbound send",()=>{
 for(const [tenant,sops,id] of circuits){
  const sop=sops.find(s=>s.id===id);
  assert.ok(sop,tenant+":"+id);
  assert.ok(sop.steps.length);
  for(const step of sop.steps){
   assert.ok(sop.allowedTools.includes(step.tool),tenant+":"+id+":"+step.id);
   assert.doesNotMatch(step.tool,/^(send_|publish_|create_event$|charge_|execute_)/);
  }
 }
});
// Static source characterization only: no admission, execution or receipt claimed.
