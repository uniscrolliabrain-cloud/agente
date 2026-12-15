import { useState } from "react";
import { planAvatar, type AvatarPlanInput } from "../../../../packages/avatar-engine/src/plan-avatar";
import "./avatar-studio.css";
const sections = ["Identidad","Captura","Rostro","Cuerpo","Estilismo","Voz","Movimiento","Mundo"];
const presets = [{name:"Alex · humano",kind:"human" as const},{name:"LAIA · agente",kind:"agent" as const},{name:"Carla · agente",kind:"agent" as const}];
export default function AvatarStudio(){
 const [step,setStep]=useState(0);
 const [name,setName]=useState(presets[0].name);
 const [input,setInput]=useState<AvatarPlanInput>({actorKind:"human",tier:"personal",photos:18,videos:2});
 const [style,setStyle]=useState("Urbano");
 const [voice,setVoice]=useState("Micrófono");
 const [motion,setMotion]=useState("Caminar");
 const [world,setWorld]=useState("Ciudad");
 const plan=planAvatar(input);
 return <main className="avatar-studio">
 <header><small>AGNTIA WORLD / AVATAR ENGINE</small><h1>Avatar Studio</h1><p role="status">DEMO · datos sintéticos · generación 3D no disponible</p></header>
 <div className="avatar-layout"><nav aria-label="Pasos del avatar">{sections.map((s,i)=><button key={s} aria-current={step===i?"step":undefined} onClick={()=>setStep(i)}>{String(i+1).padStart(2,"0")} · {s}</button>)}</nav>
 <section className="avatar-edit"><h2>{sections[step]}</h2>
 {step===0&&<><label>Actor de ejemplo<select value={name} onChange={e=>{const p=presets.find(p=>p.name===e.target.value);if(p){setName(p.name);setInput(v=>({...v,actorKind:p.kind}));}}}>{presets.map(p=><option key={p.name}>{p.name}</option>)}</select></label><label>Nivel<select value={input.tier} onChange={e=>setInput(v=>({...v,tier:e.target.value as AvatarPlanInput["tier"]}))}><option value="universal">Universal</option><option value="personal">Personal</option><option value="cinematic">Cinematográfico</option></select></label></>}
 {step===1&&<><p>Simula las cantidades de captura. No se suben archivos.</p><label>Fotos<input type="number" min={0} max={500} value={input.photos} onChange={e=>setInput(v=>({...v,photos:Math.max(0,Math.min(500,Math.trunc(Number(e.target.value)||0)))}))}/></label><label>Vídeos<input type="number" min={0} max={50} value={input.videos} onChange={e=>setInput(v=>({...v,videos:Math.max(0,Math.min(50,Math.trunc(Number(e.target.value)||0)))}))}/></label></>}
 {step===2&&<p>Reconstrucción facial pendiente. Referencias frontales y laterales.</p>}
 {step===3&&<p>Plantilla de cuerpo entero. Rig y proporciones pendientes de implementación.</p>}
 {step===4&&<label>Estilo de ejemplo<select value={style} onChange={e=>setStyle(e.target.value)}>{["Urbano","Formal","Bosque"].map(x=><option key={x}>{x}</option>)}</select></label>}
 {step===5&&<label>Modo de voz (demo)<select value={voice} onChange={e=>setVoice(e.target.value)}>{["Micrófono","Sintética"].map(x=><option key={x}>{x}</option>)}</select></label>}
 {step===6&&<label>Animación de referencia<select value={motion} onChange={e=>setMotion(e.target.value)}>{["Caminar","Saludar","Sentarse"].map(x=><option key={x}>{x}</option>)}</select></label>}
 {step===7&&<><label>Destino previsto<select value={world} onChange={e=>setWorld(e.target.value)}><option>Ciudad</option><option>Bosque</option></select></label><p>Exportación y acceso a Unreal pendientes.</p></>}
 <div className="avatar-actions"><button disabled={step===0} onClick={()=>setStep(s=>s-1)}>Anterior</button><button disabled={step===7} onClick={()=>setStep(s=>s+1)}>Siguiente</button></div>
 </section><aside className="avatar-preview"><svg viewBox="0 0 160 230" role="img" aria-label="Silueta esquemática, no un modelo 3D"><circle cx="80" cy="32" r="22" fill="currentColor"/><path d="M56 59 H104 L119 126 H103 L98 210 H82 L80 140 L78 210 H62 L57 126 H41Z" fill="currentColor" opacity=".8"/></svg><h2>{name}</h2><p>{input.tier} · {style} · {world}</p><p>{voice} / {motion}</p><hr/><strong>{plan.status==="plan_ready"?"Plan de captura preparado":"Captura incompleta"}</strong><p>{plan.missing.join(", ")||"Requisitos orientativos satisfechos"}</p><small>Plan calculado localmente; sin ejecución del servidor ni render.</small></aside></div></main>;
}
