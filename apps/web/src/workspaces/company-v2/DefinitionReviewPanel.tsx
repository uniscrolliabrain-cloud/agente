import { useState } from "react";
import { reviewNotebookDefinition, type DefinitionReview, type EditorialSelection } from "../../api/company-notebook";
export default function DefinitionReviewPanel({exerciseId,revision}:{exerciseId:string;revision:number}){
  const [open,setOpen]=useState(false);
  const [proposal,setProposal]=useState("");
  const [definitionRevision,setDefinitionRevision]=useState(1);
  const [noProcesses,setNoProcesses]=useState(false);
  const [selections,setSelections]=useState<EditorialSelection[]>([]);
  const [busy,setBusy]=useState(false);
  const [review,setReview]=useState<DefinitionReview|null>(null);
  const [error,setError]=useState("");
  async function run(){
    if(busy)return;
    setBusy(true);setError("");setReview(null);
    try{
      const input:unknown=proposal.trim()?JSON.parse(proposal):{revision:definitionRevision,...(noProcesses?{processes:[]}:{})};
      setReview(await reviewNotebookDefinition(exerciseId,revision,input,selections));
    }catch(e){setError(e instanceof Error?e.message:"No se pudo revisar");}
    finally{setBusy(false);}
  }
  const labels={source_unavailable:"Sin fuente editorial disponible",incomplete:"Faltan decisiones estructuradas",unresolved:"Referencias pendientes de verificación",resolved_preview:"Vista previa revisable"};
  return <section aria-label="Revisión de definición empresarial">
    <button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>Revisar definición empresarial</button>
    {open&&<div>
      <p>Revisión guardada {revision}. Revisa la propuesta sin publicar ni activar cambios.</p>
      <details><summary>Referencias de decisiones guardadas</summary>
        <p>Selecciona los bloques de texto estructurados que describen el perfil, esquema, dominio y organización. Cada bloque debe contener una decisión JSON con kind y description; organización incluye positionIds. No se convierte texto libre automáticamente.</p>
        {selections.map((ref,i)=><div key={i}>
          <select aria-label={"Tipo de decisión "+(i+1)} value={ref.kind} disabled={busy} onChange={e=>{setSelections(v=>v.map((x,j)=>j===i?{...x,kind:e.target.value as EditorialSelection["kind"]}:x));setReview(null);}}>
            {(["profile","businessSchema","enterpriseDomain","organization","sop","trigger","schedule"] as const).map(kind=><option key={kind}>{kind}</option>)}
          </select>
          <input aria-label={"Ejercicio "+(i+1)} value={ref.exerciseId} disabled={busy} onChange={e=>{setSelections(v=>v.map((x,j)=>j===i?{...x,exerciseId:e.target.value}:x));setReview(null);}}/>
          <input aria-label={"Revisión "+(i+1)} type="number" min={1} value={ref.revision} disabled={busy} onChange={e=>{setSelections(v=>v.map((x,j)=>j===i?{...x,revision:Number(e.target.value)}:x));setReview(null);}}/>
          <input aria-label={"ID del bloque "+(i+1)} value={ref.blockId} disabled={busy} onChange={e=>{setSelections(v=>v.map((x,j)=>j===i?{...x,blockId:e.target.value}:x));setReview(null);}}/>
          <button type="button" disabled={busy} onClick={()=>{setSelections(v=>v.filter((_,j)=>j!==i));setReview(null);}}>Quitar</button>
        </div>)}
        <button type="button" disabled={busy||selections.length>=200} onClick={()=>{setSelections(v=>[...v,{kind:"profile",exerciseId,revision,blockId:""}]);setReview(null);}}>Añadir referencia</button>
      </details>
      <label>Revisión de la definición <input type="number" min={1} value={definitionRevision} disabled={busy} onChange={e=>{setDefinitionRevision(Number(e.target.value));setReview(null);}}/></label>
      <label><input type="checkbox" checked={noProcesses} disabled={busy} onChange={e=>{setNoProcesses(e.target.checked);setReview(null);}}/> Decido explícitamente no definir procesos en esta propuesta.</label>
      <details><summary>Propuesta estructurada (avanzado)</summary>
        <textarea aria-label="Propuesta C9 en JSON" value={proposal} disabled={busy} onChange={e=>{setProposal(e.target.value);setReview(null);setError("");}} rows={5}/>
      </details>
      <button type="button" disabled={busy} onClick={()=>void run()}>{busy?"Revisando…":"Comprobar definición"}</button>
      {error&&<p role="alert">{error}</p>}
      {review&&<div role="status"><strong>{labels[review.state]}</strong>
        {review.issues?.length?<ul>{review.issues.map((issue,i)=><li key={i}>{issue.path?issue.path+": ":""}{issue.code}</li>)}</ul>:null}
        <p>{review.effectiveDomain?"Publicación de dominio actual: revisión "+review.effectiveDomain.revision:"No se ha verificado una publicación de dominio actual."}</p>
        {review.decisions?.map(d=><details key={d.entry.kind+":"+d.pin.id}><summary>{d.entry.kind}: {d.pin.id} · v{d.pin.revision}</summary><p>{d.description}</p><small>{d.pin.digest}</small></details>)}
        {review.state==="resolved_preview"&&<p>Referencias editoriales resueltas; la equivalencia con el dominio instalado y la aptitud de ejecución no están verificadas.</p>}
        <p>Corrige el ejercicio y guarda una nueva revisión antes de volver a comprobar. No se ha publicado ningún cambio.</p>
      </div>}
    </div>}
  </section>;
}
