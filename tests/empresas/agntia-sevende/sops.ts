// SEVENDE_SOPS_V1 - SOPs de Agntia SeVende: las comunes de academia mas la
// revision de entregas de encargos reales. Concepto: repo agntia-sevende,
// docs/04-VISION-EMPRESARIAL.md.

import { sopSchema, type SOP } from "../../../packages/domain/src/sop.ts";
import { academySops } from "../../../clientes/_academia/sops-academia.ts";

const reviewDelivery = sopSchema.parse({
  id: "revisar-entrega-encargo",
  name: "Revisar la entrega de un encargo real",
  description:
    "Antes de entregar al cliente, compara lo hecho por el profesional con el alcance y el criterio " +
    "de calidad acordados y deja la revision para el supervisor.",
  category: "Operaciones",
  trigger: { type: "api", value: "" },
  allowedTools: ["recall_memory", "llm_generate", "save_artifact"],
  assignedTo: "marta",
  steps: [
    {
      id: "contexto",
      title: "Recuperar alcance y criterio del encargo",
      tool: "recall_memory",
      params: { query: "Propuesta de encargo: {{input.encargo}}" },
    },
    {
      id: "revision",
      title: "Revisar la entrega",
      tool: "llm_generate",
      params: {
        instruction:
          "Encargo {{input.encargo}}. Entrega: {{input.entrega}}. Contrasta con el alcance y el " +
          "criterio de calidad del contexto: que cumple, que no, que afirmaciones o cifras hay que " +
          "verificar antes de enviarlo al cliente (claims, calculos, datos de terceros) y si esta " +
          "lista para entregar: SI / NO / CON CAMBIOS. Contexto: {{contexto}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar la revision",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Revision de entrega: {{input.encargo}}",
        summary: "Para el supervisor",
        data: { revision: "{{revision}}" },
      },
    },
  ],
});

export const sops: SOP[] = [
  ...academySops({
    brand: "Agntia SeVende",
    learner: "miembro",
    profession: "ventas, marketing, consultoria y auditorias de IA y tecnologia",
    owners: { coordination: "laia", community: "ana", teacher: "marcos", operations: "marta", finance: "antonio" },
  }),
  reviewDelivery,
];
