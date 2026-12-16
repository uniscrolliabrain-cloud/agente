import {refKey,sameScope,type Scope,type Outcome,type IntentPort} from "../base/contracts";
import {prepareMove,type WorkItem,type Stage,type MoveInput} from "./model";
export type MoveResult=Outcome|{state:"localRejected"|"busy"|"stale"};
/** UI guard, not authorization. Keeps uncertain intent until caller reconciles it.
 * Own one instance per mounted scope and discard on unmount. */
export function createMoveController(port:IntentPort<MoveInput>,currentScope:()=>Scope|null){
 const pending=new Map<string,string>();
 const uncertain=new Set<string>();
 const activeScope=currentScope();
 const valid=(scope:Scope)=>{const current=currentScope();return !!activeScope&&!!current&&sameScope(activeScope,scope)&&sameScope(current,scope);};
 async function move(scope:Scope,item:WorkItem,destination:Stage,intentId:string):Promise<MoveResult>{
  if(!valid(scope))return {state:"stale"};
  const key=refKey(item.ref);
  if(pending.has(key)||uncertain.has(key))return {state:"busy"};
  const p=prepareMove(item,destination,intentId);
  if(!p.ok)return {state:"localRejected"};
  pending.set(key,intentId);
  try{
   const result=await port(p.intent);
   if(!valid(scope))return {state:"stale"};
   if(result.state==="uncertain"||result.state==="admitted"||result.state==="requiresDecision")uncertain.add(key);
   if(result.state==="confirmed"&&refKey(result.ref)!==key){uncertain.add(key);return {state:"uncertain"};}
   return result;
  }catch{
   if(!valid(scope))return {state:"stale"};
   uncertain.add(key);return {state:"uncertain"};
  }finally{pending.delete(key);}
 }
 return {move};
}
