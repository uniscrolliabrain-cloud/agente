import {sameScope,type Scope,type Read,type ReadPort} from "./contracts";
/** Latest-read controller. A session change invalidates prior responses.
 * Consumers must also clear rendered state on scope change. */
export function createReadController<Q,T>(port:ReadPort<Q,T>,currentScope:()=>Scope|null) {
 let active:AbortController|undefined;
 let generation=0;
 function cancel(){generation++;active?.abort();active=undefined;}
 async function read(scope:Scope,query:Q):Promise<Read<T>|null>{
  cancel();
  const current=currentScope();
  if(!current||!sameScope(scope,current))return null;
  const controller=new AbortController();
  active=controller;
  const version=generation;
  const valid=()=>{const now=currentScope();return !controller.signal.aborted&&version===generation&&now!==null&&sameScope(scope,now);};
  try {
   const result=await port(query,controller.signal);
   return valid()?result:null;
  } catch {
   return valid()?{state:"failed"}:null;
  } finally {if(active===controller)active=undefined;}
 }
 return {read,cancel};
}
