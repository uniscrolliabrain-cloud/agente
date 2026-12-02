import { mkdir, writeFile, readFile, readdir, rename } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
const entry=z.strictObject({id:z.string().uuid(),sessionId:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),text:z.string().max(32000),createdAt:z.string(),engine:z.enum(["pi","opencode","openhands"]),checkout:z.string(),provider:z.enum(["muse","openrouter"]),model:z.string()});
export type ChatTurn=z.infer<typeof entry>;
export async function saveChatTurn(root:string, input:Omit<ChatTurn,"id"|"createdAt">){
 const row=entry.parse({...input,id:randomUUID(),createdAt:new Date().toISOString()});
 const dir=join(root,"chat",row.sessionId);
 await mkdir(dir,{recursive:true,mode:0o700});
 const tmp=join(dir,row.id+".tmp");
 await writeFile(tmp,JSON.stringify(row),{mode:0o600,flush:true});
 await rename(tmp,join(dir,row.id+".json"));
 return row;
}
export async function chatTurns(root:string,sessionId:string){
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId))throw Error("INVALID_SESSION");
 const dir=join(root,"chat",sessionId);
 const files=await readdir(dir).catch(e=>{if(e.code==="ENOENT")return [];throw e});
 const rows=await Promise.all(files.filter(f=>/^[a-f0-9-]{36}\.json$/.test(f)).map(async f=>entry.parse(JSON.parse(await readFile(join(dir,f),"utf8")))));
 return rows.filter(r=>r.sessionId===sessionId).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id));
}
export async function chatSessions(root:string){
 const ids=await readdir(join(root,"chat")).catch(e=>{if(e.code==="ENOENT")return [];throw e});
 const rows=await Promise.all(ids.filter(id=>/^[a-zA-Z0-9_-]{1,80}$/.test(id)).map(async id=>{
 const turns=await chatTurns(root,id);const first=turns[0],last=turns.at(-1);
 return first&&last?{id,title:first.text.slice(0,100),updatedAt:last.createdAt,engine:first.engine,checkout:first.checkout,provider:first.provider,model:first.model}:null;
 }));
 return rows.filter(r=>r!==null).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
}
