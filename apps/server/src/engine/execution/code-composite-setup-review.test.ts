import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {compileCompositeSetup} from "./code-composite-setup.ts";
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const base={tenantId:"tenant",repositoryId:"123",revision:"a".repeat(40),complete:true};
function inventory(manifests:Record<string,unknown>){
 const nodeManifests=Object.entries(manifests).map(([path,m])=>({path,text:JSON.stringify(m)}));
 return {...base,nodeManifests,files:[...nodeManifests.map(m=>({path:m.path,sha256:hash(m.text)})),{path:"pnpm-lock.yaml",sha256:hash("lock")}]};
}
test("inventory digest is independent of file order and binds content",()=>{
 const i=inventory({"package.json":{name:"root",packageManager:"pnpm@10.0.0"}});
 const a=compileCompositeSetup(i);
 assert.equal(a.planDigest,compileCompositeSetup({...i,files:[...i.files].reverse()}).planDigest);
 assert.notEqual(a.planDigest,compileCompositeSetup({...i,files:[...i.files,{path:"README.md",sha256:hash("readme")}]}).planDigest);
});
test("unresolved explicit workspace dependency blocks setup",()=>{
 const i=inventory({"package.json":{name:"root",dependencies:{missing:"workspace:*"}}});
 assert.equal(compileCompositeSetup(i).state,"blocked");
});
test("cyclic workspace dependencies block setup",()=>{
 const i=inventory({"package.json":{name:"root",dependencies:{child:"workspace:*"}},"child/package.json":{name:"child",dependencies:{root:"workspace:*"}}});
 const p=compileCompositeSetup(i);assert.equal(p.state,"blocked");assert.equal(p.cyclicOrDependentManifests.length,2);
});
test("manifest bytes must match inventory",()=>{
 const i=inventory({"package.json":{name:"root"}});
 assert.throws(()=>compileCompositeSetup({...i,nodeManifests:[{path:"package.json",text:"{}"}]}));
});
