// AGENCY_SOPS_V1 - recetas de la empresa (tenant `agntia`).
//
// Son recetas del runtime: las ejecuta el motor de tareas con pasos
// deterministas, pasos de modelo y pasos `calculate`/`capability`. El modelo
// redacta, clasifica y propone; nunca calcula dinero, no autoriza y no afirma
// que algo se envió, publicó o cobró. Todo lo que sale fuera queda como
// propuesta (`prepare_email`, `prepare_event`) para que lo apruebe el fundador.
//
// Las recetas se reparten por áreas en `clientes/agntia/sops/<area>.ts` y se
// reexportan aquí. Este archivo conserva `agencySops` y `sops`.

import { receta, instruccion, revision, guardar } from "./sops/base.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";

const draft = receta({
  id: "resumen-negocio",
  name: "Resumen del negocio",
  para: "Dejar cada viernes una foto con datos de leads, clientes y facturación, y una sola acción recomendada para la semana que viene.",
  cuando: "Semanalmente, o a mano cuando el fundador quiera saber cómo va la empresa. Antes conviene haber pasado el pipeline y la conciliación.",
  category: "Operaciones",
  trigger: { type: "cron", value: "weekly:fri:18:00" },
  assignedTo: "laia",
  recibeDe: ["conciliacion-mensual", "revisar-pipeline"],
  alimentaA: ["briefing-del-dia", "cierre-semanal"],
  inputs: [{ name: "moneda", description: "moneda ISO 4217 para sumar importes si las facturas no traen el campo currency", required: false }],
  steps: [
    { id: "leads", title: "Leer leads", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" } },
    { id: "clientes", title: "Leer clientes", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'client'" } },
    { id: "facturas", title: "Leer facturas", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice'" } },
    { id: "n_leads", title: "Contar leads", tool: "calculate", params: { op: "count", rows: "{{leads}}", where: { type: "lead" } } },
    { id: "n_clientes", title: "Contar clientes", tool: "calculate", params: { op: "count", rows: "{{clientes}}", where: { type: "client" } } },
    { id: "por_estado", title: "Agrupar facturas por estado", tool: "calculate", params: { op: "group", rows: "{{facturas}}", where: { type: "invoice" }, by: "status", aggregate: "count" } },
    { id: "cobrado", title: "Sumar cobrado", tool: "calculate", params: { op: "sum", rows: "{{facturas}}", where: { type: "invoice", status: "cobrada" }, field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "pendiente", title: "Sumar pendiente", tool: "calculate", params: { op: "sum", rows: "{{facturas}}", where: { type: "invoice", status: "pendiente" }, field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "informe", title: "Redactar el informe", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres LAIA, la analista de operaciones de la empresa.",
      tarea: "Resume la semana de la agencia en menos de 200 palabras: leads, leads contactados sin respuesta, clientes activos, facturación cobrada y pendiente, y una sola acción recomendada para la próxima semana.",
      criterios: "Usa solo las cifras calculadas de los pasos anteriores; no sumes ni cuentes tú. Distingue hechos de hipótesis. Si un cálculo trae complete=false o missing mayor que cero, dilo y no presentes la cifra como total.",
      formato: "Título breve, párrafo de resumen y una línea final que empiece por DECISIÓN DEL FUNDADOR: con lo único que debe decidir o revisar.",
      limites: "No inventes cifras, clientes ni causas. No prometas resultados.",
      datos: "Conteos: leads={{n_leads}} clientes={{n_clientes}} facturas por estado={{por_estado}} Cobrado={{cobrado}} Pendiente={{pendiente}}. Respaldo: leads={{leads}} clientes={{clientes}} facturas={{facturas}}",
    }) } },
    revision("revisar", "Revisar el informe", "informe", "Las cifras deben coincidir con los pasos calculate.", "leads={{leads}} clientes={{clientes}} facturas={{facturas}} n_leads={{n_leads}} n_clientes={{n_clientes}} por_estado={{por_estado}} cobrado={{cobrado}} pendiente={{pendiente}}"),
    guardar("guardar", "Resumen del negocio", "Leads, clientes y facturación de la semana", {
      informe: "{{revisar}}",
      datos: { n_leads: "{{n_leads}}", n_clientes: "{{n_clientes}}", por_estado: "{{por_estado}}", cobrado: "{{cobrado}}", pendiente: "{{pendiente}}" },
      falta: "lo que indique la línea FALTA_DATO del informe",
      decision: "lo que indique la línea DECISIÓN DEL FUNDADOR del informe",
    }),
    { id: "enviar", title: "Preparar el email del informe", tool: "prepare_email", required: false, params: { to: ["{{input.email}}"], subject: "Resumen de la semana", body: "{{revisar}}" } },
  ],
});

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

const paymentReminder = receta({
  id: "recordar-pago-vencido",
  name: "Recordar pago pendiente",
  para: "Prepara un aviso amable de las facturas pendientes con la cifra exacta calculada por el motor, y lo deja como propuesta de correo.",
  cuando: "Cuando hay facturas con estado pendiente y el fundador quiere reclamarlas. No emite ni cobra facturas.",
  category: "Cobros",
  trigger: { type: "cron", value: "daily:10:00" },
  assignedTo: "antonio",
  recibeDe: ["preparar-factura", "conciliacion-mensual"],
  alimentaA: ["conciliacion-mensual"],
  inputs: [
    { name: "email", description: "correo del cliente al que va el aviso", required: false },
    { name: "moneda", description: "moneda ISO 4217 si las facturas no traen el campo currency", required: false },
  ],
  steps: [
    { id: "pendientes", title: "Facturas pendientes", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice' AND status = 'pendiente'" } },
    { id: "n_pendientes", title: "Contar facturas pendientes", tool: "calculate", params: { op: "count", rows: "{{pendientes}}", where: { type: "invoice", status: "pendiente" } } },
    { id: "total_pendiente", title: "Sumar el importe pendiente", tool: "calculate", params: { op: "sum", rows: "{{pendientes}}", where: { type: "invoice", status: "pendiente" }, field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "mensaje", title: "Redactar el aviso", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Antonio, el responsable de cobros de la empresa.",
      tarea: "Escribe un recordatorio de pago de máximo 80 palabras con el importe exacto calculado, el mes de cada factura y una vía de pago.",
      criterios: "Tono cordial y sin amenazas. Usa solo las cifras del cálculo; si complete=false o missing es mayor que cero, no des un total cerrado y pide el dato que falta. Si no hay vía de pago en los datos, no la inventes.",
      formato: "Asunto y cuerpo. Añade una línea final con FALTA_DATO si falta algo.",
      limites: "No inventes importes, fechas ni datos de pago. No afirmes que el cobro se ha hecho.",
      datos: "Número de facturas: {{n_pendientes}}. Suma calculada: {{total_pendiente}}. Facturas: {{pendientes}}",
    }) } },
    revision("revisar", "Revisar el aviso de cobro", "mensaje", "La cifra y el mes deben coincidir con las facturas; el tono no puede amenazar.", "pendientes={{pendientes}} total_pendiente={{total_pendiente}}"),
    guardar("guardar", "Aviso de pago pendiente", "Aviso con la cifra exacta calculada, pendiente de aprobar", { aviso: "{{revisar}}", total_pendiente: "{{total_pendiente}}", n_pendientes: "{{n_pendientes}}", falta: "lo que indique la línea FALTA_DATO del aviso", decision: "aprobar el envío del aviso o corregir destinatario e importe" }),
    { id: "enviar", title: "Preparar el email de cobro", tool: "prepare_email", params: { to: ["{{input.email}}"], subject: "Factura pendiente", body: "{{revisar}}" } },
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

const monthly = receta({
  id: "conciliacion-mensual",
  name: "Conciliacion mensual",
  para: "Cuadra lo cobrado y lo pendiente del mes con conteos y sumas hechos por el motor, sin que el modelo sume.",
  cuando: "Una vez al mes o cuando el fundador pide el cuadre de facturación. Necesita facturas con estado y, para sumar importes, su campo amount en céntimos enteros y la moneda.",
  category: "Operaciones",
  trigger: { type: "cron", value: "monthly:1:08:00" },
  assignedTo: "antonio",
  recibeDe: ["preparar-factura", "recordar-pago-vencido"],
  alimentaA: ["prevision-caja", "resumen-negocio"],
  inputs: [{ name: "moneda", description: "moneda ISO 4217 si las facturas no traen el campo currency", required: false }],
  steps: [
    { id: "cobradas", title: "Facturas cobradas", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice' AND status = 'cobrada'" } },
    { id: "pendientes", title: "Facturas pendientes", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice' AND status = 'pendiente'" } },
    { id: "n_cobradas", title: "Contar cobradas", tool: "calculate", params: { op: "count", rows: "{{cobradas}}", where: { type: "invoice", status: "cobrada" } } },
    { id: "n_pendientes", title: "Contar pendientes", tool: "calculate", params: { op: "count", rows: "{{pendientes}}", where: { type: "invoice", status: "pendiente" } } },
    { id: "total_cobrado", title: "Sumar lo cobrado", tool: "calculate", params: { op: "sum", rows: "{{cobradas}}", where: { type: "invoice", status: "cobrada" }, field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "total_pendiente", title: "Sumar lo pendiente", tool: "calculate", params: { op: "sum", rows: "{{pendientes}}", where: { type: "invoice", status: "pendiente" }, field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "cuadre", title: "Cuadrar el mes", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Antonio, responsable financiero.",
      tarea: "Explique el cuadre del mes: cuántas facturas hay cobradas y pendientes y sus importes, según los cálculos.",
      criterios: "No sumes ni cuentes tú: cita las cifras calculadas. Si un cálculo trae complete=false o missing mayor que cero, dilo y pide los importes que faltan. Si hay facturas sin cliente asociado, indícalo.",
      formato: "Cuadro de dos líneas (cobrado, pendiente) y una línea final DECISIÓN DEL FUNDADOR.",
      limites: "No inventes importes ni clientes. No afirmes que se ha cobrado dinero.",
      datos: "Cobradas: {{cobradas}} Pendientes: {{pendientes}} Conteos: cobradas={{n_cobradas}} pendientes={{n_pendientes}} Sumas: cobrado={{total_cobrado}} pendiente={{total_pendiente}}",
    }) } },
    guardar("guardar", "Conciliacion del mes", "Cobros y pendientes", { cuadre: "{{cuadre}}" }),
  ],
});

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

const pilotPlan = receta({
  id: "plan-implementacion-piloto",
  name: "Plan de implementacion del piloto",
  para: "Cuando el cliente acepta un piloto, prepara el plan: accesos delegados, pasos, prueba de extremo a extremo, criterio de aceptación, cómo se deshace y qué se le entrega.",
  cuando: "Con la propuesta aceptada y antes de tocar ningún sistema del cliente.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["preparar-propuesta-piloto"],
  alimentaA: ["empezar-cliente"],
  inputs: [
    { name: "lead", description: "nombre del negocio" },
    { name: "servicio", description: "intervención aceptada" },
  ],
  steps: [
    { id: "contexto", title: "Recuperar propuesta aceptada y auditoria", tool: "recall_memory", params: { query: "Propuesta piloto {{input.lead}} Auditoria {{input.lead}}" } },
    { id: "plan", title: "Redactar el plan", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Pedro, responsable de implementación.",
      tarea: "Prepara el plan de implementación del piloto {{input.servicio}} para {{input.lead}}.",
      criterios: "Apartados: accesos que hay que pedir (delegados y mínimos, nunca contraseñas por mensajería), herramientas existentes del cliente que se usan, pasos numerados, prueba de extremo a extremo con autorización (sin envíos ficticios a terceros), criterio de aceptación medible, línea base del indicador, cómo se revierte cada cambio, manual breve para el cliente y fecha de revisión. Evita migraciones en los días de más venta.",
      formato: "Plan por etapas numeradas, con responsable y marcha atrás en cada etapa.",
      limites: "No toques sistemas del cliente ni inventes accesos que ya existan. No fijes fechas sin confirmarlas con el fundador.",
      datos: "Contexto: {{contexto}}",
    }) } },
    revision("revisar", "Revisar el plan", "plan", "Cada etapa debe tener prueba, criterio de aceptación y reversión; ningún acceso puede pedir contraseñas.", "contexto={{contexto}}"),
    guardar("guardar", "Plan piloto: {{input.lead}}", "Pendiente de aprobacion del fundador antes de tocar nada", { plan: "{{revisar}}", servicio: "{{input.servicio}}", falta: "lo que indique la línea FALTA_DATO del plan", decision: "aprobar el plan y los accesos que se piden al cliente" }),
  ],
});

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

export const agencySops: SOP[] = [
  draft,
  followUp,
  firstContact,
  paymentReminder,
  pipeline,
  monthly,
  auditWeb,
  discoveryCall,
  investigateLeads,
  pilotProposal,
  pilotPlan,
  contactBasis,
];

export const sops = agencySops;
