import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import { INTERLOCUTOR_EVENT_NAME, interlocutorPresentationSchema } from "../../../packages/domain/src/transversal.ts";

export async function probe(config: {baseUrl:string; token:string; tenantId:string; targetName:string; targetId:string}) {
  const base=new URL(config.baseUrl);
  if(!["localhost","127.0.0.1","[::1]"].includes(base.hostname)||!["http:","https:"].includes(base.protocol)) throw Error("Solo se permite un servidor local; producción prohibida");
  const threadId=randomUUID();
  async function turn(text:string) {
    const runId=randomUUID(), start=performance.now();
    const response=await fetch(new URL("/api/copilotkit/run",base),{method:"POST",redirect:"error",signal:AbortSignal.timeout(30000),headers:{"Content-Type":"application/json",Accept:"text/event-stream",Authorization:"Bearer "+config.token,"X-Tenant-Id":config.tenantId},body:JSON.stringify({threadId,runId,messages:[{id:randomUUID(),role:"user",content:text}],tools:[],context:[],state:{}})});
    assert.ok(response.ok,"HTTP "+response.status);
    assert.equal(response.headers.get("X-Tenant-Id"),config.tenantId);
    assert.ok(response.body);
    const reader=response.body.getReader(), decoder=new TextDecoder();
    let buffer="", connectingMs:number|null=null;
    const events: Record<string,unknown>[]=[];
    function frame(raw:string) {
      const data=raw.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trimStart()).join("\n");
      if(!data||data==="[DONE]")return;
      const event=JSON.parse(data);
      events.push(event);
      if(event.type==="CUSTOM"&&event.name===INTERLOCUTOR_EVENT_NAME){
        const p=interlocutorPresentationSchema.parse(event.value);
        if(p.phase==="connecting"&&connectingMs===null)connectingMs=performance.now()-start;
      }
    }
    try {while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const frames=buffer.split(/\r?\n\r?\n/);buffer=frames.pop()??"";for(const raw of frames)frame(raw);}buffer+=decoder.decode();if(buffer.trim())frame(buffer);}finally{await reader.cancel().catch(()=>{});}
    assert.ok(!events.some(e=>e.type==="RUN_ERROR"),"RUN_ERROR");
    return {events,connectingMs,totalMs:performance.now()-start};
  }
  const first=await turn("LAIA, pásame con "+config.targetName);
  const presentations=first.events.filter(e=>e.type==="CUSTOM"&&e.name===INTERLOCUTOR_EVENT_NAME).map(e=>interlocutorPresentationSchema.parse(e.value));
  assert.ok(presentations.length,"Sin eventos transversales: comprueba TRANSVERSAL_V3 y TRANSVERSAL_V3_TENANTS o el cableado");
  const connecting=presentations.findIndex(p=>p.phase==="connecting");
  const connected=presentations.findIndex(p=>p.phase==="connected");
  assert.ok(connecting>=0&&connected>connecting,"Secuencia connecting/connected incompleta");
  assert.deepEqual(presentations[connected]?.to,{kind:"persona",personaId:config.targetId});
  assert.ok(first.connectingMs!==null&&first.connectingMs<=1500,"Presupuesto connecting excedido");
  const second=await turn("Hola, continuamos.");
  // A text response alone cannot establish the prompt used by Fast.
  return {threadId,connectingMs:first.connectingMs,transferMs:first.totalMs,nextTurnMs:second.totalMs,nextTurnFinished:second.events.some(e=>e.type==="RUN_FINISHED"),fastComposition:"NOT_VERIFIED" as const};
}
if(process.argv[1] && process.argv[1].endsWith("sonda-transferencia.ts")){
  const {TRANSVERSAL_PROBE_URL,TRANSVERSAL_PROBE_TOKEN,TRANSVERSAL_PROBE_TENANT,TRANSVERSAL_PROBE_TARGET_NAME,TRANSVERSAL_PROBE_TARGET_ID}=process.env;
  if(!TRANSVERSAL_PROBE_URL||!TRANSVERSAL_PROBE_TOKEN||!TRANSVERSAL_PROBE_TENANT||!TRANSVERSAL_PROBE_TARGET_NAME||!TRANSVERSAL_PROBE_TARGET_ID)throw Error("Faltan variables TRANSVERSAL_PROBE_*");
  probe({baseUrl:TRANSVERSAL_PROBE_URL,token:TRANSVERSAL_PROBE_TOKEN,tenantId:TRANSVERSAL_PROBE_TENANT,targetName:TRANSVERSAL_PROBE_TARGET_NAME,targetId:TRANSVERSAL_PROBE_TARGET_ID}).then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.message);process.exitCode=1;});
}
