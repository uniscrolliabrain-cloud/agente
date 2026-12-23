// Recetas del área: captar. Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

const auditWeb = receta({
  id: "auditar-web-lead",
  name: "Auditoria personalizada de un negocio",
  para: "Lee la web publica de un negocio, saca tres hallazgos con su evidencia y recomienda UNA primera intervencion acotada como freebie comercial.",
  cuando: "Fase de diagnóstico con un negocio ya investigado; nunca sondea vulnerabilidades ni envía formularios.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["investigar-leads"],
  alimentaA: ["primer-contacto", "preparar-propuesta-piloto"],
  inputs: [
    { name: "lead", description: "nombre del negocio" },
    { name: "domain", description: "dominio público de su web, sin https://" },
    { name: "sector", description: "sector del negocio", required: false },
    { name: "city", description: "ciudad del negocio", required: false },
    { name: "html", description: "HTML guardado y autorizado de su web, si se quiere auditar con webstudio", required: false },
  ],
  steps: [
    { id: "home", title: "Leer la web publica", tool: "read_web", params: { url: "https://{{input.domain}}" } },
    { id: "inspeccion_html", title: "Inspeccion estatica del HTML guardado", tool: "capability", required: false, when: "{{input.html}}", params: { capabilityId: "webstudio.artifact.inspect", input: { html: "{{input.html}}" } } },
    { id: "auditoria", title: "Sacar tres hallazgos y una recomendacion", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres un auditor comercial que prepara un diagnóstico gratuito.",
      tarea: "Con el texto de su web y la inspección HTML opcional, escribe tres hallazgos sobre cómo le llegan los clientes y qué les frena (contacto móvil, formularios, reservas, WhatsApp, horarios, presupuestos, ficha de Google) y UNA primera intervención recomendada.",
      criterios: "Para cada hallazgo: qué se observa (cita el texto o el elemento), si es HECHO OBSERVADO o HIPÓTESIS, y qué consecuencia probable tiene, sin cifras inventadas. Recomienda una de: #1 formularios que no llegan, #2 recuperar presupuestos pendientes, #3 reducir ausencias a citas, #4 reservar desde WhatsApp, #5 corregir la ficha de Google. Di cómo se mediría. Enumera los datos que faltan.",
      formato: "Hallazgos numerados, intervención recomendada con medición, y línea final DECISIÓN DEL FUNDADOR.",
      limites: "No sondees vulnerabilidades, no supongas datos internos y no menciones AgntiaPro.",
      datos: "Negocio: {{input.lead}} ({{input.sector}}, {{input.city}}). Texto de la web: {{home}}. Inspección HTML: {{inspeccion_html}}",
    }) } },
    revision("revisar", "Revisar la auditoria", "auditoria", "Cada hallazgo debe tener evidencia citada; no puede haber cifras inventadas ni afirmaciones sin respaldo.", "home={{home}} inspeccion_html={{inspeccion_html}}"),
    guardar("guardar", "Auditoria {{input.lead}}", "Tres hallazgos y una primera intervencion", { auditoria: "{{revisar}}", web: "https://{{input.domain}}", falta: "lo que indique la línea FALTA_DATO de la auditoría", decision: "elegir la intervención que se ofrece al negocio" }),
  ],
});

const investigateLeads = receta({
  id: "investigar-leads",
  name: "Cualificar fichas aceptadas",
  para: "Normaliza y puntúa el encaje de las fichas aceptadas, acredita la fuente de cada campo y devuelve la ficha revisable con lo que falta y el siguiente paso.",
  cuando: "Cuando hay fichas de negocio recién aceptadas para decidir a cuál merece la pena auditar o contactar.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["elegir-sector"],
  alimentaA: ["auditar-web-lead", "primer-contacto", "verificar-base-contacto"],
  inputs: [
    { name: "leadRefs", description: "referencias de las fichas aceptadas" },
    { name: "criteria", description: "criterios de encaje de la empresa para esta campaña", required: false },
  ],
  steps: [
    { id: "contexto", title: "Leer las fichas aceptadas de la empresa", tool: "recall_memory", params: { query: "fichas aceptadas Places {{input.leadRefs}}" } },
    { id: "ficha", title: "Cualificar y verificar por campo", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Marcos, comercial responsable de cualificar negocios.",
      tarea: "Contrasta cada ficha con los criterios de la empresa, puntúa su encaje y acredita la fuente de cada campo.",
      criterios: "No inventes contacto ni datos ausentes: declara lo que falta. Separa lo observado de lo supuesto. Una ficha sin fuente o sin persona de contacto no se marca como lista para llamar.",
      formato: "Por ficha: negocio, puntuación de encaje con motivo, campos con fuente, FALTA_DATO y siguiente paso.",
      limites: "No inventes datos. No envíes nada ni llames a nadie.",
      datos: "Fichas: {{leadRefs}}. Contexto de la empresa: {{contexto}}. Criterios: {{input.criteria}}",
    }) } },
    revision("revisar", "Revisar la ficha cualificada", "ficha", "Cada campo debe tener fuente o declararse ausente; la puntuación debe explicarse con datos observados.", "contexto={{contexto}} criterios={{input.criteria}}"),
    guardar("guardar", "Ficha comercial cualificada", "Encaje y verificacion por campo", { ficha: "{{revisar}}", falta: "lo que indique la línea FALTA_DATO de la ficha", decision: "elegir qué fichas pasan a auditoría o a contacto" }),
  ],
});

export const captarSops: SOP[] = [
  auditWeb,
  investigateLeads
];
