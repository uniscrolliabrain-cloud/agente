// ELIA_V1 - hablar con Elia y ver o borrar lo que recuerda.
import { apiFetch } from "./client";

export interface PorDentro { acto: string; marco?: string; lado?: string; viene?: string; callo: { texto: string; pegas: string[] }[] }
export interface Linea { id: string; de: "persona" | "elia"; texto: string; at: string; aviso?: "peligro" | "limite"; va?: string; motor?: string; mente?: PorDentro; plan?: string }
export interface Duda { id: string; pregunta: string; pantalla?: string; veces: number; at: string }
export interface Leccion { id: string; pregunta: string; respuesta: string; at: string }
export interface Recuerdo { id: string; texto: string; at: string }
export const readElia = (signal?: AbortSignal) => apiFetch<{ lineas: Linea[]; despierta: boolean; dirige: boolean; fuera: boolean }>("/api/elia", { signal });
export const wakeElia = () => apiFetch<{ ok: boolean }>("/api/elia/despertar", { method: "POST", body: {} });
export const tellElia = (texto: string, pantalla?: string, signal?: AbortSignal) => apiFetch<{ lineas: Linea[]; recuerdo: boolean }>("/api/elia", { method: "POST", body: { texto, ...(pantalla ? { pantalla } : {}) }, signal });
export const clearElia = () => apiFetch<{ ok: boolean }>("/api/elia", { method: "DELETE" });
export const readEliaMemories = () => apiFetch<{ recuerdos: Recuerdo[] }>("/api/elia/recuerdos");
export const forgetEliaMemory = (id: string) => apiFetch<{ ok: boolean }>(`/api/elia/recuerdos/${encodeURIComponent(id)}`, { method: "DELETE" });
export const readEliaLessons = () => apiFetch<{ dudas: Duda[]; lecciones: Leccion[] }>("/api/elia/aprender");
export const teachElia = (pregunta: string, respuesta: string, duda?: string) => apiFetch<Leccion>("/api/elia/aprender", { method: "POST", body: { pregunta, respuesta, ...(duda ? { duda } : {}) } });
export const dropElia = (que: "dudas" | "lecciones", id: string) => apiFetch<{ ok: boolean }>(`/api/elia/aprender/${que}/${encodeURIComponent(id)}`, { method: "DELETE" });
export interface Motores { motor: string; casa: string[]; fuera: { id: string; nombre: string }[] }
export const readEliaMotor = () => apiFetch<Motores>("/api/elia/motor");
export const setEliaMotor = (motor: string) => apiFetch<Motores>("/api/elia/motor", { method: "PUT", body: { motor } });
