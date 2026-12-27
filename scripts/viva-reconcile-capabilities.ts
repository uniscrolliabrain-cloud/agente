import { readFile } from "node:fs/promises";
import { ALL_WORKSPACES } from "../packages/workspaces/src/index.ts";
import { CapabilityRegistry } from "../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../apps/server/src/engine/capabilities/bootstrap.ts";
import { PatternCatalog } from "../apps/server/src/engine/execution/pattern-catalog.ts";

// Offline, descriptive global registry inspection only. No DB or provider
// connection. Empty lexicon by design: no implicit ID/name equivalence.
const root=new URL("../docs/manual/resources/actors/capabilities/",import.meta.url);
const read=async(name:string)=>JSON.parse(await readFile(new URL(name,root),"utf8")) as unknown;
const registry=new CapabilityRegistry();
bootstrapCapabilities(registry);
const catalog=new PatternCatalog({list:async()=>registry.list(),get:async(_tenant,id)=>registry.get(id)});
const report=await catalog.reconcileInventory("offline-inventory",await read("workspace-capabilities.json"),
  await read("sop-candidates.json"),ALL_WORKSPACES,{schemaVersion:"1.0",revision:1,bindings:[]});
console.log(JSON.stringify({...report,scope:"offline-global-inspection",executable:false},null,2));
