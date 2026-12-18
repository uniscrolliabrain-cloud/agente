import {useCallback,useEffect,useState,useSyncExternalStore} from "react";
import {loginDemo as loginDemoTenant,loginWithCredentials,logoutServer,me,type AuthUser} from "../api/auth";
import {Capacitor} from "@capacitor/core";
import {enrollAndroidDevice} from "../api/android-enrollment";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../api/client";

export interface AuthState {
  isAuthenticated:boolean;
  mode:"sample"|"live"|null;
  user:AuthUser|null;
}
const signedOut:AuthState={isAuthenticated:false,mode:null,user:null};
export function useAuth(){
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  const [state,setState]=useState<{revision:number;auth:AuthState;booting:boolean}|null>(null);
  const [error,setError]=useState<string|null>(null);
  useEffect(()=>{
    const pending=captureSession(),session=pending.session;
    if(!session){setState({revision,auth:signedOut,booting:false});return;}
    let cancelled=false;
    setState(previous=>previous?.revision===revision?previous:{revision,auth:signedOut,booting:true});
    void me().then(fresh=>{
      if(cancelled||!pending.isCurrent())return;
      if(Capacitor.getPlatform()==="android") {
        localStorage.removeItem("agente_user");
        if(session.mode==="live") void enrollAndroidDevice().catch(()=>{ /* Enrollment failure never grants device capabilities. */ });
      } else localStorage.setItem("agente_user",JSON.stringify(fresh));
      setState({revision,auth:{isAuthenticated:true,mode:session.mode,user:fresh},booting:false});
    }).catch(()=>{
      if(!cancelled&&pending.isCurrent())setState({revision,auth:signedOut,booting:false});
    });
    return ()=>{cancelled=true;};
  },[revision]);
  const login=useCallback(async(email:string,password:string)=>{
    setError(null);
    const pending=captureSession();
    try{
      const res=await loginWithCredentials(email,password);
      const current=captureSession();
      if(current.session?.token===res.token)
        setState({revision:current.revision,auth:{isAuthenticated:true,mode:res.mode,user:res.user},booting:false});
    }catch(err){
      if(pending.isCurrent())setError(err instanceof Error?err.message:"Error inesperado");
      throw err;
    }
  },[]);
  const logout=useCallback(async()=>{await logoutServer();},[]);
  const loginDemo=useCallback(async()=>{
    setError(null);
    const res=await loginDemoTenant(),current=captureSession();
    if(current.session?.token===res.token)
      setState({revision:current.revision,auth:{isAuthenticated:true,mode:res.mode,user:res.user},booting:false});
  },[]);
  const current=state?.revision===revision?state:null;
  return {...(current?.auth??signedOut),error,booting:current?.booting??true,login,loginDemo,logout};
}
