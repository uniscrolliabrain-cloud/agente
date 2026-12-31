// PROYECTOS_V1 - lo que la pantalla de proyectos pide al servidor. Son las mismas operaciones que usan los agentes.
import type { Ambito, ClasePieza, Pieza, Tarjeta } from "../../../../packages/domain/src/patrimonio/tipos";
import { hacer, type Suceso } from "./sala";
import { getProject, listProjects, type Project } from "./projects";

export interface ResumenProyecto { id: string; nombre: string; texto: string; estado: Pieza["estado"]; ambito: Ambito; total: number; hechas: number; en_marcha: number; toca: string; creada: string; cambiada: string }
export interface TarjetaProyecto extends Tarjeta { que_es?: ClasePieza; responsable?: string; fecha?: string }
export interface Grupo { titulo: string; dice?: string; cosas: TarjetaProyecto[]; faltan: number }
export interface ProyectoAbierto { pieza: Pieza; puede: boolean; columnas: Grupo[]; apartados: Grupo[]; ultimo: Suceso[] }
export interface ListaProyectos { proyectos: ResumenProyecto[]; preparados: { clave: string; nombre: string; tarjetas: number }[] }

export const listaProyectos = (signal?: AbortSignal) => hacer<ListaProyectos>("proyectos", {}, signal);
export const abreProyecto = (id: string, signal?: AbortSignal) => hacer<ProyectoAbierto>("proyecto", { id }, signal);
export const nuevoProyecto = (x: { id: string; nombre: string; texto?: string; contenido?: string; ambito?: Ambito }) => hacer<Pieza>("proyecto_nuevo", x);
export const ponPreparado = (clave: string) => hacer<Pieza>("proyecto_preparado", { clave });
export const mueve = (proyecto: string, nudo: string, a: string, antes?: string) => hacer<Pieza>("proyecto_mover", { proyecto, nudo, a, ...(antes ? { antes } : {}) });
export const saca = (proyecto: string, nudo: string, de: string) => hacer<Pieza>("colocar", { pieza: proyecto, nudo, seccion: de, quitar: true });

/** Los del sitio de antes que aún no se han traído. Si no se pueden leer, no se enseñan. */
export const antiguos = async (ya: readonly string[]): Promise<Project[]> => (await listProjects().catch(() => [])).filter((p) => !ya.includes(p.id));
/** Trae uno: mismas notas y pasos, y lo que entregó el equipo, en su descripción. El antiguo no se toca. */
export async function trae(id: string): Promise<Pieza> {
  const p = await getProject(id), una = (t: string) => t.replace(/\s*\n\s*/g, " ").trim(), pasos = p.blocks.filter((b) => b.text.trim());
  const notas = pasos.filter((b) => b.type !== "checklist").map((b) => b.text.trim()), entregas = p.artifacts.map((a) => `${a.title}: ${a.summary}`);
  const texto = [p.description, ...notas, entregas.length ? `Entregado antes:\n${entregas.join("\n")}` : ""].filter(Boolean).join("\n\n").slice(0, 20_000);
  const y = await nuevoProyecto({ id: p.id, nombre: p.name.slice(0, 200), ...(texto ? { texto } : {}), contenido: `## Por hacer\n${pasos.filter((b) => b.type === "checklist").map((b) => `- [${b.checked ? "x" : " "}] ${una(b.text)}`).join("\n")}` });
  return p.status === "completed" || p.status === "archived" ? hacer<Pieza>("estado", { id: y.id, estado: "archivada" }) : y;
}
