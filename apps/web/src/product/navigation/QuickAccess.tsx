import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import {ChevronDown,Star} from "lucide-react";
import "./quick-access.css";
import {isRealSession,captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {isSpaceConnected,SPACE_LABELS} from "../../lib/connected-spaces";
import type {AppView} from "../../components/SidebarV2";
import {txt,txtDato} from "../../i18n";
import {cleanPreferences,readPreferences,writePreferences,visit,toggleFavorite,preferenceKey,type PreferenceOwner,type NavigationPreferences} from "./preferences";
const views:AppView[]=["today","chat","tasks","whatsapp","documents","projects","team","centro-mando","apps","formation"];
const allowed=new Set(views.filter(isSpaceConnected));
type Props={owner:PreferenceOwner;activeView:AppView;onSelectView:(view:AppView)=>void;collapsed:boolean};
export function QuickAccess(props:Props){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 const session=captureSession();
 if(!isRealSession(session.session)||session.session.tenantId!==props.owner.tenantId||!preferenceKey(props.owner))return null;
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
 const label=(id:string)=>txtDato(SPACE_LABELS[id as AppView]??"")||txt("Sección");
 const currentAllowed=allowed.has(activeView),favorite=prefs.favorites.includes(activeView);
 const others=prefs.recents.filter(id=>id!==activeView&&!prefs.favorites.includes(id)).slice(0,5);
 const entry=(id:string)=><button type="button" key={id} className="v2-nav-item" onClick={()=>navigate(id)}><span className="v2-nav-label">{label(id)}</span></button>;
 return <section aria-label={txt("Accesos personales")} className="v2-quick">
  <button type="button" className="v2-quick-toggle" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{txt("Accesos rápidos")}<ChevronDown size={14} aria-hidden="true"/></button>
  {expanded&&<>
   {prefs.favorites.length>0&&<><small>{txt("Favoritos")}</small>{prefs.favorites.map(entry)}</>}
   {others.length>0&&<><small>{txt("Recientes")}</small>{others.map(entry)}</>}
   {currentAllowed&&<button type="button" className="v2-quick-save" aria-pressed={favorite} onClick={()=>{if(session.isCurrent())setPrefs(p=>toggleFavorite(p,activeView,allowed));}}><Star size={14} fill={favorite?"currentColor":"none"} aria-hidden="true"/>{favorite?txt("Quitar {nombre}",{nombre:label(activeView)}):txt("Guardar {nombre}",{nombre:label(activeView)})}</button>}
   {!persistent&&<small>{txt("Los cambios duran esta sesión.")}</small>}
  </>}
 </section>;
}
