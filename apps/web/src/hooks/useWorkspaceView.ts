// Workspace state is scoped to an exact session generation and request tuple.
import {useEffect,useState,useSyncExternalStore} from "react";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../api/client";
import type {ViewEnvelope} from "@agente/domain/view-envelope";
import {getWorkspaceDetail,getWorkspaceView,type WorkspaceDetail} from "../api/workspaces";

type State={revision:number;workspaceId:string|null;viewId:string|null;detail:WorkspaceDetail|null;view:ViewEnvelope|null;loading:boolean;error:string|null};
export function useWorkspaceView(workspaceId:string|null,viewId:string|null){
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  const [state,setState]=useState<State|null>(null);
  useEffect(()=>{
    const session=captureSession(),controller=new AbortController();
    let cancelled=false;
    const active=()=>!cancelled&&!controller.signal.aborted&&session.isCurrent()&&session.revision===revision;
    const stop=()=>{cancelled=true;controller.abort();};
    const unsubscribe=subscribeToSessionChanges(stop);
    const base={revision,workspaceId,viewId,detail:null,view:null,loading:false,error:null};
    if(!workspaceId||!session.session?.tenantId||!active()){
      setState(base);return ()=>{stop();unsubscribe();};
    }
    setState({...base,loading:true});
    void (async()=>{
      try{
        const detail=await getWorkspaceDetail(workspaceId,controller.signal);
        if(!active())return;
        const target=viewId??detail.viewDefinitions[0]?.id;
        if(!target){setState({...base,detail});return;}
        if(!detail.viewDefinitions.some(v=>v.id===target))throw Error("Vista no declarada");
        const view=await getWorkspaceView(workspaceId,target,controller.signal);
        if(active())setState({...base,detail,view});
      }catch(error){
        if(active())setState({...base,error:error instanceof Error?error.message:"No se pudo cargar el workspace"});
      }
    })();
    return ()=>{stop();unsubscribe();};
  },[workspaceId,viewId,revision]);
  // Gate synchronously during render, not only after the effect cleanup.
  if(!state||state.revision!==revision||state.workspaceId!==workspaceId||state.viewId!==viewId)
    return {detail:null,view:null,loading:Boolean(workspaceId),error:null};
  return {detail:state.detail,view:state.view,loading:state.loading,error:state.error};
}
