import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { validateRepresentationInventory, type PinnedSourceReader, type RepresentationInventory } from "../scripts/lib/viva-representation-inventory.ts";

async function fixture():Promise<RepresentationInventory>{
  return JSON.parse(await readFile(new URL("../docs/manual/resources/viva/consolidation/C08-REPRESENTATION-INVENTORY.json",import.meta.url),"utf8"));
}
const git=(...args:string[])=>execFileSync("git",["--no-replace-objects","--literal-pathspecs",...args],{
  env:{...process.env,GIT_NO_LAZY_FETCH:"1",GIT_TERMINAL_PROMPT:"0"},encoding:"utf8",timeout:10000,maxBuffer:2*1024*1024,
});
const read:PinnedSourceReader=async pin=>{
  const tree=git("ls-tree","--full-tree","-z",pin.revision,"--",pin.path);
  const match=/^100(?:644|755) blob ([a-f0-9]{40})\t([^\0]+)\0$/.exec(tree);
  if(!match||match[2]!==pin.path||match[1]!==pin.blob)throw Error("REPRESENTATION_SOURCE_PIN");
  return {blob:match[1],content:git("cat-file","blob",match[1])};
};
test("canonical inventory is pinned to three distinct revisions without inventing six destinations",async()=>{
  const {inventory,authority,installable}=await validateRepresentationInventory(await fixture(),read);
  assert.equal(inventory.counts.observedWorkspaces,100);
  assert.equal(inventory.counts.nominalGap,6);
  assert.equal(inventory.counts.launcherEntries,35);
  assert.equal(inventory.counts.workspaceContracts,37);
  assert.equal(authority,"none");assert.equal(installable,false);
  assert.ok(inventory.surfaces.every(s=>s.permission==="unresolved"&&s.authority==="none"));
});
test("inventory denies fake surface, ambiguous key and changed native binding",async()=>{
  const value=await fixture();
  const target=value.surfaces.find(s=>s.semantic.key==="principal-chat")!;
  await assert.rejects(validateRepresentationInventory({...value,surfaces:[...value.surfaces,{...target,semantic:{family:"workspace",key:"principal-fake"},nativeId:"fake"}]},read),/REPRESENTATION_PRINCIPAL_DRIFT/);
  await assert.rejects(validateRepresentationInventory({...value,surfaces:[...value.surfaces,target]},read),/REPRESENTATION_DUPLICATE_SEMANTIC/);
  await assert.rejects(validateRepresentationInventory({...value,surfaces:value.surfaces.map(s=>s===target?{...s,locator:"made-up"}:s)},read),/REPRESENTATION_PRINCIPAL_BINDING/);
});
test("inventory rejects orphan navigation, aliases and changed source blobs",async()=>{
  const value=await fixture();
  const target=value.surfaces.find(s=>s.semantic.key==="principal-chat")!;
  await assert.rejects(validateRepresentationInventory({...value,surfaces:value.surfaces.map(s=>s===target?{...s,parent:"workspace:missing"}:s)},read),/REPRESENTATION_ORPHAN/);
  await assert.rejects(validateRepresentationInventory({...value,aliases:value.aliases.slice(1)},read),/REPRESENTATION_ALIAS_DRIFT/);
  await assert.rejects(validateRepresentationInventory(value,async pin=>({...await read(pin),blob:"0".repeat(40)})),/REPRESENTATION_SOURCE_BLOB/);
});
