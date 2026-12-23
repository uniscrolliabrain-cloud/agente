// Recetas del área: vender. Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

const followUp = receta({
  id: "follow-up-3-dias",
  name: "Follow-up de oportunidades paradas",
  para: "Lista cada mañana las oportunidades en diagnóstico o propuesta que llevan días sin respuesta y deja un borrador de recordatorio por cada una para el fundador.",
  cuando: "Cada mañana antes de empezar a vender. Necesita los leads en el registro de la empresa con su estado y su fecha de último contacto.",
  category: "Ventas",
  trigger: { type: "cron", value: "daily:09:00" },
  assignedTo: "marcos",
  recibeDe: ["primer-contacto", "preparar-propuesta-piloto"],
  alimentaA: ["revisar-pipeline"],
  steps: [
    { id: "parados", title: "Oportunidades en diagnóstico o propuesta", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" } },
    { id: "mensaje", title: "Redactar los recordatorios", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Marcos, el comercial de la empresa.",
      tarea: "De la lista, quedate solo con las filas de type 'lead' cuyo status sea 'diagnostico' o 'propuesta' y sin respuesta desde hace 3 días o más. Para cada una escribe un recordatorio de máximo 60 palabras que recuerde el hallazgo concreto de su auditoría y termine con una sola pregunta.",
      criterios: "Cercano y sin jerga. Indica nombre y email de cada destinatario. Usa solo el hallazgo que aparezca en la ficha; si no hay fecha de último contacto, dilo.",
      formato: "Una ficha por oportunidad: negocio, email, motivo del recordatorio y texto. Si no hay ninguna, una línea que lo diga.",
      limites: "No inventes datos del negocio ni fechas. No digas que el correo se ha enviado.",
      datos: "Lista: {{parados}}",
    }) } },
    guardar("guardar", "Follow-ups del dia", "Borradores para revisar y enviar a mano", { recordatorios: "{{mensaje}}" }),
  ],
});

const firstContact = receta({
  id: "primer-contacto",
  name: "Primer contacto personalizado",
  para: "Prepara el primer email a un negocio concreto usando solo lo que ya sabemos de él, y lo deja como propuesta para revisar y aprobar.",
  cuando: "Después de investigar el negocio y tener su hallazgo y su base legal de contacto. No se usa si la base de contacto no es válida.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["investigar-leads", "auditar-web-lead", "verificar-base-contacto"],
  alimentaA: ["follow-up-3-dias"],
  inputs: [
    { name: "lead", description: "nombre del negocio" },
    { name: "email", description: "correo del destinatario" },
    { name: "city", description: "ciudad del negocio", required: false },
    { name: "sector", description: "sector del negocio", required: false },
    { name: "hallazgo", description: "observación concreta y comprobada sobre el negocio", required: false },
  ],
  steps: [
    { id: "contexto", title: "Recuperar lo que sabemos del lead", tool: "recall_memory", params: { query: "{{input.lead}} {{input.city}} {{input.sector}}" } },
    { id: "email", title: "Escribir el primer email", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Marcos, comercial independiente que ayuda a empresas a vender más con IA y tecnología adaptada a su negocio.",
      tarea: "Escribe un primer email en castellano a {{input.lead}} ({{input.city}}, {{input.sector}}). Máximo 120 palabras.",
      criterios: "Cuenta UNA observación concreta sacada de su información publica o del contexto; no inventes nada. Di su consecuencia probable como hipótesis y ofrece enseñarle la auditoría y una forma sencilla de probar la mejora en una llamada de 15 minutos.",
      formato: "Asunto y cuerpo del correo. Termina con una sola pregunta.",
      limites: "No hables de AgntiaPro, agentes, modelos ni software propio. No prometas resultados. No digas que hay una cita cerrada.",
      datos: "Contexto recuperado: {{contexto}}. Hallazgo: {{input.hallazgo}}",
    }) } },
    revision("revisar", "Revisar el primer email", "email", "El correo verá un cliente: comprueba que cada dato salga del contexto, que no haya promesas y que termine con una sola pregunta.", "contexto={{contexto}} hallazgo={{input.hallazgo}}"),
    guardar("guardar", "Primer contacto: {{input.lead}}", "Borrador listo para revisar", { email: "{{revisar}}", contexto: "{{contexto}}", falta: "lo que indique la línea FALTA_DATO del correo", decision: "aprobar, corregir o descartar el envío" }),
    { id: "enviar", title: "Preparar el envio", tool: "prepare_email", params: { to: ["{{input.email}}"], subject: "Una idea para {{input.lead}}", body: "{{revisar}}" } },
  ],
});

const pipeline = receta({
  id: "revisar-pipeline",
  name: "Revisar pipeline de ventas",
  para: "Da una foto del pipeline de ventas agrupado por estado, calculada por el motor, con el siguiente paso concreto por lead.",
  cuando: "Antes de la reunión semanal o cuando el fundador quiere saber qué ventas están paradas.",
  category: "Ventas",
  assignedTo: "laia",
  recibeDe: ["investigar-leads", "follow-up-3-dias"],
  alimentaA: ["briefing-del-dia", "resumen-negocio"],
  steps: [
    { id: "leads", title: "Todos los leads", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" } },
    { id: "por_estado", title: "Agrupar leads por estado", tool: "calculate", params: { op: "group", rows: "{{leads}}", where: { type: "lead" }, by: "status", aggregate: "count" } },
    { id: "analisis", title: "Analizar el pipeline", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres LAIA, analista de operaciones.",
      tarea: "Agrupa los leads por estado a partir del cálculo y di, para cada grupo, el siguiente paso concreto. Señala los leads sin siguiente paso.",
      criterios: "Usa los grupos calculados; no cuentes tú. Cada lead debe llevar a una acción concreta y a un responsable.",
      formato: "Una tabla breve por estado y una lista de decisiones para el fundador.",
      limites: "No inventes leads ni estados.",
      datos: "Grupos calculados: {{por_estado}}. Leads: {{leads}}",
    }) } },
    guardar("guardar", "Pipeline actual", "Leads por estado", { analisis: "{{analisis}}" }),
  ],
});

const discoveryCall = receta({
  id: "agendar-discovery-call",
  name: "Agendar discovery call",
  para: "Propone en el calendario una llamada de 15 minutos con un lead y registra la propuesta para que el fundador la apruebe.",
  cuando: "Cuando el lead ha respondido y quiere conocer la propuesta. Necesita fecha y hora concretas; la cita solo existe cuando el fundador aprueba.",
  category: "Ventas",
  assignedTo: "laia",
  recibeDe: ["primer-contacto", "follow-up-3-dias"],
  alimentaA: ["preparar-reunion"],
  inputs: [
    { name: "lead", description: "nombre del negocio" },
    { name: "email", description: "correo del asistente" },
    { name: "start", description: "inicio propuesto en ISO 8601, por ejemplo 2026-12-29T10:00:00" },
    { name: "end", description: "fin propuesto en ISO 8601" },
    { name: "timeZone", description: "zona horaria, por ejemplo Europe/Madrid", required: false },
  ],
  steps: [
    { id: "cita", title: "Proponer la cita", tool: "prepare_event", params: {
      calendarId: "primary",
      title: "Discovery call: {{input.lead}}",
      start: "{{input.start}}",
      end: "{{input.end}}",
      timeZone: "{{input.timeZone}}",
      description: "Llamada de 15 minutos para ver si encaja. Lead: {{input.lead}} ({{input.email}})",
      attendees: ["{{input.email}}"],
    } },
    guardar("registro", "Cita propuesta: {{input.lead}}", "Pendiente de aprobacion en el panel", {
      lead: "{{input.lead}}", inicio: "{{input.start}}", fin: "{{input.end}}",
      falta: "confirmar que no hay otro evento en ese hueco y que la hora es correcta para el cliente",
      decision: "aprobar la cita o proponer otra hora",
    }),
  ],
});

const pilotProposal = receta({
  id: "preparar-propuesta-piloto",
  name: "Preparar propuesta de piloto",
  para: "Convierte la auditoría y las notas de la llamada en una propuesta de una sola intervención, con alcance, precio dado por el fundador, indicador y reversión, lista para revisar y enviar.",
  cuando: "Después de la llamada cuando el negocio encaja y el fundador ya tiene un precio para esa intervención. El precio sale siempre del fundador, nunca se inventa.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["auditar-web-lead", "resumir-reunion"],
  alimentaA: ["empezar-cliente", "plan-implementacion-piloto"],
  inputs: [
    { name: "lead", description: "nombre del negocio" },
    { name: "email", description: "correo del destinatario" },
    { name: "servicio", description: "intervención concreta que se propone" },
    { name: "precio", description: "precio cerrado que ha fijado el fundador, con impuestos y condiciones de terceros si aplican" },
    { name: "notas", description: "notas de la conversación con el cliente", required: false },
    { name: "plazo", description: "plazo que ha dado el fundador", required: false },
  ],
  steps: [
    { id: "contexto", title: "Recuperar auditoria y notas del negocio", tool: "recall_memory", params: { query: "Auditoria {{input.lead}} {{input.notas}}" } },
    { id: "propuesta", title: "Redactar la propuesta", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Marcos, comercial que prepara una propuesta de piloto para que la revise el fundador.",
      tarea: "Redacta una propuesta de piloto para {{input.lead}} sobre la intervención {{input.servicio}}.",
      criterios: "Apartados cortos: problema observado, hipótesis, qué haremos, qué no incluye, qué necesitamos de ellos (accesos delegados, nunca contraseñas), cómo lo probamos, indicador principal con su línea base, precio cerrado {{input.precio}} y costes de terceros aparte, plazo {{input.plazo}}, cómo se deshace si no funciona y soporte. Incluye un cálculo ilustrativo solo si hay datos reales y di que no es una promesa.",
      formato: "Propuesta completa en texto llano, con los apartados en ese orden.",
      limites: "No inventes precios, plazos ni cifras. No menciones AgntiaPro. No prometas resultados.",
      datos: "Contexto: {{contexto}}. Notas de la llamada: {{input.notas}}",
    }) } },
    revision("revisar", "Revisar la propuesta", "propuesta", "El precio y el plazo deben ser exactamente los dados por el fundador; nada puede ser una promesa de resultado.", "contexto={{contexto}} notas={{input.notas}} precio={{input.precio}} plazo={{input.plazo}}"),
    guardar("guardar", "Propuesta piloto: {{input.lead}}", "Pendiente de revisar por el fundador", { propuesta: "{{revisar}}", servicio: "{{input.servicio}}", precio: "{{input.precio}}", falta: "lo que indique la línea FALTA_DATO de la propuesta", decision: "aprobar el envío de la propuesta con ese precio y plazo" }),
    { id: "enviar", title: "Preparar el envio de la propuesta", tool: "prepare_email", params: { to: ["{{input.email}}"], subject: "Propuesta para {{input.lead}}", body: "{{revisar}}" } },
  ],
});

export const venderSops: SOP[] = [
  followUp,
  firstContact,
  pipeline,
  discoveryCall,
  pilotProposal
];
