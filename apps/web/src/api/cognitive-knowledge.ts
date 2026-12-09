import {apiFetch} from "./client";
import type {MemoryKind,Ref,Detail} from "../workspaces/knowledge-v1/knowledge-read-model";
export const recallKnowledge=(kind:MemoryKind,signal:AbortSignal)=>apiFetch<{hits:Ref[];degraded:boolean;reason:string|null}>(`/api/cognition-v2/memories?kind=${kind}&limit=50`,{signal});
export const readKnowledge=(id:string,signal:AbortSignal)=>apiFetch<Detail>(`/api/cognition-v2/references/${encodeURIComponent(id)}`,{signal});

export const readStudyGraph=(id:string,revision:number,signal:AbortSignal)=>apiFetch<unknown>(`/api/cognition-v2/graph/${encodeURIComponent(id)}?projection=study&revision=${revision}`,{signal});
