import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import {ReceiptCard} from "../../product/decisions/ReceiptCard";
import {summarizeClaims,claimLabels,type ClaimState} from "../../product/decisions/effect-summary";
import {projectPendingEffects} from "../../product/decisions/effects-projection";
import {captureSession,ApiError,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {readCensus,type CognitiveCensus} from "../../api/observation";

// OBSERVATION_CENSUS_V1 - cada espacio muestra su lente del mismo censo real.
export type CensusLens="evolucion"|"entrenamiento"|"efectos"|"cuaderno"|"capacidades"|"panorama"|"tarjetas"|"grafo"|"memoria"|"kernel"|"fast"|"bus"|"agentes"|"slow"|"procedimientos"|"consumo"|"atencion";
const ms=(v:number|null)=>v===null?"—":v<1000?`${v} ms`:`${(v/1000).toFixed(1)} s`;
const kv=(o:Record<string,number>)=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
function Table({rows,empty="Sin datos en el periodo."}:{rows:[string,string|number][];empty?:string}){
  if(!rows.length)return <p>{empty}</p>;
  return <table className="ob-table"><tbody>{rows.map(([k,v],i)=><tr key={i}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>;
}
function Lens({c,lens}:{c:CognitiveCensus;lens:CensusLens}){
  const f=c.circuit;
  const circuit=<><h3>Circuito Slow → Kernel → Runtime → Fast</h3><Table rows={[
    ["Turnos de Fast",f.fast.total],["Pendientes de observar por Slow",f.fast.pendingSlowObservation],
    ["Turnos observados",f.observedTurnRatio===null?"—":`${Math.round(f.observedTurnRatio*100)} %`],
    ...kv(f.slow.jobs).map(([k,v]):[string,number]=>[`Slow · ${k}`,v]),
    ...kv(f.kernel.decisions).map(([k,v]):[string,number]=>[`Kernel · ${k}`,v]),
    ...f.runtime.tasks.map((t):[string,number]=>[`Runtime · ${t.kind}/${t.status}`,t.count])]}/></>;
  const operations=<><h3>Operaciones del kernel (más recientes)</h3>{c.operations.length?<table className="ob-table"><tbody>{c.operations.map(o=><tr key={o.decisionId}>
    <td><b>{o.status}</b> · {o.target}{o.risk?` (${o.risk})`:""}<br/><small>{o.roleId?`rol ${o.roleId} · `:""}{o.reason??""}{o.rules.length?` · reglas ${o.rules.join(", ")}`:""}</small></td>
    <td>{o.taskId?`tarea ${o.taskStatus??"no encontrada"}`:"sin tarea"}{o.taskError?<><br/><small>{o.taskError}</small></>:null}<br/><small>{new Date(o.at).toLocaleString()}</small></td></tr>)}</tbody></table>:<p>Sin operaciones en el periodo.</p>}</>;
  const cards=<><h3>Tarjetas · {c.cards.storedIn}</h3><Table rows={c.cards.byCertainty.map(x=>[`${x.epistemic} · ${x.lifecycle}`,x.count])}/>
    <h4>Por familia</h4><Table rows={kv(c.cards.byFamily)}/>
    <h4>Recientes</h4><Table rows={c.cards.recent.map(x=>[x.title,`${x.epistemic} · ${new Date(x.createdAt).toLocaleString()}`])}/></>;
  const memory=<><h3>Memoria · {c.memory.storedIn}</h3><Table rows={c.memory.byKind.map(x=>[`${x.memoryKind} · ${x.epistemic}`,x.count])}/>
    <h4>Alimentada por</h4><Table rows={kv(c.memory.fedBy)}/></>;
  const graph=<><h3>Grafo multicapa · {c.graph.storedIn}</h3><Table rows={c.graph.layers.map(l=>[`${l.from} —${l.relation}→ ${l.to}`,l.count])}/>
    <h4>Atención · {c.attention.storedIn}</h4><Table rows={c.attention.workspaces.map(a=>[a.actor,a.count])}/>
    <h4>Vector medio de atención ({c.attention.selectedItems} elementos)</h4>{c.attention.meanVector?<Table rows={Object.entries(c.attention.meanVector).map(([k,v])=>[k,v.toFixed(2)])}/>:<p>Sin selecciones.</p>}
    <h4>Lo más atendido</h4><Table rows={c.attention.mostAttended.map(m=>[`${m.title??m.id} · ${m.kind}`,`×${m.count} · ${m.score.toFixed(2)}`])}/></>;
  const fast=<><h3>Personas que han hablado</h3><Table rows={c.personas.map(p=>[p.persona,p.turns])}/>{circuit}</>;
  const bus=<><h3>Diario de eventos</h3><Table rows={kv(c.journal)}/></>;
  const company=<><h3>Empresa · registros tocados</h3><Table rows={kv(c.company.recordsTouched)}/><h4>Aprobaciones</h4><Table rows={kv(c.company.approvals)}/></>;
  const agents=<><h3>Empleados digitales · {c.agents.storedIn}</h3>{c.agents.roles.length?<table className="ob-table"><tbody>{c.agents.roles.map(a=><tr key={a.id}>
    <td><b>{a.name||a.id}</b>{a.active?"":" (inactivo)"}<br/><small>{a.objective||"Sin objetivo declarado"}</small></td>
    <td>tono {a.tone||"—"} · {a.memories} memorias ({Object.entries(a.memoryKinds).map(([k,v])=>`${k} ${v}`).join(", ")||"—"}) · escribe memoria {a.memoryPolicy.write?"sí":"no"}<br/>
      {a.sops} SOP · {a.allowedTools} herramientas · {a.permissions} permisos · {a.personalityRevisions} revisiones de personalidad</td></tr>)}</tbody></table>:<p>Sin empleados digitales definidos.</p>}</>;
  const slow=<><h3>Slow por dentro</h3><Table rows={[["Trabajos en el periodo",c.slow.jobsInPeriod],["Terminados",c.slow.finished],["Aún abiertos",c.slow.stillOpen],
    ["Con reintentos",c.slow.retried],["Duración p50",ms(c.slow.p50Ms)],["Duración p95",ms(c.slow.p95Ms)],["Duración máxima",ms(c.slow.maxMs)],
    ...kv(f.slow.failures).map(([k,v]):[string,number]=>[`Fallo · ${k}`,v])]}/>
    <h4>Skills de Slow</h4><Table rows={c.slow.bySkill.map(s=>[`${s.skill} · ${s.state}`,`${s.count} (intentos medios ${s.attempts.toFixed(1)})`])}/></>;
  const procedures=<><h3>SOPs ejecutados</h3><Table rows={c.procedures.sops.map(s=>[`${s.sop} · ${s.status}`,s.count])}/>
    <h4>Disparadores que saltaron</h4><Table rows={c.procedures.triggersFired.map(t=>[t.sop,new Date(t.lastFiredAt).toLocaleString()])}/>
    <h4>Runs por rol</h4><Table rows={c.procedures.runsByRole.map(r=>[r.role,`${r.count} runs · ${r.failed} fallidos · media ${ms(r.avgMs)}`])}/></>;
  const laneTotals=c.consumption.lanes.reduce<Record<string,number>>((a,l)=>({...a,[l.lane]:(a[l.lane]??0)+l.calls}),{});
  const consumption=<><h3>Consumo de modelos</h3><Table rows={[["Llamadas totales",c.consumption.totalCalls],...kv(laneTotals).map(([k,v]):[string,number]=>[`Carril ${k}`,v]),
    ["Tokens",c.consumption.tokens??"pendiente"],["Coste (€)",c.consumption.costEur??"pendiente"]]}/><p><small>{c.consumption.note}</small></p>
    <h4>Por día</h4><Table rows={c.consumption.lanes.map(l=>[`${l.day} · ${l.lane}`,l.calls])}/></>;
  const nb=c.notebook,cap=c.capabilities;
  const notebook=nb?<><h3>Cuaderno de Mi Empresa · {nb.exercises.filled} de {nb.exercises.total} ejercicios con contenido</h3>
    <Table rows={nb.areas.map(a=>[a.area,`${a.filled}/8 · ${a.versions} versiones · ${a.chars} caracteres`])}/>
    <h4>Métodos</h4><Table rows={[["Confirmados",nb.methods.confirmed],["Retirados",nb.methods.withdrawn],...nb.methods.list.map((m):[string,string]=>[String(m.methodId??m.id),`${m.state} · rev ${String(m.revision??"?")}`])]}/>
    <h4>Últimas ediciones</h4><Table rows={nb.recent.map(r=>[r.id,`v${r.version} · ${r.blocks} bloques · ${r.updatedAt?new Date(r.updatedAt).toLocaleString():"?"}`])}/></>:<p>Sin datos del cuaderno.</p>;
  const capabilities=cap?<><h3>Capacidades del runtime · {cap.total} contratos</h3>
    <Table rows={[...kv(cap.byKind).map(([k,v]):[string,number]=>[`Tipo ${k}`,v]),...kv(cap.byRisk).map(([k,v]):[string,number]=>[`Riesgo ${k}`,v]),["Con efectos",cap.withEffects],["Requieren aprobación",cap.requiresApproval],["Ejecutores",cap.executors]]}/>
    {cap.withoutExecutor.length>0&&<p role="alert">Herramientas sin ejecutor: {cap.withoutExecutor.join(", ")}</p>}
    <h4>Instalado desde repos hijos</h4><Table rows={cap.installed.map(e=>[`${e.packageName}@${e.version}`,`${e.nativeId} · contrato ${e.contractDigest}${e.artifactDigest?` · artefacto ${e.artifactDigest}`:""}`])} empty="La composición no ha entregado evidencia de instalación."/></>:<p>Fuente de capacidades no registrada.</p>;
  const ev=c.evolution,le=c.learning,ef=c.effects;
  const d=(x:{added:string[];removed:string[];changed:string[]})=>[x.added.length?`+${x.added.join(", ")}`:"",x.changed.length?`~${x.changed.join(", ")}`:"",x.removed.length?`−${x.removed.join(", ")}`:""].filter(Boolean).join(" ")||"sin cambios";
  const evolution=ev?.last?<><h3>Empresa compilada · foto {ev.last.id}</h3><Table rows={[["Ejercicios con contenido",`${ev.last.filled}/64`],["Métodos",ev.last.methods],["SOPs",ev.last.sops],["Publicación",ev.last.publication?`v${ev.last.publication.version}`:"ninguna"],["Capacidades",ev.last.capabilities??"?"]]}/>
    <h4>Qué cambió cada día</h4><Table rows={ev.steps.map(s=>[`${s.from} → ${s.to}`,`ejercicios ${d(s.exercises)} · métodos ${d(s.methods)} · SOPs ${d(s.sops)}${s.capabilities?` · capacidades ${s.capabilities.before} → ${s.capabilities.after}`:""}`])} empty="Una sola foto: mañana verás los cambios."/></>:<p>Aún no hay fotos diarias de la empresa.</p>;
  const learning=le?<><h3>Métodos usados por los agentes</h3><Table rows={le.methodUse.map(m=>[`${m.method} rev ${m.revision}`,`${m.uses} usos${m.stale?" · ⚠️ obsoleto":""}`])} empty="Ningún turno ha aplicado todavía un método confirmado."/>
    <h4>Consumo estimado {le.consumption.priced?"":"(sin precios configurados)"}</h4><Table rows={[...le.consumption.lanes.map((x):[string,string]=>[`Carril ${x.lane}`,`${x.prompts} prompts · ${x.inTokens}/${x.outTokens} tokens${x.costEur!==null?` · ${x.costEur} €`:""}`]),...le.consumption.byPersona.map((x):[string,string]=>[x.persona,`${x.turns} turnos · ${x.inTokens}/${x.outTokens} tokens${x.costEur!==null?` · ${x.costEur} €`:""}`])]}/></>:<p>Sin datos.</p>;
  const effects=ef?<><h3>Efectos de negocio · {ef.total} registros consultados</h3><ClaimSummary effects={ef}/>
    <h4>Por capacidad</h4><Table rows={ef.byCapability.map(x=>[x.capability,Object.entries(x.states).map(([k,v])=>`${Object.hasOwn(claimLabels,k)?claimLabels[k as ClaimState]:"Estado no reconocido"}: ${v}`).join(" · ")])}/>
    <h4>Operaciones pendientes de comprobación</h4><PendingReceipts effects={ef}/></>:<p>Sin datos.</p>;
  switch(lens){
    case "evolucion":return evolution; case "entrenamiento":return learning; case "efectos":return effects;
    case "cuaderno":return notebook; case "capacidades":return capabilities;
    case "slow":return <>{slow}{circuit}</>; case "procedimientos":return <>{procedures}{operations}</>;
    case "consumo":return <>{consumption}{slow}</>; case "atencion":return graph;
    case "agentes":return <>{agents}<h3>Personas que han hablado</h3><Table rows={c.personas.map(p=>[p.persona,p.turns])}/></>;
    case "tarjetas":return cards; case "memoria":return memory; case "grafo":return graph;
    case "kernel":return <>{circuit}{operations}</>; case "fast":return fast; case "bus":return bus;
    default:return <>{circuit}{slow}{procedures}{consumption}{operations}{company}{agents}{cards}{memory}{graph}<h3>Objetos cognitivos</h3><Table rows={kv(c.objects)}/>{bus}</>;
  }
}
function ClaimSummary({effects}:{effects:NonNullable<CognitiveCensus["effects"]>}){
 try{
  const s=summarizeClaims(effects.totals,effects.total);
  return <><p>Confirmación del adaptador no significa logro empresarial. La consulta abarca hasta 2.000 registros.</p>{s.atLimit&&<p>Se ha alcanzado el límite de consulta; pueden existir más registros.</p>}<Table rows={[...s.rows.map(r=>[r.label,r.count] as [string,number]),...(s.other?[["Estado no reconocido",s.other] as [string,number]]:[])]}/></>;
 }catch{return <p role="alert">No se pudieron verificar los recuentos.</p>;}
}
function PendingReceipts({effects}:{effects:NonNullable<CognitiveCensus["effects"]>}){
 try{const rows=projectPendingEffects(effects);return <><p>Muestra de hasta 50 registros. No acredita la totalidad de operaciones pendientes.</p>{rows.length?rows.map(r=><ReceiptCard key={r.ref.id} receipt={r}/>):<p>No hay operaciones pendientes en esta consulta.</p>}</>;}catch{return <p role="alert">No se pudieron verificar los registros.</p>;}
}
export default function CensusPanel({lens}:{lens:CensusLens}){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedCensus key={revision} lens={lens}/>;
}
function ScopedCensus({lens}:{lens:CensusLens}){
  const [days,setDays]=useState(30),[c,setC]=useState<CognitiveCensus|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  const read=async()=>{pending.current?.abort();const s=captureSession(),ctl=new AbortController();pending.current=ctl;setBusy(true);setError("");setC(null);
    try{const r=await readCensus(days,ctl.signal);if(!ctl.signal.aborted&&s.isCurrent()){if(r.tenantId!==s.session?.tenantId)throw Error("Censo no verificable");setC(r);}}
    catch(e){if(!ctl.signal.aborted&&s.isCurrent())setError(e instanceof ApiError?(e.status===403?"Solo para administradores de la empresa":"No se pudo consultar la información"):"Censo no verificable");}
    finally{if(pending.current===ctl){pending.current=null;setBusy(false);}}};
  useEffect(()=>{void read();},[days]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel"><h2>Censo cognitivo · lectura real</h2>
    <p>Lo que el sistema ha registrado de verdad en esta empresa. Solo lectura; no acredita efectos externos.</p>
    <label>Periodo <select value={days} onChange={e=>setDays(Number(e.target.value))}>{[1,7,30,90].map(d=><option key={d} value={d}>{d} días</option>)}</select></label>
    <button className="ob-btn" disabled={busy} onClick={()=>void read()}>Actualizar</button>
    {busy&&<p role="status">Consultando…</p>}{error&&<p role="alert">{error}</p>}
    {c&&<><p>{new Date(c.period.from).toLocaleDateString()} → {new Date(c.period.until).toLocaleDateString()}</p><Lens c={c} lens={lens}/></>}
  </section>;
}
