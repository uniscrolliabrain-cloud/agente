import { txt } from "../../i18n";
export type StudyNode={id:string;tenantId:string;revision:number;kind:"memory"|"card"|"claim";title:string;epistemic:string;lifecycle:string;createdAt:string;expiresAt?:string};
type Endpoint={id:string;tenantId:string;revision:number;kind:string};
type StudyEdge={id:string;tenantId:string;from:Endpoint;to:Endpoint;relation:"derived_from"};
export type StudyGraph={tenantId:string;root:Pick<StudyNode,"id"|"revision"|"kind">;nodes:StudyNode[];edges:StudyEdge[];truncated:boolean;authority:"none";generatedAt:string;sourceAsOf:null};
const key=(n:Pick<StudyNode,"id"|"revision"|"kind">)=>JSON.stringify([n.id,n.revision,n.kind]);
const id=(v:unknown)=>typeof v==="string"&&v.length>0&&v.length<=200;
export function validateStudyGraph(raw:unknown,tenant:string,root:Pick<StudyNode,"id"|"revision"|"kind">,now=Date.now()):StudyGraph{
 const g=raw as StudyGraph;
 if(g?.tenantId!==tenant||g.authority!=="none"||!g.root||key(g.root)!==key(root)||typeof g.truncated!=="boolean"||g.sourceAsOf!==null||!Number.isFinite(Date.parse(g.generatedAt))||!Array.isArray(g.nodes)||g.nodes.length>50||!Array.isArray(g.edges)||g.edges.length>250)throw Error(txt("Estudio no verificable"));
 const keys=new Set<string>();
 for(const n of g.nodes){
  if(!n||!id(n.id)||n.tenantId!==tenant||!Number.isSafeInteger(n.revision)||n.revision<1||!["memory","card","claim"].includes(n.kind)||typeof n.title!=="string"||n.title.length>160||!["reported_fact","inference","hypothesis","unknown","contradicted","verified_fact"].includes(n.epistemic)||n.lifecycle!=="active"||!Number.isFinite(Date.parse(n.createdAt))||(n.expiresAt!==undefined&&!(Date.parse(n.expiresAt)>now))||keys.has(key(n)))throw Error(txt("Referencia de estudio inválida"));
  keys.add(key(n));
 }
 if(!keys.has(key(root)))throw Error(txt("Raíz no disponible"));
 const ids=new Set<string>();
 for(const e of g.edges){
  if(!e||!id(e.id)||ids.has(e.id)||e.tenantId!==tenant||e.relation!=="derived_from"||!e.from||!e.to||e.from.tenantId!==tenant||e.to.tenantId!==tenant||!keys.has(key(e.from as StudyNode))||!keys.has(key(e.to as StudyNode))||e.from.id===e.to.id)throw Error(txt("Relación no verificable"));
  ids.add(e.id);
 }
 return g;
}
export function studyNeighbors(g:StudyGraph,node:StudyNode){
 return g.edges.filter(e=>key(e.from as StudyNode)===key(node)||key(e.to as StudyNode)===key(node)).map(e=>({edge:e,node:g.nodes.find(n=>key(n)===key((key(e.from as StudyNode)===key(node)?e.to:e.from) as StudyNode))!}));
}
