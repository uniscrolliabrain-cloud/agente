import {useState} from "react";
import {notebookMethod,type MethodStatus} from "../../api/company-notebook";
import type {NotebookBlock} from "./notebook-model";
export default function MethodConfirmationPanel({exerciseId,revision,blocks}:{exerciseId:string;revision:number;blocks:NotebookBlock[]}){
  const [status,setStatus]=useState<MethodStatus|null>(null);
  const [selected,setSelected]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const block=blocks.find(b=>b.id===selected&&b.text.trim());
  async function run(action?:"confirm"|"withdraw"){
    if(busy)return;
    const previous=status;
    if(action&&(!previous||(action==="confirm"&&!block)))return;
    if(action==="confirm"&&!window.confirm("¿Confirmar literalmente este bloque como método descriptivo para este ejercicio?"))return;
    if(action==="withdraw"&&!window.confirm("¿Retirar el método confirmado?"))return;
    setBusy(true);setError("");setStatus(null);
    try{
      const next=await notebookMethod(exerciseId,action==="confirm"&&previous&&block?
        {action:"confirm_method",expectedRevision:previous.head.revision,sourceRevision:revision,blockId:block.id,text:block.text}:
        action==="withdraw"&&previous?{action:"withdraw_method",expectedRevision:previous.head.revision}:undefined);
      setStatus(next);
    }catch(e){setError((e instanceof Error?e.message:"No se pudo verificar el método")+". Vuelve a consultar antes de repetir una acción.");}
    finally{setBusy(false);}
  }
  return <section aria-label="Método confirmado">
    <h3>Método de este ejercicio</h3>
    <p>Guardar el cuaderno no confirma un método. Solo la confirmación expresa permite utilizarlo como referencia descriptiva.</p>
    <button type="button" disabled={busy} onClick={()=>void run()}>{busy?"Comprobando…":"Consultar método"}</button>
    {error&&<p role="alert">{error}</p>}
    {status&&<div>
      <p role="status">{status.current?"Método vigente":status.head.state==="confirmed"?"Fuente anterior no disponible":status.head.state==="withdrawn"?"Método retirado":"Sin método confirmado"} · v{status.head.revision}</p>
      <label>Bloque guardado <select value={selected} disabled={busy} onChange={e=>setSelected(e.target.value)}>
        <option value="">Selecciona un bloque</option>
        {blocks.filter(b=>b.text.trim()).map((b,i)=><option key={b.id} value={b.id}>{i+1}. {b.text.slice(0,70)}</option>)}
      </select></label>
      {block&&<details><summary>Texto exacto que se confirmará</summary><p style={{whiteSpace:"pre-wrap"}}>{block.text}</p></details>}
      <button type="button" disabled={busy||!block} onClick={()=>void run("confirm")}>Confirmar método</button>
      {status.head.state==="confirmed"&&<button type="button" disabled={busy} onClick={()=>void run("withdraw")}>Retirar método</button>}
    </div>}
  </section>;
}
