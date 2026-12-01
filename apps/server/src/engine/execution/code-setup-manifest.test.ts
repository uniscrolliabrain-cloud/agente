import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {inspectNodeSetupManifest} from "./code-setup-manifest.ts";
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
test("manifest inspection reports profiles but never authorizes scripts",()=>{
 const s=JSON.stringify({packageManager:"pnpm@10.11.0",scripts:{build:"tsc",postinstall:"echo example"},dependencies:{zod:"4.1.0"}});
 const r=inspectNodeSetupManifest(s,hash(s));assert.equal(r.managerVersion,"10.11.0");assert.deepEqual(r.profiles,["build"]);assert.equal(r.requiresScriptReview,true);
 assert.throws(()=>inspectNodeSetupManifest(s,"0".repeat(64)));
});
test("floating package manager is not pinned",()=>{const s='{"packageManager":"pnpm@latest"}';assert.equal(inspectNodeSetupManifest(s,hash(s)).manager,null);});
