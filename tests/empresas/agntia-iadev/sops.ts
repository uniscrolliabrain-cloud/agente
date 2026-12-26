// IADEV_SOPS_V1 - SOPs de Agntia IA Dev (concepto de agntia-iadev + agntia-coder):
// las comunes de academia, la revision de proyectos con el stack Coder y el
// plan diario del challenge de 30 dias (40 conceptos por dia del curriculo).

import { sopSchema, type SOP } from "../../../packages/domain/src/sop.ts";
import { academySops } from "../../../clientes/_academia/sops-academia.ts";

const reviewProject = sopSchema.parse({
  id: "revisar-proyecto-alumno",
  name: "Revisar el proyecto de un alumno",
  description:
    "Lee el repositorio o la demo publica del proyecto y prepara una revision tecnica: lo que " +
    "funciona, lo importante a corregir y el siguiente paso.",
  category: "Formacion",
  trigger: { type: "api", value: "" },
  allowedTools: ["read_web", "llm_generate", "save_artifact"],
  assignedTo: "pedro",
  steps: [
    {
      id: "proyecto",
      title: "Leer el proyecto publico",
      tool: "read_web",
      params: { url: "{{input.url}}" },
    },
    {
      id: "revision",
      title: "Preparar la revision",
      tool: "llm_generate",
      params: {
        instruction:
          "Proyecto de {{input.nombre}} ({{input.objetivo}}). Contenido publico: {{proyecto}}. " +
          "Revisa como mentor: que funciona y por que, los tres problemas mas importantes por " +
          "orden (seguridad y datos primero, luego funcionamiento, luego estructura), como lo " +
          "resolverias con el stack de la plataforma y el siguiente paso. Si no puedes ver el " +
          "codigo, dilo y pide lo que falte. No publiques fallos de seguridad.",
      },
    },
    {
      id: "guardar",
      title: "Guardar la revision",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Revision del proyecto de {{input.nombre}}",
        summary: "Para revisar antes de enviarla",
        data: { revision: "{{revision}}", url: "{{input.url}}" },
      },
    },
  ],
});

const challengeDay = sopSchema.parse({
  id: "plan-dia-challenge",
  name: "Plan del dia del challenge de 30 dias",
  description:
    "Prepara el plan de un dia del challenge: los conceptos del dia, la practica y el mensaje para " +
    "la cohorte. El challenge y las ocho etapas son dos vistas del mismo nucleo de conceptos.",
  category: "Comunidad",
  trigger: { type: "api", value: "" },
  allowedTools: ["recall_memory", "llm_generate", "save_artifact"],
  assignedTo: "ana",
  steps: [
    {
      id: "contexto",
      title: "Recuperar los conceptos del dia",
      tool: "recall_memory",
      params: { query: "challenge 30 dias dia {{input.dia}} conceptos" },
    },
    {
      id: "plan",
      title: "Preparar el dia",
      tool: "llm_generate",
      params: {
        instruction:
          "Dia {{input.dia}} del challenge de 30 dias de Agntia IA Dev para la cohorte " +
          "{{input.cohorte}}. Con los conceptos del contexto (unos 40 por dia; no inventes " +
          "conceptos que no esten): agrupalos en cuatro bloques, propone una practica corta que " +
          "los use y escribe el mensaje del dia para la comunidad (maximo 120 palabras, sin " +
          "prometer empleo). Si el contexto no trae los conceptos del dia, dilo. Contexto: {{contexto}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar el plan",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Challenge dia {{input.dia}}",
        summary: "Plan del dia y mensaje para la cohorte",
        data: { plan: "{{plan}}" },
      },
    },
  ],
});

export const sops: SOP[] = [
  ...academySops({
    brand: "Agntia IA Dev",
    learner: "alumno",
    profession: "desarrollo de software con IA",
    owners: { coordination: "laia", community: "ana", teacher: "antonia", operations: "pedro", finance: "juan" },
  }),
  reviewProject,
  challengeDay,
];
