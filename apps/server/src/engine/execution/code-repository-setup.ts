import {z} from "zod";
import {createHash} from "node:crypto";
const sha=z.string().regex(/^[a-f0-9]{40}$/);
const digest=z.string().regex(/^[a-f0-9]{64}$/);
const inventorySchema=z.strictObject({tenantId:z.string().min(1),repositoryId:z.string().min(1),revision:sha,files:z.array(z.strictObject({path:z.string().min(1).max(1024),sha256:digest})).max(10000),complete:z.boolean()});
export function compileRepositorySetup(raw:unknown){
 const inventory=inventorySchema.parse(raw);
 const files=new Map(inventory.files.map(f=>[f.path,f.sha256]));
 if(files.size!==inventory.files.length)throw Error("DUPLICATE_PATH");
 for(const p of files.keys())if(/[\\:\x00-\x1f\x7f]/.test(p)||p.split("/").some(s=>!s||s==="."||s===".."||s.toLowerCase()===".git"))throw Error("INVALID_INVENTORY_PATH");
 const inventoryDigest=createHash("sha256").update(JSON.stringify([...files.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0))).digest("hex");
 const base={inventoryDigest,tenantId:inventory.tenantId,repositoryId:inventory.repositoryId,revision:inventory.revision};
 const plan=(state:"blocked"|"empty"|"documentation"|"candidate",reason:string,toolchain?:string,lockfile?:string)=>{const body={...base,state,reason,toolchain,lockfile,lockDigest:lockfile?files.get(lockfile):undefined};return {...body,planDigest:createHash("sha256").update(JSON.stringify(body)).digest("hex")};};
 if(!inventory.complete)return plan("blocked","INCOMPLETE_INVENTORY");
 if(!files.size)return plan("empty","SCAFFOLD_APPROVAL_REQUIRED");
 const node=files.has("package.json"),python=files.has("pyproject.toml")||files.has("requirements.txt");
 if(node&&python)return plan("blocked","MULTI_TOOLCHAIN_REVIEW");
 if(node){
  const locks=["pnpm-lock.yaml","package-lock.json","yarn.lock"].filter(p=>files.has(p));
  if(locks.length!==1)return plan("blocked","LOCKFILE_MISSING_OR_AMBIGUOUS");
  return plan("candidate","TOOLCHAIN_ADMISSION_REQUIRED",locks[0]==="pnpm-lock.yaml"?"pnpm":locks[0]==="package-lock.json"?"npm":"yarn",locks[0]);
 }
 if(python)return files.has("uv.lock")?plan("candidate","TOOLCHAIN_ADMISSION_REQUIRED","uv","uv.lock"):plan("blocked","PYTHON_LOCK_REQUIRED");
 if([...files.keys()].every(p=>/\.(md|rst|txt)$/i.test(p)||p==="LICENSE"))return plan("documentation","DOCUMENT_VALIDATION_ONLY");
 return plan("blocked","UNRECOGNIZED_TOOLCHAIN");
}
