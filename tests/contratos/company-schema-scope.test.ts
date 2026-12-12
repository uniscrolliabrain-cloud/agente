import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { readCompanySchema, readSchemaForActor, writeCompanySchema } from "../../apps/server/src/engine/business/company-schema-store.ts";
import { FormBuilder } from "../../apps/server/src/engine/form-builder.ts";
import { WorkspaceGenerator } from "../../apps/server/src/engine/workspace/generator.ts";
import { BusinessGraph } from "../../apps/server/src/engine/business/graph.ts";

const schema=(tenantId:string,field:string)=>({id:"default",tenantId,entities:[{type:"lead",label:"Lead",fields:[{name:field,label:field,type:"string",required:true}]}],relations:[]});
test("company schema is shared by actors but isolated by tenant and physical scope",async()=>{
 const db=await createStore();
 try{
  const scoped=new TenantScopedStore(db,async()=>"alpha");
  await writeCompanySchema(db,"alpha",schema("alpha","alphaField"));
  await writeCompanySchema(scoped,"beta",schema("beta","betaField"));
  assert.equal(await db.get("alpha","business-schemas","default"),null);
  for(const tenantId of ["alpha","beta"]){
   for(const actorId of ["alice","bob"]){
    await runInTenantScope({tenantId,actorId},async()=>{
     const expected=tenantId+"Field";
     assert.deepEqual(await readSchemaForActor(db,actorId),schema(tenantId,expected));
     assert.deepEqual(await readSchemaForActor(scoped,actorId),schema(tenantId,expected));
     const form=await new FormBuilder(scoped as never,undefined,undefined).build({owner:actorId,entityType:"lead"});
     assert.equal(form.fields[0]?.key,expected);
     const workspace=await new WorkspaceGenerator(scoped as never).generateForTenant(tenantId);
     assert.equal(workspace?.tenantId,tenantId);
     await assert.rejects(()=>readCompanySchema(scoped,tenantId==="alpha"?"beta":"alpha"));
     await assert.rejects(()=>new BusinessGraph(db).createEntity(actorId,{type:"lead",name:"bad",actor:actorId,source:"test",properties:{}}),new RegExp("requires field "+expected));
    });
   }
  }
  await assert.rejects(()=>readSchemaForActor(scoped,"alice"),/COMPANY_SCHEMA_ACTIVE_SCOPE_REQUIRED/);
 }finally{await db.close();}
});

test("demo/default canonical schema does not adopt flat or other tenant data",async()=>{
 const db=await createStore();
 try{
  await db.put("default","business-schemas",schema("default","legacyField"));
  await writeCompanySchema(db,"default",schema("default","demoField"));
  await runInTenantScope({tenantId:"default",actorId:"alice"},async()=>{
   const form=await new FormBuilder(db,undefined,undefined).build({owner:"alice",entityType:"lead"});
   assert.equal(form.fields[0]?.key,"demoField");
   await assert.rejects(()=>readCompanySchema(db,"alpha"),/COMPANY_SCHEMA_SCOPE_MISMATCH/);
  });
  assert.deepEqual(await db.get("default","business-schemas","default"),schema("default","legacyField"));
  await assert.rejects(()=>writeCompanySchema(db,"system",schema("system","forbidden")),/COMPANY_SCHEMA_SCOPE_MISMATCH/);
 }finally{await db.close();}
});

test("invalid admin-shaped replacement leaves the canonical schema intact", async () => {
  const db = await createStore();
  try {
    const original = schema("alpha", "phone");
    await writeCompanySchema(db, "alpha", original);
    await assert.rejects(writeCompanySchema(db, "alpha", {
      ...original, updatedAt: new Date().toISOString(),
      relations: [{ type: "link", label: "Link", from: "lead", to: "missing" }],
    }), /COMPANY_SCHEMA_UNKNOWN_ENDPOINT/);
    assert.deepEqual(await readCompanySchema(db, "alpha"), original);
  } finally { await db.close(); }
});
