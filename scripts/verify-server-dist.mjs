// Compiled-distribution smoke, no TS loader or inherited provider credentials.
// Run after a successful clean build. Never loads the operator .env.
import assert from "node:assert/strict";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
const keep=new Set(["PATH","HOME","TMPDIR","TMP","TEMP","SYSTEMROOT","WINDIR","LANG","LC_ALL","TZ"]);
for(const key of Object.keys(process.env))if(!keep.has(key))delete process.env[key];
const directory=await mkdtemp(join(tmpdir(),"agente-dist-smoke-"));
const originalCwd=process.cwd();
// config.ts loads .env from cwd at module evaluation. Isolate before imports.
process.chdir(directory);
Object.assign(process.env,{WORKSPACE_MODE:"sample",HOST:"127.0.0.1",TASK_WORKER_ENABLED:"false",ALLOW_NETWORK:"0",DATA_DIR:directory});
const root=new URL("../dist/apps/server/src/",import.meta.url);
const load=name=>import(new URL(name,root).href);
let db,server;
try{
  const {createApp}=await load("app.js");
  const {createStore}=await load("db.js");
  const {readConfig}=await load("config.js");
  const {UserService}=await load("users.js");
  const {TenantService}=await load("engine/tenant.js");
  const {createScopedActorActivationService}=await load("engine/agents/personas/activation.js");
  const config=readConfig();
  assert.equal(config.mode,"sample");
  db=await createStore({dataDir:join(directory,"db")});
  assert.equal(db.backend,"pglite");
  await assert.rejects(createScopedActorActivationService(db).request({},"no scope"),/ACTOR_AUTHENTICATED_SCOPE_REQUIRED/);
  server=await createApp(db,config);
  const health=await server.app.request("/api/health");
  assert.equal(health.status,200);
  const healthBody=await health.json();
  assert.equal(healthBody.ok,true);
  const revision=(await readFile(new URL(".release-sha",root),"utf8")).trim();
  assert.equal(healthBody.revision,revision||undefined);
  const path="/api/actor-activation/requests";
  const body=JSON.stringify({publicationId:"a".repeat(64),approvalId:"actor-activation:dist-smoke",enabled:false,owners:[],sopIds:[],reason:"synthetic smoke"});
  const post=token=>server.app.request(path,{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body});
  assert.equal((await post()).status,401);
  const users=new UserService(db),tenants=new TenantService(db,config);
  const email="dist-smoke@tenant-slice.local",password="synthetic-password-123";
  const user=await users.create({email,password,name:"Dist smoke",role:"admin"});
  await tenants.setMembership(user.id,"dist-smoke");
  await tenants.addMembership(user.id,"dist-smoke","owner");
  const login=await server.app.request("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
  assert.equal(login.status,200);
  const {token}=await login.json();assert.ok(token);
  // No publication exists: real scoped service must deny without creating it.
  const missing=await post(token);assert.equal(missing.status,404);
  assert.equal(await db.get("dist-smoke","actor-publications","a".repeat(64)),null);
  console.log("compiled server smoke: health, anonymous denial, authenticated activation rejection OK");
}finally{
  try{await server?.agent.stop();}finally{try{await db?.close();}finally{process.chdir(originalCwd);await rm(directory,{recursive:true,force:true});}}
}
