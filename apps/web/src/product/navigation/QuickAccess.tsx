import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import {captureSession,getSessionRevision,subscribeToSessionChanges,isSyntheticWorkspace} from "../../api/client";
import {isSpaceConnected,SPACE_LABELS} from "../../lib/connected-spaces";
import type {AppView} from "../../components/SidebarV2";
import {cleanPreferences,readPreferences,writePreferences,visit,toggleFavorite,preferenceKey,type PreferenceOwner,type NavigationPreferences} from "./preferences";
const views:AppView[]=["today","chat","tasks","whatsapp","documents","projects","team","centro-mando","apps","formation"];
const allowed=new Set(views.filter(isSpaceConnected));
type Props={owner:PreferenceOwner;activeView:AppView;onSelectView:(view:AppView)=>void;collapsed:boolean};
export function QuickAccess(props:Props){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 const session=captureSession();
 if(isSyntheticWorkspace()||session.session?.mode!=="live"||session.session.tenantId!==props.owner.tenantId||!preferenceKey(props.owner))return null;
 return <Scoped key={JSON.stringify([revision,props.owner.tenantId,props.owner.actorId])} {...props}/>;
}
function Scoped({owner,activeView,onSelectView,collapsed}:Props){
 const [session]=useState(captureSession);
 const [prefs,setPrefs]=useState<NavigationPreferences>(()=>{try{return readPreferences(localStorage,owner,allowed);}catch{return cleanPreferences(null,allowed);}});
 const [persistent,setPersistent]=useState(true);
 const [expanded,setExpanded]=useState(false);
 const tenant=owner.tenantId,actor=owner.actorId;
 // La vista con la que arranca puede venir de la empresa anterior: solo cuenta lo que se abre después.
 const last=useRef(activeView);
 useEffect(()=>{if(last.current===activeView)return;last.current=activeView;if(session.isCurrent())setPrefs(p=>visit(p,activeView,allowed));},[activeView,session]);
 useEffect(()=>{if(session.isCurrent()){try{setPersistent(writePreferences(localStorage,{tenantId:tenant,actorId:actor},prefs,allowed));}catch{setPersistent(false);}}},[prefs,tenant,actor,session]);
 if(collapsed||!session.isCurrent())return null;
 const navigate=(id:string)=>{if(session.isCurrent()&&allowed.has(id as AppView))onSelectView(id as AppView);};
 const label=(id:string)=>SPACE_LABELS[id as AppView]??"Sección";
 const currentAllowed=allowed.has(activeView),favorite=prefs.favorites.includes(activeView);
 return <section aria-label="Accesos personales" className="v2-sidebar-nav">
  <button type="button" className="v2-nav-item" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><span className="v2-nav-label">Accesos rápidos</span></button>
  {expanded&&<>
   {currentAllowed&&<button type="button" className="v2-nav-item" aria-pressed={favorite} onClick={()=>{if(session.isCurrent())setPrefs(p=>toggleFavorite(p,activeView,allowed));}}>{favorite?"Quitar de favoritos":"Guardar sección en favoritos"}</button>}
   <small>Favoritos</small>
   {prefs.favorites.map(id=><button type="button" key={id} className="v2-nav-item" onClick={()=>navigate(id)}>{label(id)}</button>)}
   {!prefs.favorites.length&&<small>Sin favoritos todavía.</small>}
   <small>Recientes</small>
   {prefs.recents.slice(0,5).map(id=><button type="button" key={id} className="v2-nav-item" onClick={()=>navigate(id)}>{label(id)}</button>)}
   {!persistent&&<small>Los cambios duran esta sesión.</small>}
  </>}
 </section>;
}
