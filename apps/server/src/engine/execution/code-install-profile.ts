import {z} from "zod";
const unit=z.strictObject({root:z.string().min(1).max(1024).refine(p=>p==="."||(!p.includes("\\")&&!p.includes(":")&&!/[\x00-\x1f]/.test(p)&&!p.split("/").some(s=>!s||s==="."||s===".."))),toolchain:z.enum(["pnpm","npm","python"]),lockfile:z.string(),lockDigest:z.string().regex(/^[a-f0-9]{64}$/),state:z.literal("candidate")});
export function codeInstallProfile(raw:unknown){
 const u=unit.parse(raw);
 const profiles={pnpm:{lock:"pnpm-lock.yaml",argv:["pnpm","install","--offline","--frozen-lockfile","--ignore-scripts"]},npm:{lock:"package-lock.json",argv:["npm","ci","--offline","--ignore-scripts","--no-audit","--no-fund"]},python:{lock:"uv.lock",argv:["uv","sync","--offline","--frozen","--no-build","--no-install-project"]}} as const;
 const p=profiles[u.toolchain];
 if(u.lockfile!==(u.root==="."?p.lock:u.root+"/"+p.lock))throw Error("CODE_INSTALL_LOCK_MISMATCH");
 return {cwd:u.root,argv:[...p.argv],lockDigest:u.lockDigest,network:"none" as const,timeoutMs:120000,requiresPinnedImage:true,requiresDependencyReview:true};
}
