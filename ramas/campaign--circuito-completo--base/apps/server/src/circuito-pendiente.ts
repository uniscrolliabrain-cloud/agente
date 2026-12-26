// CIRCUITO_COMPLETO_V1 - respuesta honesta de una ruta con contrato y sin
// implementacion. Se elimina cuando las piezas de la campana estan integradas.
import type { Context } from "hono";
import { CIRCUITO_PENDIENTE } from "../../../packages/domain/src/circuito.ts";
export function circuitoPendiente(c: Context) {
  c.header("Cache-Control", "no-store");
  return c.json({ error: "Esta función todavía no está construida", code: CIRCUITO_PENDIENTE }, 501);
}
