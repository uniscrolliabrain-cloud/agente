// MT04: characterize the existing interpreter using all original SOP definitions.
 // Fixtures are not production migration or authorization.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { sops as dev } from "../../clientes/agntia-iadev/sops.ts";
import { sops as sales } from "../../clientes/agntia-sevende/sops.ts";
import { procedureSchema } from "../../packages/domain/src/kernel-contracts.ts";
import { runProcedure, resolveTemplate } from "../../apps/server/src/engine/authority/procedure.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";

const catalog = Object.entries({ agntia: agencySops, iadev: dev, sevende: sales });
// Test-only mapping. Never publish this candidate: legacy interpolation returns
// strings, V2 whole references preserve types, and effects need governed adapters.
function translate(value: unknown): unknown {
  if (typeof value === "string") return value.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_, raw: string) => {
    const key = raw.trim();
    return "{{" + (key.startsWith("input.") ? key : "steps." + key + ".value") + "}}";
  });
  if (Array.isArray(value)) return value.map(translate);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,translate(v)]));
  return value;
}
function candidate(sop: SOP) {
  return procedureSchema.parse({ schemaVersion: 2, id: sop.id, name: sop.name, version: sop.version,
    steps: sop.steps.map(s => ({ id: s.id, title: s.title, capabilityId: s.tool, input: translate(s.params),
      required: s.required, ...(s.when === undefined ? {} : { when: translate(s.when) }) })) });
}
function translateRefs(value: unknown, keys: Set<string>) {
  if (typeof value === "string") for (const match of value.matchAll(/\{\{\s*([^}]+)\s*\}\}/g)) keys.add(match[1]!.trim());
  else if (Array.isArray(value)) for (const v of value) translateRefs(v,keys);
  else if (value && typeof value === "object") for (const v of Object.values(value)) translateRefs(v,keys);
}
test("MT04 all 35 original definitions have ordered fixture execution and restart at checkpoint", async () => {
  let total = 0;
  for (const [tenant, sops] of catalog) for (const sop of sops) {
    total++;
    const p = candidate(sop);
    assert.deepEqual(p.steps.map(s=>s.capabilityId),sop.steps.map(s=>s.tool),tenant+":"+sop.id);
    const input: Record<string,unknown> = {};
    for (const s of sop.steps) {
      const refs = new Set<string>(); translateRefs(s.params,refs);
      for(const key of refs) if(key.startsWith("input.")) {
        const path=key.slice(6).split(".");
        if(path.length===1) input[path[0]!] = "fixture-"+path[0];
      }
    }
    const calls: string[] = [];
    let saved = { next: 0, results: {} as Record<string,unknown> };
    const pause = Error("fixture pause after checkpoint");
    const runStep = async (step: {id:string}, data: Record<string,unknown>) => {
      calls.push(step.id);
      return { value: "fixture-result-"+step.id, input: data };
    };
    await assert.rejects(runProcedure(p,input,{start:0,results:{},runStep,
      async checkpoint(next,results){ saved={next,results:structuredClone(results)}; if(next===1) throw pause; }}), e=>e===pause);
    const final = await runProcedure(p,input,{start:saved.next,results:saved.results,runStep,
      async checkpoint(next,results){saved={next,results:structuredClone(results)};}});
    assert.equal(saved.next,p.steps.length);
    assert.deepEqual(Object.keys(final),p.steps.map(s=>s.id));
    assert.equal(new Set(calls).size,calls.length);
    assert.deepEqual(calls,p.steps.filter(s=>!(final[s.id] as {skipped?:boolean}).skipped).map(s=>s.id));
    const replay = await runProcedure(p,input,{start:saved.next,results:saved.results,
      async runStep(){assert.fail("completed step replayed");},async checkpoint(){assert.fail("completed checkpoint repeated");}});
    assert.deepEqual(replay,final);
  }
  assert.equal(total,35);
});
test("MT04 semantic difference: V2 exact reference retains number/array; legacy string interpolation does not", () => {
  const scope={input:{n:2,rows:[{id:"a"}]},steps:{read:{value:[1,2]}}};
  assert.equal(resolveTemplate("{{input.n}}",scope),2);
  assert.deepEqual(resolveTemplate("{{steps.read.value}}",scope),[1,2]);
  assert.equal(resolveTemplate("rows={{input.rows}}",scope),'rows=[{"id":"a"}]');
  assert.equal(resolveTemplate("{{input.absent}}",scope),undefined);
});
test("MT04 required failure and uncertain optional failure never advance the checkpoint",async()=>{
  for(const required of [true,false]){
    const p=procedureSchema.parse({schemaVersion:2,id:"fixture",version:1,name:"Fixture",steps:[
      {id:"effect",capabilityId:"fixture.effect",required,input:{}},
      {id:"after",capabilityId:"fixture.after",input:{}}]});
    let calls=0, checkpoints=0;
    const uncertain=Object.assign(Error("uncertain"),{code:"outcome_unknown"});
    await assert.rejects(runProcedure(p,{}, {start:0,results:{},async runStep(){calls++;throw uncertain;},
      async checkpoint(){checkpoints++;}}),e=>e===uncertain);
    assert.equal(calls,1);assert.equal(checkpoints,0);
  }
});
