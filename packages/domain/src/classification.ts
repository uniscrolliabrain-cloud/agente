// PENDING(2027-03-31) clasificacion de ficha; el endpoint no devuelve el registro tipado: ClassifiedField, ClassifiedRecord.
// FIELD_CLASSIFICATION_V1 - clasificacion por campo, mapa servidor.
// No se guarda en el registro. El FieldFilter consulta este mapa.
import { z } from "zod";

export const fieldClassificationSchema = z.enum([
  "public", "internal", "confidential", "restricted", "secret",
]);

export const classifiedFieldSchema = z.object({
  field: z.string().min(1).max(200),
  classification: fieldClassificationSchema,
});

export const classifiedRecordSchema = z.object({
  fields: z.array(classifiedFieldSchema).max(200),
});

export type FieldClassification = z.infer<typeof fieldClassificationSchema>;
export type ClassifiedField = z.infer<typeof classifiedFieldSchema>;
export type ClassifiedRecord = z.infer<typeof classifiedRecordSchema>;

// Mapa por defecto. Controlado por servidor, no por cliente.
export const DEFAULT_CLASSIFICATION: Record<string, Record<string, FieldClassification>> = {
  file: { contentSha256: "internal", content: "confidential" },
  user: { email: "internal", name: "internal", setup: "confidential" },
  agentRole: { permissions: "restricted", memories: "confidential", allowedTools: "restricted" },
  agentTask: { prompt: "confidential", plan: "internal", outcome: "internal" },
  agentMemory: { text: "confidential" },
  businessEntity: { properties: "internal" },
  sop: { steps: "internal" },
};
// CLASSIFIED_RECORD_WIRE_V1 - vista tipada del mapa por defecto. El filter la
// usa para recorrer campos ya validados contra classifiedFieldSchema.
export function classifyRecord(
  entries: Record<string, FieldClassification>,
): ClassifiedRecord {
  const fields: ClassifiedField[] = Object.entries(entries).map(([field, classification]) => ({
    field,
    classification,
  }));
  return classifiedRecordSchema.parse({ fields });
}
