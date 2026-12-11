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
     await assert.rejects(()=>new BusinessGraph(db).createEntity(actorId,{type:"lead",name:"bad",actor:actorId,source:"test",properties:{}}));
    });
   }
  }
  await assert.rejects(()=>readSchemaForActor(scoped,"alice"),/COMPANY_SCHEMA_ACTIVE_SCOPE_REQUIRED/);
 }finally{await db.close();}
});
