// MT10: executive view of observed evidence, not a second observatory.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { git, outDir, read, table } from "./lib/common.ts";
const dir=outDir();
function load(name:string){try{return JSON.parse(read(join(dir,name+".json")))}catch{return null}}
const gates=load("auditorias")?.data?.gates;
const testEvidence=load("tests-salud")?.data;
const tests=testEvidence?.summary;
const camp=load("campanas"), conv=load("convergencias")?.data;
const rt=load("runtime")?.data, children=load("repos-hijos")?.data;
const business=load("consumo-recibos")?.data, evolution=load("empresa-evolucion")?.data;
const circuit=load("circuito-determinista")?.data;
const infra=load("infra-observabilidad")?.data, dep=load("dependencias")?.data;
const status=(v:unknown)=>v===true?"OBSERVADO":v===false?"INCOMPLETO":"NO_DATA";
const n=(x:unknown)=>typeof x==="number"&&Number.isFinite(x)?String(x):"NO_DATA";
const count=(x:unknown)=>Array.isArray(x)?String(x.length):"NO_DATA";
const day=new Date().toISOString().slice(0,10);
const priorities:{level:string;action:string;source:string}[]=[];
const add=(level:string,action:string,source:string)=>priorities.push({level,action,source});
if(!Array.isArray(gates))add("P0","Recuperar evidencia de los gates","auditorias");
else for(const g of gates.filter((g:{ok:boolean})=>!g.ok))add("P1","Revisar gate "+g.name,"auditorias");
if(testEvidence?.complete!==true)add("P1","Recuperar resultado completo de la suite","tests-salud");
if(dep?.auditComplete!==true)add("P1","Recuperar auditoría de vulnerabilidades","dependencias");
if(!rt?.connected)add("P0","Restaurar conexión autorizada con producción","runtime");
else if(!rt.complete)add("P1","Completar cobertura de empresas","runtime");
if((dep?.vulnerabilities?.critical??0)>0)add("P0","Evaluar vulnerabilidades críticas","dependencias");
for(const co of business?.companies??[]){
 const t=co.effects?.totals;
 if(t&&(t.uncertain??0)>0)add("P0","Reconciliar efectos inciertos en "+co.tenantId+"; no repetirlos","consumo-recibos");
 if(t&&((t.pending??0)+(t.accepted_unconfirmed??0))>0)add("P1","Verificar efectos pendientes en "+co.tenantId,"consumo-recibos");
}
if(camp?.collisions?.length)add("P1","Reconciliar archivos compartidos por campañas","campanas");
if(!children?.complete)add("P1","Completar observación de repos hijos","repos-hijos");
if(!business?.complete)add("P1","Recuperar evidencia de consumo y recibos","consumo-recibos");
if(!evolution?.complete)add("P1","Recuperar evolución de la empresa","empresa-evolucion");
if(!circuit?.complete)add("P1","Recuperar evidencia del circuito determinista","circuito-determinista");
for(const co of circuit?.companies??[])if(co.consumers?.some((x:{deadLetters:number})=>x.deadLetters>0))add("P0","Revisar cartas muertas en "+co.tenantId+"; no reenviar automáticamente","circuito-determinista");
if(infra?.status!=="OBSERVED")add("P1","Verificar métricas de producción","infra-observabilidad");
priorities.sort((a,b)=>a.level.localeCompare(b.level));
const signals=read(join(dir,"README.md")).split(/^## Señales de desvío[^\n]*\n/m)[1]?.split(/^## Informes/m)[0]?.trim()||"NO_DATA";
const lines=[
 "# Informe diario de dirección · "+day,
 "Generado: "+new Date().toISOString()+" · SHA: "+git("rev-parse","HEAD")+" · Run: "+(process.env.GITHUB_RUN_ID??"local"),
 "", "## 1. Estado ejecutivo",
 ...table(["Ámbito","Evidencia"],[
 ["Gates",Array.isArray(gates)?gates.filter((g:{ok:boolean})=>g.ok).length+"/"+gates.length:"NO_DATA"],
 ["Tests", (testEvidence?.complete===true?"TAP completo":"INCOMPLETO")+" · pasan "+n(tests?.pass)+" · fallan "+n(tests?.fail)],
 ["Producción",status(rt?.connected)+" · cobertura "+status(rt?.complete)],
 ["Repos hijos",status(children?.complete)],
 ["Empresa y métodos",status(evolution?.complete)],
 ["Consumo y recibos",status(business?.complete)],
 ["Métricas",infra?.status??"NO_DATA"],
 ["Circuito determinista",status(circuit?.complete)],
 ["Facturación real","NO_VERIFICADO"]
 ]),
 "", "## 2. Prioridades propuestas para hoy",
 "Son propuestas de revisión, no órdenes de ejecución ni certificaciones.",
 ...table(["Prioridad","Acción","Evidencia"],priorities.map(p=>[p.level,p.action,"["+p.source+"]("+p.source+".md)"])),
 "", "## 3. Desarrollo, campañas y convergencia",
 "- Commits recientes en el SHA observado (últimas 24 h): "+(git("rev-list","--count","--since=24 hours ago","HEAD")||"NO_DATA"),
 "- Ramas activas observadas: "+count(camp?.heads),
 "- Archivos en colisión: "+count(camp?.collisions),
 "- Agentes con entregas catalogadas (histórico, no entregas de ayer): "+count(camp?.agents),
 "- Convergencias con pendientes: "+(Array.isArray(camp?.convergences)?String(camp.convergences.filter((x:{pending:unknown[]})=>x.pending.length).length):"NO_DATA"),
 "- Ramas con conflictos: "+(Array.isArray(conv?.branches)?String(conv.branches.filter((x:{conflictsWithMain?:unknown[]})=>x.conflictsWithMain?.length).length):"NO_DATA"),
 "- [Código](codigo.md) · [Campañas](campanas.md) · [Convergencias](convergencias.md)",
 "", "## 4. Empresas, agentes y negocio",
 ...((rt?.companies??[]).map((co:{tenantId:string;turns:unknown;sops:unknown;firing?:unknown[]})=>"- Empresa "+co.tenantId+": "+n(co.turns)+" turnos; "+n(co.sops)+" SOPs; alertas "+count(co.firing))),
 ...((business?.companies??[]).map((co:{tenantId:string;effects?:{total:number};learning?:{methodUse?:unknown[]}})=>"- Empresa "+co.tenantId+": recibos "+n(co.effects?.total)+"; grupos de método/revisión observados "+count(co.learning?.methodUse))),
 "- [Circuito determinista](circuito-determinista.md)",
 "- [Runtime](runtime.md) · [Evolución](empresa-evolucion.md) · [Consumo y recibos](consumo-recibos.md)",
 "", "## 5. Seguridad, instalaciones e infraestructura",
 "- Vulnerabilidades críticas: "+n(dep?.vulnerabilities?.critical)+" · altas: "+n(dep?.vulnerabilities?.high),
 "- Instalación efectiva en producción de todos los hijos: NO_VERIFICADO. [Evidencia del API](instalaciones-runtime.md).",
 "- Recepción efectiva de Grafana, Sentry y OTLP: NO_VERIFICADO por esta vista.",
 "- [Dependencias](dependencias.md) · [Repos hijos](repos-hijos.md) · [Infraestructura](infra-observabilidad.md)",
 "", "## 6. Señales de desvío",signals,
 "", "## 7. Índice completo","[Consultar todos los informes](README.md)",
 "", "La ausencia de datos no demuestra ausencia de errores. Este informe no sustituye los gates ni los recibos del Kernel."
];
writeFileSync(join(dir,"00-resumen-ejecutivo.md"),lines.join("\n")+"\n");
writeFileSync(join(dir,"ALERTAS.md"),"# Alertas del observatorio · "+day+"\n\n"+signals+"\n");
writeFileSync(join(dir,"direccion.json"),JSON.stringify({day,sha:git("rev-parse","HEAD"),runId:process.env.GITHUB_RUN_ID??null,priorities},null,2)+"\n");
