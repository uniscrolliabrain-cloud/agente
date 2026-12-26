import { useState } from "react";
import type { CodeSelection } from "../components/CodeComposer";
import type { CodeMessageData } from "../components/CodeMessage";
import type { CodeTargetDraft } from "../components/CodeRepositoryStudio";
export type PreviewConversation={id:string;title:string;messages:CodeMessageData[];selection:CodeSelection;target:CodeTargetDraft|null;updatedAt:string};
const initialSelection:CodeSelection={model:"qwen/qwen3-coder-next",engine:"openhands"};
export function useCodePreview(){
 const [chats,setChats]=useState<PreviewConversation[]>([]);
 const [active,setActive]=useState<string|null>(null);
 const [drafts,setDrafts]=useState<Record<string,string>>({});
 const [selection,setSelection]=useState<CodeSelection>(initialSelection);
 const key=active??"new";
 const draft=drafts[key]??"";
 const current=chats.find(c=>c.id===active);
 function setDraft(value:string){setDrafts(prev=>({...prev,[key]:value}));}
 function submit(target:CodeTargetDraft|null=null){
  const value=draft.trim();if(!value)return;
  const message:CodeMessageData={id:crypto.randomUUID(),role:"user",text:value};
  const updatedAt=new Date().toISOString();
  if(current)setChats(prev=>prev.map(c=>c.id===current.id?{...c,messages:[...c.messages,message],updatedAt}:c));
  else {const id=crypto.randomUUID();setChats(prev=>[{id,title:value.slice(0,55),messages:[message],selection,target:target?{...target}:null,updatedAt},...prev]);setActive(id);}
  setDraft("");
 }
 return {chats,active,setActive,draft,setDraft,selection,setSelection,current,submit,drafts};
}
