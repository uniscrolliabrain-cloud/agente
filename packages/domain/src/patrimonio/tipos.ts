// PATRIMONIO_NUCLEO_V1 - las piezas del patrimonio: ideas, decisiones, conceptos, mapas, expedientes y mesas, con su ámbito, su estado y sus pruebas. Lo usan el servidor y la pantalla.
import type { Autor, Clase, Estado, Prueba } from "./relaciones.ts";
import type { Mapa } from "./mapa.ts";

export const CLASES_PIEZA = ["idea", "concepto", "decision", "propuesta", "tarea", "pregunta", "riesgo", "requisito", "hecho", "proyecto", "incidencia", "flujo", "sop", "version", "mapa", "expediente", "coleccion", "mesa"] as const;
export type ClasePieza = (typeof CLASES_PIEZA)[number];
export const NOMBRE_CLASE: Record<ClasePieza, string> = { idea: "Idea", concepto: "Concepto", decision: "Decisión", propuesta: "Propuesta", tarea: "Tarea", pregunta: "Pregunta abierta", riesgo: "Riesgo", requisito: "Requisito", hecho: "Hecho", proyecto: "Proyecto", incidencia: "Incidencia", flujo: "Flujo de trabajo", sop: "Procedimiento", version: "Versión", mapa: "Mapa", expediente: "Expediente", coleccion: "Colección", mesa: "Mesa de trabajo" };
export const ESTADOS_PIEZA = ["borrador", "propuesta", "en_revision", "aceptada", "rechazada", "obsoleta", "archivada"] as const;
export type EstadoPieza = (typeof ESTADOS_PIEZA)[number];
export const NOMBRE_ESTADO: Record<EstadoPieza, string> = { borrador: "Borrador", propuesta: "Propuesta", en_revision: "En revisión", aceptada: "Oficial", rechazada: "Rechazada", obsoleta: "Obsoleta", archivada: "Archivada" };

/** Quién puede ver algo. Lo personal no sale de su dueño hasta que él lo mueve. */
export type Ambito = { tipo: "personal" } | { tipo: "empresa" } | { tipo: "departamento"; departamento: string } | { tipo: "restringido"; personas: string[] };
/** Un apartado de un expediente, una colección o una mesa. Guarda dónde está cada cosa, nunca una copia. */
export interface Seccion { titulo: string; dice?: string; nudos: string[]; secciones?: Seccion[] }
export interface DatosPieza {
  /** Concepto: definición, otros nombres y a cuál sustituye. */ definicion?: string; alias?: string[]; sustituye?: string;
  /** Mapa. */ mapa?: Mapa;
  /** Expediente, colección o mesa. */ secciones?: Seccion[]; perspectiva?: string; perspectivaPedida?: string; pedido?: string;
  /** Versión: criterios con los que se guarda y evaluaciones que había entonces. */ criterios?: string[]; evaluaciones?: string[];
  /** Lo que se creó solo, como una wiki o un mapa reorganizado. No cuenta como material de otra wiki. */ generado?: boolean;
  /** Tarea, decisión o requisito. */ responsable?: string; fecha?: string; motivo?: string; alternativas?: string[];
  /** Procedimiento: sus pasos en palabras, y el que se ha creado de verdad. */ pasos?: string[]; sopId?: string;
}
export interface Pieza { id: string; clase: ClasePieza; nombre: string; texto: string; ambito: Ambito; estado: EstadoPieza; dueno: string; autor: Autor; pruebas: Prueba[]; datos: DatosPieza; version: number; creada: string; cambiada: string; decidio?: { quien: Autor; at: string }; papelera?: string }
/** La relación guardada: lo de `relaciones.ts` más de quién es, quién la ve y qué versión lleva. */
export interface RelacionGuardada { id: string; de: string; clase: Clase; a: string; por: string; autor: Autor; pruebas: Prueba[]; confianza: number; estado: Estado; at: string; decidio?: { quien: Autor; at: string }; modelo?: string; dueno: string; ambito: Ambito; version: number }
/** Cada cambio deja su foto: así se sabe qué se sabía un día. */
export interface Revision { id: string; ref: string; version: number; at: string; quien: Autor; que: string; valor: Pieza | RelacionGuardada }

/** Un nudo es una dirección. La misma en el árbol, el grafo, el mapa y la línea del tiempo. */
export type ClaseNudo = "archivo" | "pieza" | "chat" | "sop" | "capacidad" | "tarea" | "ficha" | "persona" | "empresa" | "tema" | "etiqueta" | "departamento" | /** Una aplicación de Agntia, por su nombre del catálogo. */ "app" | /** Una página de El libro. */ "libro";
const CLASES_NUDO: readonly string[] = ["archivo", "pieza", "chat", "sop", "capacidad", "tarea", "ficha", "persona", "empresa", "tema", "etiqueta", "departamento", "app", "libro"];
export const nudoDe = (clase: ClaseNudo, id: string) => `${clase}:${id}`;
export function parteNudo(n: string): { clase: ClaseNudo; id: string } | null { const i = n.indexOf(":"), clase = n.slice(0, i), id = n.slice(i + 1); return i > 0 && id && n.length <= 400 && CLASES_NUDO.includes(clase) ? { clase: clase as ClaseNudo, id } : null; }
export interface Tarjeta { nudo: string; clase: ClaseNudo; que: string; nombre: string; dice: string; at?: string; estado?: string; de?: string }

/** Lo que va dentro de una rama. Un cambio nunca toca el original hasta que una persona lo aprueba. El nombre va aparte; en lo nuevo lleva delante sus carpetas, separadas por «/». */
export type Contenido =
  /** `doc`: el árbol del editor, solo cuando el texto no basta para volver a hacerlo igual (subrayados, fotos…). */
  | { que: "documento"; texto: string; doc?: { type: "doc"; content: unknown[] } | undefined }
  | { que: "archivo"; huella: string }
  | { que: "carpeta" }
  | { que: "pieza"; clase: ClasePieza; texto: string; datos: DatosPieza; estado: EstadoPieza; pruebas: Prueba[] }
  | { que: "relacion"; de: string; clase: Clase; a: string; por: string; confianza: number; pruebas: Prueba[] }
  | { que: "permiso"; en: string; quien: string; permisos: Record<string, "si" | "preguntar" | "no"> };

/** Los doce criterios de JEV. El peso suma cien; por debajo del mínimo, la versión no sirve. */
export const CRITERIOS = [
  { id: "coherencia", nombre: "Coherencia", peso: 12, obligatorio: 4, mira: "¿Las partes dicen lo mismo, sin contradecirse?" },
  { id: "completitud", nombre: "Completitud", peso: 12, obligatorio: 4, mira: "¿Está todo lo que se pidió, sin huecos?" },
  { id: "documentos", nombre: "Calidad de los documentos", peso: 10, mira: "¿Se entienden, están bien ordenados y dicen algo útil?" },
  { id: "reutilizacion", nombre: "Reutilización", peso: 6, mira: "¿Sirve otra vez, en otro caso parecido?" },
  { id: "relaciones", nombre: "Relaciones", peso: 7, mira: "¿Lo que tiene que ver entre sí está unido, y se dice por qué?" },
  { id: "procedimientos", nombre: "Procedimientos y flujos", peso: 9, mira: "¿Los pasos están en orden, tienen responsable y se pueden seguir?" },
  { id: "pruebas", nombre: "Pruebas y procedencia", peso: 10, mira: "¿Cada afirmación importante dice de dónde sale?" },
  { id: "seguridad", nombre: "Seguridad y permisos", peso: 9, obligatorio: 4, mira: "¿Queda claro quién puede ver y hacer cada cosa, sin exponer datos?" },
  { id: "uso", nombre: "Facilidad de uso", peso: 7, mira: "¿Lo entiende y lo usa alguien que llega nuevo?" },
  { id: "mantenimiento", nombre: "Mantenimiento", peso: 6, mira: "¿Se puede tener al día sin rehacerlo?" },
  { id: "coste", nombre: "Coste y complejidad", peso: 5, mira: "¿Cuesta lo justo y no lleva piezas que sobran?" },
  { id: "aceptacion", nombre: "Criterios de aceptación", peso: 7, mira: "¿Se dice cómo saber que está terminado, y se cumple?" },
] as const;
