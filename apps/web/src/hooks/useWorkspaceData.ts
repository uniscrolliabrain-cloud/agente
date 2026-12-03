import { useEffect, useState,useSyncExternalStore } from "react";
import { apiFetch,captureSession,getSessionRevision,subscribeToSessionChanges } from "../api/client";

export interface MemoryEntry {
  id: string;
  text: string;
  source?: string;
  createdAt?: string;
}

export interface FileEntry {
  id: string;
  name: string;
  mimeType?: string;
  size?: number;
  pageCount?: number;
  createdAt?: string;
  source?: string;
  url?: string;
}

interface AgentSnapshot {
  memories: MemoryEntry[];
}

interface WorkspaceSnapshot2 {
  files: FileEntry[];
}

type DataState={revision:number;memories:MemoryEntry[];files:FileEntry[];error:string|null};
export function useWorkspaceData(enabled:boolean,intervalMs=5000){
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  const [state,setState]=useState<DataState|null>(null);
  useEffect(()=>{
    const session=captureSession(),controller=new AbortController();
    const base={revision,memories:[],files:[],error:null};
    setState(base);
    if(!enabled||!session.session?.tenantId||session.revision!==revision)return;
    const active=()=>!controller.signal.aborted&&session.isCurrent();
    const unsubscribe=subscribeToSessionChanges(()=>controller.abort());
    let busy=false,lastSignature:string|null=null;
    const load=async()=>{
      if(busy||!active())return;
      busy=true;
      try{
        const [agent,ws]=await Promise.all([
          apiFetch<AgentSnapshot>("/api/agent",{signal:controller.signal}),
          apiFetch<WorkspaceSnapshot2>("/api/workspace",{signal:controller.signal}),
        ]);
        if(!active())return;
        const memories=agent.memories??[],files=ws.files??[],signature=JSON.stringify({memories,files});
        if(signature!==lastSignature){lastSignature=signature;setState({revision,memories,files,error:null});}
      }catch(error){
        if(active()){lastSignature=null;setState({...base,error:error instanceof Error?error.message:"Error cargando workspace"});}
      }finally{busy=false;}
    };
    void load();
    const timer=window.setInterval(load,intervalMs);
    return ()=>{unsubscribe();controller.abort();window.clearInterval(timer);};
  },[enabled,intervalMs,revision]);
  if(!enabled||state?.revision!==revision)return {memories:[],files:[],error:null};
  return {memories:state.memories,files:state.files,error:state.error};
}
