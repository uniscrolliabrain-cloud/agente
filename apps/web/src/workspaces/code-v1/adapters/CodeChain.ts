// Client-side orchestration only. The existing bridge validates afterRunId.
export type ChainEvent={eventId:string;kind:string};
export type ChainTurn={id:string;sessionId:string};
export function parseChain(text:string):string[]{
 const prompts=text.split(/\r?\n---\r?\n/).map(x=>x.trim());
 if(prompts.length<2||prompts.length>8||prompts.some(x=>!x||x.length>32000))throw Error("CHAIN_INVALID_PROMPTS");
 return prompts;
}
export function chainEvidence(sessionId:string,runId:string,turns:readonly ChainTurn[],events:readonly ChainEvent[],active:boolean):"waiting"|"ready"|"blocked"{
 if(active)return "waiting";
 if(turns.filter(t=>t.id===runId).length!==1)return "blocked";
 if(turns.at(-1)?.id!==runId||turns.at(-1)?.sessionId!==sessionId)return "blocked";
 const event=(suffix:string,kind?:string)=>events.some(e=>e.eventId===runId+suffix&&(!kind||e.kind===kind));
 if(event(":bridge_cancelled")||event(":exit","failed")||event(":bridge_exit","failed"))return "blocked";
 const exact=(suffix:string)=>{const matches=events.filter(e=>e.eventId===runId+suffix);return matches.length===1&&matches[0]?.kind==="progress";};
 return exact(":chain_ready")&&exact(":bridge_exit")?"ready":"blocked";
}

export type CodeChain={prompts:string[];sessionId:string;checkout:string;model:string;engine:"pi"|"opencode"|"openhands";index:number;runId:string|null;predecessor:string;status:"paused"|"waiting"|"ready"|"blocked"|"done"};
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x);
export function recoverChain(raw:unknown):CodeChain|null{
 if(!raw||typeof raw!=="object")return null;
 const x=raw as Partial<CodeChain>;
 if(!Array.isArray(x.prompts)||x.prompts.length<2||x.prompts.length>8||x.prompts.some(p=>typeof p!=="string"||!p.trim()||p.length>32000)||
 typeof x.sessionId!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(x.sessionId)||typeof x.checkout!=="string"||!x.checkout||
 typeof x.model!=="string"||!x.model||!["pi","opencode","openhands"].includes(x.engine??"")||
 !Number.isInteger(x.index)||x.index!<0||x.index!>=x.prompts.length||!uuid(x.predecessor)||
 !(x.runId===null||uuid(x.runId))||!["paused","waiting","ready","blocked","done"].includes(x.status??""))return null;
 if(x.runId===null&&(x.index!==0||x.status!=="paused"&&x.status!=="blocked"))return null;
 // Restore only data. Never restore consent or automatically dispatch.
 return {prompts:[...x.prompts],sessionId:x.sessionId,checkout:x.checkout,model:x.model,engine:x.engine!,index:x.index!,runId:x.runId,predecessor:x.predecessor,status:x.status!};
}

// In-memory authorization only; reload, scope switch or pause requires fresh consent.
export type ChainGrant={binding:string;expiresAt:number};
export function chainBinding(chain:CodeChain,scope:string,provider:string):string{
 return JSON.stringify([scope,provider,chain.sessionId,chain.checkout,chain.engine,chain.model,chain.predecessor,chain.prompts]);
}
export function grantChain(chain:CodeChain,scope:string,provider:string,now:number):ChainGrant{
 if(!scope||!["paused","ready"].includes(chain.status))throw Error("CHAIN_GRANT_INVALID");
 return {binding:chainBinding(chain,scope,provider),expiresAt:now+60*60*1000};
}
export function allowsChain(grant:ChainGrant|null,chain:CodeChain,scope:string,provider:string,now:number):boolean{
 return !!grant&&!!scope&&now<grant.expiresAt&&grant.binding===chainBinding(chain,scope,provider)&&["paused","ready"].includes(chain.status);
}
