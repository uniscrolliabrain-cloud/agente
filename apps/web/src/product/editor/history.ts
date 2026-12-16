/** Immutable draft history; caller owns scope, persistence and save acknowledgement. */
export type History<T>={past:readonly T[];present:T;future:readonly T[]};
export function createHistory<T>(present:T):History<T>{return {past:[],present,future:[]};}
export function commit<T>(h:History<T>,present:T,equal:(a:T,b:T)=>boolean):History<T>{
 if(equal(h.present,present))return h;
 return {past:[...h.past.slice(-79),h.present],present,future:[]};
}
export function undo<T>(h:History<T>):History<T>{
 if(!h.past.length)return h;
 return {past:h.past.slice(0,-1),present:h.past[h.past.length-1]!,future:[h.present,...h.future]};
}
export function redo<T>(h:History<T>):History<T>{
 if(!h.future.length)return h;
 return {past:[...h.past.slice(-79),h.present],present:h.future[0]!,future:h.future.slice(1)};
}
