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
 if(turns.at(-1)?.id!==runId||turns.at(-1)?.sessionId!==sessionId)return "blocked";
 const event=(suffix:string,kind?:string)=>events.some(e=>e.eventId===runId+suffix&&(!kind||e.kind===kind));
 if(event(":bridge_cancelled")||event(":exit","failed")||event(":bridge_exit","failed"))return "blocked";
 return event(":chain_ready","progress")&&event(":bridge_exit","progress")?"ready":"blocked";
}
