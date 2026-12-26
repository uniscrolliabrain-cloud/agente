import {z} from "zod";
import {createHash} from "node:crypto";
import {inspectNodeSetupManifest} from "./code-setup-manifest.ts";
const path=z.string().max(1024).refine(p=>p.length>0&&!p.includes("\\")&&!p.split("/").some(s=>!s||s==="."||s===".."));
const input=z.strictObject({tenantId:z.string().min(1),repositoryId:z.string().min(1),revision:z.string().regex(/^[a-f0-9]{40}$/),complete:z.boolean(),environmentDeclaration:z.strictObject({text:z.string().max(65536)}).optional(),nodeManifests:z.array(z.strictObject({path,text:z.string().max(262144)})).max(128).default([]),workspaceMembership:z.array(z.strictObject({root:z.union([z.literal("."),path]),member:path,manifestDigest:z.string().regex(/^[a-f0-9]{64}$/)})).max(128).default([]),files:z.array(z.strictObject({path,sha256:z.string().regex(/^[a-f0-9]{64}$/)})).max(10000)});
export function compileCompositeSetup(raw:unknown){
 const i=input.parse(raw),files=new Map(i.files.map(f=>[f.path,f.sha256]));
 if(files.size!==i.files.length)throw Error("DUPLICATE_PATH");
 for(const p of files.keys())if(/[\\:\x00-\x1f\x7f]/.test(p)||p.split("/").some(s=>!s||s==="."||s===".."||s.toLowerCase()===".git"))throw Error("INVALID_INVENTORY_PATH");
 const inventoryDigest=createHash("sha256").update(JSON.stringify([...files.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0))).digest("hex");
 const manifestReports=new Map<string,ReturnType<typeof inspectNodeSetupManifest>>();
 for(const m of i.nodeManifests){
  const digest=files.get(m.path);
  if(!digest||!/(^|\/)package\.json$/.test(m.path)||manifestReports.has(m.path))throw Error("MANIFEST_BINDING_INVALID");
  manifestReports.set(m.path,inspectNodeSetupManifest(m.text,digest));
 }
 const declarationPath=".agntia/setup-requirements.json";
 const declarationDigest=files.get(declarationPath);
 const requirementsSchema=z.strictObject({environment:z.array(z.string().regex(/^[A-Z_][A-Z0-9_]{0,127}$/)).max(128),services:z.array(z.enum(["postgres","redis","browser","object_storage","http_mock"])).max(16)});
 let requirements:z.infer<typeof requirementsSchema>|null=null;
 if(i.environmentDeclaration){
  const text=i.environmentDeclaration.text;
  if(!declarationDigest||Buffer.byteLength(text)>65536||createHash("sha256").update(text).digest("hex")!==declarationDigest)throw Error("REQUIREMENTS_BINDING_INVALID");
  const parsed=requirementsSchema.parse(JSON.parse(text));
  requirements={environment:[...new Set(parsed.environment)].sort(),services:[...new Set(parsed.services)].sort()};
 }
 const members=new Map<string,string>();
 for(const m of i.workspaceMembership){
  const prefix=m.root==="."?"":m.root+"/";
  if(m.member===m.root||!m.member.startsWith(prefix)||members.has(m.member)||!files.has(m.member+"/package.json")||files.get(prefix+"pnpm-workspace.yaml")!==m.manifestDigest||!files.has(prefix+"pnpm-lock.yaml")||!files.has(prefix+"package.json"))throw Error("WORKSPACE_BINDING_INVALID");
  if(["pnpm-lock.yaml","package-lock.json","yarn.lock"].some(p=>files.has(m.member+"/"+p)))throw Error("WORKSPACE_LOCK_CONFLICT");
  members.set(m.member,m.root);
 }
 for(const root of members.values())if(members.has(root))throw Error("NESTED_WORKSPACE_REVIEW");
 const units:{root:string;toolchain:string;lockfile:string|null;lockDigest:string|null;state:"candidate"|"blocked"}[]=[];
 const roots=new Set<string>();
 for(const p of files.keys())if(/(^|\/)(package\.json|pyproject\.toml|requirements\.txt)$/.test(p))roots.add(p.includes("/")?p.slice(0,p.lastIndexOf("/")):".");
 if(roots.size>128)throw Error("TOOLCHAIN_LIMIT");
 for(const root of [...roots].sort()){
  const at=(p:string)=>root==="."?p:root+"/"+p;
  const add=(toolchain:string,lock:string|null)=>units.push({root,toolchain,lockfile:lock,lockDigest:lock?files.get(lock)??null:null,state:lock&&i.complete?"candidate":"blocked"});
  if(files.has(at("package.json"))&&!members.has(root)){
   const locks=[["pnpm","pnpm-lock.yaml"],["npm","package-lock.json"],["yarn","yarn.lock"]].filter(([,p])=>files.has(at(p)));
   if(locks.length===1)add(locks[0][0],at(locks[0][1]));else add("node",null);
  }
  if(files.has(at("pyproject.toml"))||files.has(at("requirements.txt")))add("python",files.has(at("uv.lock"))?at("uv.lock"):null);
 }
 const nodeManifests=[...manifestReports.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0);
 const missingManifestInspection=[...files.keys()].filter(p=>/(^|\/)package\.json$/.test(p)&&!manifestReports.has(p)).sort();
 const packageRoots=new Map<string,string>();
 for(const [p,m] of nodeManifests){if(!m.packageName)continue;if(packageRoots.has(m.packageName))throw Error("DUPLICATE_PACKAGE_NAME");packageRoots.set(m.packageName,p);}
 const dependencyEdges:{from:string;to:string}[]=[];
 const unresolvedDependencies:{from:string;name:string}[]=[];
 for(const [p,m] of nodeManifests)for(const name of m.workspaceDependencies){
  const target=packageRoots.get(name);
  if(target)dependencyEdges.push({from:p,to:target});else unresolvedDependencies.push({from:p,name});
 }
 const pending=new Set(nodeManifests.map(([p])=>p)),orderedManifests:string[]=[];
 while(pending.size){
  const ready=[...pending].filter(p=>!dependencyEdges.some(e=>e.from===p&&pending.has(e.to))).sort();
  if(!ready.length)break;
  for(const p of ready){pending.delete(p);orderedManifests.push(p);}
 }
 const body={dependencyEdges,unresolvedDependencies,orderedManifests,cyclicOrDependentManifests:[...pending].sort(),inventoryDigest,requirements,requirementsCoverage:requirements?"declared":"unknown",nodeManifests,missingManifestInspection,tenantId:i.tenantId,repositoryId:i.repositoryId,revision:i.revision,workspaceMembership:[...members.entries()].sort(([a],[b])=>a.localeCompare(b)),units,state:!i.complete||pending.size>0||unresolvedDependencies.length>0||units.some(u=>u.state==="blocked")?"blocked":units.length?"candidate":"unclassified",requiresDependencyReview:true,requiresManifestReview:missingManifestInspection.length>0||nodeManifests.some(([,m])=>!m.managerVersion||m.requiresScriptReview)};
 return {...body,planDigest:createHash("sha256").update(JSON.stringify(body)).digest("hex")};
}
