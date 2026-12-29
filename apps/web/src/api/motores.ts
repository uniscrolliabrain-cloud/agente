// MOTORES_V1 - el modelo de cada agente y si está encendido.
import { apiFetch } from "./client";

export interface Motor { id: string; nombre: string; grupo: "casa" | "gratis" | "barato" | "potente" }
export interface Quien { id: string; nombre: string; modelo: string | null; encendido: boolean; seApaga: boolean; activo: boolean }
export interface Motores { motores: Motor[]; quienes: Quien[] }
export interface LineaGasto { nombre: string; /** Nulo: sin precio conocido. */ usd: number | null; veces: number; palabras: number; dentro?: LineaGasto[] }
export type Periodo = "hoy" | "semana" | "mes";
export interface Gasto { saldo: number | null; periodos: Record<Periodo, { cobrado: { app: number | null; code: number | null }; agentes: LineaGasto[]; modelos: LineaGasto[] }> }
export const readGasto = () => apiFetch<Gasto>("/api/motores/gasto");
export const readMotores = () => apiFetch<Motores>("/api/motores");
export const setMotor = (quien: string, body: { modelo?: string | null; encendido?: boolean }) => apiFetch<Motores>(`/api/motores/${quien}`, { method: "PUT", body });
