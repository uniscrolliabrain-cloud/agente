// GRAFO_VIVO_V1 - mantiene al día la copia del grafo en Neo4j con lo que cada persona ve: archivos, fichas, chats, tareas, procedimientos y piezas.
//
// PostgreSQL manda. Solo escribe cuando algo ha cambiado, quita lo que esa persona ya no ve y nunca decide permisos.
import { createHash } from "node:crypto";
import { backgroundFailure } from "../log.ts";
import type { Neo4j } from "./neo4j.ts";
import type { Quien } from "./nucleo.ts";
import type { Panorama } from "./red.ts";

export class Grafo {
  /** Lo último que se puso por persona, para no repetir escrituras ni dejar nudos viejos. */
  private readonly puestos = new Map<string, { sello: string; nudos: Set<string> }>();
  constructor(private readonly neo4j: Neo4j) {}
  /** Copia la vista a Neo4j si ha cambiado desde la última vez. Si Neo4j falla, lo guardado sigue a salvo en PostgreSQL. */
  async alDia(q: Quien, p: Panorama): Promise<void> {
    const clave = `${q.tenantId}|${q.owner}`, nudos = [...p.tarjetas.values()], uniones = p.uniones;
    const sello = createHash("sha256").update(JSON.stringify([
      nudos.map((t) => [t.nudo, t.clase, t.nombre, t.que, t.dice, t.at ?? "", t.estado ?? ""]),
      uniones.map((r) => [r.de, r.clase, r.a, r.estado, r.confianza, r.por]),
    ])).digest("hex");
    const antes = this.puestos.get(clave);
    if (antes?.sello === sello) return;
    try {
      await this.neo4j.pon(q.tenantId, nudos.map(({ nudo, clase, nombre }) => ({ nudo, clase, nombre })), uniones);
      const ahora = new Set(nudos.map((t) => t.nudo));
      for (const n of antes?.nudos ?? []) if (!ahora.has(n)) await this.neo4j.quita(q.tenantId, n);
      this.puestos.set(clave, { sello, nudos: ahora });
    } catch (error) { backgroundFailure("patrimonio en neo4j", error); }
  }
}
