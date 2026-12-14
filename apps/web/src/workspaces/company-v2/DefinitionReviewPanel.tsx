import { useState } from "react";
import { reviewNotebookDefinition, type DefinitionReview } from "../../api/company-notebook";
export default function DefinitionReviewPanel({exerciseId,revision}:{exerciseId:string;revision:number}){
  const [open,setOpen]=useState(false);
  const [proposal,setProposal]=useState("");
  const [busy,setBusy]=useState(false);
  const [review,setReview]=useState<DefinitionReview|null>(null);
  const [error,setError]=useState("");
  async function run(){
    if(busy)return;
    setBusy(true);setError("");setReview(null);
    try{
      const input:unknown=proposal.trim()?JSON.parse(proposal):{};
      setReview(await reviewNotebookDefinition(exerciseId,revision,input));
    }catch(e){setError(e instanceof Error?e.message:"No se pudo revisar");}
    finally{setBusy(false);}
  }
  const labels={source_unavailable:"Sin fuente editorial disponible",incomplete:"Faltan decisiones estructuradas",unresolved:"Referencias pendientes de verificación",resolved_preview:"Vista previa revisable"};
  return <section aria-label="Revisión de definición empresarial">
    <button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>Revisar definición empresarial</button>
    {open&&<div>
      <p>Revisión guardada {revision}. Revisa la propuesta sin publicar ni activar cambios.</p>
      <details><summary>Propuesta estructurada (avanzado)</summary>
        <textarea aria-label="Propuesta C9 en JSON" value={proposal} disabled={busy} onChange={e=>{setProposal(e.target.value);setReview(null);setError("");}} rows={5}/>
      </details>
      <button type="button" disabled={busy} onClick={()=>void run()}>{busy?"Revisando…":"Comprobar definición"}</button>
      {error&&<p role="alert">{error}</p>}
      {review&&<div role="status"><strong>{labels[review.state]}</strong>
        {review.issues?.length?<ul>{review.issues.map((issue,i)=><li key={i}>{issue.path?issue.path+": ":""}{issue.code}</li>)}</ul>:null}
        <p>{review.effectiveDomain?"Publicación de dominio actual: revisión "+review.effectiveDomain.revision:"No se ha verificado una publicación de dominio actual."}</p>
        <p>Corrige el ejercicio y guarda una nueva revisión antes de volver a comprobar. No se ha publicado ningún cambio.</p>
      </div>}
    </div>}
  </section>;
}
