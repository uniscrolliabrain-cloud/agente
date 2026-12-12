import { mkdir, writeFile, readFile, readdir, link, unlink, open } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { codeAttachmentMetadata } from "./attachment-metadata.ts";
const entry=z.strictObject({id:z.string().uuid(),sessionId:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),text:z.string().max(32000),createdAt:z.string(),engine:z.enum(["pi","opencode","openhands"]),checkout:z.string(),provider:z.enum(["muse","openrouter"]),model:z.string()});
const attachmentRefs=z.array(z.strictObject({id:z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),metadata:codeAttachmentMetadata.optional()})).min(1).max(5).refine(refs=>new Set(refs.map(ref=>ref.id)).size===refs.length,"Duplicate attachment IDs");
export type ChatTurn=z.infer<typeof entry> & {attachments?:z.infer<typeof attachmentRefs>};
type TurnReceipt={id:string;digest:string};

async function readOptional(path:string){
 try{return await readFile(path,"utf8");}
 catch(error){
  if((error as NodeJS.ErrnoException).code==="ENOENT")return undefined;
  throw error;
 }
}

export async function findChatReceipt(root:string,sessionId:string,turnId:string){
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId)||!z.uuid().safeParse(turnId).success)throw Error("INVALID_CODE_RECEIPT_ID");
 const dir=join(root,"chat",sessionId);
 const row=await readOptional(join(dir,turnId+".json"));
 if(row===undefined)return undefined;
 const turn=await readTurn(dir,turnId, row);
 if(turn.sessionId!==sessionId)throw Error("CODE_TURN_SCOPE_MISMATCH");
 return {turn,digest:await readOptional(join(dir,turnId+".receipt"))};
}

async function publish(dir:string, filename:string, content:string){
 const tmp=join(dir,randomUUID()+".tmp");
 try{
  await writeFile(tmp,content,{mode:0o600,flush:true,flag:"wx"});
  await link(tmp,join(dir,filename));
 }finally{
  await unlink(tmp).catch(error=>{if(error.code!=="ENOENT")throw error;});
 }
}

async function readTurn(dir:string,turnId:string,raw:string):Promise<ChatTurn>{
 const row=entry.parse(JSON.parse(raw));
 if(row.id!==turnId)throw Error("CODE_TURN_ID_MISMATCH");
 const refs=await readOptional(join(dir,turnId+".attachments"));
 return refs===undefined?row:{...row,attachments:attachmentRefs.parse(JSON.parse(refs))};
}

export async function saveChatTurn(root:string,input:Omit<ChatTurn,"id"|"createdAt">,receipt?:TurnReceipt):Promise<ChatTurn>{
 const {attachments,...base}=input;
 const refs=attachments===undefined?undefined:attachmentRefs.parse(attachments);
 if(refs&&!receipt)throw Error("CODE_ATTACHMENT_RECEIPT_REQUIRED");
 const row=entry.parse({...base,id:receipt?.id??randomUUID(),createdAt:new Date().toISOString()});
 const dir=join(root,"chat",row.sessionId);
 await mkdir(dir,{recursive:true,mode:0o700});
 if(receipt){
  // Publish the fingerprint first. A receipt becomes visible only once its turn exists.
  // Keep the turn format readable by older Computer images on rollback.
  const filename=row.id+".receipt";
  try{await publish(dir,filename,receipt.digest);}
  catch(error){
   if((error as NodeJS.ErrnoException).code!=="EEXIST")throw error;
   if(await readFile(join(dir,filename),"utf8")!==receipt.digest)throw Error("CODE_REQUEST_CONFLICT");
  }
 }
 if(refs){
  const filename=row.id+".attachments";
  const content=JSON.stringify(refs);
  try{await publish(dir,filename,content);}
  catch(error){
   if((error as NodeJS.ErrnoException).code!=="EEXIST")throw error;
   if(await readFile(join(dir,filename),"utf8")!==content)throw Error("CODE_REQUEST_CONFLICT");
  }
 }
 await publish(dir,row.id+".json",JSON.stringify(row));
 if(receipt){
  const directory=await open(dir,"r");
  try{await directory.sync();}finally{await directory.close();}
 }
 return refs?{...row,attachments:refs}:row;
}
async function readChatTurns(root:string,sessionId:string,includeAttachments:boolean){
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId))throw Error("INVALID_SESSION");
 const dir=join(root,"chat",sessionId);
 const files=await readdir(dir).catch(e=>{if(e.code==="ENOENT")return [];throw e});
 const rows=await Promise.all(files.filter(f=>/^[a-f0-9-]{36}\.json$/.test(f)).map(async f=>{
  const raw=await readFile(join(dir,f),"utf8");
  if(includeAttachments)return readTurn(dir,f.slice(0,-5),raw);
  const row=entry.parse(JSON.parse(raw));
  if(row.id!==f.slice(0,-5))throw Error("CODE_TURN_ID_MISMATCH");
  return row;
 }));
 if(rows.some(r=>r.sessionId!==sessionId))throw Error("CODE_TURN_SCOPE_MISMATCH");
 return rows.sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id));
}
export async function chatTurns(root:string,sessionId:string){return readChatTurns(root,sessionId,true);}
export async function chatSessions(root:string){
 const ids=await readdir(join(root,"chat")).catch(e=>{if(e.code==="ENOENT")return [];throw e});
 const rows=await Promise.all(ids.filter(id=>/^[a-zA-Z0-9_-]{1,80}$/.test(id)).map(async id=>{
 const turns=await readChatTurns(root,id,false);const first=turns[0],last=turns.at(-1);
 return first&&last?{id,title:first.text.slice(0,100),updatedAt:last.createdAt,engine:first.engine,checkout:first.checkout,provider:first.provider,model:first.model}:null;
 }));
 return rows.filter(r=>r!==null).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
}
