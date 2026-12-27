// ELIA_V1 - Elia en la demostración: respuestas de ejemplo, sin modelo y sin guardar nada fuera de la página.
import { PLANES } from "../../../../packages/domain/src/planes";
import type { Duda, Leccion, Linea } from "../api/elia";

let motor = "casa/salamandra", lineas: Linea[] = [], lecciones: Leccion[] = [], dudas: Duda[] = [{ id: "d1", pregunta: "¿Cómo imprimo una factura?", pantalla: "facturas", veces: 3, at: new Date().toISOString() }];
const SAYS = ["Hola. Esto es la demostración, así que hoy solo traigo frases de muestra. La silla de la ventana sí es de verdad.", "No funcionar todavía es muy distinto de no poder funcionar jamás.", "Una puerta tiene todo el derecho a estar cerrada, pero también el deber moral de explicar por qué."];
export function demoElia(method: string, path: string, body: Record<string, unknown>): unknown {
  if (path.startsWith("/api/elia/recuerdos")) return method === "GET" ? { recuerdos: [] } : { ok: true };
  if (path === "/api/elia/motor") { if (method === "PUT") motor = String(body.motor); return { motor, casa: ["casa/salamandra"], fuera: [{ id: "anthropic/claude-haiku-5.5", nombre: "Claude Haiku 5.5" }, { id: "deepseek/deepseek-v4.1-flash-1214", nombre: "DeepSeek 4.1 Flash" }] }; }
  if (path.startsWith("/api/elia/aprender")) {
    if (method === "POST") { const l: Leccion = { id: crypto.randomUUID(), pregunta: String(body.pregunta), respuesta: String(body.respuesta), at: new Date().toISOString() }; lecciones = [l, ...lecciones]; dudas = dudas.filter((d) => d.id !== body.duda); return l; }
    if (method === "DELETE") { const id = path.split("/").at(-1); dudas = dudas.filter((d) => d.id !== id); lecciones = lecciones.filter((d) => d.id !== id); return { ok: true }; }
    return { dudas, lecciones };
  }
  if (path === "/api/elia/despertar") return { ok: true };
  if (method === "DELETE") { lineas = []; return { ok: true }; }
  if (method === "GET") return { lineas, despierta: true, dirige: true, fuera: !motor.startsWith("casa/") };
  const at = new Date().toISOString(), added: Linea[] = [{ id: crypto.randomUUID(), de: "persona", texto: String(body.texto ?? ""), at }, { id: crypto.randomUUID(), de: "elia", texto: SAYS[lineas.length / 2 % SAYS.length]!, at, ...(lineas.length ? {} : { va: "gaming" }) }];
  added[1]!.motor = motor;
  if (body.pantalla === "gaming") { const n = lineas.filter((l) => l.plan).length, plan = PLANES.find((x) => x.claves.split(" ").some((w) => String(body.texto).toLowerCase().includes(w))) ?? PLANES[n % PLANES.length]!; added[1]!.texto = plan.dice; added[1]!.plan = plan.id; }
  else added[1]!.mente = { acto: "idea", marco: "first_principles", callo: [{ texto: "¡Qué buena idea!", pegas: ["ánimo hueco"] }] };
  lineas = [...lineas, ...added];
  return { lineas: added, recuerdo: false };
}
