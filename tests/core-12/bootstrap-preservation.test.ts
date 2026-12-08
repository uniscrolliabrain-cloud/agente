import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../apps/server/src/db.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { bootstrapAgency } from "../../scripts/lib/agency-bootstrap.ts";
import { testConfig } from "../helpers/config.ts";
import { readFile } from "node:fs/promises";
import { agentPersonaSchema } from "../../packages/domain/src/agent-persona.ts";

test("rebootstrap preserves live pipeline, registry metadata and governed instances", async () => {
 const db=await createStore();
 try {
  const owner=await new UserService(db).create({email:"core12@example.test",name:"Founder",password:"synthetic-password-12",role:"admin"});
  const profile={tenantId:"core12",displayName:"Synthetic",pipeline:[{id:"lead",type:"lead",status:"new"}]};
  await bootstrapAgency(db,testConfig(),owner.id,profile);
  const registry=await db.get<Record<string,unknown>>("system","tenant-membership","core12");
  await db.put("system","tenant-membership",{...registry,id:"core12",status:"complete",operatorNote:"keep"});
  await db.put("core12:"+owner.id,"business-records",{id:"lead",type:"lead",status:"won"});
  const persona=agentPersonaSchema.parse(JSON.parse(await readFile(new URL("../../clientes/agntia/personas/laia/persona.json",import.meta.url),"utf8")));
  const instance={id:"core12:"+persona.id,tenantId:"core12",personaId:persona.id,persona:{...persona,metadata:{...persona.metadata,identityId:"governed"}},activation:{enabled:false,owners:[],sopIds:[]}};
  await db.put("system","persona-instances",instance);
  await bootstrapAgency(db,testConfig(),owner.id,profile,{personas:[{persona,sopIds:[]}]});
  assert.equal((await db.get<{status:string}>("core12:"+owner.id,"business-records","lead"))?.status,"won");
  const after=await db.get<Record<string,unknown>>("system","tenant-membership","core12");
  assert.equal(after?.operatorNote,"keep");assert.equal(after?.status,"complete");
  assert.deepEqual(await db.get("system","persona-instances",instance.id),instance);
 } finally {await db.close();}
});
