import { useState } from "react";
import type { CodeSelection } from "../components/CodeComposer";
import type { CodeMessageData } from "../components/CodeMessage";
export type PreviewConversation={id:string;title:string;messages:CodeMessageData[];selection:CodeSelection};
export function useCodePreview(){
 const [chats,setChats]=useState<PreviewConversation[]>([]);
 const [active,setActive]=useState<string|null>(null);
 const [draft,setDraft]=useState("");
 const [selection,setSelection]=useState<CodeSelection>({model:"qwen/qwen3-coder-next",engine:"openhands"});
 const current=chats.find(c=>c.id===active);
 function submit(){
  const value=draft.trim();if(!value)return;
  const message:CodeMessageData={id:crypto.randomUUID(),role:"user",text:value};
  if(current)setChats(prev=>prev.map(c=>c.id===current.id?{...c,messages:[...c.messages,message]}:c));
  else {const id=crypto.randomUUID();setChats(prev=>[{id,title:value.slice(0,55),messages:[message],selection},...prev]);setActive(id);}
  setDraft("");
 }
 return {chats,active,setActive,draft,setDraft,selection,setSelection,current,submit};
}
