// Real compiled bootstrap with pins derived from the source release, never dist.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {manifest} from "../vendor/webstudio-capabilities/index.mjs";
const hash=createHash("sha256");
for(const name of ["audit-html.mjs","index.mjs"]){
 const bytes=await readFile(new URL("../vendor/webstudio-capabilities/"+name,import.meta.url));
 hash.update(name+"\0"+bytes.length+"\0").update(bytes);
 assert.deepEqual(await readFile(new URL("../dist/vendor/webstudio-capabilities/"+name,import.meta.url)),bytes);
}
const keep=new Set(["PATH","HOME","TMPDIR","TMP","TEMP","SYSTEMROOT","WINDIR","LANG","LC_ALL","TZ"]);
for(const k of Object.keys(process.env))if(!keep.has(k))delete process.env[k];
const dir=await mkdtemp(join(tmpdir(),"webstudio-dist-")),cwd=process.cwd();
process.chdir(dir);
Object.assign(process.env,{WORKSPACE_MODE:"sample",HOST:"127.0.0.1",TASK_WORKER_ENABLED:"false",ALLOW_NETWORK:"0",DATA_DIR:dir,TENANT_CAPABILITY_BUNDLES:"required",VIVA_DOMAIN_PUBLICATION_REQUIRED:"false",CAPABILITY_RUNNER_PROFILE:"governed_v2",WEBSTUDIO_C8_ENABLED:"true",WEBSTUDIO_C8_ARTIFACT_SHA256:hash.digest("hex")});
const load=p=>import(new URL("../dist/apps/server/src/"+p,import.meta.url).href);
let db,server;
try{
 const {digest}=await load("engine/cognition/v2/storage.js");
 const bound={...manifest,capabilities:manifest.capabilities.map(c=>c.id!=="webstudio.audit.html"?c:{...c,version:"1.1.0",inputs:{artifactRef:{type:"string"},expectedSha256:{type:"string"},version:{type:"integer"}},preconditions:["Approved web_artifact in active company partition"]})};
 process.env.WEBSTUDIO_C8_MANIFEST_SHA256=digest(bound);
 const {createApp}=await load("app.js"),{createStore}=await load("db.js"),{readConfig}=await load("config.js");
 db=await createStore({dataDir:join(dir,"db")});
 server=await createApp(db,readConfig());
 assert.equal((await server.app.request("/api/health")).status,200);
 assert.ok(await server.agent.capabilities.get("webstudio.audit.html"));
 assert.ok(server.agent.toolExecutors.has("webstudio.audit.html"));
 console.log("WebStudio activated compiled bootstrap: PASS");
}finally{try{await server?.agent.stop();}finally{try{await db?.close();}finally{process.chdir(cwd);await rm(dir,{recursive:true,force:true});}}}
