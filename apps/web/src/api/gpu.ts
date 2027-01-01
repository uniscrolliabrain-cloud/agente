// Habla con el servidor de la máquina con GPU: cómo está, sacar la orden para conectarla y desconectarla.
import { apiFetch } from "./client";

export interface EstadoGpu { estado: "nada" | "preparando" | "lista" | "cerrando"; nombre?: string; gpu?: string; desde?: string; trabajando?: boolean }
export const miraGpu = (signal?: AbortSignal) => apiFetch<EstadoGpu>("/api/gpu", { ...(signal ? { signal } : {}) });
export const ordenGpu = () => apiFetch<{ orden: string; minutos: number }>("/api/gpu/clave", { method: "POST", body: {} });
export const sueltaGpu = () => apiFetch<EstadoGpu>("/api/gpu/soltar", { method: "POST", body: {} });
