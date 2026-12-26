// Founder-only tool gateway. Explicit operations, no arbitrary shell strings.
// Policies govern this gateway only, not native engine tools or same-UID access.
import { z } from "zod";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { codingEnvironment } from "./providers.ts";
const exec=promisify(execFile);
const operations={
 "github.identity": ["gh",["api","user","--jq",".login"]],
 "github.repo.read": ["gh",["repo","view","uniscrolliabrain-cloud/agente","--json","nameWithOwner,defaultBranchRef"]],
 "doppler.names": ["doppler",["secrets","--only-names","--project","agntiapro","--config","dev"]],
 "fly.machines.read": ["flyctl",["machine","list","-a","agente-eb4t4a"]],
 "vercel.projects.read": ["vercel",["project","ls"]],
 "linux.info": ["uname",["-srm"]],
 "chromium.version": ["chromium",["--version"]],
 "playwright.version": ["pnpm",["exec","playwright","--version"]],
 "github.branches.read": ["gh",["api","repos/uniscrolliabrain-cloud/agente/branches","--jq",".[].name"]],
 "github.prs.read": ["gh",["pr","list","--repo","uniscrolliabrain-cloud/agente","--limit","20"]],
 "doppler.configs.read": ["doppler",["configs","--project","agntiapro"]],
 "browser.smoke": [process.execPath,[fileURLToPath(new URL("../../../worker/code-browser-smoke.mjs",import.meta.url))]],
 "mcp.local.ping": [process.execPath,[fileURLToPath(new URL("./mcp-probe.mjs",import.meta.url))]],
 "linux.local.info": ["ssh",["-F","/dev/null","-o","BatchMode=yes","-o","StrictHostKeyChecking=yes","-o","ConnectTimeout=5","-o","UserKnownHostsFile="+join(process.env.HOME??"/nonexistent",".ssh","code-local-known-hosts"),"-i",join(process.env.HOME??"/nonexistent",".ssh","code-local"),"-p","2222","code-local@127.0.0.1","uname","-srm"]],
} as const;
export type Operation=keyof typeof operations;
const operation=z.enum(Object.keys(operations) as [Operation,...Operation[]]);
const mode=z.enum(["deny","ask","auto"]);
const policySchema=z.partialRecord(operation,mode);
const entry=z.strictObject({id:z.string().uuid(),operation,status:z.enum(["pending","running","denied","completed","failed"]),createdAt:z.string(),sessionId:z.string().optional(),output:z.string().max(8000).optional(),exit:z.number().int().nullable().optional()});
const stored=z.strictObject({policy:policySchema,requests:z.array(entry)});
type State=z.infer<typeof stored>;
export class ToolGateway{
 private queue:Promise<unknown>=Promise.resolve();
 constructor(private readonly root:string){}
 private locked<T>(f:()=>Promise<T>):Promise<T>{const next=this.queue.then(f,f);this.queue=next.catch(()=>{});return next;}
 private async load():Promise<State>{
  // RETIRED_OPERATIONS_V1 - un permiso guardado de una operacion que ya no existe se ignora:
  // antes invalidaba el archivo entero y dejaba la pantalla "sin conectar".
  try{
   const raw=JSON.parse(await readFile(join(this.root,"tools.json"),"utf8"));
   const known=(name:unknown)=>typeof name==="string"&&Object.hasOwn(operations,name);
   if(raw?.policy&&typeof raw.policy==="object")raw.policy=Object.fromEntries(Object.entries(raw.policy).filter(([name])=>known(name)));
   if(Array.isArray(raw?.requests))raw.requests=raw.requests.filter((item:{operation?:unknown}|null)=>!item||known(item.operation));
   return stored.parse(raw);
  }
  catch(e){if((e as NodeJS.ErrnoException).code==="ENOENT")return {policy:Object.fromEntries(Object.keys(operations).map(k=>[k,"deny"])) as State["policy"],requests:[]};throw e;}
 }
 private async save(s:State){await mkdir(this.root,{recursive:true,mode:0o700});const tmp=join(this.root,randomUUID()+".tmp");await writeFile(tmp,JSON.stringify(s),{mode:0o600,flush:true});await rename(tmp,join(this.root,"tools.json"));}
 async view(){return this.locked(async()=>{const s=await this.load();return {...s,operations:Object.keys(operations)};});}
 async setPolicy(raw:unknown){return this.locked(async()=>{const input=z.strictObject({operation,mode}).parse(raw);const s=await this.load();s.policy[input.operation]=input.mode;for(const r of s.requests)if(r.operation===input.operation&&r.status==="pending")r.status="denied";await this.save(s);return s.policy;});}
 async request(raw:unknown,sessionId?:string){return this.locked(async()=>{const op=operation.parse(raw);const s=await this.load();if((s.policy[op]??"deny")==="deny")throw Error("TOOL_DENIED");if(s.requests.length>=1000)throw Error("TOOL_JOURNAL_LIMIT");const r:z.infer<typeof entry>={id:randomUUID(),operation:op,status:"pending",createdAt:new Date().toISOString(),...(sessionId?{sessionId}:{})};s.requests.push(r);await this.save(s);return s.policy[op]==="auto"?this.execute(s,r):r;});}
 async receipt(id:string,sessionId:string){return this.locked(async()=>{const s=await this.load();return s.requests.find(r=>r.id===id&&r.sessionId===sessionId)??null;});}
 async cancelSession(sessionId:string){return this.locked(async()=>{const s=await this.load();for(const r of s.requests)if(r.sessionId===sessionId&&r.status==="pending")r.status="denied";await this.save(s);});}
 async decide(raw:unknown){return this.locked(async()=>{const {id,approve}=z.strictObject({id:z.string().uuid(),approve:z.boolean()}).parse(raw);const s=await this.load();const r=s.requests.find(x=>x.id===id);if(!r||r.status!=="pending")throw Error("TOOL_NOT_PENDING");if(!approve||(s.policy[r.operation]??"deny")==="deny"){r.status="denied";await this.save(s);return r;}return this.execute(s,r);});}
 private async execute(s:State,r:z.infer<typeof entry>){
  r.status="running";await this.save(s);
  const [bin,args]=operations[r.operation];
  // Fixed readonly commands; credentials are not inherited from the bridge.
  // Local CLI configuration may still contain credentials. No output persistence.
  try{const result=await exec(bin,[...args],{env:codingEnvironment(process.env),timeout:30000,maxBuffer:65536});r.status="completed";r.exit=0;if(r.sessionId)r.output=result.stdout.slice(0,8000);await this.save(s);return {...r,output:result.stdout.slice(0,8000)};}
  catch{r.status="failed";r.exit=1;await this.save(s);return r;}
 }
}
