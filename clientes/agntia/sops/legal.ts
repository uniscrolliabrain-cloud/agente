// Recetas del área: legal. Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

const contactBasis = receta({
  id: "verificar-base-contacto",
  name: "Verificar base legal del contacto",
  para: "Antes de escribir a un negocio, revisa por qué canal se puede contactar y con qué base legal, y deja la decisión registrada con una alternativa si no es válida.",
  cuando: "Siempre antes del primer contacto comercial. No es asesoramiento jurídico: deja una propuesta razonada.",
  category: "Legal",
  assignedTo: "juan",
  recibeDe: ["investigar-leads"],
  alimentaA: ["primer-contacto"],
  inputs: [
    { name: "lead", description: "nombre del negocio" },
    { name: "canal", description: "canal previsto: email, WhatsApp, teléfono o visita" },
    { name: "origen", description: "cómo se obtuvo el contacto: web pública, formulario, relación previa, etc." },
  ],
  steps: [
    { id: "analisis", title: "Analizar canal y base legal", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Juan, responsable legal de la empresa.",
      tarea: "Con la LSSI y el RGPD en España, di si el canal previsto es válido para una comunicación comercial con este negocio.",
      criterios: "Repasa solicitud previa, relación existente, contacto profesional en persona o por teléfono y formulario de la propia empresa. Recuerda que un email o WhatsApp público no autoriza publicidad electrónica. Responde VALIDO, NO VALIDO o DUDOSO, la razón en dos líneas, qué hay que registrar (consentimiento, excepción, oposición) y, si no es válido, una alternativa legítima.",
      formato: "Veredicto en la primera línea, razón, registro y alternativa. Termina con DECISIÓN DEL FUNDADOR.",
      limites: "No es asesoramiento jurídico. No inventes consentimientos ni relaciones previas.",
      datos: "Negocio: {{input.lead}}. Canal previsto: {{input.canal}}. Cómo se obtuvo: {{input.origen}}",
    }) } },
    revision("revisar", "Revisar la base legal", "analisis", "El veredicto debe apoyarse solo en los hechos de origen y canal; no puede inventar consentimiento.", "canal={{input.canal}} origen={{input.origen}}"),
    guardar("guardar", "Base de contacto: {{input.lead}}", "Decision previa al primer contacto", { veredicto: "{{revisar}}", canal: "{{input.canal}}", origen: "{{input.origen}}", falta: "lo que indique la línea FALTA_DATO del análisis", decision: "confirmar el canal o autorizar la alternativa propuesta" }),
  ],
});

export const legalSops: SOP[] = [
  contactBasis
];
