import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createCodeBridge } from "../bridge.ts";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeControls } from "../control.ts";

const token = "test-token-not-a-real-secret-0123456789";
const models = { pi: "vendor/model-a", opencode: "openrouter/vendor/model-b" };
const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };

describe("private CODE bridge", () => {
  it("denies unauthenticated API requests", async () => {
    const app = createCodeBridge(token, models);
    assert.equal((await app.request("/health")).status, 401);
    assert.equal((await app.request("/models", { headers: { Authorization: "Bearer wrong" } })).status, 401);
  });
  it("exposes only configured model names, never credentials", async () => {
    const app = createCodeBridge(token, models, ["vendor/model-c"]);
    const response = await app.request("/models", { headers: auth });
    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.deepEqual(payload.models, ["vendor/model-a", "vendor/model-b", "vendor/model-c"]);
    assert.equal(payload.provider, "openrouter");
    assert.equal(typeof payload.configured, "boolean");
    assert.equal(Object.keys(payload).sort().join(","), "configured,defaults,models,provider");
  });
  it("rejects malformed or arbitrary engine requests before spawning", async () => {
    const app = createCodeBridge(token, models);
    for (const body of [
      { sessionId: "../other", checkout: "agente", engine: "pi", prompt: "test" },
      { sessionId: "s1", checkout: "agente", engine: "shell", prompt: "test" },
      { sessionId: "s1", checkout: "agente", engine: "pi", prompt: "test", args: ["--anything"] },
    ]) {
      const response = await app.request("/runs", { method: "POST", headers: auth, body: JSON.stringify(body) });
      assert.equal(response.status, 400);
    }
  });
  it("reports the provider as configured exactly when the process key is present", async () => {
    const saved = process.env.OPENROUTER_API_KEY;
    try {
      delete process.env.OPENROUTER_API_KEY;
      const absent = createCodeBridge(token, models);
      assert.equal((await (await absent.request("/models", { headers: auth })).json()).configured, false);
      process.env.OPENROUTER_API_KEY = "synthetic-not-a-real-key";
      const present = createCodeBridge(token, models);
      assert.equal((await (await present.request("/models", { headers: auth })).json()).configured, true);
    } finally {
      if (saved === undefined) delete process.env.OPENROUTER_API_KEY;
      else process.env.OPENROUTER_API_KEY = saved;
    }
  });
  it("fails closed on missing bridge configuration", () => {
    assert.throws(() => createCodeBridge("", models), /CODE_BRIDGE_CONFIG_REQUIRED/);
    assert.throws(() => createCodeBridge(token, { pi: "", opencode: "vendor/model" }), /CODE_BRIDGE_CONFIG_REQUIRED/);
  });
});

it("rejects disabled bridge operations before touching engines or tmux",async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-bridge-control-"));
 const previous=process.env.CODE_STATE_ROOT;
 process.env.CODE_STATE_ROOT=root;
 try{
  await writeControls(root,{engineRuns:false,terminal:false,sprints:false});
  const app=createCodeBridge(token,models);
  const post=(path:string,body:unknown)=>app.request(path,{method:"POST",headers:auth,body:JSON.stringify(body)});
  assert.equal((await app.request("/controls")).status,401);
  assert.equal((await app.request("/sprint")).status,401);
  assert.equal((await post("/runs",{sessionId:"test",checkout:"agente",engine:"pi",prompt:"test"})).status,403);
  assert.equal((await post("/terminal/open",{checkout:"agente"})).status,403);
  assert.equal((await post("/terminal/input",{text:"test",key:"Enter"})).status,403);
  await writeControls(root,{engineRuns:true,terminal:false,sprints:false});
  assert.equal((await post("/runs",{sessionId:"test",checkout:"agente",engine:"pi",prompt:"test",sprint:{minutes:20,maxTurns:2,continuation:"next"}})).status,403);
 }finally{
  if(previous===undefined)delete process.env.CODE_STATE_ROOT;else process.env.CODE_STATE_ROOT=previous;
  await rm(root,{recursive:true,force:true});
 }
});
