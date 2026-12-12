import { chainEvidence, parseChain, recoverChain, grantChain, allowsChain, type ChainGrant, type CodeChain } from "../adapters/CodeChain";
import { codeScopeKey, prepareHandoff, scopedDrafts, validateReplay } from "../adapters/CodeContinuity";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, apiFetch, captureSession } from "../../../api/client";
import { createCodeTransport, assertCodeRunReceipt, matchesPendingCodeTurn, type CodeSession, type CodeHealth, type CodeLoop, type CodeTools, type CodeControls, type CodeTurn, type CodeRun } from "../adapters/CodeTransport";
import { previewModels, type CodeSelection, type CodeModel, type CodeRunState } from "../components/CodeComposer";
import type { CodeMessageData } from "../components/CodeMessage";
import type { PermissionMode } from "../components/CodePermissions";

const transport=createCodeTransport(<T,>(path:string,body?:unknown)=>apiFetch<T>("/api/code"+path,{realCode:true,method:body===undefined?"GET":"POST",signal:AbortSignal.timeout(path==="/runs"&&body!==undefined&&typeof body==="object"&&body!==null&&"attachments" in body?40000:20000),...(body===undefined?{}:{body})}));
type Page={records:{seq:number;stream:"stdout"|"stderr";data:string}[];next:number;more:boolean};
type Replay={cursor:number;buffer:string;decoder:TextDecoder;text:string;seen:Set<string>;caughtUp:boolean;complete:boolean};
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
 }catch{/* Non-JSON engine output is not assistant text. */}
}
type PendingRun = { input: CodeRun; from: string | null };
type VisibleRun = PendingRun & { existing: Set<string> };
type Consent = { trustedHeadless: boolean; contributorConsent: boolean };

function letBrowserPaint() {
 return new Promise<void>(resolve=>{
  const timeout=window.setTimeout(resolve,80);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   window.clearTimeout(timeout);
   resolve();
  }));
 });
}
type Recovery = { chain?:CodeChain; handoffCheckout?:string; selection?:CodeSelection; active?: string | null; drafts: Record<string,string>; pending?: PendingRun };
const draftKey = (id: string | null) => id ?? ":new";

function readRecovery(key: string): Recovery {
 try {
  const saved=JSON.parse(sessionStorage.getItem(key)??"null");
  if(saved&&typeof saved==="object"&&!Array.isArray(saved)){
   const active=saved.active===null||typeof saved.active==="string"?saved.active:undefined;
   const selection=typeof saved.selection?.model==="string"&&["pi","opencode","openhands"].includes(saved.selection.engine)?saved.selection:undefined;
   const input=saved.pending?.input;
   const validPending=typeof input?.requestId==="string"&&typeof input.sessionId==="string"&&
    typeof input.prompt==="string"&&typeof input.model==="string"&&["pi","opencode","openhands"].includes(input.engine)&&
    (saved.pending.from===null||saved.pending.from===input.sessionId)&&
    (!input.attachments||Array.isArray(input.attachments)&&input.attachments.every((a:unknown)=>typeof (a as {id?:unknown})?.id==="string"));
   return {active,selection,chain:recoverChain(saved.chain)??undefined,handoffCheckout:typeof saved.handoffCheckout==="string"?saved.handoffCheckout:undefined,drafts:scopedDrafts(saved.drafts),pending:validPending?saved.pending:undefined};
  }
 }catch{/* Keep the in-memory draft if browser storage is unavailable. */}
 return {drafts:scopedDrafts(null)};
}
function runError(error:unknown){
 if(error instanceof ApiError){
  if(error.status===401)return "Tu sesión ha caducado. Vuelve a iniciar sesión.";
  switch(error.message){
   case "provider_key_missing":return "El proveedor del modelo no está configurado.";
   case "model_not_allowed":return "El modelo ya no está disponible para esta conversación.";
   case "code_execution_disabled":
   case "code_isolation_pending":
   case "operation_disabled":return "El envío está desactivado en Computer.";
   case "writer_lease_held":return "Computer tiene una ejecución bloqueada. Revisa su estado antes de enviar.";
   case "native_session_unavailable":return "Computer no puede continuar la sesión original del motor.";
   case "code_request_conflict":return "El identificador del turno ya pertenece a otra instrucción.";
  }
  if(error.status>=400&&error.status<500)return error.message;
 }
 return "No se pudo confirmar el envío. El resultado del turno es desconocido.";
}
function isDefiniteRejection(error:unknown){
 return error instanceof ApiError && (
  ([400,401,403,413].includes(error.status)) ||
  ["code_isolation_pending","provider_key_missing","model_not_allowed","code_request_conflict","native_session_unavailable","chat_binding_mismatch","terminal_open"].includes(error.message)
 );
}
export function useCodeLive(enabled:boolean, recoveryScope?: { tenantId: string; actorId: string }){
 const [rows,setRows]=useState<CodeSession[]>([]);
 const [active,setActive]=useState<string|null>(null);
 const [draft,setDraftState]=useState("");
 const recovery=useRef<Recovery>({drafts:scopedDrafts(null)});
 const storageKey=useRef<string|null>(null);
 const persist=useCallback(()=>{
  if(!storageKey.current)return;
  try{sessionStorage.setItem(storageKey.current,JSON.stringify(recovery.current));}
  catch{/* The current tab continues with in-memory recovery. */}
 },[]);
 const [selection,select]=useState<CodeSelection>({model:"qwen/qwen3-coder-next",engine:"openhands"});
 const setSelection=useCallback((value:CodeSelection)=>{
  select(value);
  if(selected.current===null){recovery.current.selection=value;persist();}
 },[persist]);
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
 const [replayReady,setReplayReady]=useState(false);
 const lastTurnId=useRef<string|null>(null);
 const [historyError,setHistoryError]=useState("");
 const [submitting,setSubmitting]=useState(false);
 const [chain,setChain]=useState<CodeChain|null>(null);
 const chainRef=useRef(chain);
 const grantRef=useRef<{grant:ChainGrant;session:ReturnType<typeof captureSession>}|null>(null);
 const [chainAuto,setChainAuto]=useState(false);
 function pauseChain(){grantRef.current=null;setChainAuto(false);}
 useEffect(()=>()=>{grantRef.current=null;},[]);
 const updateChain=(value:CodeChain|null)=>{chainRef.current=value;recovery.current.chain=value??undefined;persist();setChain(value);};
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
  else {delete recovery.current.drafts[key];if(key===":new")delete recovery.current.handoffCheckout;}
  setDraftState(value);
  persist();
 },[persist]);
 const choose=useCallback((id:string|null)=>{
  grantRef.current=null;setChainAuto(false);
  generation.current++;
  selected.current=id;
  recovery.current.active=id;
  if(id===null&&recovery.current.selection)select(recovery.current.selection);
  setActive(id);
  setDraftState(recovery.current.drafts[draftKey(id)]??"");
  setMessages([]);
  setReplayReady(false);lastTurnId.current=null;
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
   if(key===":new")delete recovery.current.handoffCheckout;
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
   if(!v){v={cursor:0,buffer:"",decoder:new TextDecoder(),text:"",seen:new Set(),caughtUp:false,complete:false};replays.current.set(key,v);}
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
  async function poll(){
   if(disposed||polling)return;polling=true;
   const pollSession=captureSession();
   const stillCurrent=()=>!disposed&&pollSession.isCurrent();
   try{
    const [h,l,rs,t,c,cat]=await Promise.all([transport.health(),transport.loop(),transport.chats(),transport.tools(),transport.controls(),transport.catalog()]);
    if(!stillCurrent())return;
    activePoll=!!h.activeSession;
    updateIfChanged(setHealth,h);updateIfChanged(setLoop,l);updateIfChanged(setRows,rs);updateIfChanged(setTools,t);updateIfChanged(setControls,c);updateIfChanged(setModels,cat.models);setCheckout(cat.checkout);
    if(!initialized.current){
     initialized.current=true;
     storageKey.current=codeScopeKey(recoveryScope);
     if(storageKey.current)recovery.current=readRecovery(storageKey.current);
     updateChain(recovery.current.chain??null);
     const saved=recovery.current.active;
     const id=saved===null||rs.some(row=>row.id===saved)?saved:h.activeSession??rs[0]?.id??null;
     choose(id??null);
     const pending=recovery.current.pending;
     if(pending){
      if(pending.from===null&&id===null)setSelection({model:pending.input.model,engine:pending.input.engine});
      setError("Hay un envío pendiente de confirmar.");
     }
    }
    const pending=recovery.current.pending;
    if(pending?.input.requestId && ((h.activeSession===pending.input.sessionId && h.activeRunId===pending.input.requestId) ||
        (rs.some(row=>row.id===pending.input.sessionId) &&
         (await transport.turns(pending.input.sessionId)).some(turn=>matchesPendingCodeTurn(pending.input,turn))))){
     if(!stillCurrent())return;
     acknowledge(pending);
    }
    if(!stillCurrent())return;
    const id=selected.current,gen=generation.current;
    if(!id){setConnected(true);setConnectionError("");return;}
    const [turns,events]=await Promise.all([transport.turns(id),transport.events(id)]);
    if(!stillCurrent()||gen!==generation.current)return;
    const source=rs.find(r=>r.id===id);
    if(!source){
     setMessages([]);setConnected(false);setConnectionError("Conversación no disponible. Vuelve a seleccionar el chat.");
     return;
    }
    validateReplay(source,turns);
    const currentChain=chainRef.current;
    if(currentChain?.sessionId===id&&currentChain.runId&&["waiting","blocked"].includes(currentChain.status)){
     const evidence=chainEvidence(id,currentChain.runId,turns,events,!!h.activeSession||!!h.lease?.present);
     if(evidence!=="waiting"){const status=evidence==="ready"?(currentChain.index===currentChain.prompts.length-1?"done":"ready"):"blocked";if(status!==currentChain.status)updateChain({...currentChain,status});}
    }
    const outcomes=new Map(events.map(event=>[event.eventId,event.kind]));
    const lastTurn=turns.at(-1);
    lastTurnId.current=lastTurn?.id??null;
    const lastFailed=lastTurn && (
     outcomes.get(lastTurn.id+":exit")==="failed" || outcomes.get(lastTurn.id+":bridge_exit")==="failed"
    );
    const lastCancelled=lastTurn&&outcomes.has(lastTurn.id+":bridge_cancelled");
    const lastOutcomeUnknown=h.runReceipts&&lastTurn&&h.activeSession!==id&&
     !outcomes.has(lastTurn.id+":exit")&&!outcomes.has(lastTurn.id+":bridge_exit")&&!lastCancelled;
    const historyError=lastCancelled?"La última ejecución fue cancelada.":lastFailed?"La última ejecución falló en el motor o proveedor."
     :lastOutcomeUnknown?"Se guardó el último turno, pero su resultado no está confirmado.":"";

    const next:CodeMessageData[]=[];
    let complete=true;
    for(const turn of turns){
     if(!stillCurrent()||gen!==generation.current)return;
     next.push({id:turn.id,role:"user",text:turn.text,...(turn.attachments?{attachments:turn.attachments}:{})});
     const v=await replay(turn,gen);
     if(!v.complete&&v.caughtUp&&(outcomes.has(turn.id+":exit")||outcomes.has(turn.id+":bridge_exit")||outcomes.has(turn.id+":bridge_cancelled"))){
      const final=v.buffer+v.decoder.decode();
      if(final.trim())ingest(v,final.trim());
      v.buffer="";
      v.complete=true;
     }
     complete=complete&&v.complete;
     if(v.text)next.push({id:turn.id+"-reply",role:"assistant",text:v.text,live:h.activeSession===id&&turn===lastTurn});
    }
    if(stillCurrent()&&gen===generation.current){
     setVisibleRun(previous=>previous&&previous.input.sessionId===id&&turns.some(turn=>
      previous.input.requestId?turn.id===previous.input.requestId:!previous.existing.has(turn.id)&&turn.text===previous.input.prompt
     )?null:previous);
     setReplayReady(complete);updateIfChanged(setMessages,next);setHistoryError(historyError);setConnected(true);setConnectionError("");}
   } catch (e) {
    if (stillCurrent()) {
     setConnected(false);
     if((e instanceof ApiError && [401,403].includes(e.status))||
        (e instanceof Error && e.message==="CODE_HISTORY_MISMATCH")){
      grantRef.current=null;setChainAuto(false);
      generation.current++;
      replays.current.clear();
      setRows([]);setMessages([]);setTools(null);setVisibleRun(null);setDraftState("");chainRef.current=null;setChain(null);
      initialized.current=false;
     }
     if (e instanceof ApiError && e.status === 401) {
      setConnectionError("Tu sesión ha caducado. Vuelve a iniciar sesión.");
     } else if (e instanceof ApiError && e.status === 403) {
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
 const row=rows.find(r=>r.id===active);
 const actual:CodeSelection=row?{model:row.model,engine:row.engine}:selection;
 const running=!!active&&health?.activeSession===active;
 const continuing=running&&loop?.sessionId===active&&loop.status==="running";
 const stopping=continuing&&loop.stop;
 const approvals=tools?.requests.filter(r=>r.sessionId===active&&r.status==="pending")??[];
 const state:CodeRunState=continuing?"continuing":approvals.length?"approval":running||submitting?"running":health?.lastExit?.sessionId===active&&health.lastExit.code!==0?"error":"idle";
 const checkoutChanged=active===null&&!!recovery.current.handoffCheckout&&recovery.current.handoffCheckout!==checkout;
 const canSend=connected&&!checkoutChanged&&(!active||!!row)&&!!controls?.engineRuns&&!health?.activeSession&&!health?.lease?.present&&!submitting;
 const handoffBlocked=!replayReady||!row||!canSend||!health?.runReceipts||row.checkout!==checkout||approvals.length>0||
  !!recovery.current.pending||!!visibleRun||!!historyError||!messages.length||
  messages.some(m=>m.live)||!!recovery.current.drafts[":new"];
 function startHandoff(){
  if(handoffBlocked||busy.current||active!==selected.current||!row)return false;
  const context=prepareHandoff(messages);
  recovery.current.selection={engine:row.engine,model:row.model};
  recovery.current.handoffCheckout=row.checkout;
  recovery.current.drafts[":new"]=context;
  choose(null);
  return true;
 }
 const visible=visibleRun&&(active===visibleRun.from||active===visibleRun.input.sessionId)?visibleRun:null;
 const thread=visible&&!messages.some(message=>message.id===visible.input.requestId)
  ? [...messages,{id:visible.input.requestId??"optimistic-turn",role:"user" as const,text:visible.input.prompt,...(visible.input.attachments?{attachments:visible.input.attachments}:{})}]
  : messages;
 const consentTarget=recovery.current.pending?.input;
 const needsOpenHands=(consentTarget?.engine??actual.engine)==="openhands";
 const needsContributor=(consentTarget?.provider??models.find(model=>model.id===actual.model)?.provider)==="muse";
 async function submit(auto:boolean,consent:Consent,attachment?:{id:string}|readonly {id:string}[]){
  const refs=attachment?(Array.isArray(attachment)?attachment:[attachment as {id:string}]):[];
  if(refs.length>5||(refs.length>1&&health?.multipleAttachmentsEnabled!==true)){setError("La selección múltiple aún no está habilitada.");return false;}
  if(busy.current||grantRef.current||!canSend||(!draft.trim()&&!refs.length))return false;
  if(refs.length&&(!health?.runReceipts||auto)){setError("Los adjuntos requieren una ejecución individual con recibo.");return false;}
  const prompt=draft.trim()||(refs.length?"Revisa los archivos adjuntos.":"");
  const pending=recovery.current.pending;
  if(pending?.input.afterRunId){setError("Hay un paso de cadena sin confirmar. Reconcilia su recibo antes de enviar otra instrucción.");return false;}
  if(pending && (pending.from!==active || pending.input.prompt!==prompt || pending.input.engine!==actual.engine || pending.input.model!==actual.model || pending.input.loop!==auto || JSON.stringify(pending.input.attachments??[])!==JSON.stringify(refs.map(ref=>({id:ref.id}))))){
   setError("Hay un envío sin confirmar. Vuelve a su conversación y reintenta la misma instrucción.");
   return;
  }
  const model=models.find(m=>m.id===actual.model);
  if(!model?.configured||!model.engines.includes(actual.engine)||
     (pending&&(!health?.runReceipts||pending.input.provider!==model.provider||pending.input.checkout!==(row?.checkout??checkout)))){
   setError("El modelo elegido no está disponible.");
   return;
  }
  // Rebuild a retry from the reviewed fields. Browser storage cannot supply
  // new bridge options, an old consent or an implicit sprint.
  const input:CodeRun={
   ...(health?.runReceipts?{requestId:pending?.input.requestId??crypto.randomUUID()}:{}),
   sessionId:active??pending?.input.sessionId??crypto.randomUUID(),checkout:row?.checkout??checkout,engine:actual.engine,
   provider:model?.provider??"openrouter",model:actual.model,prompt,loop:auto,...consent,...(refs.length?{attachments:refs.map(ref=>({id:ref.id}))}:{})
  };
  if(input.engine==="openhands"&&!consent.trustedHeadless){setError("Confirma el uso de OpenHands en modo autónomo.");return;}
  if(input.provider==="muse"&&!consent.contributorConsent){setError("Confirma el consentimiento Contributor.");return;}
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
   if(gen!==generation.current||selected.current!==active){
    if(!pending&&recovery.current.pending===attempt){delete recovery.current.pending;persist();}
    setVisibleRun(null);
    return false;
   }
   const result=await transport.run(input);
   dispatchSession.assertCurrent();
   assertCodeRunReceipt(input,result);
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
   if(recovery.current.pending===attempt && isDefiniteRejection(e) && !pending){
    delete recovery.current.pending;
    persist();
   }
   if(gen===generation.current)setError(runError(e));
   return false;
  }finally{busy.current=false;setSubmitting(false);}
 }
 function prepareChain(text:string){
  if(!active||!row||!lastTurnId.current||!canSend||!health?.runReceipts||busy.current||recovery.current.pending||draft.trim()||historyError||!replayReady||chainRef.current&& !["done","blocked"].includes(chainRef.current.status))return false;
  try{const prompts=parseChain(text);updateChain({prompts,sessionId:active,checkout:row.checkout,model:row.model,engine:row.engine,index:0,runId:null,predecessor:lastTurnId.current,status:"paused"});return true;}
  catch{setError("Introduce entre 2 y 8 instrucciones separadas por una línea ---");return false;}
 }
 async function nextChain(consent:Consent,authorization?:NonNullable<typeof grantRef.current>){
  const chain=chainRef.current;
  if((grantRef.current&&!authorization)||!chain||!active||chain.sessionId!==active||selected.current!==active||!row||row.checkout!==chain.checkout||row.model!==chain.model||row.engine!==chain.engine||!canSend||!health?.runReceipts||busy.current||recovery.current.pending||draft.trim()||!["paused","ready"].includes(chain.status))return false;
  if(chain.engine==="openhands"&&!consent.trustedHeadless||row.provider==="muse"&&!consent.contributorConsent)return false;
  const session=captureSession(),gen=generation.current;
  const index=chain.runId?chain.index+1:chain.index;
  if(index>=chain.prompts.length)return false;
  busy.current=true;setSubmitting(true);setError("");
  try{
   const [turns,events,h,currentTools,currentControls]=await Promise.all([transport.turns(active),transport.events(active),transport.health(),transport.tools(),transport.controls()]);
   session.assertCurrent();
   if(gen!==generation.current||chainRef.current!==chain||h.activeSession||h.lease?.present||!h.runReceipts||!currentControls.engineRuns||currentTools.requests.some(request=>request.sessionId===active&&request.status==="pending")||recovery.current.drafts[draftKey(active)]?.trim())return false;
   validateReplay(row,turns);
   const predecessor=chain.runId??chain.predecessor;
   if(!predecessor||chainEvidence(active,predecessor,turns,events,false)!=="ready"){updateChain({...chain,status:"blocked"});return false;}
   if(authorization){const scope=codeScopeKey(recoveryScope);if(grantRef.current!==authorization||!authorization.session.isCurrent()||!scope||!allowsChain(authorization.grant,chain,scope,row.provider,Date.now()))return false;}
   const input:CodeRun={requestId:crypto.randomUUID(),afterRunId:predecessor,sessionId:active,checkout:row.checkout,engine:row.engine,provider:row.provider,model:row.model,prompt:chain.prompts[index]!,loop:false,...consent};
   const attempt={input,from:active};
   recovery.current.pending=attempt;
   updateChain({...chain,index,runId:input.requestId!,status:"waiting"});
   session.assertCurrent();
   const result=await transport.run(input);
   session.assertCurrent();assertCodeRunReceipt(input,result);
   acknowledge(attempt);
   if(!result.replayed)setHealth(previous=>previous?{...previous,activeSession:active,activeRunId:result.runId}:previous);
   void retryConnection.current?.();return true;
  }catch(e){if(session.isCurrent()&&gen===generation.current){setError(runError(e));const current=chainRef.current;if(current)updateChain({...current,status:"blocked"});}return false;}
  finally{busy.current=false;setSubmitting(false);}
 }
 function clearChain(){pauseChain();if(!busy.current&&chainRef.current?.status!=="waiting"&&!recovery.current.pending?.input.afterRunId)updateChain(null);}
 function resumeChain(){
  const current=chainRef.current,scope=codeScopeKey(recoveryScope);
  if(!current||!scope||!row||current.sessionId!==active||!canSend||busy.current||recovery.current.pending||draft.trim()||!["paused","ready"].includes(current.status))return false;
  const session=captureSession();
  if(!session.isCurrent())return false;
  grantRef.current={grant:grantChain(current,scope,row.provider,Date.now()),session};
  setChainAuto(true);return true;
 }
 useEffect(()=>{
  if(!chainAuto)return;
  const authorized=grantRef.current,scope=codeScopeKey(recoveryScope);
  if(!authorized||!authorized.session.isCurrent()||!chain||!row||!scope||chain.sessionId!==active||!connected||draft.trim()||["blocked","done"].includes(chain.status)||Date.now()>=authorized.grant.expiresAt){pauseChain();return;}
  if(!canSend||busy.current||recovery.current.pending||chain.status==="waiting")return;
  if(!allowsChain(authorized.grant,chain,scope,row.provider,Date.now())){pauseChain();return;}
  void nextChain({trustedHeadless:chain.engine==="openhands",contributorConsent:row.provider==="muse"},authorized).then(ok=>{if(!ok&&grantRef.current===authorized)pauseChain();});
 },[chainAuto,chain,active,row,connected,canSend,draft,recoveryScope]);
 const chainUnconfirmed=!!recovery.current.pending?.input.afterRunId;
 async function planDraft():Promise<string|undefined>{
  const model=models.find(m=>m.id===actual.model);
  if(!connected||busy.current||grantRef.current||!draft.trim()||!model?.configured||model.provider!=="openrouter"||!model.engines.includes(actual.engine))return;
  const session=captureSession(),gen=generation.current;
  busy.current=true;setSubmitting(true);setError("");
  try{
   session.assertCurrent();
   const result=await transport.plan({model:actual.model,engine:actual.engine,prompt:draft.trim()});
   if(!session.isCurrent()||gen!==generation.current)return;
   if(typeof result.text!=="string"||!result.text.trim()||result.text.length>32000)throw Error("INVALID_PLAN");
   return result.text;
  }catch(e){if(session.isCurrent()&&gen===generation.current)setError(runError(e));}
  finally{busy.current=false;setSubmitting(false);}
 }
 async function stop(){
  pauseChain();
  if(!active||!running||busy.current||!connected||stopping)return;
  const session=captureSession(),gen=generation.current,runId=health?.activeRunId??undefined;
  busy.current=true;
  try{
   session.assertCurrent();
   if(continuing){await transport.stopLoop(active);if(session.isCurrent()&&gen===generation.current)setLoop(l=>l?.sessionId===active?{...l,stop:true}:l);}
   else await transport.cancel(active,runId);
  }catch(e){if(session.isCurrent()&&gen===generation.current)setError(e instanceof Error?e.message:"No se pudo detener");}
  finally{busy.current=false;}
 }
 // Keep mutations and follow-up reads bound to the same authenticated session.
 async function refreshToolsAfter(action:()=>Promise<unknown>){
  const session=captureSession(),gen=generation.current;
  session.assertCurrent();
  await action();
  session.assertCurrent();
  if(gen!==generation.current)return;
  const next=await transport.tools();
  session.assertCurrent();
  if(gen===generation.current)setTools(next);
 }
 async function changePolicy(operation:string,mode:PermissionMode){pauseChain();await refreshToolsAfter(()=>transport.policy(operation,mode));}
 async function decide(id:string,approve:boolean){
  if(!active||!approvals.some(request=>request.id===id))throw Error("CODE_APPROVAL_SCOPE_MISMATCH");
  await refreshToolsAfter(()=>transport.decide(id,approve));
 }
 async function changeControls(value:CodeControls){
  pauseChain();
  const session=captureSession(),gen=generation.current;
  session.assertCurrent();
  const next=await transport.setControls(value);
  session.assertCurrent();
  if(gen===generation.current)setControls(next);
 }
 const pendingAttachmentRetry=recovery.current.pending;
 const recoverableAttachments=pendingAttachmentRetry&&pendingAttachmentRetry.from===active&&pendingAttachmentRetry.input.attachments?.length?pendingAttachmentRetry.input.attachments:undefined;
 return {chain,chainAuto,pauseChain,resumeChain,chainUnconfirmed,prepareChain,nextChain,clearChain,planDraft,startHandoff,handoffBlocked,hasNewDraft:!!recovery.current.drafts[":new"],recoverableAttachments,multipleAttachmentsEnabled:connected&&health?.attachmentsEnabled===true&&health?.multipleAttachmentsEnabled===true,attachmentsEnabled:connected&&health?.attachmentsEnabled===true,chats:rows.map(r=>({id:r.id,title:r.title,selection:{model:r.model,engine:r.engine}})),active,setActive:choose,draft,setDraft,selection:actual,setSelection,current:active||visible?{id:active??visible!.input.sessionId,messages:thread}:undefined,submit,stop,stopping,models,connected,reconnecting,reconnect,state,canSend,checkout,error:connectionError||error||(checkoutChanged?"El repositorio ha cambiado. Vacía el borrador para iniciar otro contexto.":"")||(health?.lease?.present&&!health.activeSession?"Computer tiene una ejecución pendiente de recuperación.":"")||(!running?historyError:""),tools,controls,changePolicy,changeControls,decide,approvals,executionBusy:!!health?.activeSession||submitting,submitting,running,needsOpenHands,needsContributor};
}
