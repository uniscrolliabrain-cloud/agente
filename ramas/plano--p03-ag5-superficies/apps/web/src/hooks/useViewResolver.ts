// Only an exact current session/request may publish a contextual view.
import {useCallback,useEffect,useRef,useState,useSyncExternalStore} from "react";
import type {ViewEnvelope} from "@agente/domain/view-envelope";
import {apiFetch,captureSession,getSessionRevision,subscribeToSessionChanges} from "../api/client";
import {requireSessionView} from "../api/workspaces";
import {selectRepresentation,type RepresentationOrigin,type RepresentationRequest} from "../api/representation";
export interface ResolveViewOptions {
  workspaceId?:string;viewId?:string;entityId?:string;messageId?:string;threadId?:string;
}
type State={revision:number;view:ViewEnvelope|null;loading:boolean;error:string|null;selection?:Awaited<ReturnType<typeof selectRepresentation>>};
export function useViewResolver(){
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  const [state,setState]=useState<State|null>(null);
  const sequence=useRef(0),abortRef=useRef<AbortController|null>(null);
  const clear=useCallback(()=>{
    sequence.current++;abortRef.current?.abort();abortRef.current=null;setState(null);
  },[]);
  useEffect(()=>{
    const unsubscribe=subscribeToSessionChanges(clear);
    return ()=>{unsubscribe();sequence.current++;abortRef.current?.abort();};
  },[clear]);
  const resolve=useCallback(async(intent:string,options:ResolveViewOptions={})=>{
    const requestId=++sequence.current,session=captureSession(),request={...options};
    abortRef.current?.abort();
    const controller=new AbortController();abortRef.current=controller;
    const active=()=>requestId===sequence.current&&!controller.signal.aborted&&session.isCurrent();
    const base={revision:session.revision,view:null,loading:false,error:null};
    setState({...base,loading:true});
    try{
      const res=await apiFetch<{view:unknown}>("/api/views/resolve",{
        method:"POST",body:{intent,...request},signal:controller.signal,
      });
      if(!active())return null;
      if(res?.view===null){setState(base);return null;}
      const view=requireSessionView(res?.view,session.session,request);
      if(!active())return null;
      setState({...base,view});return view;
    }catch(error){
      if(active())setState({...base,error:error instanceof Error?error.message:"No se pudo resolver la vista"});
      return null;
    }finally{
      if(active())abortRef.current=null;
    }
  },[]);
  const select=useCallback(async(origin:RepresentationOrigin,request:RepresentationRequest)=>{
    const requestId=++sequence.current,session=captureSession();
    abortRef.current?.abort();
    const controller=new AbortController();abortRef.current=controller;
    const active=()=>requestId===sequence.current&&!controller.signal.aborted&&session.isCurrent();
    const base={revision:session.revision,view:null,loading:false,error:null};
    setState({...base,loading:true});
    try{
      const selection=await selectRepresentation(origin,request,controller.signal);
      if(!active())return null;
      setState({...base,selection});return selection;
    }catch(error){if(active())setState({...base,error:error instanceof Error?error.message:"Selección no disponible"});return null;}
    finally{if(active())abortRef.current=null;}
  },[]);
  // A served intent or selection is evidence at a point in time, not a durable grant.
  // Never replay selection POST automatically (it may create a receipt).
  useEffect(()=>{
    if(!state||(!state.view&&!state.selection&&!state.loading))return;
    const invalidate=()=>{
      sequence.current++;abortRef.current?.abort();abortRef.current=null;
      setState({revision,view:null,loading:false,error:"Vista caducada. Vuelve a solicitarla para verificar el acceso."});
    };
    const timer=window.setTimeout(invalidate,15000);
    const visible=()=>{if(document.visibilityState==="visible")invalidate();};
    window.addEventListener("focus",invalidate);document.addEventListener("visibilitychange",visible);
    return()=>{window.clearTimeout(timer);window.removeEventListener("focus",invalidate);document.removeEventListener("visibilitychange",visible);};
  },[state,revision]);
  const current=state?.revision===revision?state:null;
  return {view:current?.view??null,spec:current?.view?.spec??null,loading:current?.loading??false,error:current?.error??null,selection:current?.selection??null,resolve,select,clear};
}
