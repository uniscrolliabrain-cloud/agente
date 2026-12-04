import { test } from "node:test";
import assert from "node:assert/strict";
import { actorManifestSchema, actorImportRequestSchema, cognitionComponentSchema, professionalComponentSchema, narrativeComponentSchema } from "../../packages/domain/src/actors/manifest.ts";
const sha256 = "a".repeat(64);
const manifest = { schemaVersion:"1.0", identityId:"agntia-laia", revision:1, family:"agntia", status:"draft", displayName:"LAIA", aliases:["Laia"], provenance:[{path:"README.md",commit:"b".repeat(40)}], components:{identity:{path:"identity/profile.json",sha256}} };
test("manifest is declarative and rejects authority fields",()=>{
  assert.ok(actorManifestSchema.safeParse(manifest).success);
  for(const key of ["activation","owners","permissions","credentials","tenantId"]) assert.equal(actorManifestSchema.safeParse({...manifest,[key]:true}).success,false);
});
test("component paths reject traversal and absolute paths",()=>{
  for(const path of ["../x.json","identity/../x.json","/etc/passwd","identity\\x.json","https://example.org/x"]) assert.equal(actorManifestSchema.safeParse({...manifest,components:{identity:{path,sha256}}}).success,false);
});
test("import request binds tenant and revision but cannot activate",()=>{
  const request={tenantId:"tenant-a",personaId:"laia",identityId:"agntia-laia",revision:1,digest:sha256,assignments:[]};
  assert.ok(actorImportRequestSchema.safeParse(request).success);
  assert.equal(actorImportRequestSchema.safeParse({...request,enabled:true}).success,false);
  assert.equal(actorImportRequestSchema.safeParse({...request,tenantId:""}).success,false);
});
test("cognition and narrative cannot declare operational authority",()=>{
  const c={topics:[],knowledgeRefs:[],memoryBoundary:"tenant-authorized-only",authority:"none"};
  assert.ok(cognitionComponentSchema.safeParse(c).success);
  assert.equal(cognitionComponentSchema.safeParse({...c,authority:"admin"}).success,false);
  assert.equal(narrativeComponentSchema.safeParse({classification:"verified",documents:[]}).success,false);
});
test("professional references are not permission grants",()=>{
  const p={role:"Finanzas",responsibilities:[],domainRefs:[],capabilityRefs:["bank-read"],sopRefs:[],skillRefs:[]};
  assert.ok(professionalComponentSchema.safeParse(p).success);
  assert.equal(professionalComponentSchema.safeParse({...p,grants:["bank-read"]}).success,false);
});
