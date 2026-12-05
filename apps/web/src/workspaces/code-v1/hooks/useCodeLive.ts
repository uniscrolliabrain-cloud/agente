import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, apiFetch } from "../../../api/client";
import { createCodeTransport, type CodeSession, type CodeHealth, type CodeLoop, type CodeTools, type CodeControls, type CodeTurn } from "../adapters/CodeTransport";
import { previewModels, type CodeSelection, type CodeModel, type CodeRunState } from "../components/CodeComposer";
import type { CodeMessageData } from "../components/CodeMessage";
import type { PermissionMode } from "../components/CodePermissions";

const transport=createCodeTransport(<T,>(path:string,body?:unknown)=>apiFetch<T>("/api/code"+path,{realCode:true,method:body===undefined?"GET":"POST",...(body===undefined?{}:{body})}));
type Page={records:{seq:number;stream:"stdout"|"stderr";data:string}[];next:number;more:boolean};
type Replay={cursor:number;buffer:string;decoder:TextDecoder;text:string;log:string;seen:Set<string>};
function ingest(v:Replay,line:string){
 try{
  const e=JSON.parse(line);
  if(e.kind==="MessageEvent"&&e.source==="agent"&&e.llm_message?.role==="assistant"){
   if(e.id&&v.seen.has(e.id))return;if(e.id)v.seen.add(e.id);
   const text=(Array.isArray(e.llm_message.content)?e.llm_message.content:[]).filter((p:{type?:string;text?:string})=>p.type==="text"&&typeof p.text==="string").map((p:{text:string})=>p.text).join("\n");
   if(text)v.text+=(v.text?"\n\n":"")+text;
   if(e.llm_message.tool_calls?.length)v.log+="Herramientas: "+e.llm_message.tool_calls.map((t:{function?:{name?:string}})=>t.function?.name??"acción").join(", ")+"\n";
  }else if(e.type==="text"&&typeof e.part?.text==="string")v.text+=(v.text?"\n\n":"")+e.part.text;
  else if(e.type==="message_update"&&e.assistantMessageEvent?.type==="text_delta")v.text+=e.assistantMessageEvent.delta??"";
  else if(e.type==="text"&&typeof e.text==="string")v.text+=e.text;
  else if(e.kind!=="MessageEvent")v.log+=String(e.kind??e.type??"Evento")+"\n";
 }catch{v.log+=line+"\n";}
 v.log=v.log.slice(-24000);
}
export function useCodeLive(enabled:boolean){
 const [rows,setRows]=useState<CodeSession[]>([]);
 const [active,setActive]=useState<string|null>(null);
 const [draft,setDraft]=useState("");
 const [selection,setSelection]=useState<CodeSelection>({model:"qwen/qwen3-coder-next",engine:"openhands"});
 const [models,setModels]=useState<readonly CodeModel[]>(previewModels);
 const [checkout,setCheckout]=useState("");
 const [health,setHealth]=useState<CodeHealth|null>(null);
 const [loop,setLoop]=useState<CodeLoop|null>(null);
 const [tools,setTools]=useState<CodeTools|null>(null);
 const [controls,setControls]=useState<CodeControls|null>(null);
 const [messages,setMessages]=useState<CodeMessageData[]>([]);
 const [error,setError]=useState("");
 const [connected,setConnected]=useState(false);
 const [reconnecting,setReconnecting]=useState(false);
 const [connectionError,setConnectionError]=useState("");
 const [submitting,setSubmitting]=useState(false);
 const [trustedHeadless,setTrustedHeadless]=useState(false);
 const [contributorConsent,setContributorConsent]=useState(false);
 const selected=useRef<string|null>(null), initialized=useRef(false), busy=useRef(false);
 const replays=useRef(new Map<string,Replay>());
 const generation=useRef(0);
 const retryConnection = useRef<(() => Promise<void>) | null>(null);
 const reconnect = useCallback(() => {
  if (!retryConnection.current) return;
  setReconnecting(true);
  void retryConnection.current();
 }, []);
 const choose=useCallback((id:string|null)=>{generation.current++;selected.current=id;setActive(id);setDraft("");setMessages([]);setError("");},[]);
 useEffect(()=>{
  if(!enabled)return;
  let disposed=false;let polling=false;
  async function replay(turn:CodeTurn,gen:number){
   const key=turn.sessionId+"/"+turn.id;
   let v=replays.current.get(key);
   if(!v){v={cursor:0,buffer:"",decoder:new TextDecoder(),text:"",log:"",seen:new Set()};replays.current.set(key,v);}
   for(let i=0;i<20&&!disposed&&gen===generation.current;i++){
    const page=await apiFetch<Page>("/api/code/sessions/"+encodeURIComponent(turn.sessionId)+"/output/"+encodeURIComponent(turn.id)+"?after="+v.cursor,{realCode:true}).catch((error: unknown) => {
     if(error instanceof ApiError && error.status===404 && error.message==="code_output_not_started") return null;
     throw error;
    });
    if(!page||disposed||gen!==generation.current)return v;
    for(const row of page.records){
     const bytes=Uint8Array.from(atob(row.data),c=>c.charCodeAt(0));
     if(row.stream==="stderr"){v.log=(v.log+new TextDecoder().decode(bytes)).slice(-24000);continue;}
     v.buffer+=v.decoder.decode(bytes,{stream:true});
     let end:number;while((end=v.buffer.indexOf("\n"))!==-1){const line=v.buffer.slice(0,end).trim();v.buffer=v.buffer.slice(end+1);if(line)ingest(v,line);}
     if(v.buffer.length>1000000)v.buffer="";
    }
    const before=v.cursor;v.cursor=page.next;if(!page.more||v.cursor<=before)break;
   }
   return v;
  }
  async function poll(){
   if(disposed||polling)return;polling=true;
   try{
    const [h,l,rs,t,c,cat]=await Promise.all([transport.health(),transport.loop(),transport.chats(),transport.tools(),transport.controls(),transport.catalog()]);
    if(disposed)return;
    setHealth(h);setLoop(l);setRows(rs);setTools(t);setControls(c);setModels(cat.models);setCheckout(cat.checkout);
    if(!initialized.current){initialized.current=true;const id=h.activeSession??rs[0]?.id??null;choose(id);}
    const id=selected.current,gen=generation.current;
    if(!id){setConnected(true);setConnectionError("");return;}
    const [turns,events]=await Promise.all([transport.turns(id),transport.events(id)]);
    const outcomes=new Map(events.map(event=>[event.eventId,event.kind]));
    const next:CodeMessageData[]=[];
    for(const turn of turns){
     if(disposed||gen!==generation.current)return;
     next.push({id:turn.id,role:"user",text:turn.text});
     const v=await replay(turn,gen);
     if(v.text||v.log)next.push({id:turn.id+"-reply",role:"assistant",text:v.text,...(v.log?{activity:[{id:turn.id+"-activity",label:"Registro de ejecución",detail:v.log,status:outcomes.get(turn.id+":exit")==="failed"?"failed":outcomes.get(turn.id+":exit")==="macroturn_completed"?"completed":h.activeSession===id&&turn===turns.at(-1)?"running":"pending"}]}:{})});
    }
    if(!disposed&&gen===generation.current){setMessages(next);setConnected(true);setConnectionError("");}
   } catch (e) {
    if (!disposed) {
     setConnected(false);
     if (e instanceof ApiError && e.status === 403) {
      setConnectionError("Tu sesión no tiene acceso a Agntia Code en esta empresa.");
     } else if (e instanceof ApiError && e.status === 404 && e.message !== "code_route_denied") {
      setConnectionError("La API de producción no tiene disponible la ruta de Agntia Code.");
     } else {
      setConnectionError("No se pudo conectar con Computer.");
     }
    }
   } finally {
    polling=false;
    if (!disposed) setReconnecting(false);
   }
  }
  retryConnection.current = poll;
  void poll();
  const timer = window.setInterval(poll, 2500);
  return () => {
    disposed = true;
    retryConnection.current = null;
    window.clearInterval(timer);
  };
 },[enabled,choose]);
 const row=rows.find(r=>r.id===active);
 const actual:CodeSelection=row?{model:row.model,engine:row.engine}:selection;
 const running=!!active&&health?.activeSession===active;
 const continuing=running&&loop?.sessionId===active&&loop.status==="running";
 const stopping=continuing&&loop.stop;
 const approvals=tools?.requests.filter(r=>r.sessionId===active&&r.status==="pending")??[];
 const state:CodeRunState=continuing?"continuing":approvals.length?"approval":running||submitting?"running":health?.lastExit?.sessionId===active&&health.lastExit.code!==0?"error":"idle";
 const canSend=connected&&!!controls?.engineRuns&&!health?.activeSession&&!submitting;
 async function submit(auto:boolean){
  if(busy.current||!canSend||!draft.trim())return;
  const model=models.find(m=>m.id===actual.model);
  if(!model?.configured||!model.engines.includes(actual.engine))return;
  if(actual.engine==="openhands"&&!trustedHeadless){setError("Confirma el uso de OpenHands en modo autónomo.");return;}
  if(model.provider==="muse"&&!contributorConsent){setError("Confirma el consentimiento Contributor.");return;}
  const id=active??crypto.randomUUID(),gen=generation.current;
  busy.current=true;setSubmitting(true);setError("");
  try{
   await transport.run({sessionId:id,checkout:row?.checkout??checkout,engine:actual.engine,provider:model.provider,model:model.id,prompt:draft.trim(),loop:auto,trustedHeadless,contributorConsent});
   if(gen===generation.current){if(!active)choose(id);setDraft("");setHealth(h=>h?{...h,activeSession:id}:h);if(auto)setLoop({sessionId:id,status:"running",turn:1,stop:false});}
  }catch(e){setError(e instanceof Error?e.message:"No se pudo enviar");}
  finally{busy.current=false;setSubmitting(false);}
 }
 async function stop(){
  if(!active||busy.current||!connected||stopping)return;busy.current=true;
  try{if(continuing){await transport.stopLoop(active);setLoop(l=>l?{...l,stop:true}:l);}else await transport.cancel(active);}
  catch(e){setError(e instanceof Error?e.message:"No se pudo detener");}finally{busy.current=false;}
 }
 async function changePolicy(operation:string,mode:PermissionMode){await transport.policy(operation,mode);setTools(await transport.tools());}
 async function decide(id:string,approve:boolean){await transport.decide(id,approve);setTools(await transport.tools());}
 async function changeControls(value:CodeControls){setControls(await transport.setControls(value));}
 return {chats:rows.map(r=>({id:r.id,title:r.title,selection:{model:r.model,engine:r.engine}})),active,setActive:choose,draft,setDraft,selection:actual,setSelection,current:active?{id:active,messages}:undefined,submit,stop,stopping,models,connected,reconnecting,reconnect,state,canSend,checkout,error:connectionError||error,tools,controls,changePolicy,changeControls,decide,approvals,executionBusy:!!health?.activeSession||submitting,submitting,trustedHeadless,setTrustedHeadless,contributorConsent,setContributorConsent};
}
