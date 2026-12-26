// MOTORES_V1 - el modelo de cada agente y si está encendido.
import { apiFetch } from "./client";

export interface Motor { id: string; nombre: string; grupo: "casa" | "gratis" | "barato" | "potente" }
export interface Quien { id: string; nombre: string; modelo: string | null; encendido: boolean; seApaga: boolean; activo: boolean }
export interface Motores { motores: Motor[]; quienes: Quien[] }
export const readMotores = () => apiFetch<Motores>("/api/motores");
export const setMotor = (quien: string, body: { modelo?: string | null; encendido?: boolean }) => apiFetch<Motores>(`/api/motores/${quien}`, { method: "PUT", body });
