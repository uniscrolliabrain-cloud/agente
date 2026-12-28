// Pide al servidor las voces en directo: cuáles hay, abrir una y pasarle apuntes mientras se habla.
// VOZ_DIRECTA_V1 - la llave vive en el servidor; aquí solo llega un pase de un uso.
import type { Donde, Linea } from "../voces/charla";
import { apiFetch } from "./client";

export interface Voz { id: string; name: string; perMinute: number; /** Admite apuntes en plena llamada. */ notes: boolean }
const state = () => ({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });

export const voces = () => apiFetch<{ on: boolean; voices: Voz[] }>("/api/voz-directa");
export const abrirVoz = (voice: string, said: Linea[], where: Donde, signal: AbortSignal) =>
  apiFetch<{ id: string; token: string; context: number }>("/api/voz-directa/abrir", { method: "POST", body: { voice, said, ...where, state: state() }, signal });
export const soplar = (id: string, words: string, where: Donde) =>
  apiFetch<{ sent: number }>("/api/voz-directa/apuntes", { method: "POST", body: { id, words, ...where, state: state() } });
export const direccion = (token: string) => {
  const url = new URL("/api/voz-directa/directo", window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("token", token);
  return url.href;
};
