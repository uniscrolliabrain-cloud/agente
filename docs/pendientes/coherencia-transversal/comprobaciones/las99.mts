// Ejecuta las 99 recetas del catálogo en memoria, con modelo simulado y sin red, y cuenta cómo acaban.
// Uso: env -i PATH="$PATH" HOME=/tmp node_modules/.bin/tsx --import ./tests/setup.ts docs/pendientes/coherencia-transversal/comprobaciones/las99.mts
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

const {agencySops}=await import(R+"clientes/agntia/sops.ts");
ag.userRateLimiter.takeForUser=()=>({allowed:true});ag.tenantRateLimiter.takeForTenant=()=>({allowed:true});
const ex=Object.values(ag).find((x:any)=>x&&typeof x.generateWithModel==="function") as any; let pensadas=0; console.log("ejecutor",!!ex);
if(ex)ex.generateWithModel=async()=>{pensadas++;return "Texto simulado"};
const post=(path:string,body:any)=>h.pedir("a",path,{method:"POST",body}).then(async(r:any)=>({s:r.status,j:await r.json().catch(()=>null)}));
const F=[{concepto:"Piloto",categoria:"varios",tipo:"ia",amount:36000,currency:"EUR"}];const dato=(id:string,n:string)=>n==="email"?"cliente@example.com":["presupuesto_lineas","lineas","entradas","salidas","gastos","herramientas"].includes(n)?F:["precio_actual","importe_cambio","coste_trabajo","saldo_actual"].includes(n)?10000:/_pct$/.test(n)?10:n==="start"?"2027-01-12T10:00:00":n==="end"?"2027-01-12T10:30:00":n==="leadRefs"?["lead-1"]:"dato de prueba";
let alta=0;for(const x of agencySops as any[]){const r=await post("/api/sops",x);if(r.s<300)alta++;else console.log("alta",x.id,r.s,JSON.stringify(r.j).slice(0,120))}console.log("dadas de alta",alta);
const ids:any={};for(let i=0;i<agencySops.length;i+=25){for(const x of agencySops.slice(i,i+25) as any[]){const input:any={sopId:x.id};if(x.inputs.some((n:any)=>n.name==="moneda"))input.moneda="EUR";if(x.id==="negociar-condiciones")input.minimo=5000;if(x.id==="calcular-presupuesto")input.costes=F;for(const n of x.inputs)if(n.required)input[n.name]=dato(x.id,n.name);
 await dentro(()=>ag.createTask(yo,{kind:"sop",title:x.name,prompt:x.name,input,roleId:M})).then((t:any)=>ids[t.id]=x.id,(e:any)=>console.log("crear",x.id,e.message))}
 for(let k=0;k<200;k++){await ag.worker.tick().catch(()=>{});const v=(await dentro(()=>ag.db.list(yo,"tasks",{limit:500})) as any[]).filter(t=>ids[t.id]&&["queued","running"].includes(t.status));if(!v.length)break;await new Promise(r=>setTimeout(r,20))}}
const fin=(await dentro(()=>ag.db.list(yo,"tasks",{limit:500})) as any[]).filter(t=>ids[t.id]);const g:any={};for(const t of fin)(g[t.status+(t.error?" · "+t.error.replace(/«.*?»/g,"«…»").slice(0,110):"")]??=[]).push(ids[t.id]);
for(const [k,v] of Object.entries(g) as any)console.log(v.length,k,"→",v.slice(0,8).join(", "));
let omit=0,conOmit=new Set();for(const t of fin)for(const v of Object.values(t.state?.sopResults??{}) as any[])if(v&&(v.skipped||v.failed||v.error)){omit++;conOmit.add(ids[t.id])}console.log("pasos saltados o fallidos dentro de tareas:",omit,"en",conOmit.size,"recetas; veces que pensó el modelo simulado:",pensadas);
const capm=(agencySops as any[]).filter(x=>x.steps.some((p:any)=>p.tool==="capability")).map(x=>x.id);const cap=fin.filter(t=>capm.includes(ids[t.id]));console.log("recetas con capacidad:",cap.length,"| en verde:",cap.filter(t=>t.status==="succeeded").length,"| «parcial»:",cap.filter(t=>/parcial/.test(t.result??"")).length,"| «completado»:",cap.filter(t=>/completado/.test(t.result??"")).length);
const esp=fin.filter(t=>t.status==="waiting_approval");console.log("esperan aprobación",esp.length,esp.map(t=>ids[t.id]).join(", "));
if(esp[0]){const acts=(await dentro(()=>ag.db.list(yo,"actions",{limit:300})) as any[]).filter(a=>a.status==="awaiting_review"&&a.taskId===esp[0].id);console.log("propuestas",acts.length,acts[0]?.title);const r=await post(`/api/actions/${acts[0].id}/decide`,{decision:"approve",hash:acts[0].hash});for(let k=0;k<5;k++)await ag.worker.tick();const t=await dentro(()=>ag.db.get(yo,"tasks",esp[0].id)) as any;console.log("tras el sí:",r.s,r.j?.status,"→ tarea",t.status,t.result??t.error);}
const uno=fin.find(t=>t.status==="succeeded");console.log("ejemplo result:",uno?.title,"|",uno?.result);
const ex2=fin.find(t=>conOmit.has(ids[t.id]));console.log("ejemplo saltado:",JSON.stringify(ex2?.state?.sopResults).slice(0,600),"| plan:",JSON.stringify(ex2?.plan?.map((p:any)=>[p.title,p.status])),"| status",ex2?.status,"result",ex2?.result);
console.log("internet bloqueado",fuera);await h.cerrar();process.exit(0);
