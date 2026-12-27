import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { compileFractalIdentityCatalog, compileFractalOrganization } from "../packages/domain/src/actors/fractal.ts";
import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { agentPersonaSchema, agentStatsSchema } from "../packages/domain/src/agent-persona.ts";

const root = new URL("../docs/manual/resources/actors/fractal/", import.meta.url);
async function fixture() {
  const reconciliation = JSON.parse(await readFile(new URL("identity-reconciliation.json", root), "utf8"));
  const organization = JSON.parse(await readFile(new URL("organization-candidate.json", root), "utf8"));
  const candidates = await Promise.all(reconciliation.rows.filter((r: {status:string}) => r.status === "candidate").map(async (r: {identityId:string}) => {
    const dir = new URL("manifests/" + r.identityId + "/", root);
    return { manifest: JSON.parse(await readFile(new URL("manifest.json", dir), "utf8")), read: async (path:string) => readFile(new URL(path, dir)) };
  }));
  const readSource = async (source: {commit:string;path:string;blob?:string}) => {
    const git = (...args:string[]) => execFileSync("git", ["--no-replace-objects", "--literal-pathspecs", ...args], { env: {...process.env,GIT_NO_LAZY_FETCH:"1",GIT_TERMINAL_PROMPT:"0"}, stdio:["ignore","pipe","pipe"],timeout:10000,maxBuffer:262144 });
    const entry = git("ls-tree","--full-tree","-z",source.commit,"--",source.path).toString("utf8");
    const match = /^(100644|100755) blob ([a-f0-9]{40})\t([^\0]+)\0$/.exec(entry);
    if (!match || match[3] !== source.path || match[2] !== source.blob) throw Error("SOURCE_PIN");
    return {blob:match[2],bytes:git("cat-file","blob",match[2])};
  };
  return {reconciliation, organization, candidates, readSource, tenantId:"synthetic-tenant"};
}

test("FRACTAL catalog compiles twelve pinned drafts, preserves all identities and quarantines Juan", async () => {
  const f = await fixture();
  const plan = await compileFractalIdentityCatalog(f);
  assert.equal(plan.rows.length,25);
  assert.equal(plan.rows.filter(r=>r.resolution==="draft-compiled").length,12);
  assert.deepEqual(plan.quarantined,["agntia-juan-finanzas"]);
  assert.equal(plan.rows.find(r=>r.identityId==="agntia-juan-gestoria")?.resolution,"editorial-only");
  assert.equal(plan.rows.find(r=>r.identityId==="historical-juan")?.resolution,"editorial-only");
  assert.equal(plan.relationships.length,10);
  assert.ok(plan.rows.every(r=>r.authority==="none" && !r.activation && r.installedPersonaId===null));
  assert.equal(plan.installable,false);
  assert.equal((await compileFractalIdentityCatalog({...f,candidates:[...f.candidates].reverse()})).digest,plan.digest);
});
test("catalog rejects duplicate identities, missing draft, and quarantine drift", async () => {
  const f = await fixture();
  await assert.rejects(compileFractalIdentityCatalog({...f,reconciliation:{...f.reconciliation,rows:[...f.reconciliation.rows,f.reconciliation.rows[0]]}}),/FRACTAL_DUPLICATE_ID/);
  await assert.rejects(compileFractalIdentityCatalog({...f,candidates:[...f.candidates,f.candidates[0]]}),/FRACTAL_DUPLICATE_MANIFEST/);
  await assert.rejects(compileFractalIdentityCatalog({...f,candidates:f.candidates.slice(1)}),/FRACTAL_CANDIDATE_COVERAGE/);
  const rows=f.reconciliation.rows.map((r:{identityId:string})=>r.identityId==="agntia-juan-finanzas"?{...r,status:"existing-draft"}:r);
  await assert.rejects(compileFractalIdentityCatalog({...f,reconciliation:{...f.reconciliation,rows}}),/FRACTAL_QUARANTINE_MISMATCH/);
});
test("organization rejects orphan and cyclic parent edges and authority-bearing peers", async()=>{
  const {organization}=await fixture();
  const node=organization.nodes.find((n:{identityId:string})=>n.identityId==="generic-finanzas");
  for(const parent of ["absent","generic-finanzas","agntia-juan-finanzas"]){
    const input={...organization,nodes:organization.nodes.map((n:typeof node)=>n===node?{...n,primaryParent:parent}:n)};
    assert.throws(()=>compileFractalOrganization(input,sha256(canonical(input))),/FRACTAL_PARENT|FRACTAL_CYCLE/);
  }
  const input={...organization,peerRelations:[{...organization.peerRelations[0],authority:"execute"}]};
  assert.throws(()=>compileFractalOrganization(input,sha256(canonical(input))));
});
test("exact registry resolution rejects ambiguity and stale revision; relationships grant no authority",()=>{
  const registry=new PersonaRegistry();
  const stats=agentStatsSchema.parse({archetype:"assistant"});
  const persona=(id:string,identityId:string)=>agentPersonaSchema.parse({id,displayName:"Juan",role:"Asistente",personality:{tone:"Claro"},capabilities:{scope:"descriptive-only",domains:[]},peers:["manager"],metadata:{identityId,revision:1,digest:"a".repeat(64)}});
  const activation={enabled:true,owners:["human"],sopIds:["sop-a"]};
  registry.register("a",persona("one","historical-juan"),stats,activation);
  registry.register("a",persona("two","agntia-juan-gestoria"),stats,activation);
  registry.register("b",persona("three","historical-juan"),stats,activation);
  assert.equal(registry.resolveIdentity("a","historical-juan")?.persona.id,"one");
  assert.equal(registry.resolveIdentity("a","juan"),undefined);
  assert.throws(()=>registry.resolveIdentity("a","historical-juan",{revision:2,digest:"a".repeat(64)}),/ACTOR_IDENTITY_REVISION_MISMATCH/);
  assert.equal(registry.canStartWork("a","one",{owner:"manager",sopId:"sop-a"}).allowed,false);
  registry.register("a",persona("duplicate","historical-juan"),stats,activation);
  assert.throws(()=>registry.resolveIdentity("a","historical-juan"),/ACTOR_IDENTITY_AMBIGUOUS/);
  assert.equal(registry.canStartWork("a","one",{owner:"human",sopId:"sop-a"}).allowed,false);
  assert.equal(registry.canStartWork("a","duplicate",{owner:"human",sopId:"sop-a"}).allowed,false);
  assert.equal(registry.canStartWork("b","three",{owner:"human",sopId:"sop-a"}).allowed,true);
});
