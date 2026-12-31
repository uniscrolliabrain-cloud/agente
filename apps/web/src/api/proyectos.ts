// PROYECTOS_V1 - lo que la pantalla de proyectos pide al servidor. Son las mismas operaciones que usan los agentes.
import type { Ambito, ClasePieza, Pieza, Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos";
import { hacer, type Suceso } from "./sala";
import { leePermisos, type PedidoPermiso } from "./archivos";

export interface ResumenProyecto { id: string; nombre: string; texto: string; estado: Pieza["estado"]; ambito: Ambito; total: number; hechas: number; en_marcha: number; toca: string; creada: string; cambiada: string }
export interface TarjetaProyecto extends Tarjeta { que_es?: ClasePieza; responsable?: string; fecha?: string }
export interface Grupo { titulo: string; dice?: string; cosas: TarjetaProyecto[]; faltan: number }
export interface ProyectoAbierto { pieza: Pieza; puede: boolean; columnas: Grupo[]; apartados: Grupo[]; ultimo: Suceso[] }
export interface ListaProyectos { proyectos: ResumenProyecto[]; preparados: { clave: string; nombre: string; tarjetas: number }[]; antiguos: { id: string; nombre: string }[] }

export const listaProyectos = (signal?: AbortSignal) => hacer<ListaProyectos>("proyectos", {}, signal);
export const abreProyecto = (id: string, signal?: AbortSignal) => hacer<ProyectoAbierto>("proyecto", { id }, signal);
export const nuevoProyecto = (x: { id: string; nombre: string; texto?: string; contenido?: string; ambito?: Ambito }) => hacer<Pieza>("proyecto_nuevo", x);
export const ponPreparado = (clave: string) => hacer<Pieza>("proyecto_preparado", { clave });
export const mueve = (proyecto: string, nudo: string, a: string, antes?: string) => hacer<Pieza>("proyecto_mover", { proyecto, nudo, a, ...(antes ? { antes } : {}) });
export const saca = (proyecto: string, nudo: string, de: string) => hacer<Pieza>("colocar", { pieza: proyecto, nudo, seccion: de, quitar: true });

/** Uno de la versión anterior de la app. El antiguo no se toca. */
export const trae = (id: string) => hacer<Pieza>("proyecto_traer", { id });
export const deshaz = (id: string, rehacer = false) => hacer<{ hecho: string }>("proyecto_deshacer", { id, rehacer });
/** Lo que un agente quiere hacer aquí en tu nombre y espera tu sí. */
export const pedidosDe = async (id: string | null): Promise<PedidoPermiso[]> => (await leePermisos(null).catch(() => ({ pedidos: [] as PedidoPermiso[] }))).pedidos.filter((p) => p.op === "persona" && (id === null || p.clave === `pieza:${id}`));
