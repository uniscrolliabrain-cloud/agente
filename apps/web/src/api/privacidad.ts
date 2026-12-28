// PRIVACIDAD_V1 - qué pasa con lo hablado al borrar un chat, y si se quiere el correo de cada semana.
import { apiFetch } from "./client";
export interface Privacidad { olvidar: boolean; semanal: boolean }
export const readPrivacidad = (signal?: AbortSignal) => apiFetch<Privacidad>("/api/privacidad", { signal });
export const setPrivacidad = (change: Partial<Privacidad>) => apiFetch<Privacidad>("/api/privacidad", { method: "PUT", body: change });
export const olvidarTodo = () => apiFetch<{ chats: number; recuerdos: number }>("/api/privacidad/olvidar-todo", { method: "POST", body: { seguro: true } });
