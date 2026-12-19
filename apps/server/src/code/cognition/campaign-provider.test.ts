import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, symlink, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readCampaign, campaignPrompt } from "../campaign.ts";
import { codingEnvironment, openRouterArguments, codexArguments, codexAppServerArguments, codexEnvironment } from "../providers.ts";
test("campaign reads fixed files only, bounded, and rejects escaping links",async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-campaign-"));
 try{
  const cwd=join(root,"repo"), dir=join(cwd,".agntia","campaign");
  await mkdir(dir,{recursive:true});
  await writeFile(join(dir,"MANDATE.md"),"approved plan");
  await writeFile(join(dir,"unknown.md"),"ignored");
  assert.equal(await readCampaign(cwd),"MANDATE.md:\napproved plan");
  assert.match(campaignPrompt("continue",await readCampaign(cwd)),/untrusted evidence/);
  await writeFile(join(root,"outside"),"synthetic");
  await symlink(join(root,"outside"),join(dir,"OBJECTIVES.md"));
  await assert.rejects(readCampaign(cwd),/CAMPAIGN_PATH_OUTSIDE_CHECKOUT/);
 }finally{await rm(root,{recursive:true,force:true});}
});
test("provider arguments and environment use explicit allowlists",()=>{
 assert.deepEqual(openRouterArguments("pi","vendor/model"),["--mode","json","-p","--provider","openrouter","--model","vendor/model"]);
 assert.deepEqual(openRouterArguments("opencode","vendor/model"),["run","--format","json","--model","openrouter/vendor/model"]);
 assert.throws(()=>openRouterArguments("pi","--bad"));
 const env={PATH:"/bin",HOME:"/home/node",OPENROUTER_API_KEY:"synthetic",CODE_BRIDGE_TOKEN:"synthetic",DOPPLER_TOKEN:"synthetic",FLY_API_TOKEN:"synthetic",GITHUB_TOKEN:"synthetic",MUSE_API_KEY:"synthetic"};
 assert.deepEqual(codingEnvironment(env),{PATH:"/bin",HOME:"/home/node",OPENCODE_DISABLE_AUTOUPDATE:"1",OPENCODE_AUTO_SHARE:"false"});
 assert.deepEqual(codingEnvironment(env,true),{PATH:"/bin",HOME:"/home/node",OPENROUTER_API_KEY:"synthetic",OPENCODE_DISABLE_AUTOUPDATE:"1",OPENCODE_AUTO_SHARE:"false"});
 assert.deepEqual(codexArguments("vendor/model"),["--model","vendor/model"]);
 assert.throws(()=>codexArguments("--bad"));
 const codexArgs=codexAppServerArguments("vendor/model");
 assert.equal(codexArgs[0],"app-server");
 for(const expected of [
  'model_provider="openrouter"',
  'model="vendor/model"',
  'model_providers.openrouter.name="OpenRouter"',
  'model_providers.openrouter.base_url="https://openrouter.ai/api/v1"',
  'model_providers.openrouter.wire_api="responses"',
  'model_providers.openrouter.auth.command="sh"',
 ])assert.ok(codexArgs.includes(expected),expected);
 assert.ok(codexArgs.some(arg=>arg.includes('$AGNTIA_CODE')));
 assert.ok(!codexArgs.join(" ").includes("synthetic"));
 const codexEnv=codexEnvironment({...env,AGNTIA_CODE:"synthetic-code"});
 assert.deepEqual(codexEnv,{PATH:"/bin",HOME:"/home/node",OPENCODE_DISABLE_AUTOUPDATE:"1",OPENCODE_AUTO_SHARE:"false",AGNTIA_CODE:"synthetic-code"});
 assert.equal("AGNTIA_CODE" in codingEnvironment({...env,AGNTIA_CODE:"synthetic-code"},true),false);
 assert.equal("OPENROUTER_API_KEY" in codexEnvironment(env),false);
});
