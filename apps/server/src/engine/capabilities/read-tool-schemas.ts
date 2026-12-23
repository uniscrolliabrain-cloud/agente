// READ_TOOL_SCHEMAS_V1 - fuente unica de esquemas de las lecturas internas.
// La usan los contratos (definiciones tipadas para el modelo) y los executors
// (validacion antes de despachar). No crea capabilities ni ejecutores nuevos.
import { z } from "zod";

export const readToolSchemas = {
  read_mail_thread: z.strictObject({
    threadId: z.string().trim().min(1).max(200).describe("Identificador del hilo de correo que se quiere leer."),
  }),
  read_workspace: z.strictObject({}),
  query_business: z.strictObject({
    source: z.enum(["postgres", "csv", "api", "sheets"]).default("postgres").describe("Fuente de datos de negocio autorizada."),
    query: z.string().trim().min(1).max(20000).describe("Consulta de solo lectura."),
    params: z.record(z.string(), z.unknown()).optional().describe("Parametros opcionales de la consulta."),
  }),
  recall_memory: z.strictObject({
    query: z.string().trim().min(1).max(2000).describe("Tema o texto que se quiere recordar."),
  }),
  read_web: z.strictObject({
    url: z.url().max(4096).describe("URL publica que se quiere leer."),
  }),
};

export type ReadToolId = keyof typeof readToolSchemas;

export const READ_TOOL_IDS = Object.keys(readToolSchemas) as ReadToolId[];

export const readToolDescriptions: Record<ReadToolId, string> = {
  read_mail_thread: "Lee un hilo de correo del propietario por su threadId. Solo lectura.",
  read_workspace: "Lee el snapshot actual del espacio de trabajo de la empresa. Solo lectura.",
  query_business: "Consulta datos de negocio autorizados (postgres, csv, api o sheets). Solo lectura.",
  recall_memory: "Recupera memorias de la empresa relevantes para una consulta. Solo lectura.",
  read_web: "Lee el contenido visible de una URL publica. Solo lectura.",
};
