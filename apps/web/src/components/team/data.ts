// TEAM_DATA_V1 - modelo de la vista "Equipo": personas y agentes IA en la misma
// ficha. En una sesion real se mapea lo que ya devuelven /api/company y
// /api/agent/roles; los datos de ejemplo viven en ../demo/team.ts, que a su vez
// toma las identidades de ../demo/fixtures.ts.
import type { AgentRole } from "../../api/agents";
import type { CompanyOverview } from "../../api/company";

export type TeamKind = "human" | "ai";
export type TeamStatus = "disponible" | "trabajando" | "pausa" | "activo" | "inactivo";

export interface TeamMember {
  id: string;
  kind: TeamKind;
  name: string;
  role: string;
  email?: string;
  status: TeamStatus;
  work: string;
  /** Carga de trabajo del dia (0-100). Solo existe en el demo. */
  load?: number;
  activity: string[];
  active: boolean;
  /** Agentes: ficha que ya existia en /api/agent/roles. */
  objetivo?: string;
  sops?: string[];
  memories?: { kind: string; text: string }[];
}

export const STATUS_LABEL: Record<TeamStatus, string> = {
  disponible: "Disponible",
  trabajando: "Trabajando",
  pausa: "En pausa",
  activo: "Activo · disponibilidad no medida",
  inactivo: "Inactivo",
};

export function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/* --------------------------------------------------------------- real */

const ROLE_LABEL: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Miembro",
};

/** Real roster: membership and role records are descriptive, not C9 grants.
 * Names are never identity joins. Role IDs may be owner-local: ambiguous
 * records deliberately receive no profile or assignment. */
export function teamFromOverview(overview: CompanyOverview, roles: AgentRole[],expectedTenant?:string): TeamMember[] {
 const unique=(ids:string[])=>new Set(ids).size===ids.length;
 const id=(v:unknown)=>typeof v==="string"&&v.trim().length>0&&v.length<=200;
 const name=(v:unknown)=>typeof v==="string"&&v.trim().length>0&&v.length<=1000;
 if(!overview?.tenant||!id(overview.tenant.id)||(expectedTenant!==undefined&&overview.tenant.id!==expectedTenant))throw Error("Empresa del equipo no verificable");
 if(!Array.isArray(overview.members)||!Array.isArray(overview.agents)||!Array.isArray(overview.tasks?.recent)||
    !Array.isArray(roles)||overview.members.some(m=>!m||!id(m.userId)||!name(m.name)||typeof m.email!=="string"||!["owner","admin","member"].includes(m.role)||typeof m.active!=="boolean")||overview.agents.some(a=>!a||!id(a.id)||!id(a.owner)||!name(a.name)||typeof a.active!=="boolean")||overview.tasks.recent.some(t=>!t||!id(t.id)||!id(t.owner)||!name(t.title)||typeof t.status!=="string"||typeof t.updatedAt!=="string"||!Number.isFinite(Date.parse(t.updatedAt))||(t.assignedTo!==undefined&&!id(t.assignedTo)))||!unique(overview.tasks.recent.map(t=>JSON.stringify([t.owner,t.id])))||!unique(overview.members.map(m=>m.userId))||
    !unique(overview.agents.map(a=>JSON.stringify([a.owner,a.id]))))throw Error("Identidades del equipo no verificables");
 const people:TeamMember[]=overview.members.map(member=>({
  id:"user-"+member.userId,kind:"human",name:member.name,role:ROLE_LABEL[member.role]??member.role,
  email:member.email,status:member.active?"activo":"inactivo",active:member.active,
  work:"Actividad actual no verificada",activity:[]
 }));
 const agents:TeamMember[]=overview.agents.map(agent=>{
  const uniqueId=overview.agents.filter(a=>a.id===agent.id).length===1;
  // The legacy roles endpoint is owner-scoped; no owner binding in its payload.
  // Never attach private memory, SOPs or profiles from it to a tenant roster.
  const tasks=uniqueId&&agent.active?overview.tasks.recent.filter(t=>t.assignedTo===agent.id&&t.owner===agent.owner&&t.status==="running"):[];
  return {id:"agent-"+JSON.stringify([agent.owner,agent.id]),kind:"ai",name:agent.name,role:"Agente IA",
   status:!agent.active?"inactivo":tasks.length?"trabajando":"activo",active:agent.active,
   work:tasks[0]?.title??"Sin ejecución verificada en la muestra reciente",activity:[]};
 });
 return [...people,...agents];
}
/** Ficha de un AgentRole recien creado, para pintarla sin recargar todo. */
export function teamMemberFromRole(role: AgentRole): TeamMember {
  return {
    id: `agent-${role.id}`,
    kind: "ai",
    name: role.name,
    role: "Agente IA",
    status: role.active ? "disponible" : "pausa",
    work: role.objetivo || "Sin trabajo en curso",
    activity: [],
    active: role.active,
    objetivo: role.objetivo,
    sops: role.sops,
    memories: role.memories.map((memory) => ({ kind: memory.kind, text: memory.text })),
  };
}
