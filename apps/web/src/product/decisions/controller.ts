import {refKey,sameScope,type Scope,type Outcome,type IntentPort} from "../base/contracts";
import {prepareDecision,type Decision,type DecisionChoice,type DecisionInput} from "./model";
export type DecisionResult=Outcome|{state:"busy"|"stale"|"invalid"};
/** One instance per captured scope; unresolved decisions remain blocked.
 * Durable reconciliation belongs to the future adapter, not this controller. */
export function createDecisionController(port:IntentPort<DecisionInput>,currentScope:()=>Scope|null,clock:()=>number=Date.now){
 const initial=currentScope(),blocked=new Set<string>();
 const valid=(scope:Scope)=>{const current=currentScope();return !!initial&&!!current&&sameScope(initial,scope)&&sameScope(current,scope);};
 async function decide(scope:Scope,d:Decision,choice:DecisionChoice,intentId:string):Promise<DecisionResult>{
  if(!valid(scope))return {state:"stale"};
  const key=refKey(d.ref);
  if(blocked.has(key))return {state:"busy"};
  const intent=prepareDecision(d,choice,intentId,clock());
  if(!intent)return {state:"invalid"};
  blocked.add(key);
  try{
   const result=await port(intent);
   if(!valid(scope))return {state:"stale"};
   if(result.state==="confirmed"&&refKey(result.ref)!==key)return {state:"uncertain"};
   if(result.state==="rejected"||result.state==="unavailable")blocked.delete(key);
   return result;
  }catch{return valid(scope)?{state:"uncertain"}:{state:"stale"};}
 }
 return {decide};
}
