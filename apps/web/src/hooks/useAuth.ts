import { aplicaIdiomaDeCuenta, txt } from "../i18n";
import {useCallback,useEffect,useState,useSyncExternalStore} from "react";
import {loginDemo as loginDemoTenant,loginWithAgntia,loginWithCredentials,logoutServer,me,openPersonalSession,isPersonalEntry,type AuthUser} from "../api/auth";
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
    let cancelled=false;
    const opening = openPersonalSession();
    if (opening) {
      setState({revision,auth:signedOut,booting:true});
      void opening.catch(err => {
        if (cancelled || !pending.isCurrent()) return;
        setError(err instanceof Error ? err.message : txt("No se pudo iniciar la sesión personal"));
        setState({revision,auth:signedOut,booting:false});
      });
      return () => { cancelled=true; };
    }
    if(!session){setState({revision,auth:signedOut,booting:false});return;}
    setState(previous=>previous?.revision===revision?previous:{revision,auth:signedOut,booting:true});
    void me().then(fresh=>{
      if(cancelled||!pending.isCurrent())return;
      localStorage.setItem("agente_user",JSON.stringify(fresh));
      if(aplicaIdiomaDeCuenta(fresh.idioma)){location.reload();return;}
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
      // La dirección de la empresa también vale aquí: si no es una cuenta antigua, se prueba como cuenta Agntia.
      const res=await loginWithCredentials(email,password).catch((first:unknown)=>loginWithAgntia(email,password).catch(()=>{throw first;}));
      const current=captureSession();
      if(current.session?.token===res.token)
        setState({revision:current.revision,auth:{isAuthenticated:true,mode:res.mode,user:res.user},booting:false});
    }catch(err){
      if(pending.isCurrent())setError(err instanceof Error?err.message:txt("Error inesperado"));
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
  const personal = isPersonalEntry() || captureSession().session?.personal === true;
  return {...(current?.auth??signedOut),personal,error,booting:current?.booting??true,login,loginDemo,logout};
}
