import { codeTargetKey } from "../studio-context";
import { useState } from "react";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceAction, WorkspaceEmpty } from "./WorkspacePrimitives";
import type { CodeTargetDraft } from "./CodeRepositoryStudio";

export interface DraftFile { path:string; original:string; text:string }
type DiffLine={kind:"same"|"removed"|"added";text:string};
// Bounded line comparison, intentionally not a Git patch generator.
export function compareDraft(original:string,updated:string):DiffLine[]{
 const a=original.split("\n"),b=updated.split("\n");
 let start=0,end=0;
 while(start<a.length&&start<b.length&&a[start]===b[start])start++;
 while(end<a.length-start&&end<b.length-start&&a[a.length-1-end]===b[b.length-1-end])end++;
 return [...a.slice(0,start).map(text=>({kind:"same" as const,text})),...a.slice(start,a.length-end).map(text=>({kind:"removed" as const,text})),...b.slice(start,b.length-end).map(text=>({kind:"added" as const,text})),...a.slice(a.length-end).map(text=>({kind:"same" as const,text}))];
}
export function CodeEditorStudio({target,filesByTarget,setFilesByTarget}:{target:CodeTargetDraft|null;filesByTarget:Record<string,DraftFile[]>;setFilesByTarget:import("react").Dispatch<import("react").SetStateAction<Record<string,DraftFile[]>>>}){
 const scope=codeTargetKey(target);
 const [selection,setSelection]=useState<Record<string,string>>({});
 const [path,setPath]=useState("");
 const [error,setError]=useState("");
 const [diff,setDiff]=useState(false);
 const files=filesByTarget[scope]??[];
 const current=files.find(f=>f.path===selection[scope]);
 function update(fn:(rows:DraftFile[])=>DraftFile[]){setFilesByTarget(prev=>({...prev,[scope]:fn(prev[scope]??[])}));}
 function add(){
  const name=path.trim();
  if(!name||name.startsWith("/")||name.includes("\\")||name.split("/").some(part=>!part||part===".."||part==="."||part===".git")||files.some(f=>f.path===name)){setError("Ruta relativa válida y no duplicada requerida.");return;}
  update(rows=>[...rows,{path:name,original:"",text:""}]);setSelection(prev=>({...prev,[scope]:name}));setPath("");setError("");setDiff(false);
 }
 return <WorkspacePage title="Editor de código" description="Archivos de trabajo locales, sin lectura ni escritura en GitHub o Computer." actions={<WorkspaceAction onClick={()=>setDiff(v=>!v)} disabled={!current}>{diff?"Volver al editor":"Ver diferencias"}</WorkspaceAction>}>
 <p>{target?target.repository+" · "+target.branch+" · "+target.expectedHead.slice(0,8):"Sin contexto de repositorio"}</p>
 <div className="acw-editor"><aside aria-label="Explorador de archivos"><WorkspaceSection title="Archivos">
 <form onSubmit={e=>{e.preventDefault();add();}}><label>Ruta <input required value={path} onChange={e=>setPath(e.target.value)}/></label><button className="acw-action" type="submit">Nuevo archivo</button></form>
 {error&&<p role="alert">{error}</p>}
 {files.map(f=><WorkspaceRow key={f.path} title={f.path} meta={f.text!==f.original?"Modificado":"Borrador"} onSelect={()=>{setSelection(prev=>({...prev,[scope]:f.path}));setDiff(false);}}/>)}
 </WorkspaceSection></aside>
 {current?<section className="acw-code-surface"><header>{current.path} · {diff?"Comparación local":"Borrador"}</header>
 {diff?<pre aria-label="Diferencias locales">{compareDraft(current.original,current.text).map((line,i)=><div key={i} style={{color:line.kind==="added"?"#28724e":line.kind==="removed"?"#a52d43":undefined}}>{line.kind==="added"?"+ ":line.kind==="removed"?"- ":"  "}{line.text}</div>)}</pre>:<textarea aria-label="Contenido del archivo" spellCheck={false} value={current.text} maxLength={200000} onChange={e=>{const text=e.target.value;update(rows=>rows.map(f=>f.path===current.path?{...f,text}:f));}} style={{width:"100%",minHeight:320,resize:"vertical",padding:20,fontFamily:"ui-monospace,monospace",background:"transparent",color:"inherit",border:0}}/>}
 <div className="acw-actions" style={{padding:12}}><WorkspaceAction disabled={current.text===current.original} onClick={()=>update(rows=>rows.map(f=>f.path===current.path?{...f,original:f.text}:f))}>Fijar referencia local</WorkspaceAction><WorkspaceAction disabled={current.text===current.original} onClick={()=>update(rows=>rows.map(f=>f.path===current.path?{...f,text:f.original}:f))}>Descartar cambios locales</WorkspaceAction></div>
 </section>:<WorkspaceEmpty title="Selecciona o crea un archivo" description="Puedes escribir código y comparar cambios sin conectar el backend."/>}
 </div></WorkspacePage>;
}
