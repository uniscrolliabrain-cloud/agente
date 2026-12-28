// Recorre petición, tarea, permiso, recuerdo y lo que lee Fast, en memoria, con modelo simulado y sin red.
// Uso: env -i PATH="$PATH" HOME=/tmp node_modules/.bin/tsx --import ./tests/setup.ts docs/pendientes/coherencia-transversal/comprobaciones/circuito.mts
import { randomUUID } from "node:crypto";
const R=new URL("../../../../",import.meta.url).href;
const { arrancar, EMPRESAS } = await import(R+"tests/capacidades/harness.ts");
const { publicar } = await import(R+"scripts/pmv-agentes.ts");
const { runInTenantScope } = await import(R+"apps/server/src/tenant-scope.ts");
Object.assign(process.env,{COGNITION_V2_PERSONA_TENANTS:"empresa-a",COGNITION_V2_TENANTS:"",CAPABILITY_RUNNER_PROFILE:"governed_v2",TENANT_CAPABILITY_BUNDLES:"legacy",VIVA_DOMAIN_PUBLICATION_REQUIRED:"false",MULTI_TENANT_SHARED:"false",TASK_WORKER_ENABLED:"false",OBSERVER_LLM_ENABLED:"false",AGENTE_OTEL_ENABLED:"false",AGENTE_SENTRY_ENABLED:"false",COPILOTKIT_TELEMETRY_DISABLED:"true"});
// Nada sale a internet: cualquier llamada externa falla y se anota.
let fuera=0; globalThis.fetch=(async(u:any)=>{fuera++;throw Error("SIN_RED "+String(u?.url??u).slice(0,60))}) as any;
const turnos:any[]=[];let usa:any=null;
const h=await arrancar({preparar:async(db:any,email:string)=>{await publicar(EMPRESAS.a,email,db)},app:{cognitionProvider:{
 async stream(input:any,prompt:string,lane:string,signal:any,emit:any,...rest:any[]){
  const caja=rest.flatMap((x:any)=>x?.tools??(Array.isArray(x)?x:[]));const tools=rest.flatMap((x:any)=>x?.tools??(Array.isArray(x)?x:[])).map((t:any)=>t.name).filter(Boolean);
  turnos.push({prompt,lane,tools});if(usa)await usa(Object.fromEntries(caja.map((t:any)=>[t.name,t]))); const messageId=randomUUID();
  emit({type:"TEXT_MESSAGE_START",messageId,role:"assistant"});emit({type:"TEXT_MESSAGE_CONTENT",messageId,delta:"ok"});emit({type:"TEXT_MESSAGE_END",messageId});return "ok";}}}} as any);
const ag=h.server.agent as any, T=EMPRESAS.a, yo=h.ownerId, dentro=<X,>(f:()=>Promise<X>)=>runInTenantScope({tenantId:T,actorId:yo},f);
const p=(await h.json("a","/api/agent-personas")) as any; console.log("PERSONAS",p.personas.filter((x:any)=>x.chatSelectable).map((x:any)=>x.personaId).join(" "));
const di=async(texto:string,personaId?:string)=>{const n=turnos.length;const r=await h.pedir("a","/api/copilotkit/run",{method:"POST",headers:{Accept:"text/event-stream","X-Tenant-Id":T},body:{threadId:randomUUID(),runId:randomUUID(),messages:[{id:randomUUID(),role:"user",content:texto}],tools:[],context:[],state:personaId?{personaId}:{}}});const s=await r.text();if(turnos.length===n)console.log("  (no pasó por Fast V2)",r.status,s.slice(0,200));return turnos.at(-1)};
const M="agntia-marcos";
const t1=await di("Haz el presupuesto de Clínica Ruiz",M); console.log("\n1 HERRAMIENTAS DE MARCOS:",t1?.tools?.join(", "));
const post=(path:string,body:any)=>h.pedir("a",path,{method:"POST",body}).then(async(r:any)=>({s:r.status,j:await r.json().catch(()=>null)}));
const sop={id:"presupuesto-prueba",name:"Presupuesto de prueba",description:"suma y guarda",category:"Ventas",active:true,trigger:{type:"api",value:""},allowedTools:["calculate","save_artifact"],steps:[{id:"suma",title:"Sumar el presupuesto",tool:"calculate",params:{op:"sum",rows:[{importe:100},{importe:250}],field:"importe"}},{id:"guarda",title:"Guardar el presupuesto",tool:"save_artifact",params:{title:"Presupuesto Clínica Ruiz",summary:"Total 350 euros",data:{total:"{{suma}}"}}}]};
let r=await post("/api/sops",sop); console.log("\n2 SOP",r.s,JSON.stringify(r.j).slice(0,300));
const crea=async(extra:any,title:string)=>{const r=await dentro(()=>ag.createTask(yo,{kind:"sop",title,prompt:title,input:{sopId:sop.id},...extra})).then((j:any)=>({s:201,j}),(e:any)=>({s:e.status??500,j:e.message})) as any;console.log("  tarea",title,r.s,r.s<300?`assignedTo=${r.j.assignedTo===yo?"PERSONA":r.j.assignedTo} role=${r.j.state?.roleId}`:JSON.stringify(r.j).slice(0,200));return r.j};
const a=await crea({},"Presupuesto Clínica Ruiz A"), b=await crea({assignedTo:M},"Presupuesto Clínica Ruiz B"), c=await crea({roleId:M},"Presupuesto Clínica Ruiz C");
for(let i=0;i<6;i++)await ag.worker.tick().catch((e:any)=>console.log("tick",e.message));
for(const t of [a,b,c])if(t?.id){const x=await dentro(()=>ag.db.get(yo,"tasks",t.id)) as any;console.log("  fin",x?.title,x?.status,"| result:",String(x?.result).slice(0,140),"| error:",x?.error)}
const cg=ag.cognitionV2; for(let i=0;i<8;i++){while(await cg.projector.tick(T));while(await cg.receiptMemories.tick(T));} await cg.knowledge?.tick(T);
const ev=await h.db.rawQuery("SELECT event->>'type' t,count(*)::int n,count(event->'payload'->>'title')::int titulo,min(event->'payload'->>'actorId') actor FROM cognition_v2_events WHERE tenant=$1 AND event->>'type' NOT LIKE 'cognition.%' GROUP BY 1 ORDER BY 1",[T]); console.log("\n3 SUCESOS",JSON.stringify(ev.map((x:any)=>({...x,actor:x.actor===yo?"PERSONA":x.actor}))));
const me=await h.db.rawQuery("SELECT data->>'memoryKind' k,data->>'body' b,data->>'title' ti FROM cognition_v2_objects WHERE tenant=$1 AND kind='memory' ORDER BY 1",[T]);
console.log("\n4 RECUERDOS",me.length,JSON.stringify(me.reduce((o:any,x:any)=>(o[x.k]=(o[x.k]??0)+1,o),{}))); for(const k of ["episodic","procedural","autobiographical"]){const x=me.find((y:any)=>y.k===k) as any;if(x)console.log("  ",k,x.ti,x.b.slice(0,330))}
console.log("  ¿algún recuerdo nombra Clínica Ruiz?",me.some((x:any)=>/Ruiz/.test(x.b+x.ti)));
for(const [q,who] of [["¿Qué has hecho hoy?",M],["¿Cuánto salió el presupuesto de Clínica Ruiz?",M],["Buenos días",M],["¿Qué ha hecho Marcos hoy?","agntia-laia"]] as const){const t=await di(q,who);const l=t.prompt; console.log(`\n5 «${q}» a ${who}`,"| nombra Ruiz:",["A","B","C"].filter(x=>l.includes("Clínica Ruiz "+x)).join("")||"no","| 350:",/350/.test(l),"| recuerdos JSON crudo:",(l.match(/effectConfirmation/g)||[]).length); const i=l.indexOf("trabajos\":");if(i>0)console.log("   ",l.slice(i,i+330));const j=l.indexOf("effectConfirmation");if(j>0)console.log("    crudo:",l.slice(Math.max(0,j-220),j+60).replace(/\n/g," "))}
const {subscribeToBus}=await import(R+"apps/server/src/engine/reactions/engine.ts"); subscribeToBus((await import(R+"apps/server/src/engine/events/subscriber.ts")).globalSubscribers,ag.reactions);
// 6 Reacción
const f=await post("/api/fichas/clientes",{id:randomUUID(),nombre:"Panadería Sol",estado:"Cliente"}); const f2=f.s===404?await post("/api/empresa/fichas/clientes",{id:randomUUID(),nombre:"Panadería Sol",estado:"Cliente"}):f; await new Promise(r=>setTimeout(r,800));
const ideas=await dentro(()=>ag.db.list(yo,"ideas")) as any[]; console.log("\n6 FICHA",f2.s,"ideas:",ideas.map(x=>x.title+"/"+x.kind+"/"+x.status).join("; "));
// 7 Reloj
r=await post("/api/sops",{...sop,id:"cada-minuto",name:"Resumen automático",trigger:{type:"cron",value:"every:1m"}});console.log("\n7 CRON alta",r.s); 
await (ag as any).evaluateSopTriggers(); const ts=(await dentro(()=>ag.db.list(yo,"tasks")) as any[]).filter(x=>/cron/.test(x.title)); console.log("  tareas nacidas del reloj:",ts.length,ts[0]&&`assignedTo=${ts[0].assignedTo===yo?"PERSONA":ts[0].assignedTo} role=${ts[0].state?.roleId}`);
for(let i=0;i<3;i++)await ag.worker.tick(); const z=(await dentro(()=>ag.db.list(yo,"tasks")) as any[]).find(x=>/cron/.test(x.title));console.log("  acaba:",z?.status,z?.error);

// 8 Marcos usa sus herramientas
usa=async(t:any)=>{usa=null;const w=await t.read_work.execute({});console.log("\n8 read_work contiene 350:",/350/.test(JSON.stringify(w)),"Ruiz:",/Ruiz/.test(JSON.stringify(w)));
 console.log("  resultado guardado:",JSON.stringify((w.tasks??[]).find((x:any)=>/Ruiz B/.test(x.title))?.result)?.slice(0,200));
 const c=await t.ficha_crear.execute({donde:"clientes",nombre:"Ferretería Luna",datos:{}});console.log("  Marcos crea ficha:",JSON.stringify(c).slice(0,150));
 const d=await t.documento_crear.execute({titulo:"Carta Luna",texto:"Hola",contenido:"Hola"}).catch((e:any)=>e.message);console.log("  Marcos crea documento:",JSON.stringify(d).slice(0,200));
 const e=await t.prepare_event.execute({title:"Reunión con Luna",start:"2027-01-10T10:00:00+01:00",end:"2027-01-10T11:00:00+01:00",attendees:[]}).catch((e:any)=>e.message);console.log("  Marcos prepara reunión:",JSON.stringify(e).slice(0,250));};
await di("Crea la ficha de Luna",M);
const pend=(await dentro(()=>h.server.actions.db?ag.db.list(yo,"actions"):ag.db.list(yo,"actions")) as any[]).filter(x=>/Luna/.test(x.title)); for(const x of pend){const r=await post(`/api/actions/${x.id}/decide`,{decision:"approve",hash:x.hash,action:"approve",approve:true});console.log("  aprobar:",x.title,r.s,r.j?.status??JSON.stringify(r.j).slice(0,160))}
const vuelta=async()=>{for(let i=0;i<8;i++){while(await cg.projector.tick(T));while(await cg.receiptMemories.tick(T));}cg.knowledge.restUntil?.clear?.();await cg.knowledge?.tick(T)};await vuelta();
const ev2=await h.db.rawQuery("SELECT event->>'type' t,event->'payload' p FROM cognition_v2_events WHERE tenant=$1 AND event->>'type' IN ('ficha.changed','action.executed','action.failed','action.approved')",[T]);console.log("  sucesos:",ev2.map((x:any)=>x.t+(x.p.agente?" agente="+x.p.agente:"")+(x.p.title?" «"+x.p.title+"»":"")).join("; "));
const me2=await h.db.rawQuery("SELECT data->>'memoryKind' k,data->>'body' b FROM cognition_v2_objects WHERE tenant=$1 AND kind='memory'",[T]) as any[];console.log("  recuerdos ahora",me2.length,"nombran Luna:",me2.filter(x=>/Luna/.test(x.b)).length);
for(const q of ["¿Qué has hecho hoy con Luna?","¿Qué has hecho hoy?"]){const l=(await di(q,M)).prompt;console.log("  «"+q+"» Luna en el contexto:",(l.match(/[^{]{0,120}Luna[^}]{0,120}/g)??[]).slice(0,3))}
// 9 aceptar la idea
const id=ideas.find(x=>/Sol/.test(x.title));if(id){const t=await dentro(()=>ag.decideIdea(yo,id.id,"accept")) as any;const k=(await dentro(()=>ag.db.list(yo,"tasks")) as any[]).find(x=>/Sol/.test(x.title));console.log("\n9 idea aceptada → tarea",k?.kind,"assignedTo="+(k?.assignedTo===yo?"PERSONA":k?.assignedTo),"role="+k?.state?.roleId)}
console.log("\nllamadas a internet bloqueadas:",fuera); await h.cerrar(); process.exit(0);
