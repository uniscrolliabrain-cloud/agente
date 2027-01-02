// SALA_V1 - lo que la pantalla del patrimonio pide al servidor. Son las mismas operaciones que usan los agentes y los procedimientos.
import { apiFetch } from "./client";
import type { Mapa } from "../../../../packages/domain/src/patrimonio/mapa";
import type { Clase, Estado, Prueba } from "../../../../packages/domain/src/patrimonio/relaciones";
import type { Ambito, ClasePieza, Pieza, Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos";
export type { Ambito, Clase, ClasePieza, Estado, Mapa, Pieza, Prueba, Tarjeta };

export const hacer = <T>(que: string, datos: object = {}, signal?: AbortSignal) => apiFetch<T>(`/api/patrimonio/hacer/${que}`, { method: "POST", body: datos, ...(signal ? { signal } : {}) });
export interface Union { id: string; de: string; clase: Clase; a: string; por: string; estado: Estado; confianza: number; pruebas: Prueba[]; autor: { nombre: string; clase: string } }
export interface Explorado { centro: Tarjeta | null; nudos: (Tarjeta & { lejos: number; uniones: number })[]; uniones: Union[]; mas: number; contexto: { esta_en: Tarjeta[]; procedencia: { autor?: { nombre: string }; creada?: string; version?: number; estado?: string; pruebas?: Prueba[]; origen?: string; cambiado?: string } | null; permisos: Record<string, string> } | null }
export interface Rama { nudo: string | null; nombre: string; cosas: Tarjeta[]; ramas: Rama[] }
export interface Suceso { at: string; que: string; sobre: string; quien: string; nombre: string }
export interface Hallado extends Tarjeta { por: string; texto: string; prueba?: Prueba }
export interface Respuesta { respuesta: string; fuentes: { nudo: string; que: string; nombre: string; dice: string; prueba?: Prueba }[]; significado?: boolean }
export interface Punto { nudo: string; clave?: string; nombre: string; sitio: string; esta: boolean; vigente: boolean; cita: string; contexto: { id: string; quien: string; texto: string; at: string; es: boolean }[] }
export interface Hallazgo { id: string; que: string; dice: string; nudos: string[]; nombres: string[]; une?: { de: string; clase: Clase; a: string; por: string }; grave: boolean }
export interface Nota { total: number | null; criterios: { id: string; nombre: string; nota: number | null; seguro: number; por: string }[]; juicio: string; mejorar: string[]; faltan: string[]; suspende: string[]; aviso: string }
export interface Repaso { proceso: string; nombre: string; mirado: number; bien: boolean; hallazgos: Hallazgo[]; nota: Nota | null; lineas: string[] }
export interface Apartado { titulo: string; dice?: string; cosas: Tarjeta[]; faltan: number; secciones: Apartado[] }
export interface UnionLista extends Union { desde: Tarjeta; hasta: Tarjeta }
export interface Mesa { pieza: Pieza; secciones: Apartado[]; archivos: Tarjeta[]; chats: Tarjeta[]; procedimientos: Tarjeta[]; decisiones: Tarjeta[]; propuestas: Tarjeta[]; aceptado: Tarjeta[]; mapas: Tarjeta[]; uniones: { id: string; de?: Tarjeta; clase: Clase; a?: Tarjeta; por: string; estado: Estado }[]; evidencias: { de: string; prueba: Prueba }[]; huecos: Hallazgo[]; propuestas_neo: Hallazgo[]; tiempo: Suceso[] }
export interface Encargo { id: string; pedido: string; forma: "enfoques" | "equipo"; estado: "trabajando" | "lista" | "parada" | "elegida"; aviso: string; elegida: string | null; mejores: string[]; versiones: { id: string; agente: string; nombre: string; enfoque: string; fase: string; vuelta: number; resumen: string; tiene: { documentos: string[]; conocimiento: string[]; carpetas: string[] }; nota: Nota | null; propuesta: string; fallo: string }[] }
export interface Programacion { id: string; pedido: string; forma: "enfoques" | "equipo"; cada_horas: number; activa: boolean; proxima: string; ultimo?: string; aviso: string; creada: string }
export interface Lote { id: string; nombre: string; estado: "trabajando" | "para_revisar" | "parado"; aviso: string; total: number; hechos: number; repetidos: number; conflictos: number; fallos: number; fichas: number; propuestas: number; archivos: { id: string; nombre: string; estado: string; dice: string; nudo: string }[] }
export interface Conjunto { id: string; nombre: string; ramas: string[]; versiones: string[]; cambiado: string }
export interface Departamento { id: string; nombre: string; personas: string[]; version: number }
