import {createHash} from "node:crypto";
import {z} from "zod";
const manifest=z.object({packageManager:z.string().max(200).optional(),engines:z.record(z.string(),z.string().max(200)).optional(),scripts:z.record(z.string(),z.string().max(8192)).optional(),dependencies:z.record(z.string(),z.string().max(1024)).optional(),devDependencies:z.record(z.string(),z.string().max(1024)).optional(),optionalDependencies:z.record(z.string(),z.string().max(1024)).optional()});
export function inspectNodeSetupManifest(text:string,expectedDigest:string){
 if(Buffer.byteLength(text)>262144||createHash("sha256").update(text).digest("hex")!==expectedDigest)throw Error("MANIFEST_BINDING_INVALID");
 const m=manifest.parse(JSON.parse(text));
 const manager=m.packageManager?.match(/^(pnpm|npm|yarn)@(\d+\.\d+\.\d+)(?:\+sha(?:224|256|512)\.[a-f0-9]+)?$/);
 const scripts=Object.keys(m.scripts??{}).sort();
 const dependencies=[...new Set([...Object.keys(m.dependencies??{}),...Object.keys(m.devDependencies??{}),...Object.keys(m.optionalDependencies??{})])].sort();
 return {manifestDigest:expectedDigest,manager:manager?.[1]??null,managerVersion:manager?.[2]??null,nodeRange:m.engines?.node??null,scripts,dependencies,profiles:["build","test","typecheck"].filter(p=>scripts.includes(p)),requiresScriptReview:scripts.length>0,requiresDependencyReview:true};
}
