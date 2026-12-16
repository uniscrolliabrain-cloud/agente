/** Only personal presentation preferences, never authoritative company records. */
export type PreferenceOwner={tenantId:string;actorId:string};
export type NavigationPreferences={favorites:string[];recents:string[]};
export function preferenceKey(owner:PreferenceOwner):string|null{
 if(!owner.tenantId.trim()||!owner.actorId.trim())return null;
 return "agntia:navigation:v1:"+JSON.stringify([owner.tenantId,owner.actorId]);
}
export function cleanPreferences(raw:unknown,available:ReadonlySet<string>):NavigationPreferences{
 const value=raw&&typeof raw==="object"?raw as Partial<NavigationPreferences>:{};
 const clean=(ids:unknown,limit:number)=>Array.isArray(ids)?[...new Set(ids.filter((id):id is string=>typeof id==="string"&&available.has(id)))].slice(0,limit):[];
 return {favorites:clean(value.favorites,50),recents:clean(value.recents,20)};
}
export function visit(p:NavigationPreferences,id:string,available:ReadonlySet<string>):NavigationPreferences{
 return available.has(id)?cleanPreferences({...p,recents:[id,...p.recents]},available):cleanPreferences(p,available);
}
export function toggleFavorite(p:NavigationPreferences,id:string,available:ReadonlySet<string>):NavigationPreferences{
 const current=cleanPreferences(p,available);
 if(!available.has(id))return current;
 return cleanPreferences({...current,favorites:current.favorites.includes(id)?current.favorites.filter(x=>x!==id):[...current.favorites,id]},available);
}
export function readPreferences(storage:Pick<Storage,"getItem">,owner:PreferenceOwner,available:ReadonlySet<string>):NavigationPreferences{
 try{const key=preferenceKey(owner);return cleanPreferences(key?JSON.parse(storage.getItem(key)??"null"):null,available);}catch{return cleanPreferences(null,available);}
}
export function writePreferences(storage:Pick<Storage,"setItem">,owner:PreferenceOwner,p:NavigationPreferences,available:ReadonlySet<string>):boolean{
 try{const key=preferenceKey(owner);if(!key)return false;storage.setItem(key,JSON.stringify(cleanPreferences(p,available)));return true;}catch{return false;}
}
