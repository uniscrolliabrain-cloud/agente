import {apiFetch} from "./client";
import type {MemoryKind,Ref,Detail} from "../workspaces/knowledge-v1/knowledge-read-model";
export const recallKnowledge=(kind:MemoryKind,signal:AbortSignal)=>apiFetch<{hits:Ref[];degraded:boolean;reason:string|null}>(`/api/cognition-v2/memories?kind=${kind}&limit=50`,{signal});
export const readKnowledge=(id:string,signal:AbortSignal)=>apiFetch<Detail>(`/api/cognition-v2/references/${encodeURIComponent(id)}`,{signal});
