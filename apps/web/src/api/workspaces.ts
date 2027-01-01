// WS_API_V2 - catalogo, detalle y ejecucion de vistas de workspace.
import { parseViewEnvelope,type ViewEnvelope } from "@agente/domain/view-envelope";
import { apiFetch,captureSession,type AuthSession } from "./client.ts";
import { txt } from "../i18n";

export interface WorkspaceListEntry {
  id: string;
  slug: string;
  family: string;
  title: string;
  reference: string;
}

export interface WorkspaceViewDefinition {
  id: string;
  intent: string;
  kind: string;
  title: string;
  query: string;
  actions: string[];
}

export interface WorkspaceDetail {
  manifest: {
    id: string;
    slug: string;
    family: string;
    title: string;
    reference: string;
    status?: string;
    version?: number;
    [key: string]: unknown;
  };
  capabilities: string[];
  views: string[];
  viewDefinitions: WorkspaceViewDefinition[];
  commands: string[];
  queries: string[];
}

export async function listWorkspaces(signal?:AbortSignal): Promise<WorkspaceListEntry[]> {
  const pending=captureSession();
  const result=await apiFetch<WorkspaceListEntry[]>("/api/workspaces",{signal});
  pending.assertCurrent();
  if(!Array.isArray(result)||result.some(row=>!row||
    [row.id,row.slug,row.family,row.title,row.reference].some(value=>typeof value!=="string"||!value.trim()))||
    new Set(result.map(row=>row.id)).size!==result.length)
    throw Error(txt("Catálogo de workspaces inválido"));
  return result;
}

export async function getWorkspaceDetail(id:string,signal?:AbortSignal):Promise<WorkspaceDetail>{
  const pending=captureSession();
  const result=await apiFetch<WorkspaceDetail>(`/api/workspaces/${encodeURIComponent(id)}`,{signal});
  pending.assertCurrent();
  if(!result||result.manifest?.id!==id||!Array.isArray(result.viewDefinitions)||
    result.viewDefinitions.some(v=>!v||typeof v.id!=="string"||!v.id||typeof v.query!=="string"||!v.query.trim()||!Array.isArray(v.actions)||
      v.actions.some(a=>typeof a!=="string"||!a.trim())||new Set(v.actions).size!==v.actions.length)||
    new Set(result.viewDefinitions.map(v=>v.id)).size!==result.viewDefinitions.length)
    throw Error(txt("Definición de workspace inválida"));
  return result;
}

export async function getWorkspace(id: string): Promise<WorkspaceDetail | null> {
  return getWorkspaceDetail(id);
}

/** Validate serving identity, never convert a synthetic fixture into live data. */
export function requireSessionView(raw:unknown,session:AuthSession|null,expected:{workspaceId?:string;viewId?:string;entityId?:string}={}):ViewEnvelope{
  const envelope=parseViewEnvelope(raw);
  if(!session?.tenantId||!envelope||!envelope.permissions.canView||envelope.tenantId!==session.tenantId||
    (expected.workspaceId&&envelope.workspaceId!==expected.workspaceId)||
    (expected.entityId&&envelope.source.entityId!==expected.entityId))
    throw Error(txt("Vista inválida o no autorizada"));
  const demo=session.token==="demo:interfaz";
  if(demo?envelope.source.provider!=="interfaz":envelope.source.provider!=="workspace")
    throw Error(txt("Procedencia de vista incompatible con la sesión"));
  if(expected.viewId){
    const expectedId=demo?`view-${expected.workspaceId}-${expected.viewId}`:`${expected.workspaceId}:${expected.viewId}`;
    if(envelope.id!==expectedId)throw Error(txt("Identidad de vista incompatible"));
  }
  return envelope;
}
export async function getWorkspaceView(id:string,viewId:string,signal?:AbortSignal):Promise<ViewEnvelope>{
  const pending=captureSession();
  const result=await apiFetch<{view:unknown}>(`/api/workspaces/${encodeURIComponent(id)}/view`,
    {method:"POST",body:{viewId},signal});
  pending.assertCurrent();
  return requireSessionView(result?.view,pending.session,{workspaceId:id,viewId});
}
