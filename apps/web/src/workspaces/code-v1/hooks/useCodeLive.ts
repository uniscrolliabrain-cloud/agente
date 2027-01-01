import { txt } from "../../../i18n";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, apiFetch, captureSession } from "../../../api/client";
import { createCodeTransport, type CodeSession, type CodeHealth, type CodeLoop, type CodeTools, type CodeControls, type CodeTurn, type CodeRun } from "../adapters/CodeTransport";
import { previewModels, type CodeSelection, type CodeModel, type CodeRunState } from "../components/CodeComposer";
import { juntaModelos } from "../adapters/modelos";
import type { CodeMessageData } from "../components/CodeMessage";
import type { PermissionMode } from "../components/CodePermissions";

const transport=createCodeTransport(<T,>(path:string,body?:unknown)=>apiFetch<T>("/api/code"+path,{realCode:true,method:body===undefined?"GET":"POST",signal:AbortSignal.timeout(path==="/runs"&&body!==undefined&&typeof body==="object"&&body!==null&&"attachments" in body?40000:20000),...(body===undefined?{}:{body})}));
type Page={records:{seq:number;stream:"stdout"|"stderr";data:string}[];next:number;more:boolean};
type Replay={cursor:number;buffer:string;decoder:TextDecoder;text:string;hace:string[];seen:Set<string>;caughtUp:boolean;complete:boolean};
function ingest(v:Replay,line:string){
 try{
  const e=JSON.parse(line);
  if(e.kind==="MessageEvent"&&e.source==="agent"&&e.llm_message?.role==="assistant"){
   if(e.id&&v.seen.has(e.id))return;if(e.id)v.seen.add(e.id);
   const text=(Array.isArray(e.llm_message.content)?e.llm_message.content:[]).filter((p:{type?:string;text?:string})=>p.type==="text"&&typeof p.text==="string").map((p:{text:string})=>p.text).join("\n");
   if(text)v.text+=(v.text?"\n\n":"")+text;
  }else if(e.type==="text"&&typeof e.part?.text==="string")v.text+=(v.text?"\n\n":"")+e.part.text;
  else if(e.type==="message_update"&&e.assistantMessageEvent?.type==="text_delta")v.text+=e.assistantMessageEvent.delta??"";
  else if(e.type==="text"&&typeof e.text==="string")v.text+=e.text;
  else if(e.type==="juego_hace"&&typeof e.texto==="string")v.hace=[...v.hace,e.texto].slice(-6);
 }catch{/* Non-JSON engine output is not assistant text. */}
}
type PendingRun = { input: CodeRun; from: string | null };
type VisibleRun = PendingRun & { existing: Set<string> };

function letBrowserPaint() {
 return new Promise<void>(resolve=>{
  const timeout=window.setTimeout(resolve,80);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   window.clearTimeout(timeout);
   resolve();
  }));
 });
}
type Recovery = { active?: string | null; drafts: Record<string,string>; pending?: PendingRun };
const draftKey = (id: string | null) => id ?? ":new";

function readRecovery(key: string): Recovery {
 try {
  const saved=JSON.parse(sessionStorage.getItem(key)??"null");
  if(saved&&saved.drafts&&typeof saved.drafts==="object")return saved;
 }catch{/* Keep the in-memory draft if browser storage is unavailable. */}
 return {drafts:{}};
}
function runError(error:unknown){
 if(error instanceof ApiError){
  if(error.status===401)return txt("Tu sesión ha caducado. Vuelve a iniciar sesión.");
  switch(error.message){
   case "provider_key_missing":return txt("El proveedor del modelo no está configurado.");
   case "model_not_allowed":return txt("El modelo ya no está disponible para esta conversación.");
   case "code_execution_disabled":
   case "code_isolation_pending":
   case "operation_disabled":return txt("El envío está desactivado en Computer.");
   case "writer_lease_held":return txt("Computer tiene una ejecución bloqueada. Revisa su estado antes de enviar.");
   case "native_session_unavailable":return txt("Computer no puede continuar la sesión original del motor.");
   case "code_request_conflict":return txt("El identificador del turno ya pertenece a otra instrucción.");
  }
  if(error.status>=400&&error.status<500)return error.message;
 }
 return txt("No se pudo confirmar el envío. El resultado del turno es desconocido.");
}
/** Cada fallo con su causa: «no se pudo conectar» a secas no dice que arreglar. */
export function connectionProblem(status:number|undefined,code:string){
 if(status===401)return txt("Tu sesión ha caducado. Vuelve a iniciar sesión.");
 if(code==="code_route_denied")return txt("La app pide algo que el servidor aún no permite. Falta publicar la última versión.");
 if(status===403)return txt("Tu sesión no tiene acceso a Agntia Code en esta empresa.");
 if(code==="code_upstream_auth_failed")return txt("Agntia Code y su Computer tienen claves distintas. Hay que igualarlas en el servidor.");
 if(code==="code_unavailable")return txt("El Computer está apagado o no responde.");
 if(status===404)return txt("La API de producción no tiene disponible la ruta de Agntia Code.");
 if(status!==undefined&&status>=500)return txt("El Computer respondió con un error (")+status+").";
 return txt("Sin conexión con el servidor. Revisa internet.");
}
function isDefiniteRejection(error:unknown){
 return error instanceof ApiError && (
  ([400,401,403,413].includes(error.status)) ||
  ["code_isolation_pending","provider_key_missing","model_not_allowed","code_request_conflict","native_session_unavailable","chat_binding_mismatch","terminal_open"].includes(error.message)
 );
}
export function useCodeLive(enabled:boolean, recoveryScope?: { tenantId: string; actorId: string }, videoId: string | null = null, estudioId: string | null = null){
 const [rows,setRows]=useState<CodeSession[]>([]);
 const [active,setActive]=useState<string|null>(null);
 const [draft,setDraftState]=useState("");
 const recovery=useRef<Recovery>({drafts:{}});
 const storageKey=useRef<string|null>(null);
 const persist=useCallback(()=>{
  if(!storageKey.current)return;
  try{sessionStorage.setItem(storageKey.current,JSON.stringify(recovery.current));}
  catch{/* The current tab continues with in-memory recovery. */}
 },[]);
 const [selection,setSelection]=useState<CodeSelection>({model:"deepseek/deepseek-v3.2",engine:"codex"});
 const [fixed,setModels]=useState<readonly CodeModel[]>(previewModels);
 const [open,setOpen]=useState<readonly CodeModel[]>([]);
 const models=useMemo(()=>juntaModelos(fixed,open),[fixed,open]);
 const [chosen,setChosen]=useState<Record<string,string>>({});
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
 const [historyError,setHistoryError]=useState("");
 const [submitting,setSubmitting]=useState(false);
 const [visibleRun,setVisibleRun]=useState<VisibleRun|null>(null);
 const selected=useRef<string|null>(null), initialized=useRef(false), busy=useRef(false);
 const replays=useRef(new Map<string,Replay>());
 const generation=useRef(0);
 const retryConnection = useRef<(() => Promise<void>) | null>(null);
 const reconnect = useCallback(() => {
  if (!retryConnection.current) return;
  setReconnecting(true);
  void retryConnection.current();
 }, []);
 const setDraft=useCallback((value:string)=>{
  const key=draftKey(selected.current);
  if(value)recovery.current.drafts[key]=value;
  else delete recovery.current.drafts[key];
  setDraftState(value);
  persist();
 },[persist]);
 const choose=useCallback((id:string|null)=>{
  generation.current++;
  selected.current=id;
  recovery.current.active=id;
  setActive(id);
  setDraftState(recovery.current.drafts[draftKey(id)]??"");
  setMessages([]);
  setError("");
  setHistoryError("");
  persist();
 },[persist]);
 const acknowledge=useCallback((pending:PendingRun)=>{
  if(recovery.current.pending!==pending)return;
  delete recovery.current.pending;
  const key=draftKey(pending.from);
  if(recovery.current.drafts[key]?.trim()===pending.input.prompt){
   delete recovery.current.drafts[key];
   if(selected.current===pending.from)setDraftState("");
  }
  if(selected.current===pending.from){
   if(pending.from===null)choose(pending.input.sessionId);
   else setError("");
  }
  persist();
 },[choose,persist]);
 useEffect(()=>{
  if(!enabled)return;
  let disposed=false;let polling=false;let activePoll=false;let timer:number|undefined;
  async function replay(turn:CodeTurn,gen:number){
   const key=turn.sessionId+"/"+turn.id;
   let v=replays.current.get(key);
   if(!v){v={cursor:0,buffer:"",decoder:new TextDecoder(),text:"",hace:[],seen:new Set(),caughtUp:false,complete:false};replays.current.set(key,v);}
   if(v.complete)return v;
   for(let i=0;i<20&&!disposed&&gen===generation.current;i++){
    const page=await apiFetch<Page>("/api/code/sessions/"+encodeURIComponent(turn.sessionId)+"/output/"+encodeURIComponent(turn.id)+"?after="+v.cursor,{realCode:true,signal:AbortSignal.timeout(20000)}).catch((error: unknown) => {
     if(error instanceof ApiError && error.status===404 && error.message==="code_output_not_started") return null;
     throw error;
    });
    if(!page||disposed||gen!==generation.current)return v;
    for(const row of page.records){
     if(row.stream!=="stdout")continue;
     const bytes=Uint8Array.from(atob(row.data),c=>c.charCodeAt(0));
     v.buffer+=v.decoder.decode(bytes,{stream:true});
     let end:number;while((end=v.buffer.indexOf("\n"))!==-1){const line=v.buffer.slice(0,end).trim();v.buffer=v.buffer.slice(end+1);if(line)ingest(v,line);}
     if(v.buffer.length>1000000)v.buffer="";
    }
    const before=v.cursor;v.cursor=page.next;v.caughtUp=!page.more;if(v.caughtUp||v.cursor<=before)break;
   }
   return v;
  }
  function updateIfChanged<T>(setter:(update:(previous:T)=>T)=>void,next:T){
   setter(previous=>JSON.stringify(previous)===JSON.stringify(next)?previous:next);
  }
  // Permisos y continuacion son accesorios: si fallan, el chat sigue conectado con lo ultimo que se supo.
  const optional=(error:unknown)=>{if(error instanceof ApiError&&(error.status===401||error.status===403))throw error;return undefined;};
  async function poll(){
   if(disposed||polling)return;polling=true;
   try{
    const [h,l,rs,t,c,cat]=await Promise.all([transport.health(),transport.loop().catch(optional),transport.chats(),transport.tools().catch(optional),transport.controls(),transport.catalog()]);
    if(disposed)return;
    activePoll=!!h.activeSession;
    updateIfChanged(setHealth,h);if(l!==undefined)updateIfChanged(setLoop,l);updateIfChanged(setRows,rs);if(t!==undefined)updateIfChanged(setTools,t);updateIfChanged(setControls,c);updateIfChanged(setModels,cat.models);setCheckout(cat.checkout);
    if(!initialized.current){
     initialized.current=true;
     storageKey.current=recoveryScope ? "agntia-code.recovery.v2:"+JSON.stringify([recoveryScope.tenantId,recoveryScope.actorId]) : null;
     if(storageKey.current)recovery.current=readRecovery(storageKey.current);
     const saved=recovery.current.active;
     const id=saved===null||rs.some(row=>row.id===saved)?saved:h.activeSession??rs[0]?.id??null;
     choose(id??null);
     const pending=recovery.current.pending;
     if(pending){
      if(pending.from===null&&id===null)setSelection({model:pending.input.model,engine:pending.input.engine});
      setError(txt("Hay un envío pendiente de confirmar."));
     }
    }
    const pending=recovery.current.pending;
    if(pending?.input.requestId && (h.activeRunId===pending.input.requestId ||
        (rs.some(row=>row.id===pending.input.sessionId) &&
         (await transport.turns(pending.input.sessionId)).some(turn=>turn.id===pending.input.requestId)))){
     if(disposed)return;
     acknowledge(pending);
    }
    const id=selected.current,gen=generation.current;
    if(!id){setConnected(true);setConnectionError("");return;}
    const [turns,events]=await Promise.all([transport.turns(id),transport.events(id)]);
    const outcomes=new Map(events.map(event=>[event.eventId,event.kind]));
    const lastTurn=turns.at(-1);
    const lastFailed=lastTurn && (
     outcomes.get(lastTurn.id+":exit")==="failed" || outcomes.get(lastTurn.id+":bridge_exit")==="failed"
    );
    const lastCancelled=lastTurn&&outcomes.has(lastTurn.id+":bridge_cancelled");
    const lastOutcomeUnknown=h.runReceipts&&lastTurn&&h.activeSession!==id&&
     !outcomes.has(lastTurn.id+":exit")&&!outcomes.has(lastTurn.id+":bridge_exit")&&!lastCancelled;
    const historyError=lastCancelled?txt("La última ejecución fue cancelada."):lastFailed?txt("La última ejecución falló en el motor o proveedor.")
     :lastOutcomeUnknown?txt("Se guardó el último turno, pero su resultado no está confirmado."):"";

    const next:CodeMessageData[]=[];
    for(const turn of turns){
     if(disposed||gen!==generation.current)return;
     next.push({id:turn.id,role:"user",text:turn.text,...(turn.attachments?{attachments:turn.attachments}:{})});
     const v=await replay(turn,gen);
     if(!v.complete&&v.caughtUp&&(outcomes.has(turn.id+":exit")||outcomes.has(turn.id+":bridge_exit")||outcomes.has(turn.id+":bridge_cancelled"))){
      const final=v.buffer+v.decoder.decode();
      if(final.trim())ingest(v,final.trim());
      v.buffer="";
      v.complete=true;
     }
     const vivo=h.activeSession===id&&turn===lastTurn,hace=vivo&&v.hace.length?{hace:v.hace}:{};
     if(v.text||vivo&&v.hace.length)next.push({id:turn.id+"-reply",role:"assistant",text:v.text,live:vivo,...hace});
    }
    if(!disposed&&gen===generation.current){
     setVisibleRun(previous=>previous&&previous.input.sessionId===id&&turns.some(turn=>
      previous.input.requestId?turn.id===previous.input.requestId:!previous.existing.has(turn.id)&&turn.text===previous.input.prompt
     )?null:previous);
     updateIfChanged(setMessages,next);setHistoryError(historyError);setConnected(true);setConnectionError("");}
   } catch (e) {
    if (!disposed) {
     setConnected(false);
     setConnectionError(e instanceof ApiError ? connectionProblem(e.status, e.message) : connectionProblem(undefined, ""));
    }
   } finally {
    polling=false;
    if (!disposed) setReconnecting(false);
   }
  }
  retryConnection.current = poll;
  async function pollAndSchedule(){
   await poll();
   if(!disposed)timer=window.setTimeout(pollAndSchedule,activePoll?1000:5000);
  }
  void pollAndSchedule();
  return () => {
    disposed = true;
    retryConnection.current = null;
    window.clearTimeout(timer);
  };
 },[enabled,choose,acknowledge]);
 // La lista larga se pide una vez al conectar: no va en cada consulta.
 useEffect(()=>{
  if(!enabled||!connected)return;
  let alive=true;
  void transport.openModels().then(value=>{if(alive)setOpen(value.models);},()=>{/* Quedan los de siempre. */});
  return ()=>{alive=false;};
 },[enabled,connected]);
 const row=rows.find(r=>r.id===active);
 const actual:CodeSelection=row?{model:chosen[row.id]??row.model,engine:row.engine}:selection;
 // Dentro de un chat el cambio vale desde el siguiente mensaje; los demás chats siguen con el suyo.
 const chooseModel=(value:CodeSelection)=>{if(row)setChosen(all=>({...all,[row.id]:value.model}));else setSelection(value);};
 const running=!!active&&health?.activeSession===active;
 const continuing=running&&loop?.sessionId===active&&loop.status==="running";
 const stopping=continuing&&loop.stop;
 const approvals=tools?.requests.filter(r=>r.sessionId===active&&r.status==="pending")??[];
 const state:CodeRunState=continuing?"continuing":approvals.length?"approval":running||submitting?"running":health?.lastExit?.sessionId===active&&health.lastExit.code!==0?"error":"idle";
 const canSend=connected&&!!controls?.engineRuns&&!health?.activeSession&&!health?.lease?.present&&!submitting;
 const visible=visibleRun&&(active===visibleRun.from||active===visibleRun.input.sessionId)?visibleRun:null;
 const thread=visible&&!messages.some(message=>message.id===visible.input.requestId)
  ? [...messages,{id:visible.input.requestId??"optimistic-turn",role:"user" as const,text:visible.input.prompt,...(visible.input.attachments?{attachments:visible.input.attachments}:{})}]
  : messages;
 async function submit(auto:boolean,attachment?:{id:string}|readonly {id:string}[],terminalId?:string){
  const refs=attachment?(Array.isArray(attachment)?attachment:[attachment as {id:string}]):[];
  if(refs.length>5||(refs.length>1&&health?.multipleAttachmentsEnabled!==true)){setError(txt("La selección múltiple aún no está habilitada."));return false;}
  if(busy.current||!canSend||(!draft.trim()&&!refs.length))return false;
  if(auto){setError(txt("Codex no continúa automáticamente: envía cada turno."));return false;}
  if(refs.length&&(!health?.runReceipts||auto)){setError(txt("Los adjuntos requieren una ejecución individual con recibo."));return false;}
  const prompt=draft.trim()||(refs.length?txt("Revisa los archivos adjuntos."):"");
  const pending=recovery.current.pending;
  if(pending && (pending.from!==active || pending.input.prompt!==prompt || pending.input.engine!==actual.engine || pending.input.model!==actual.model || pending.input.loop!==auto || JSON.stringify(pending.input.attachments??[])!==JSON.stringify(refs.map(ref=>({id:ref.id}))))){
   setError(txt("Hay un envío sin confirmar. Vuelve a su conversación y reintenta la misma instrucción."));
   return;
  }
  const model=models.find(m=>m.id===actual.model);
  if(!pending&&(!model?.configured||!model.engines.includes(actual.engine))){
   setError(txt("El modelo elegido no está disponible."));
   return;
  }
  const input:CodeRun=pending?.input??{
   ...(health?.runReceipts?{requestId:crypto.randomUUID()}:{}),
   sessionId:active??crypto.randomUUID(),checkout:row?.checkout??checkout,engine:actual.engine,
   provider:model?.provider??"openrouter",model:actual.model,prompt,loop:auto,...(terminalId?{terminalId}:{}),...(videoId?{videoId}:{}),...(estudioId?{estudioId}:{}),...(refs.length?{attachments:refs.map(ref=>({id:ref.id}))}:{})
  };
  const attempt=pending??{input,from:active};
  if(input.requestId){
   recovery.current.pending=attempt;
   persist();
  }
  const gen=generation.current;
  const dispatchSession=captureSession();
  busy.current=true;setSubmitting(true);setError("");
  const optimistic={...attempt,existing:new Set(messages.map(message=>message.id))};
  setVisibleRun(optimistic);
  try{
   await letBrowserPaint();
   dispatchSession.assertCurrent();
   const result=await transport.run(input);
   dispatchSession.assertCurrent();
   if(!result.accepted || (input.requestId && result.runId!==input.requestId))throw Error("CODE_UNCONFIRMED_RECEIPT");
   if(input.requestId)acknowledge(attempt);
   else if(gen===generation.current){
    if(recovery.current.drafts[draftKey(active)]?.trim()===input.prompt)setDraft("");
    if(!active)choose(input.sessionId);
   }
   if(!result.replayed){
    setHealth(h=>h?{...h,activeSession:input.sessionId,activeRunId:result.runId}:h);
    if(input.loop)setLoop({sessionId:input.sessionId,status:"running",turn:1,stop:false});
   }
   void retryConnection.current?.();
   return true;
  }catch(e){
   if(!dispatchSession.isCurrent())return false;
   if(input.requestId&&recovery.current.pending!==attempt)return;
   setVisibleRun(previous=>previous===optimistic?null:previous);
   if(recovery.current.pending===attempt && isDefiniteRejection(e) && (!pending || health?.runReceipts)){
    delete recovery.current.pending;
    persist();
   }
   if(gen===generation.current)setError(runError(e));
   return false;
  }finally{busy.current=false;setSubmitting(false);}
 }
 async function stop(){
  if(!active||busy.current||!connected||stopping)return;busy.current=true;
  setHealth(h=>h?{...h,watches:h.watches?.filter(watch=>watch.sessionId!==active)}:h);
  try{if(continuing){await transport.stopLoop(active);setLoop(l=>l?{...l,stop:true}:l);}else await transport.cancel(active,health?.activeRunId??undefined);}
  catch(e){setError(e instanceof Error?e.message:txt("No se pudo detener"));}finally{busy.current=false;}
 }
 async function changePolicy(operation:string,mode:PermissionMode){await transport.policy(operation,mode);setTools(await transport.tools());}
 async function decide(id:string,approve:boolean){await transport.decide(id,approve);setTools(await transport.tools());}
 async function changeControls(value:CodeControls){setControls(await transport.setControls(value));}
 const pendingAttachmentRetry=recovery.current.pending;
 const recoverableAttachments=pendingAttachmentRetry&&pendingAttachmentRetry.from===active&&pendingAttachmentRetry.input.attachments?.length?pendingAttachmentRetry.input.attachments:undefined;
 const watching=active?health?.watches?.find(watch=>watch.sessionId===active):undefined;
 return {watching,recoverableAttachments,multipleAttachmentsEnabled:connected&&health?.attachmentsEnabled===true&&health?.multipleAttachmentsEnabled===true,attachmentsEnabled:connected&&health?.attachmentsEnabled===true,chats:rows.map(r=>({id:r.id,title:r.title,selection:{model:r.model,engine:r.engine}})),active,setActive:choose,draft,setDraft,selection:actual,setSelection,chooseModel,current:active||visible?{id:active??visible!.input.sessionId,messages:thread}:undefined,submit,stop,stopping,models,connected,reconnecting,reconnect,state,canSend,checkout,error:connectionError||error||(health?.lease?.present&&!health.activeSession?txt("Computer tiene una ejecución pendiente de recuperación."):"")||(!running?historyError:""),tools,controls,changePolicy,changeControls,decide,approvals,executionBusy:!!health?.activeSession||submitting,submitting,running};
}
