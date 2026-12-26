// ELIA_V1 - Elia en la demostración: respuestas de ejemplo, sin modelo y sin guardar nada fuera de la página.
import type { Linea } from "../api/elia";

let lineas: Linea[] = [];
const SAYS = ["Hola. Esto es la demostración, así que hoy solo traigo frases de muestra. La silla de la ventana sí es de verdad.", "No funcionar todavía es muy distinto de no poder funcionar jamás.", "Una puerta tiene todo el derecho a estar cerrada, pero también el deber moral de explicar por qué."];
export function demoElia(method: string, path: string, body: Record<string, unknown>): unknown {
  if (path.startsWith("/api/elia/recuerdos")) return method === "GET" ? { recuerdos: [] } : { ok: true };
  if (path === "/api/elia/despertar") return { ok: true };
  if (method === "DELETE") { lineas = []; return { ok: true }; }
  if (method === "GET") return { lineas, despierta: true };
  const at = new Date().toISOString(), added: Linea[] = [{ id: crypto.randomUUID(), de: "persona", texto: String(body.texto ?? ""), at }, { id: crypto.randomUUID(), de: "elia", texto: SAYS[lineas.length / 2 % SAYS.length]!, at }];
  lineas = [...lineas, ...added];
  return { lineas: added, recuerdo: false };
}
