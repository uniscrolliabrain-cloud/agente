import { useEffect, useRef, useState, type FormEvent } from "react";
import { apiFetch, captureSession, subscribeToSessionChanges } from "../../../api/client";
import { listProjects, type Project } from "../../../api/projects";

interface Repository {repositoryId:string;repository:string;archived:boolean;branches:{name:string;head:string}[]}
interface Campaign { id: string; name: string; objective: string; branch: string; state: string; baseline: string; version: number }
interface Macroturn { id: string; ordinal: number; objective: string; expectedHead: string; taskIds: string[] }

export function GovernedCampaigns() {
  const [repositories,setRepositories]=useState<Repository[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState("");
  const [turns, setTurns] = useState<Macroturn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({projectId:"",name:"",objective:"",repositoryId:"",branch:"",baseline:""});
  const [turn, setTurn] = useState({ordinal:"1",objective:"",expectedHead:""});
  const request = useRef<{key:string;payload:string} | null>(null);
  const lock = useRef<symbol | null>(null);
  useEffect(() => subscribeToSessionChanges(() => {
    setRepositories([]); setCampaigns([]); setProjects([]); setTurns([]); setSelected(""); setCreating(false);
    setDraft({projectId:"",name:"",objective:"",repositoryId:"",branch:"",baseline:""});
    setTurn({ordinal:"1",objective:"",expectedHead:""}); request.current=null;
    lock.current=null; setBusy(false); setError(""); setLoading(true);
    setRevision(n=>n+1);
  }), []);
  useEffect(() => {
    const controller = new AbortController();
    const session = captureSession();
    setLoading(true); setError(""); setCampaigns([]);
    void apiFetch<Campaign[]>("/api/agent/code-campaigns", { signal: controller.signal }).then(rows => {
      if (!controller.signal.aborted && session.isCurrent()) { setCampaigns(rows); setLoading(false); }
    }).catch(() => { if (!controller.signal.aborted && session.isCurrent()) { setCampaigns([]); setError("No se pudieron consultar las campañas."); setLoading(false); } });
    setRepositories([]);
    void apiFetch<Repository[]>("/api/agent/code-repositories",{signal:controller.signal}).then(rows=>{if(!controller.signal.aborted&&session.isCurrent())setRepositories(rows.filter(r=>!r.archived));}).catch(()=>{});
    void listProjects().then(rows=>{if(!controller.signal.aborted && session.isCurrent())setProjects(rows.filter(p=>p.status!=="archived"));}).catch(()=>{});
    return () => controller.abort();
  }, [revision]);
  useEffect(() => {
    setTurns([]);
    if (!selected) return;
    const controller = new AbortController();
    const session = captureSession();
    void apiFetch<Macroturn[]>(`/api/agent/code-campaigns/${encodeURIComponent(selected)}/macroturns`, { signal: controller.signal }).then(rows => {
      if (!controller.signal.aborted && session.isCurrent()) setTurns(rows);
    }).catch(() => { if (!controller.signal.aborted && session.isCurrent()) setError("No se pudieron consultar los macroturnos."); });
    return () => controller.abort();
  }, [selected, revision]);
  async function mutate(fn:()=>Promise<unknown>){
    if(lock.current)return;
    const token=Symbol(); lock.current=token;setBusy(true);setError("");
    const session=captureSession();
    try{await fn();if(session.isCurrent())setRevision(n=>n+1);}
    catch(e){if(session.isCurrent())setError(e instanceof Error?e.message:"Operación no confirmada");}
    finally{if(lock.current===token){lock.current=null;if(session.isCurrent())setBusy(false);}}
  }
  function create(e:FormEvent){
    e.preventDefault();
    const payload=JSON.stringify(draft);
    if(request.current?.payload!==payload)request.current={payload,key:crypto.randomUUID()};
    const requestId=request.current.key;
    void mutate(async()=>{
      const session=captureSession();
      await apiFetch("/api/agent/code-campaigns",{method:"POST",body:{requestId,campaign:draft}});
      if(session.isCurrent()){request.current=null;setCreating(false);}
    });
  }
  const repository=repositories.find(r=>r.repositoryId===draft.repositoryId);
  const active=campaigns.find(c=>c.id===selected);
  return <section aria-label="Campañas de código" style={{padding:24, overflow:"auto"}}>
    <h2>Campañas y macroturnos registrados</h2><p>Organiza tus campañas y macroturnos. La ejecución vinculada estará disponible cuando se verifique el repositorio y la rama.</p>
    <button type="button" onClick={()=>setCreating(v=>!v)} disabled={busy}>Nueva campaña</button>
    {creating&&<form onSubmit={create} className="agcode-card">
      <label>Proyecto <select aria-label="Proyecto" required value={draft.projectId} onChange={e=>setDraft({...draft,projectId:e.target.value})}><option value="">Seleccionar proyecto</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      {(["name","objective"] as const).map((field,i)=><label key={field} style={{display:"block"}}>{["Nombre","Objetivo"][i]} <input required value={draft[field]} onChange={e=>setDraft({...draft,[field]:e.target.value})}/></label>)}
      <label>Repositorio <select required value={draft.repositoryId} onChange={e=>setDraft({...draft,repositoryId:e.target.value,branch:"",baseline:""})}><option value="">Seleccionar repositorio</option>{repositories.map(r=><option key={r.repositoryId} value={r.repositoryId}>{r.repository}</option>)}</select></label>
      <label>Rama <select required value={draft.branch} onChange={e=>{const b=repository?.branches.find(b=>b.name===e.target.value);setDraft({...draft,branch:b?.name??"",baseline:b?.head??""});}}><option value="">Seleccionar rama</option>{repository?.branches.map(b=><option key={b.name} value={b.name}>{b.name}</option>)}</select></label>
      <p>HEAD inicial: {draft.baseline||"Sin seleccionar"}</p>
      <button disabled={busy||!repository?.branches.some(b=>b.name===draft.branch&&b.head===draft.baseline)} type="submit">Crear campaña</button>
    </form>}
    {loading && <p role="status">Cargando campañas…</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && !campaigns.length && <p>No hay campañas registradas.</p>}
    {campaigns.map(c => <article key={c.id} className="agcode-card">
      <button type="button" aria-expanded={selected === c.id} disabled={busy} onClick={() => {setError(""); setSelected(selected === c.id ? "" : c.id);setTurn({ordinal:"1",objective:"",expectedHead:c.baseline});}}>{c.name} · {c.state}</button>
      <p>{c.objective}</p><small>{c.branch} · {c.baseline.slice(0,8)}</small>
      {selected===c.id&&<div>{(c.state==="planned"?["active","closed"]:c.state==="active"?["paused","closed"]:c.state==="paused"?["active","closed"]:[]).map(state=><button key={state} disabled={busy} type="button" onClick={()=>void mutate(()=>apiFetch(`/api/agent/code-campaigns/${encodeURIComponent(c.id)}/state`,{method:"POST",body:{expectedVersion:c.version,state}}))}>{state==="active"?"Activar":state==="paused"?"Pausar":"Cerrar"}</button>)}
      {turns.map(t => <article key={t.id}>
        <strong>MT{String(t.ordinal).padStart(2,"0")}</strong><p>{t.objective}</p>
        <small>{t.expectedHead.slice(0,8)} · {t.taskIds.length} tareas vinculadas</small>
      </article>)}</div>}
    </article>)}
    {active?.state==="active"&&<form className="agcode-card" onSubmit={e=>{e.preventDefault();void mutate(async()=>{const session=captureSession();await apiFetch(`/api/agent/code-campaigns/${encodeURIComponent(active.id)}/macroturns`,{method:"POST",body:{...turn,ordinal:Number(turn.ordinal)}});if(session.isCurrent())setTurn(v=>({...v,ordinal:String(Number(v.ordinal)+1),objective:""}));});}}>
      <h3>Planificar macroturno</h3>
      <label>Número <input required type="number" min="1" value={turn.ordinal} onChange={e=>setTurn({...turn,ordinal:e.target.value})}/></label>
      <label>Objetivo <input required value={turn.objective} onChange={e=>setTurn({...turn,objective:e.target.value})}/></label>
      <label>HEAD esperado <input required pattern="[a-f0-9]{40}" value={turn.expectedHead} onChange={e=>setTurn({...turn,expectedHead:e.target.value})}/></label>
      <button disabled={busy} type="submit">Planificar</button>
    </form>}
  </section>;
}
