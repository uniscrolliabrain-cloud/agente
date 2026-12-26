import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {z} from "zod";
import {ALL_WORKSPACES} from "../../packages/workspaces/src/index.ts";
import {compileFractalOrganization,fractalIdentityReconciliationSchema,fractalOrganizationSchema} from "../../packages/domain/src/actors/fractal.ts";
import {canonical,sha256} from "../../packages/domain/src/actors/compiler.ts";
import {actorScreenCategories,actorScreenRosterReference} from "../../packages/domain/src/actor-screen-catalog.ts";
import {reconcileCapabilityInventory} from "../../apps/server/src/engine/execution/capability-inventory.ts";
import {validateRepresentationInventory} from "./viva-representation-inventory.ts";

const sha=z.string().regex(/^[a-f0-9]{40}$/);
const path=z.string().min(1).max(500).refine(p=>!p.startsWith("/")&&!p.split("/").includes("..")&&!/[\x00-\x1f]/.test(p));
const pin=z.strictObject({commit:sha,path,blob:sha});
const patch=z.string().regex(/^C\d{2}-H\d{2}$/);
const blocker=z.strictObject({id:z.string(),severity:z.enum(["P0","P1"]),owner:z.string().min(1),patchsets:z.array(patch).min(1),reason:z.string().min(1)});
const inputSchema=z.strictObject({schemaVersion:z.literal("1.0"),kind:z.literal("viva-reconciliation-input"),authority:z.literal("none"),certification:z.literal("NO_GO"),
 refs:z.record(z.string(),sha),sources:z.record(z.string(),pin),observed:z.record(z.string(),z.union([z.number(),z.boolean()])),unresolved:z.array(blocker).min(1)});
type Pin=z.infer<typeof pin>;
type Read=(p:Pin)=>Promise<string>;
const pair=(a:string,b:string)=>JSON.stringify([a,b]);
const sort=(a:string[])=>[...a].sort();
function ensure(value:unknown,code:string):asserts value{if(!value)throw Error(code);}
function exact(a:string[],b:string[],code:string){ensure(a.length===new Set(a).size&&b.length===new Set(b).size&&JSON.stringify(sort(a))===JSON.stringify(sort(b)),code);}
const owners=["","C01 identities","C02 compilation","C03 domain","C04 cognition","C05 SOP","C06 kernel/runtime","C07 bus/graph","C08 representation","C09 observability","C10 integration"];
const evidence=["","tests/viva-fractal-catalog.test.ts","tests/vertical-slice-provision.test.ts","tests/viva-domain-publication.test.ts","tests/viva-turn-evidence.test.ts","tests/viva-capability-inventory.test.ts","tests/viva-composition-boundary.test.ts","tests/viva-turn-evidence.test.ts","tests/viva-representation-inventory.test.ts","tests/viva-observer-dossier.test.ts","tests/viva-c10-positive-slice.test.ts"];

/** Exact source paths and blobs; no network, checkout, publication or writes. */
export function readGitPin(p:Pin):string{
 const git=(...args:string[])=>execFileSync("git",["--no-replace-objects","--literal-pathspecs",...args],{env:{...process.env,GIT_NO_LAZY_FETCH:"1",GIT_TERMINAL_PROMPT:"0"},stdio:["ignore","pipe","pipe"],timeout:10000,maxBuffer:4*1024*1024}).toString("utf8");
 const entry=git("ls-tree","--full-tree","-z",p.commit,"--",p.path);
 const match=/^(100644|100755) blob ([a-f0-9]{40})\t([^\0]+)\0$/.exec(entry);
 ensure(match&&match[2]===p.blob&&match[3]===p.path,"RECONCILIATION_PIN:"+p.path);
 return git("cat-file","blob",p.blob);
}
export async function buildReconciliation(raw:unknown,read:Read=async p=>readGitPin(p)){
 const input=inputSchema.parse(raw);
 const texts=new Map<string,string>();
 for(const [name,p] of Object.entries(input.sources))texts.set(name,await read(p));
 const source=(name:string)=>{const s=texts.get(name);ensure(s!==undefined,"RECONCILIATION_SOURCE:"+name);return s;};
 const json=(name:string):unknown=>JSON.parse(source(name));
 const loc=(name:string)=>{const p=input.sources[name];ensure(p,"RECONCILIATION_PIN_MISSING");return p;};
 const base=(name:string,nativeId:string,owner:string,test:string)=>({source:loc(name),nativeId,owner,evidence:{test,status:"NOT_RUN" as const},tenantScope:"not-installed" as const,authority:"none" as const});
 const identity=fractalIdentityReconciliationSchema.parse(json("identity"));
 const org=fractalOrganizationSchema.parse(json("organization"));
 compileFractalOrganization(org,sha256(canonical(org)));
 exact(identity.rows.map(x=>x.identityId),org.nodes.map(x=>x.identityId),"RECONCILIATION_IDENTITY_SET");
 exact(identity.rows.map(x=>x.identityId),actorScreenRosterReference.map(x=>x.identityId),"RECONCILIATION_SCREEN_ROSTER");
 const actors=identity.rows.map(row=>{
   const node=org.nodes.find(n=>n.identityId===row.identityId)!;
   const roster=actorScreenRosterReference.find(n=>n.identityId===row.identityId)!;
   ensure((row.status==="conflicted")===(node.status==="quarantined-conflict")&&node.primaryParent===roster.primaryParent&&node.status===roster.status&&!roster.activation,"RECONCILIATION_ACTOR_DRIFT");
   return {...base("identity",row.identityId,owners[1]!,evidence[1]!),originalSource:{path:row.source,commit:row.sourceCommit,blob:row.sourceBlob},
     parent:node.primaryParent,semanticKey:null,maturity:row.status,destination:"existing actor compiler / tenant publication",
     resolution:row.status==="conflicted"?"quarantined":row.status==="candidate"?"draft-compiler-path":"editorial-only"};
 });
 const relationships=[...org.nodes.filter(n=>n.primaryParent!==null).map(n=>({from:n.identityId,to:n.primaryParent!,kind:"parent"})),...org.peerRelations.map(n=>({from:n.from,to:n.to,kind:n.purpose}))].map(r=>({...base("organization",pair(r.from,r.to)+":"+r.kind,owners[1]!,evidence[1]!),...r,resolution:"descriptive-only",semanticKey:null,destination:"professional organization / graph"}));
 // No installed tenant, active lexicon or scoped execution catalogue is claimed by this offline reconciliation.
 const capabilities=reconcileCapabilityInventory(json("capabilities"),json("sops"),ALL_WORKSPACES,[],{schemaVersion:"1.0",revision:1,bindings:[]});
 const cross=z.object({records:z.array(z.object({source:z.string(),nativeId:z.string(),sourcePath:z.string(),taxonomyCandidate:z.number().int().min(1).max(18),domainCandidate:z.string(),familyCandidate:z.string().nullable(),primaryKnowledgeCandidate:z.string(),authority:z.literal("none"),semanticIdentity:z.null(),actionCandidate:z.unknown()}).passthrough())}).parse(json("crosswalk")).records;
 exact(capabilities.rows.map(r=>pair(r.source,r.nativeId)),cross.map(r=>pair(r.source,r.nativeId)),"RECONCILIATION_CROSSWALK_SET");
 const declarationRows=capabilities.rows.map(r=>{
   const editorial=cross.find(x=>x.source===r.source&&x.nativeId===r.nativeId)!;
   ensure(editorial.sourcePath===r.sourcePath,"RECONCILIATION_CROSSWALK_SOURCE");
   return {...base("capabilities",r.nativeId,owners[5]!,evidence[5]!),workspace:r.source,sourcePath:r.sourcePath,
    editorialSource:loc("crosswalk"),taxonomyCandidate:editorial.taxonomyCandidate,domainCandidate:editorial.domainCandidate,
    familyCandidate:editorial.familyCandidate,professionalCandidate:editorial.primaryKnowledgeCandidate,semanticKey:null,
    maturity:"declaration-only",resolution:r.destination==="residual-design"?"deferred-residual":"candidate-design",
    candidateKeys:r.candidateKeys,destination:"explicit tenant lexicon / capability registry",declarationDigest:r.declarationDigest};
 });
 const sopRows=capabilities.candidates.map(c=>({...base("sops",c.documentKey,owners[5]!,evidence[5]!),semanticKey:null,referencePairs:c.references.map(r=>pair(r.source,r.nativeId)),maturity:"design-only",resolution:"deferred-design",destination:"pattern compiler + approved publication",compileReady:false}));
 const {inventory}=await validateRepresentationInventory(json("representation"),async p=>({blob:p.blob,content:await read({commit:p.revision,path:p.path,blob:p.blob})}));
 const currentVisual={app:"visualApp",sidebar:"visualSidebar",composition:"visualComposition",company:"visualCompany",code:"visualCode",observability:"visualObservability",scenarios:"visualScenarios",launcher:"visualLauncher"} as const;
 for(const [key,name] of Object.entries(currentVisual))ensure(inventory.sources[key]?.blob===loc(name).blob,"RECONCILIATION_VISUAL_DRIFT:"+key);
 const editorialSources=[["companyEditorial","metaapp:mi-empresa","section"],["codeEditorial","metaapp:agntia-code","id"],["observabilityEditorial","metaapp:observabilidad","id"]] as const;
 for(const [name,parent,field] of editorialSources){
   const rows=z.object({sections:z.array(z.record(z.string(),z.unknown()))}).parse(json(name)).sections;
   ensure(rows.every(r=>r.authority==="none"&&typeof r[field]==="string"),"RECONCILIATION_EDITORIAL_AUTHORITY");
   exact(rows.map(r=>String(r[field])),inventory.surfaces.filter(r=>r.parent===parent).map(r=>r.nativeId),"RECONCILIATION_METAAPP_EDITORIAL_DRIFT:"+name);
 }
 const surfaces=inventory.surfaces.map(s=>({...base("representation",s.nativeId,owners[8]!,evidence[8]!),semanticKey:s.semantic.family+":"+s.semantic.key,
   sourceNative:inventory.sources[s.source],parent:s.parent,maturity:s.dataMode,resolution:"preserve-visual-bind-contract",destination:"apps/web canonical; governed publication pending",permission:"unresolved"}));
 const missingPrincipal=inventory.mandate.workspacesPerMegaapp-inventory.counts.principal;
 ensure(missingPrincipal===6,"RECONCILIATION_NOMINAL_GAP");
 // Count missing slots without inventing six native IDs.
 const surfaceGap={count:missingPrincipal,semanticKey:null,nativeId:null,resolution:"unidentified",owner:"AGNTES + visual owner",source:loc("mandate"),authority:"none"};
 const fieldRows=actorScreenCategories.flatMap(c=>c.atomicFields.map(name=>({...base("screens",c.id+":"+name,owners[8]!,"tests/viva-actor-knowledge.test.ts"),
   screen:c.screen,category:c.id,field:name,semanticKey:null,maturity:"conceptual",resolution:"producer-binding-unverified",destination:"existing ActorScreenReader / authorized native sources"})));
 exact(fieldRows.map(r=>r.nativeId),fieldRows.map(r=>r.nativeId),"RECONCILIATION_FIELD_DUPLICATE");
 const definitions=[...source("c01c05").matchAll(/^\s*(?:-\s*)?(C\d{2}-H\d{2})\s/gm),...source("c06c10").matchAll(/^\s*(?:-\s*)?(C\d{2}-H\d{2})\s/gm)].map(x=>x[1]!);
 const waveRows=source("roadmap").split("\n").filter(l=>/^W[0-7]:/.test(l)).flatMap(l=>[...l.split(".")[0]!.matchAll(/C(\d{2})-H(\d{2})((?:,H\d{2})*)/g)].flatMap(m=>[m[2]!,...m[3]!.split(",H").filter(Boolean)].map(n=>({id:"C"+m[1]+"-H"+n,wave:l.slice(0,2)}))));
 exact(definitions,waveRows.map(x=>x.id),"RECONCILIATION_PATCHSET_WAVES");
 ensure(definitions.length===53,"RECONCILIATION_PATCHSET_COUNT");
 for(const b of input.unresolved)ensure(b.patchsets.every(id=>definitions.includes(id)),"RECONCILIATION_BLOCKER_PATCHSET");
 const patchsets=waveRows.map(x=>{const c=Number(x.id.slice(1,3));return {...x,...base(c<=5?"c01c05":"c06c10",x.id,owners[c]!,evidence[c]!),
   resolution:x.id==="C10-H05"?"handoff-pending":x.id==="C10-H04"?"reconciliation-prepared":"code-addressed-not-verified",blockers:input.unresolved.filter(b=>b.patchsets.includes(x.id)).map(b=>b.id)};});
 const counts={identities:actors.length,organizationNodes:org.nodes.length,parents:org.nodes.filter(n=>n.primaryParent!==null).length,peers:org.peerRelations.length,
   capabilityDeclarations:declarationRows.length,uniqueNativeIds:capabilities.counts.unique,sopCandidates:sopRows.length,residual:capabilities.counts.residual,
   observedWorkspaces:inventory.counts.observedWorkspaces,nominalWorkspaces:inventory.mandate.nominal,principalGap:missingPrincipal,
   professionalReferenceCountDerived:org.nodes.filter(n=>n.status==="proposed").length*declarationRows.length,professionalReferenceRowsVerified:false};
 ensure(Object.entries(counts).every(([k,v])=>input.observed[k]===v),"RECONCILIATION_COUNT_DRIFT");
 ensure(fieldRows.length===278&&actorScreenCategories.length===87,"RECONCILIATION_SCREEN_COUNT");
 return {schemaVersion:"1.0",kind:"offline-reconciliation",authority:"none",certification:"NO_GO",refs:input.refs,counts,
   taxonomy:{conceptual:18,observedInCapabilityCrosswalk:[...new Set(cross.map(x=>x.taxonomyCandidate))].sort((a,b)=>a-b)},
   domains:sort([...new Set(cross.map(x=>x.domainCandidate))]),actors,relationships,declarations:declarationRows,sops:sopRows,surfaces,surfaceGap,
   fields:fieldRows,patchsets,unresolved:input.unresolved,limitations:["No publication or operational authority","No live tenant lexicon or capability availability claimed","Professional-reference row count derived, individual source rows not verified","Pinned snapshots, not a merge or current certification"]};
}
export function readReconciliationInput(){return JSON.parse(readFileSync(new URL("../../docs/manual/resources/viva/consolidation/C10-RECONCILIATION-INPUT.json",import.meta.url),"utf8")) as unknown;}
