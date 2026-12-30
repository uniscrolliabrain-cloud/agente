import type { CodeEngine, CodeModel } from "../components/CodeComposer";
import type { CodeApproval, CodeMessageData } from "../components/CodeMessage";
import type { PermissionMode, PermissionPolicy } from "../components/CodePermissions";

export interface CodeSession {id:string;title:string;updatedAt:string;engine:CodeEngine;checkout:string;provider:"openrouter";model:string}
export interface CodeTurn {attachments?:CodeHistoryAttachment[];id:string;sessionId:string;text:string;createdAt:string;engine:CodeEngine;checkout:string;provider:"openrouter";model:string}
export interface CodeAttachmentRef {id:string}
export interface CodeHistoryAttachment extends CodeAttachmentRef {metadata?:{name:string;mimeType:string;size:number}}
export interface CodeRun {attachments?:CodeAttachmentRef[];requestId?:string;sessionId:string;checkout:string;engine:CodeEngine;provider:"openrouter";model:string;prompt:string;loop:boolean;terminalId?:string;videoId?:string;estudioId?:string}
export interface CodeWatch {sessionId:string;terminalId:string;name:string;since:string}
export interface CodeHealth {ok:boolean;watches?:CodeWatch[];runReceipts?:boolean;attachmentsEnabled?:boolean;multipleAttachmentsEnabled?:boolean;activeSession:string|null;activeRunId?:string|null;lease?:{present:boolean;alive:boolean};lastExit:{sessionId:string;runId?:string;code:number|null;signal:string|null}|null}
export interface CodeEvent {eventId:string;kind:string}
export interface CodeLoop {sessionId:string;turn:number;status:string;stop:boolean}
export interface CodeTools {policy:PermissionPolicy;operations:string[];requests:CodeApproval[]}
export interface CodeControls {engineRuns:boolean;terminal:boolean;sprints:boolean}
export interface NativeBinding {sessionId:string;engine:CodeEngine;checkout:string;nativeId:string;updatedAt:string}
// Inject an authenticated same-origin application transport only after the server route is certified.
// No URL, browser credential, localhost or direct Computer connection is assumed.
export type CodeRequest=<T>(path:string,body?:unknown)=>Promise<T>;
const sessionPath=(id:string)=>"/sessions/"+encodeURIComponent(id);
export function createCodeTransport(request:CodeRequest){
 return {
  health:()=>request<CodeHealth>("/health"),
  catalog:()=>request<{models:CodeModel[];checkout:string}>("/model-catalog"),
  openModels:()=>request<{models:CodeModel[]}>("/open-models"),
  chats:()=>request<CodeSession[]>("/chats"),
  turns:(id:string)=>request<CodeTurn[]>(sessionPath(id)+"/messages"),
  native:(id:string)=>request<{native:NativeBinding|null}>(sessionPath(id)+"/native"),
  events:(id:string)=>request<CodeEvent[]>(sessionPath(id)+"/events"),
  output:(id:string,run:string)=>request<unknown>(sessionPath(id)+"/output/"+encodeURIComponent(run)),
  notices:(id:string)=>request<unknown>(sessionPath(id)+"/notices"),
  tools:()=>request<CodeTools>("/tools"),
  policy:(operation:string,mode:PermissionMode)=>request<PermissionPolicy>("/tools/policy",{operation,mode}),
  decide:(id:string,approve:boolean)=>request<CodeApproval>("/tools/decision",{id,approve}),
  controls:()=>request<CodeControls>("/controls"),
  setControls:(controls:CodeControls)=>request<CodeControls>("/controls",controls),
  loop:()=>request<CodeLoop|null>("/loop"),
  run:(input:CodeRun)=>request<{accepted:boolean;sessionId:string;runId?:string;replayed?:boolean}>("/runs",input),
  // Entre dos consultas puede empezar un turno automatico (aviso del terminal): Parar para el que haya.
  cancel:(id:string,runId?:string)=>request<unknown>(sessionPath(id)+"/cancel",runId?{runId}:{}).catch(error=>{
   if(!runId||!(error instanceof Error)||error.message!=="code_run_changed")throw error;
   return request<unknown>(sessionPath(id)+"/cancel",{});
  }),
  stopLoop:(id:string)=>request<unknown>(sessionPath(id)+"/loop/stop",{})
 };
}
export type CodeTransport=ReturnType<typeof createCodeTransport>;
// The history endpoint stores user turns, not complete assistant transcripts.
// Assistant messages require the journal/output decoder; do not fabricate them.
export function userTurnsToMessages(turns:readonly CodeTurn[]):CodeMessageData[]{
 return turns.map(t=>({id:t.id,role:"user",text:t.text,...(t.attachments?{attachments:t.attachments}:{})}));
}
