// Recetas del área: dirigir. Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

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

const saludCliente = receta({
  id: "salud-cliente",
  name: "Salud de clientes",
  para: "Dice qué clientes están contentos, cuáles están en riesgo y qué conviene hacer con cada uno, con los datos de clientes y facturas.",
  cuando: "Una vez al mes o cuando el fundador quiere revisar la cartera de clientes.",
  category: "Direccion",
  assignedTo: "laia",
  recibeDe: ["entregar-proyecto", "preparar-factura", "revisar-pipeline"],
  alimentaA: ["resolver-incidencia", "proponer-renovacion", "pedir-testimonio"],
  inputs: [{ name: "moneda", description: "moneda ISO 4217 si las facturas no traen el campo currency", required: false }],
  steps: [
    { id: "clientes", title: "Leer clientes", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'client'" } },
    { id: "facturas", title: "Leer facturas", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice'" } },
    { id: "n_clientes", title: "Contar clientes", tool: "calculate", params: { op: "count", rows: "{{clientes}}", where: { type: "client" } } },
    { id: "facturas_por_estado", title: "Agrupar facturas por estado", tool: "calculate", params: { op: "group", rows: "{{facturas}}", where: { type: "invoice" }, by: "status", aggregate: "count" } },
    { id: "importe_por_cliente", title: "Sumar importes por cliente", tool: "calculate", params: { op: "group", rows: "{{facturas}}", where: { type: "invoice" }, by: "client_id", aggregate: "sum", field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "salud", title: "Evaluar la salud de la cartera", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres LAIA, analista de operaciones.",
      tarea: "Clasifica los clientes en contentos, en riesgo y a revisar, y propone una acción concreta para cada uno.",
      criterios: "Apóyate en las facturas por estado y por cliente y en los datos de cliente (estado, importe contratado, desde). No inventes motivos de riesgo: si no hay datos suficientes para juzgar a un cliente, ponlo en «a revisar» y pide el dato. Cita los importes tal como vienen del cálculo.",
      formato: "Tres listas y una tabla de acciones con responsable. Termina con DECISIÓN DEL FUNDADOR.",
      limites: "No inventes clientes, importes ni motivos. No afirmes que se cobró nada.",
      datos: "Número de clientes: {{n_clientes}}. Facturas por estado: {{facturas_por_estado}}. Importe por cliente: {{importe_por_cliente}}. Clientes: {{clientes}}. Facturas: {{facturas}}",
    }) } },
    revision("revisar", "Revisar la salud de la cartera", "salud", "Cada cliente debe estar clasificado con un dato que lo sostenga; los importes deben coincidir con el cálculo.", "clientes={{clientes}} facturas={{facturas}} importe_por_cliente={{importe_por_cliente}}"),
    guardar("guardar", "Salud de clientes", "Clientes contentos, en riesgo y acciones propuestas", { salud: "{{revisar}}", falta: "lo que indique la línea FALTA_DATO del informe", decision: "elegir qué clientes en riesgo se llaman primero" }),
  ],
});

const cierreSemanal = receta({
  id: "cierre-semanal",
  name: "Cierre semanal",
  para: "Deja por escrito lo hecho, lo atascado y lo que toca la semana que viene, con los datos de leads y facturas.",
  cuando: "Al terminar la semana, antes del briefing del lunes.",
  category: "Direccion",
  assignedTo: "laia",
  recibeDe: ["resumen-negocio", "revisar-pipeline"],
  alimentaA: ["briefing-del-dia", "preparar-decision"],
  inputs: [
    { name: "periodo", description: "semana o fechas que se cierran", required: false },
    { name: "moneda", description: "moneda ISO 4217 si las facturas no traen el campo currency", required: false },
  ],
  steps: [
    { id: "leads", title: "Leer leads", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" } },
    { id: "facturas", title: "Leer facturas", tool: "query_business", params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice'" } },
    { id: "memoria", title: "Recuperar notas de la semana", tool: "recall_memory", params: { query: "cierre semanal {{input.periodo}}" } },
    { id: "n_leads", title: "Contar leads", tool: "calculate", params: { op: "count", rows: "{{leads}}", where: { type: "lead" } } },
    { id: "leads_por_estado", title: "Agrupar leads por estado", tool: "calculate", params: { op: "group", rows: "{{leads}}", where: { type: "lead" }, by: "status", aggregate: "count" } },
    { id: "facturas_por_estado", title: "Agrupar facturas por estado", tool: "calculate", params: { op: "group", rows: "{{facturas}}", where: { type: "invoice" }, by: "status", aggregate: "count" } },
    { id: "cierre", title: "Redactar el cierre", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres LAIA, analista de operaciones.",
      tarea: "Escribe el cierre de la semana {{input.periodo}} con tres apartados: lo hecho, lo atascado y la semana que viene.",
      criterios: "Usa los conteos y grupos calculados y las notas recuperadas; no cuentes tú. Si un asunto está atascado, di desde cuándo y qué falta. No inventes avances.",
      formato: "Tres apartados con viñetas y una línea final DECISIÓN DEL FUNDADOR con lo único que hay que decidir el lunes.",
      limites: "No inventes hechos ni cifras. No presentes una propuesta como si estuviera hecha.",
      datos: "Número de leads: {{n_leads}}. Leads por estado: {{leads_por_estado}}. Facturas por estado: {{facturas_por_estado}}. Notas: {{memoria}}. Leads: {{leads}} Facturas: {{facturas}}",
    }) } },
    revision("revisar", "Revisar el cierre", "cierre", "Lo hecho debe apoyarse en datos; lo que no tenga respaldo pasa a hipótesis o a FALTA_DATO.", "leads={{leads}} facturas={{facturas}} memoria={{memoria}} n_leads={{n_leads}} leads_por_estado={{leads_por_estado}} facturas_por_estado={{facturas_por_estado}}"),
    guardar("guardar", "Cierre semanal", "Lo hecho, lo atascado y la semana que viene", { cierre: "{{revisar}}", falta: "lo que indique la línea FALTA_DATO del cierre", decision: "decidir el foco de la semana que viene" }),
  ],
});

export const dirigirSops: SOP[] = [
  saludCliente,
  cierreSemanal,
  draft
];
