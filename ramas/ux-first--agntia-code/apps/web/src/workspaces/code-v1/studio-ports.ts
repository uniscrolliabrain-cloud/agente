// Proposed presentation-side boundary. Not a server API or authority contract.
import type { CodeTargetDraft } from "./studio-context";
import type { CampaignDraft, MacroturnDraft, StudioCampaign, CampaignState } from "./components/CodeCampaignStudio";
import type { CodeModel, CodeSelection } from "./components/CodeComposer";
import type { CodePolicyDraft } from "./components/CodePolicyStudio";
import type { PreviewConversation } from "./hooks/useCodePreview";
import type { DraftFile } from "./components/CodeEditorStudio";
import type { ExecutionDraft, ExecutionReceipt } from "./components/CodeExecutionStudio";

export type ReadResult<T> = {status:"ready";data:T} | {status:"unavailable"|"denied"|"stale"|"error";message:string};
export type WriteResult<T> = {status:"confirmed";receipt:T} | {status:"denied"|"conflict"|"unknown"|"unavailable";message:string};
// A display selection is never sufficient authorization. A verified target is returned by a trusted adapter.
export interface VerifiedTarget { target:CodeTargetDraft; repositoryId:string; observedAt:string }
export interface RequestIdentity { requestId:string }
export interface RepositoryPort {
 list(query:string,signal:AbortSignal):Promise<ReadResult<readonly {id:string;name:string}[]>>;
 branches(repositoryId:string,signal:AbortSignal):Promise<ReadResult<readonly {name:string;head:string}[]>>;
 verify(target:CodeTargetDraft,signal:AbortSignal):Promise<ReadResult<VerifiedTarget>>;
}
export interface CampaignPort {
 list(signal:AbortSignal):Promise<ReadResult<readonly StudioCampaign[]>>;
 create(input:CampaignDraft & {projectId:string;target:VerifiedTarget},request:RequestIdentity):Promise<WriteResult<{id:string;version:number}>>;
 transition(id:string,version:number,state:CampaignState,request:RequestIdentity):Promise<WriteResult<{id:string;version:number;state:CampaignState}>>;
 plan(id:string,turn:MacroturnDraft,request:RequestIdentity):Promise<WriteResult<{id:string;version:number}>>;
}
export interface ConversationPort {
 list(signal:AbortSignal):Promise<ReadResult<readonly PreviewConversation[]>>;
 send(input:{threadId:string|null;text:string;target:VerifiedTarget|null;selection:CodeSelection},request:RequestIdentity):Promise<WriteResult<{threadId:string;inputEventId:string;runId:string}>>;
}
export interface PolicyPort {
 models(signal:AbortSignal):Promise<ReadResult<readonly CodeModel[]>>;
 effective(signal:AbortSignal):Promise<ReadResult<{version:string;policy:CodePolicyDraft}>>;
 propose(draft:CodePolicyDraft,expectedVersion:string,request:RequestIdentity):Promise<WriteResult<{proposalId:string}>>;
}
export interface EditorPort {
 files(target:VerifiedTarget,signal:AbortSignal):Promise<ReadResult<readonly {path:string}[]>>;
 read(target:VerifiedTarget,path:string,signal:AbortSignal):Promise<ReadResult<{path:string;content:string;revision:string}>>;
 // Request a governed change, not a direct filesystem write.
 propose(target:VerifiedTarget,files:readonly DraftFile[],request:RequestIdentity):Promise<WriteResult<{taskId:string}>>;
}
export interface ExecutionPort {
 submit(target:VerifiedTarget,draft:ExecutionDraft,request:RequestIdentity):Promise<WriteResult<{taskId:string}>>;
 receipt(taskId:string,signal:AbortSignal):Promise<ReadResult<ExecutionReceipt>>;
 cancel(taskId:string,request:RequestIdentity):Promise<WriteResult<{taskId:string}>>;
}
export interface ReviewPort {
 propose(target:VerifiedTarget,input:{files:readonly DraftFile[];message:string;prTitle:string;prBody:string;baseBranch:string},request:RequestIdentity):Promise<WriteResult<{taskId:string}>>;
 result(taskId:string,signal:AbortSignal):Promise<ReadResult<{commitSha?:string;pullRequestUrl?:string;status:"pending"|"confirmed"|"failed"|"unknown"}>>;
}
// Optional adapters: disconnected is a first-class state, never fake success.
export interface CodeStudioPorts {
 repositories?:RepositoryPort; campaigns?:CampaignPort; conversations?:ConversationPort;
 policy?:PolicyPort; editor?:EditorPort; execution?:ExecutionPort; review?:ReviewPort;
}
