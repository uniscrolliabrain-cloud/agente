// Local presentation state only. It never grants authority or constitutes a host binding.
export type Layout="text-led"|"media-split"|"editorial";
export interface Preferences {templateId:string|null;profileId:string|null;layout:Layout|null}
export const emptyPreferences:Preferences={templateId:null,profileId:null,layout:null};
export function toggleTemplate(state:Preferences,id:string):Preferences {
 return {...state,templateId:state.templateId===id?null:id,layout:null};
}
export function toggleProfile(state:Preferences,id:string):Preferences {
 return {...state,profileId:state.profileId===id?null:id};
}
export function toggleLayout(state:Preferences,layout:Layout,allowed:readonly string[],hasAuthorizedImage:boolean):Preferences {
 if(!state.templateId||!allowed.includes(layout)||layout==="media-split"&&!hasAuthorizedImage)return state;
 return {...state,layout:state.layout===layout?null:layout};
}
export function safePublicUrl(value:string):string|null {
 // Syntax screening only. No DNS resolution, fetch, capture or SSRF authorization.
 if(value.length>2048||value!==value.trim()||/[\u0000-\u0020\u007f\\]/.test(value))return null;
 try{const u=new URL(value);if(!["http:","https:"].includes(u.protocol)||!u.hostname||u.username||u.password||u.hash)return null;
 return u.href;}catch{return null;}
}
