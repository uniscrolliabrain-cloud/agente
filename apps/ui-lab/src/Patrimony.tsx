import {useState} from "react";
const catalogs=import.meta.glob("../projects/agntiapro/versions/v00/catalog/*.json",{eager:true,import:"default"}) as Record<string,{total:number;paths:string[];sourceCommit:string}>;
const research=import.meta.glob(["../00-generative-ui/*.md","../01-visual-presenter/*.md","../02-experiments/*.md"],{eager:true,query:"?raw",import:"default"});
export default function Patrimony({researchOnly=false}:{researchOnly?:boolean}){
 const [query,setQuery]=useState("");
 const [group,setGroup]=useState("");
 const [limit,setLimit]=useState(40);
 const entries=Object.entries(catalogs);
 const matches=entries.filter(([key])=>!group||key===group).flatMap(([key,value])=>value.paths.filter(p=>p.toLowerCase().includes(query.toLowerCase())).map(path=>({path,key,sha:value.sourceCommit})));
 return <section className="wl-docs"><h2>{researchOnly?"Laboratorio prioritario":"Patrimonio V00"}</h2>
 {researchOnly?Object.entries(research).sort(([a],[b])=>a.localeCompare(b)).map(([path,body])=><details key={path}><summary>{path.replace("../","")}</summary><pre>{String(body)}</pre></details>):<>
 <p>{entries.reduce((n,[,v])=>n+v.total,0)} archivos inventariados · código original, no vistas certificadas</p>
 <label>Buscar <input value={query} onChange={e=>{setQuery(e.target.value);setLimit(40);}}/></label>
 <label> Catálogo <select value={group} onChange={e=>{setGroup(e.target.value);setLimit(40);}}><option value="">Todos</option>{entries.map(([key,v])=><option key={key} value={key}>{key.split("/").pop()} ({v.total})</option>)}</select></label>
 <p>{matches.length} coincidencias</p><ul>{matches.slice(0,limit).map(({path,sha})=><li key={path}><a href={"https://github.com/uniscrolliabrain-cloud/agente/blob/"+sha+"/"+path.split("/").map(encodeURIComponent).join("/")} target="_blank" rel="noreferrer">{path}</a></li>)}</ul>
 {matches.length>limit&&<button onClick={()=>setLimit(n=>n+40)}>Mostrar más</button>}</>}
 </section>;
}