import { z } from "zod";
import { semanticIdentitySchema, semanticKey } from "../../packages/domain/src/semantic-lexicon.ts";

const sha=z.string().regex(/^[a-f0-9]{40}$/);
const id=z.string().min(1).max(200);
const sourceSchema=z.strictObject({path:z.string().min(1).max(500),revision:sha,blob:sha});
const surfaceSchema=z.strictObject({
  semantic:semanticIdentitySchema,nativeId:id,parent:id.nullable(),source:id,locator:id,
  viewKind:z.null(),mode:z.literal("static"),dataMode:z.enum(["synthetic","mixed-unverified","pilot-read-only"]),
  permission:z.literal("unresolved"),authority:z.literal("none"),label:id.optional(),nativeLayout:id.optional(),
});
const schema=z.strictObject({
  schemaVersion:z.literal("1.0"),kind:z.literal("representation-inventory-candidate"),authority:z.literal("none"),installable:z.literal(false),
  baseline:z.strictObject({viva:sha,visual:sha,agntes:sha}),
  sources:z.record(z.string(),sourceSchema),
  mandate:z.strictObject({megaapps:z.literal(4),workspacesPerMegaapp:z.literal(18),additional:z.literal(34),nominal:z.literal(106),agentScreens:z.array(id).length(6)}),
  surfaces:z.array(surfaceSchema).max(1000),
  aliases:z.array(z.strictObject({nativeId:id,target:id,source:id,kind:z.enum(["legacy-app-view","intent-navigation"])})).max(100),
  launcherExtra:z.strictObject({nativeId:z.literal("35-centro-mando"),source:id,status:z.literal("extra-entry-not-counted"),semanticBinding:z.null()}),
  contracts:z.array(z.strictObject({symbol:id,directory:id,source:id,status:z.literal("declared-not-wired")})).max(1000),
  labPreviews:z.array(z.strictObject({nativeId:id,status:z.enum(["fixture","demo","api"]),source:id})).max(1000),
  counts:z.strictObject({principal:z.number().int(),company:z.number().int(),code:z.number().int(),observability:z.number().int(),additional:z.number().int(),observedWorkspaces:z.number().int(),nominalGap:z.number().int(),launcherEntries:z.number().int(),workspaceContracts:z.number().int(),labPreviews:z.number().int()}),
  discrepancies:z.array(z.string().min(1)).max(100),
});
export type RepresentationInventory = z.infer<typeof schema>;
export type PinnedSourceReader=(pin:z.infer<typeof sourceSchema>)=>Promise<{blob:string;content:string}>;
function assert(condition:unknown,code:string):asserts condition { if(!condition)throw Error(code); }
function exact(actual:string[],expected:string[],code:string) {
  assert(new Set(actual).size===actual.length && actual.length===expected.length &&
    [...actual].sort().join("\n")===[...expected].sort().join("\n"),code);
}
function sectionIds(content:string) {
  const section=content.split("const SECTIONS: Section[] = [")[1]?.split("];")[0];
  assert(section,"REPRESENTATION_SECTION_SOURCE_MISSING");
  return [...section.matchAll(/\{\s*id:\s*"([^"]+)",\s*label:/g)].map(x=>x[1]!);
}

/** Offline inventory gate only. Never publishes an ontology or grants a permission.
 * parent is navigation containment; workspace-to-workspace navigation is NOT
 * an ontology contains edge. Resolve that in the ontology compilation phase. */
export async function validateRepresentationInventory(raw:unknown,read:PinnedSourceReader) {
  const inventory=schema.parse(raw);
  const {sources,baseline,surfaces,counts}=inventory;
  const expectedSources:Record<string,string>={app:baseline.visual,sidebar:baseline.visual,composition:baseline.visual,company:baseline.visual,code:baseline.visual,observability:baseline.visual,scenarios:baseline.visual,launcher:baseline.visual,client:baseline.visual,contracts:baseline.viva,lab:baseline.viva,mandate:baseline.agntes,vivaApp:baseline.viva};
  exact(Object.keys(sources),Object.keys(expectedSources),"REPRESENTATION_SOURCE_SET");
  const texts=new Map<string,string>();
  for(const [name,revision] of Object.entries(expectedSources)){
    const pin=sources[name]!;
    assert(pin.revision===revision,"REPRESENTATION_SOURCE_REVISION");
    const result=await read(pin);
    assert(result.blob===pin.blob,"REPRESENTATION_SOURCE_BLOB");
    texts.set(name,result.content);
  }
  const source=(name:string)=>{const value=texts.get(name);assert(value!==undefined,"REPRESENTATION_SOURCE_MISSING");return value;};
  const byKey=new Map<string,RepresentationInventory["surfaces"][number]>();
  const native=new Set<string>();
  for(const row of surfaces){
    const key=semanticKey(row.semantic);
    assert(!byKey.has(key),"REPRESENTATION_DUPLICATE_SEMANTIC");
    assert(["app","metaapp","workspace"].includes(row.semantic.family),"REPRESENTATION_INVENTORY_FAMILY");
    const binding=JSON.stringify([row.parent,row.nativeId]);
    assert(!native.has(binding),"REPRESENTATION_DUPLICATE_NATIVE");
    native.add(binding);byKey.set(key,row);source(row.source);
  }
  const root=byKey.get("app:agntia");
  assert(root?.parent===null && root.nativeId==="App","REPRESENTATION_ROOT");
  for(const row of surfaces){
    if(row===root)continue;
    assert(row.parent!==null && byKey.has(row.parent),"REPRESENTATION_ORPHAN");
    const seen=new Set([semanticKey(row.semantic)]);
    let parent: string|null=row.parent;
    while(parent!==null){
      assert(!seen.has(parent),"REPRESENTATION_NAVIGATION_CYCLE");
      seen.add(parent);
      const node=byKey.get(parent);assert(node,"REPRESENTATION_ORPHAN");parent=node.parent;
    }
    assert(seen.has("app:agntia"),"REPRESENTATION_ROOT");
  }
  const ids=(parent:string,family="workspace")=>surfaces.filter(r=>r.parent===parent&&r.semantic.family===family).map(r=>r.nativeId);
  const main=source("sidebar").match(/export type AppView = ([^;]+);/)?.[1];
  assert(main,"REPRESENTATION_APPVIEW_SOURCE");
  const appViews=[...main.matchAll(/"([^"]+)"/g)].map(x=>x[1]!);
  const aliases=[...source("app").matchAll(/case "([^"]+)": return "([^"]+)";/g)].map(x=>x[1]+":"+x[2]);
  exact(inventory.aliases.map(x=>x.nativeId+":"+x.target),aliases,"REPRESENTATION_ALIAS_DRIFT");
  const mainIds=ids("app:agntia");
  exact(mainIds,appViews.filter(id=>!inventory.aliases.some(a=>a.nativeId===id)),"REPRESENTATION_PRINCIPAL_DRIFT");
  for(const row of surfaces.filter(r=>r.parent==="app:agntia"&&r.semantic.family==="workspace")){
    const inApp=["today","chat","command-studio","whatsapp"].includes(row.nativeId);
    const sourceName=inApp?"app":"composition";
    const locator=(inApp?"renderViewContent:":"demoViews:")+row.nativeId;
    assert(row.semantic.key==="principal-"+row.nativeId&&row.source===sourceName&&row.locator===locator,
      "REPRESENTATION_PRINCIPAL_BINDING");
    if(inApp)assert(source("app").includes('current === "'+row.nativeId+'"'),"REPRESENTATION_PRINCIPAL_RENDER");
    else assert(new RegExp('(?:^|\\n)\\s*"?'+row.nativeId+'"?\\s*:').test(source("composition")),"REPRESENTATION_PRINCIPAL_RENDER");
  }
  for(const alias of inventory.aliases)assert(alias.source==="app"&&mainIds.includes(alias.target)&&
    alias.kind===(appViews.includes(alias.nativeId)?"legacy-app-view":"intent-navigation"),"REPRESENTATION_ALIAS_BINDING");
  const meta=[["mi-empresa","company","CompanyApp"],["agntia-code","code","CodeApp"],["observabilidad","observability","ObservabilityApp"]] as const;
  exact(ids("app:agntia","metaapp"),meta.map(x=>x[2]),"REPRESENTATION_METAAPP_DRIFT");
  for(const [key,name,component] of meta){
    const row=byKey.get("metaapp:"+key);
    assert(row?.nativeId===component&&row.source===name&&row.parent==="app:agntia","REPRESENTATION_METAAPP_BINDING");
    exact(ids("metaapp:"+key),sectionIds(source(name)),"REPRESENTATION_SECTION_DRIFT");
    for(const child of surfaces.filter(r=>r.parent==="metaapp:"+key))assert(child.semantic.family==="workspace"&&child.semantic.key===key+"-"+child.nativeId&&child.source===name&&child.locator==="SECTIONS:"+child.nativeId,"REPRESENTATION_SECTION_BINDING");
  }
  const additional=[...source("scenarios").matchAll(/workspace\("([0-9]{2}-[^"]+)"/g)].map(x=>x[1]!);
  exact(ids("workspace:principal-apps"),additional,"REPRESENTATION_LAUNCHER_DRIFT");
  for(const row of surfaces.filter(r=>r.parent==="workspace:principal-apps"))assert(row.semantic.family==="workspace"&&row.semantic.key==="empresarial-"+row.nativeId&&row.source==="scenarios"&&row.locator==="WORKSPACE_SCENARIOS:"+row.nativeId&&row.dataMode==="synthetic","REPRESENTATION_LAUNCHER_BINDING");
  assert(surfaces.length===4+counts.observedWorkspaces,"REPRESENTATION_SURFACE_SET");
  assert(source("launcher").includes('define("35-centro-mando"')&&inventory.launcherExtra.source==="launcher","REPRESENTATION_LAUNCHER_EXTRA");
  const packages=[...source("contracts").matchAll(/import \{ workspace as (ws_\w+) \} from "\.\.\/([^"]+)\/src\/index\.ts";/g)].map(x=>x[1]+":"+x[2]);
  exact(inventory.contracts.map(x=>x.symbol+":"+x.directory),packages,"REPRESENTATION_PACKAGE_DRIFT");
  const previews=[...source("lab").matchAll(/\{id:"([^"]+)".*?status:"(fixture|demo|api)"\}/g)].map(x=>x[1]+":"+x[2]);
  exact(inventory.labPreviews.map(x=>x.nativeId+":"+x.status),previews,"REPRESENTATION_LAB_DRIFT");
  assert(inventory.contracts.every(x=>x.source==="contracts")&&inventory.labPreviews.every(x=>x.source==="lab"),"REPRESENTATION_HISTORICAL_SOURCE");
  const observed=surfaces.filter(r=>r.semantic.family==="workspace").length;
  assert(counts.principal===mainIds.length && counts.company===ids("metaapp:mi-empresa").length &&
    counts.code===ids("metaapp:agntia-code").length && counts.observability===ids("metaapp:observabilidad").length &&
    counts.additional===additional.length && counts.observedWorkspaces===observed &&
    counts.nominalGap===inventory.mandate.nominal-observed && counts.launcherEntries===additional.length+1 &&
    counts.workspaceContracts===packages.length && counts.labPreviews===previews.length,"REPRESENTATION_COUNT_DRIFT");
  return {inventory,authority:"none" as const,installable:false as const};
}
