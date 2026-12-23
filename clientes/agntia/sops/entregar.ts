// Recetas del área: entregar. Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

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

const empezarCliente = receta({
  id: "empezar-cliente",
  name: "Empezar cliente",
  para: "Deja por escrito el arranque de un cliente nuevo: alcance, entregables, responsables, fechas y lo que hay que pedirle, a partir de la propuesta aceptada.",
  cuando: "Cuando el cliente acepta la propuesta de piloto y antes de pedir accesos o tocar sistemas.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["preparar-propuesta-piloto"],
  alimentaA: ["pedir-accesos", "plan-implementacion-piloto", "calcular-presupuesto"],
  inputs: [
    { name: "lead", description: "nombre del cliente" },
    { name: "servicio", description: "servicio o piloto aceptado" },
    { name: "fecha_inicio", description: "fecha de inicio acordada; si no se da, queda como fecha a confirmar", required: false },
    { name: "responsable", description: "persona responsable por parte del cliente", required: false },
  ],
  steps: [
    { id: "contexto", title: "Recuperar propuesta aceptada y auditoria", tool: "recall_memory", params: { query: "Propuesta aceptada {{input.lead}} {{input.servicio}} Auditoria {{input.lead}}" } },
    { id: "arranque", title: "Redactar el arranque", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Pedro, responsable de implementación.",
      tarea: "Redacta el documento de arranque del cliente para el servicio {{input.servicio}}.",
      criterios: "Apartados: alcance, entregables, fuera de alcance, responsables (cliente y fundador), fechas (solo las acordadas; el resto como «a confirmar»), datos y accesos que hay que pedirle. Usa la propuesta aceptada y la auditoría del contexto; no inventes condiciones distintas.",
      formato: "Documento corto con esos apartados y una lista de lo que depende del cliente. Termina con DECISIÓN DEL FUNDADOR.",
      limites: "No inventes precios, fechas ni responsables. No pidas contraseñas. No toques sistemas.",
      datos: "Contexto: {{contexto}}. Fecha de inicio: {{input.fecha_inicio}}. Responsable del cliente: {{input.responsable}}",
    }) } },
    revision("revisar", "Revisar el arranque", "arranque", "Todo lo que no esté en la propuesta o en los datos debe quedar como «a confirmar»; nada de contraseñas.", "contexto={{contexto}}"),
    guardar("guardar", "Arranque de cliente: {{input.lead}}", "Alcance, responsables y fechas para que el fundador lo apruebe", { arranque: "{{revisar}}", servicio: "{{input.servicio}}", falta: "lo que indique la línea FALTA_DATO del arranque", decision: "confirmar alcance, responsables y fechas antes de pedir accesos" }),
  ],
});

const pedirAccesos = receta({
  id: "pedir-accesos",
  name: "Pedir accesos",
  para: "Prepara la lista de accesos delegados y minimos que hay que pedir al cliente para trabajar, con su finalidad y como se retiran. Nunca pide contraseñas.",
  cuando: "Después del arranque del cliente y antes de tocar ningún sistema.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["empezar-cliente"],
  alimentaA: ["plan-implementacion-piloto", "revisar-calidad"],
  inputs: [
    { name: "lead", description: "nombre del cliente" },
    { name: "servicio", description: "servicio o piloto aceptado" },
  ],
  steps: [
    { id: "contexto", title: "Recuperar el arranque y el plan", tool: "recall_memory", params: { query: "Accesos {{input.lead}} {{input.servicio}} Arranque" } },
    { id: "accesos", title: "Preparar la lista de accesos", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Pedro, responsable de implementación.",
      tarea: "Prepara la lista de accesos delegados que hacen falta para el servicio {{input.servicio}} de {{input.lead}}.",
      criterios: "Para cada acceso: para qué sirve, con qué permiso mínimo basta, quién lo da, cómo se comprueba y cómo se retira. Separa imprescindibles y opcionales.",
      formato: "Tabla de accesos y un texto breve de solicitud para el cliente que pida invitar a un usuario delegado.",
      limites: "Nunca pidas contraseñas ni claves por mensajería. No inventes cuentas que ya existan. No accedas a nada.",
      datos: "Contexto: {{contexto}}",
    }) } },
    revision("revisar", "Revisar la peticion de accesos", "accesos", "Cada acceso debe tener un permiso mínimo justificado y una forma de retirarlo; no puede aparecer ninguna contraseña.", "contexto={{contexto}}"),
    guardar("guardar", "Accesos para {{input.lead}}", "Accesos delegados y minimos que hay que pedir", { accesos: "{{revisar}}", falta: "lo que indique la línea FALTA_DATO de la lista", decision: "aprobar la petición de accesos y enviarla al cliente" }),
  ],
});

const revisarCalidad = receta({
  id: "revisar-calidad",
  name: "Revisar calidad de la entrega",
  para: "Pasa una lista de comprobación al trabajo antes de entregarlo y deja cada punto como PASA, NO PASA o PENDIENTE.",
  cuando: "Antes de entregar un proyecto o después de corregir una incidencia.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["plan-implementacion-piloto", "pedir-accesos", "resolver-incidencia"],
  alimentaA: ["entregar-proyecto"],
  inputs: [
    { name: "lead", description: "nombre del cliente" },
    { name: "servicio", description: "servicio o entrega que se revisa" },
    { name: "evidencias", description: "qué se ha probado y con qué resultado", required: false },
  ],
  steps: [
    { id: "contexto", title: "Recuperar el plan y las pruebas", tool: "recall_memory", params: { query: "Calidad entrega {{input.lead}} {{input.servicio}} {{input.evidencias}}" } },
    { id: "calidad", title: "Pasar la lista de comprobacion", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Pedro, responsable de calidad de la entrega.",
      tarea: "Pasa esta lista de comprobación a la entrega de {{input.servicio}} para {{input.lead}}: funciona de extremo a extremo, datos correctos, permisos mínimos, marcha atrás probada, manual breve escrito, indicador con línea base y sin envíos ni cobros sin aprobar.",
      criterios: "Cada punto queda como PASA, NO PASA o PENDIENTE con la evidencia que lo sostiene. Si no hay evidencia de un punto, queda PENDIENTE; no lo des por bueno.",
      formato: "Tabla de puntos con estado y evidencia, y lista de bloqueos antes de entregar. Termina con DECISIÓN DEL FUNDADOR.",
      limites: "No inventes pruebas ni resultados. No corrijas nada por tu cuenta.",
      datos: "Contexto: {{contexto}}. Evidencias: {{input.evidencias}}",
    }) } },
    guardar("guardar", "Calidad de la entrega: {{input.lead}}", "Lista de comprobacion de la entrega", { calidad: "{{calidad}}", servicio: "{{input.servicio}}", falta: "lo que indique la línea FALTA_DATO de la lista", decision: "autorizar la entrega o pedir correcciones" }),
  ],
});

const entregarProyecto = receta({
  id: "entregar-proyecto",
  name: "Entregar proyecto",
  para: "Redacta el acta de entrega con lo que se entrega, las pruebas hechas, lo que queda fuera y la conformidad que se pide, y prepara el correo para aprobarlo.",
  cuando: "Cuando la revisión de calidad no tiene bloqueos y el fundador decide entregar.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["revisar-calidad"],
  alimentaA: ["preparar-factura", "pedir-testimonio", "salud-cliente"],
  inputs: [
    { name: "lead", description: "nombre del cliente" },
    { name: "email", description: "correo del cliente" },
    { name: "servicio", description: "servicio entregado" },
    { name: "pruebas", description: "pruebas realizadas y su resultado", required: false },
  ],
  steps: [
    { id: "contexto", title: "Recuperar plan y calidad", tool: "recall_memory", params: { query: "Entrega {{input.lead}} {{input.servicio}} Calidad {{input.pruebas}}" } },
    { id: "acta", title: "Redactar el acta de entrega", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Pedro, responsable de la entrega.",
      tarea: "Redacta el acta de entrega de {{input.servicio}} para {{input.lead}}.",
      criterios: "Apartados: qué se entrega, pruebas realizadas con su resultado, qué queda fuera, cómo se usa (resumen del manual), conformidad que se pide y siguiente paso. Usa solo lo que está en los datos y las pruebas.",
      formato: "Acta breve en texto llano con los apartados en ese orden y la petición de conformidad.",
      limites: "No afirmes que el cliente ha aceptado ni que algo se ha enviado. No inventes pruebas.",
      datos: "Contexto: {{contexto}}. Pruebas: {{input.pruebas}}",
    }) } },
    revision("revisar", "Revisar el acta de entrega", "acta", "Lo verá el cliente: cada prueba y cada promesa debe salir de los datos; nada de resultados inventados.", "contexto={{contexto}} pruebas={{input.pruebas}}"),
    guardar("guardar", "Acta de entrega: {{input.lead}}", "Entrega, pruebas y conformidad que pedir", { acta: "{{revisar}}", servicio: "{{input.servicio}}", falta: "lo que indique la línea FALTA_DATO del acta", decision: "aprobar el envío del acta y dar la entrega por cerrada" }),
    { id: "enviar", title: "Preparar el email de entrega", tool: "prepare_email", params: { to: ["{{input.email}}"], subject: "Entrega de {{input.servicio}}", body: "{{revisar}}" } },
  ],
});

const resolverIncidencia = receta({
  id: "resolver-incidencia",
  name: "Resolver incidencia",
  para: "Ordena lo que pasó en una incidencia, la solución propuesta y el mensaje honesto al cliente, con el plazo a confirmar.",
  cuando: "Cuando un cliente avisa de un fallo o algo deja de funcionar.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["entregar-proyecto", "salud-cliente"],
  alimentaA: ["revisar-calidad", "aprender-de-un-proyecto"],
  inputs: [
    { name: "lead", description: "nombre del cliente" },
    { name: "email", description: "correo del cliente" },
    { name: "descripcion", description: "qué ha fallado, según el cliente o la observación" },
    { name: "caso_id", description: "identificador del caso abierto en clientes, si existe", required: false },
  ],
  steps: [
    { id: "caso", title: "Leer el caso del cliente si existe", tool: "capability", required: false, when: "{{input.caso_id}}", params: { capabilityId: "clientes.case.read", input: { caseId: "{{input.caso_id}}" } } },
    { id: "analisis", title: "Analizar la incidencia", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Pedro, responsable de soporte.",
      tarea: "Explica qué pudo pasar con la incidencia de {{input.lead}}, qué se propone hacer y en qué plazo.",
      criterios: "Separa HECHO OBSERVADO de HIPÓTESIS. La causa es probable hasta que se confirme. La solución debe ser concreta y reversible. El plazo sale de los datos; si no, queda como «a confirmar».",
      formato: "Sección técnica (hechos, causa probable, pruebas para confirmarla, arreglo propuesto, riesgo y cómo se revierte) y mensaje breve para el cliente en tono cercano. Termina con DECISIÓN DEL FUNDADOR.",
      limites: "No afirmes que ya está resuelto ni inventes plazos. No culpes a nadie.",
      datos: "Descripción: {{input.descripcion}}. Caso: {{caso}}",
    }) } },
    revision("revisar", "Revisar el analisis y el mensaje", "analisis", "El mensaje al cliente no puede prometer plazos ni afirmar que está arreglado; los hechos deben estar separados de las hipótesis.", "descripcion={{input.descripcion}} caso={{caso}}"),
    guardar("guardar", "Incidencia: {{input.lead}}", "Que paso, solucion propuesta y mensaje al cliente", { analisis: "{{revisar}}", falta: "lo que indique la línea FALTA_DATO del análisis", decision: "aprobar el mensaje al cliente y el arreglo propuesto" }),
    { id: "enviar", title: "Preparar el mensaje al cliente", tool: "prepare_email", params: { to: ["{{input.email}}"], subject: "Respuesta a tu incidencia", body: "{{revisar}}" } },
  ],
});

export const entregarSops: SOP[] = [
  empezarCliente,
  pedirAccesos,
  revisarCalidad,
  entregarProyecto,
  resolverIncidencia,
  pilotPlan
];
