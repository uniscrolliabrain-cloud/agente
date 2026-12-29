// TALLER_V1 - siete versiones de ejemplo de un mismo texto, solo en memoria. En una empresa real no aparecen.
import type { Flujo, Tanda, VersionAgente } from "../api/tandas";
import { montajeListo, quien } from "../workspaces/patrimonio-v1/taller";
import { demoMontaje } from "./patrimonio";

const PARTES = [["titulo", "Título", "Propuesta de servicios"], ["apertura", "Apertura", "Le enviamos la propuesta que nos pidió para su negocio."], ["oferta", "Qué ofrecemos", "Hacemos la web, la mantenemos y publicamos en redes cada semana."], ["cierre", "Cierre", "Quedamos a la espera de su respuesta."]] as const;
type Fila = [agente: string, criterios: [number, number, number], juicio: string, textos: [string, string, string, string]];
const FILAS: Fila[] = [
  ["laia", [9.7, 9.4, 9.6], "La más completa. Ordena la idea y cierra con un paso claro.", ["Tu negocio, abierto también de noche", "Nos contaste qué te quita tiempo. Esto es lo que haríamos nosotros por ti.", "Hacemos la web, la mantenemos y publicamos en redes cada semana. Tú solo apruebas.", "Si te encaja, empezamos el lunes. Dime que sí y te llamo."]],
  ["marcos", [8.9, 9.5, 8.8], "Vende bien. La apertura engancha desde la primera línea.", ["Más clientes sin más horas", "¿Cuántas llamadas pierdes mientras atiendes? Esta propuesta va de recuperarlas.", "Una web que recibe pedidos, su mantenimiento y redes cada semana.", "¿Hablamos diez minutos esta semana y lo dejamos en marcha?"]],
  ["carla", [9.0, 9.2, 9.1], "Cercana y fácil de leer. Tono muy natural.", ["Vamos a contar lo que haces", "Lo que haces merece que lo vea tu barrio. Te cuento cómo.", "Tu web al día y cada semana una historia tuya en redes.", "Escríbeme cuando quieras y lo vemos con un café."]],
  ["ana-publicista", [9.3, 9.6, 8.7], "El mejor título. En la oferta falta concretar.", ["Que te encuentren antes de buscarte", "Tu marca ya existe. Solo falta que se note.", "Web, cuidado y redes con una sola voz: la tuya.", "Di que sí y mañana tienes la primera idea."]],
  ["pedro", [9.4, 8.2, 9.2], "Precisa y verificable. Algo fría al empezar.", ["Web, mantenimiento y redes: plan de trabajo", "Este documento explica qué se hace, cuándo y quién responde.", "Web propia con copias diarias, mantenimiento incluido y una publicación semanal en redes.", "Con tu visto bueno empieza la primera fase."]],
  ["antonio", [9.0, 6.6, 7.8], "Las cuentas están claras, pero cuesta leerla. No llega.", ["Presupuesto de servicios digitales", "Adjuntamos el detalle económico de los servicios solicitados.", "Desarrollo web, mantenimiento mensual y gestión semanal de redes.", "La oferta es válida durante treinta días."]],
  ["juan", [9.5, 8.4, 9.1], "Cuida las condiciones. La más segura para firmar.", ["Propuesta de servicios y condiciones", "Aquí tienes la propuesta, con lo que incluye y lo que no.", "Web, mantenimiento y una publicación semanal. Lo que no esté aquí se presupuesta aparte.", "Para aceptar, responde a este documento. Puedes parar cuando quieras."]],
];
const version = ([agente, c, juicio, textos]: Fila): VersionAgente => ({ agente, rama: `${agente}/propuesta`, estado: "lista", nota: Math.round((c[0] + c[1] + c[2]) / 3 * 10) / 10, criterios: [{ nombre: "Fiel al original", nota: c[0] }, { nombre: "Se entiende", nota: c[1] }, { nombre: "Sirve para lo que es", nota: c[2] }], juicio, textos: Object.fromEntries(PARTES.map(([id], i) => [id, textos[i]!])) });
const inicial = (): Tanda => ({ id: "demo-tanda", revision: 1, archivo: "empresa:demo-medio-6", partes: PARTES.map(([id, titulo, original]) => ({ id, titulo, original })), versiones: FILAS.map(version), sops: [{ id: "tono", nombre: "Tono de la marca" }, { id: "fuentes", nombre: "Comprobar las fuentes" }, { id: "legal", nombre: "Revisión de condiciones" }, { id: "cifras", nombre: "Repasar las cifras" }], flujo: { minima: 8.5, vueltas: 1, sops: { laia: ["tono", "fuentes"], marcos: ["tono"], carla: ["tono"], "ana-publicista": ["tono"], pedro: ["fuentes"], antonio: ["cifras"], juan: ["legal", "fuentes"] } }, puede: { montar: true, cambiarFlujo: true } });
let tanda: Tanda | null = null;
export function demoTandas(method: string, url: URL, body: Record<string, unknown>): unknown {
  const t = tanda ??= inicial();
  if (method === "GET") return { tanda: url.searchParams.get("archivo") === t.archivo ? t : null };
  if (url.pathname === "/api/patrimonio/tandas") throw new Error("En la demo solo tiene versiones «Propuesta de ejemplo.pdf».");
  if (body.revision !== t.revision) throw new Error("Las versiones han cambiado. Vuelve a abrirlas.");
  if (method === "PUT") return tanda = { ...t, revision: t.revision + 1, flujo: body.flujo as Flujo };
  const elegidas = (body.elegidas ?? {}) as Record<string, string>;
  if (!montajeListo(t, elegidas)) throw new Error("Falta algún párrafo de una versión que llegue a la nota.");
  return { propuesta: demoMontaje("Propuesta de ejemplo.pdf", [...new Set(Object.values(elegidas))].map((a) => quien(a).nombre), t.partes.length) };
}
