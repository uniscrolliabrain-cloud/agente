import { useEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type RefObject,type CSSProperties } from "react";
import { BrandMark } from "./BrandMark";
import { speechRecognitionConstructor,collectSpeech,type SpeechRecognitionLike } from "../ux/speech-recognition";
import "./floating-dictation.css";

export interface FloatingDictationProps<T> {
  surface:RefObject<HTMLElement>;
  target:T|null;
  resolveDrop:(x:number,y:number)=>T|null;
  onTarget:(target:T|null)=>void;
  onInsert:(target:T,text:string)=>boolean;
  onSend?:()=>void;
  sendEnabled?:boolean;
  onPreview?:(target:T|null,text:string)=>void;
}
type Gesture={id:number;x:number;y:number;left:number;top:number;moved:boolean};
type Run<T>={recognition:SpeechRecognitionLike;target:T;final:string;preview:string;stopping:boolean;timer?:number};

export default function FloatingDictation<T>({surface,target,resolveDrop,onTarget,onInsert,onSend,sendEnabled,onPreview}:FloatingDictationProps<T>){
  const gesture=useRef<Gesture|null>(null);
  const suppress=useRef(false);
  const run=useRef<Run<T>|null>(null);
  const latest=useRef({target,onInsert,onPreview});
  latest.current={target,onInsert,onPreview};
  const [position,setPosition]=useState<{left:number;top:number}|null>(null);
  const [dragging,setDragging]=useState(false);
  const [status,setStatus]=useState<"idle"|"listening"|"stopping">("idle");
  const [preview,setPreview]=useState("");
  const [recovery,setRecovery]=useState("");
  const [error,setError]=useState("");
  const supported=Boolean(speechRecognitionConstructor());

  function detach(current:Run<T>,abort=false){
    window.clearTimeout(current.timer);
    current.recognition.onresult=null;current.recognition.onend=null;current.recognition.onerror=null;
    if(abort)try{if(current.recognition.abort)current.recognition.abort();else current.recognition.stop()}catch{}
    if(run.current===current)run.current=null;
  }
  useEffect(()=>()=>{const current=run.current;if(current)detach(current,true)},[]);
  useEffect(()=>{
    const node=surface.current;if(!node)return;
    const clamp=()=>setPosition(p=>p?{left:Math.max(4,Math.min(p.left,node.clientWidth-48)),top:Math.max(4,Math.min(p.top,node.clientHeight-48))}:p);
    if(typeof ResizeObserver==="undefined"){window.addEventListener("resize",clamp);return ()=>window.removeEventListener("resize",clamp);}
    const observer=new ResizeObserver(clamp);observer.observe(node);
    return ()=>observer.disconnect();
  },[surface]);

  function finish(current:Run<T>,failed=false){
    if(run.current!==current)return;
    detach(current,failed);latest.current.onPreview?.(null,"");setStatus("idle");setPreview("");
    if(failed){
      const text=current.preview||current.final;
      if(text)setRecovery(text);
      setError("El dictado se interrumpió. Revisa el micrófono o la conexión.");
      return;
    }
    if(!current.final.trim()){
      if(current.preview){setRecovery(current.preview);setError("Revisa la transcripción antes de insertarla.");}
      else setError("No se recibió texto.");
      return;
    }
    if(current.preview.trim()!==current.final.trim()){
      setRecovery(current.preview);setError("Hay palabras aún sin confirmar. Revisa el texto antes de insertarlo.");return;
    }
    if(!latest.current.onInsert(current.target,current.final)){
      setRecovery(current.final);setError("El destino cambió. Selecciona dónde insertar el texto.");
    }
  }
  function stop(){
    const current=run.current;if(!current||current.stopping)return;
    current.stopping=true;setStatus("stopping");
    current.timer=window.setTimeout(()=>finish(current,true),5000);
    try{current.recognition.stop()}catch{finish(current,true)}
  }
  function cancel(){
    const current=run.current;if(current)detach(current,true);
    latest.current.onPreview?.(null,"");
    setStatus("idle");setPreview("");setError("");
  }
  function toggle(explicitTarget?:T){
    if(run.current){stop();return;}
    if(recovery){setError("Inserta o descarta primero la transcripción recuperada.");return;}
    const destination=explicitTarget??latest.current.target;
    if(!destination){setError("Selecciona un bloque o arrastra el logo sobre él.");return;}
    const Recognition=speechRecognitionConstructor();
    if(!Recognition){setError("El dictado no está disponible en este navegador.");return;}
    setError("");setPreview("");
    let recognition:SpeechRecognitionLike;
    try{recognition=new Recognition()}catch{setError("No se pudo iniciar el reconocimiento de voz.");return;}
    recognition.lang="es-ES";recognition.continuous=true;recognition.interimResults=true;
    const current:Run<T>={recognition,target:destination,final:"",preview:"",stopping:false};
    run.current=current;
    recognition.onresult=event=>{
      if(run.current!==current)return;
      current.final=collectSpeech(event,true);current.preview=collectSpeech(event);
      setPreview(current.preview);latest.current.onPreview?.(current.target,current.preview);
    };
    recognition.onend=()=>finish(current);
    recognition.onerror=()=>finish(current,true);
    try{recognition.start();setStatus("listening")}catch{finish(current,true)}
  }
  function down(event:ReactPointerEvent<HTMLButtonElement>){
    suppress.current=false;
    if(!event.isPrimary||event.button!==0||run.current)return;
    const host=surface.current;if(!host)return;
    const rect=event.currentTarget.getBoundingClientRect(),base=host.getBoundingClientRect();
    gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left-base.left,top:rect.top-base.top,moved:false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event:ReactPointerEvent<HTMLButtonElement>){
    const g=gesture.current,host=surface.current;if(!g||g.id!==event.pointerId||!host)return;
    const dx=event.clientX-g.x,dy=event.clientY-g.y;
    if(!g.moved&&Math.hypot(dx,dy)<6)return;
    g.moved=true;suppress.current=true;setDragging(true);
    setPosition({left:Math.max(4,Math.min(g.left+dx,host.clientWidth-48)),top:Math.max(4,Math.min(g.top+dy,host.clientHeight-48))});
  }
  function up(event:ReactPointerEvent<HTMLButtonElement>,cancelled=false){
    const g=gesture.current;if(!g||g.id!==event.pointerId)return;
    gesture.current=null;setDragging(false);
    if(cancelled){suppress.current=true;setPosition(onSend?null:{left:g.left,top:g.top});return;}
    if(g.moved){
      const host=surface.current;
      const rect=event.currentTarget.getBoundingClientRect();
      const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
      const destination=host?resolveDrop(x,y):null;
      onTarget(destination);
      setError(destination?"":"Coloca el logo sobre un bloque de texto.");
      if(onSend){
        const dx=g.left-(rect.left-(host?.getBoundingClientRect().left??0)),dy=g.top-(rect.top-(host?.getBoundingClientRect().top??0));
        if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)event.currentTarget.animate([{transform:`translate(${-dx}px,${-dy}px)`},{transform:"translate(0,0)"}],{duration:280,easing:"ease-out"});
        setPosition(null);if(destination)toggle(destination);
      }
    }
  }
  const panelStyle:CSSProperties|undefined=position?{
    left:`clamp(8px, ${position.left}px, calc(100% - min(320px, calc(100% - 16px)) - 8px))`,
    right:"auto",width:"min(320px, calc(100% - 16px))",
    ...(position.top+48 <= (surface.current?.clientHeight??0)/2
      ? {top:position.top+56,bottom:"auto"}
      : {top:"auto",bottom:`calc(100% - ${position.top}px + 8px)`}),
    maxHeight:"min(44%, 360px)",overflowY:"auto",
  }:undefined;
  return <>
    {onSend&&position&&<span aria-hidden="true" style={{width:44,height:44,flex:"none"}}/>}
    <button type="button" className="fd-logo" data-composer={Boolean(onSend)} style={position??undefined}
      data-positioned={Boolean(position)} data-listening={status==="listening"} data-dragging={dragging}
      aria-label={status==="idle"?(onSend?"Enviar mensaje o arrastrar para dictar":"Dictar en el bloque seleccionado"):"Detener dictado"} aria-pressed={status!=="idle"}
      title={onSend?"Pulsa para enviar. Arrastra para dictar.":"Arrastra el logo a un bloque. Pulsa para dictar."} 
      onPointerDown={down} onPointerMove={move} onPointerUp={upEvent=>up(upEvent)}
      onPointerCancel={e=>up(e,true)} onLostPointerCapture={e=>up(e,true)}
      onClick={()=>{if(suppress.current){suppress.current=false;return;}if(onSend&&!run.current){if(sendEnabled)onSend();}else toggle()}}
      onKeyDown={e=>{if(e.key==="Escape"&&run.current){e.preventDefault();cancel()}}}>
      <BrandMark size={30}/>
    </button>
    {((!onSend&&status!=="idle")||error||recovery||(!onSend&&!supported))&&<div className="fd-status" style={panelStyle}>
      <span role="status">{status==="listening"?"Escuchando…":status==="stopping"?"Terminando…":error||(!supported?"Dictado no disponible en este navegador.":"")}</span>
      {!onSend&&status!=="idle"&&<><p>{preview}</p><button type="button" onClick={stop} disabled={status==="stopping"}>Terminar</button><button type="button" onClick={cancel}>Cancelar</button></>}
      {recovery&&<><textarea aria-label="Transcripción recuperada" value={recovery} onChange={e=>setRecovery(e.target.value)}/><button type="button" disabled={!target||!recovery.trim()} onClick={()=>{if(target&&latest.current.onInsert(target,recovery)){setRecovery("");setError("")}else setError("Selecciona un destino válido.")}}>Insertar aquí</button><button type="button" onClick={()=>{setRecovery("");setError("")}}>Descartar</button></>}
      {status==="idle"&&!recovery&&error&&<button type="button" onClick={()=>setError("")}>Cerrar</button>}
    </div>}
  </>;
}
