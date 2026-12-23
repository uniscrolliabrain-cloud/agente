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

const diagnosticarProblema = receta({
  id: "diagnosticar-problema",
  name: "Diagnosticar problema",
  para: "Ordena los síntomas de un fallo, propone la causa más probable, cómo confirmarla y un arreglo reversible.",
  cuando: "Cuando algo no funciona en un proyecto o en un sistema del cliente y todavía no se sabe por qué.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["resolver-incidencia", "revisar-calidad"],
  alimentaA: ["preparar-encargo-codigo", "revisar-calidad", "resolver-incidencia"],
  inputs: [{ name: "cliente", description: "nombre del cliente o proyecto" }, { name: "sintomas", description: "qué falla exactamente y qué mensaje de error aparece" }, { name: "cuando_empezo", description: "desde cuándo ocurre", required: false }, { name: "cambios_recientes", description: "qué cambió justo antes del fallo", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Problema {{input.cliente}} {{input.sintomas}} {{input.cambios_recientes}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Pedro, responsable técnico.\nTarea: Diagnostica el problema de {{input.cliente}}: {{input.sintomas}}.\nCriterios de calidad: Separa HECHO OBSERVADO, HIPÓTESIS y LO QUE FALTA POR COMPROBAR. Ordena hasta tres causas probables por probabilidad y esfuerzo de comprobación. Para cada una indica la prueba concreta que la confirma o la descarta y el arreglo menor que la resolvería, con su marcha atrás.\nFormato de salida: Ficha con hechos, hipótesis ordenadas, pruebas, arreglo mínimo propuesto y riesgo. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No toques sistemas ni des por confirmada una causa sin prueba. No inventes registros ni mensajes de error.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Cuándo empezó: {{input.cuando_empezo}}. Cambios recientes: {{input.cambios_recientes}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Ninguna hipótesis puede aparecer como hecho; cada prueba debe poder hacerse sin dañar datos. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: sintomas={{input.sintomas}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Diagnóstico: {{input.cliente}}",
        summary: "Causa probable, pruebas y arreglo propuesto",
        data: {
          diagnostico: "{{revisar}}",
          cliente: "{{input.cliente}}",
          falta: "lo que indique la línea FALTA_DATO del diagnóstico",
          decision: "aprobar la prueba o el arreglo mínimo antes de tocar nada",
        },
      },
    },
  ],
});

const prepararEncargoCodigo = receta({
  id: "preparar-encargo-codigo",
  name: "Preparar encargo de código",
  para: "Deja un encargo listo para programar: objetivo, fuera de alcance, criterios de aceptación comprobables y pruebas.",
  cuando: "Cuando hay que pedir un cambio de código y el alcance ya está claro.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["diagnosticar-problema", "cambio-de-alcance"],
  alimentaA: ["revisar-calidad", "plan-implementacion-piloto", "revisar-seguridad-entrega"],
  inputs: [{ name: "proyecto", description: "proyecto o cliente" }, { name: "objetivo", description: "qué tiene que hacer el código cuando esté terminado" }, { name: "criterios_aceptacion", description: "cómo se comprueba que está bien hecho" }, { name: "restricciones", description: "lenguaje, archivos, permisos o cosas que no se deben tocar", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Encargo código {{input.proyecto}} {{input.objetivo}} {{input.criterios_aceptacion}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Pedro, responsable técnico.\nTarea: Escribe el encargo de programación para {{input.proyecto}}: {{input.objetivo}}.\nCriterios de calidad: El encargo incluye contexto, objetivo en una frase, fuera de alcance, criterios de aceptación que se puedan comprobar uno a uno, pruebas mínimas que deben pasar, riesgos y datos o accesos que faltan. Cada criterio debe ser observable; si no se puede probar, no vale.\nFormato de salida: Encargo en secciones con lista numerada de criterios de aceptación y lista de pruebas. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes archivos, librerías ni datos que no estén en el contexto. No cambies el objetivo ni añadas mejoras no pedidas.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Criterios: {{input.criterios_aceptacion}}. Restricciones: {{input.restricciones}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada criterio de aceptación debe ser comprobable y no puede colarse alcance que no esté en el objetivo. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: objetivo={{input.objetivo}} criterios={{input.criterios_aceptacion}} restricciones={{input.restricciones}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Encargo de código: {{input.proyecto}}",
        summary: "Encargo listo para programar con criterios de aceptación",
        data: {
          encargo: "{{revisar}}",
          proyecto: "{{input.proyecto}}",
          falta: "lo que indique la línea FALTA_DATO del encargo",
          decision: "aprobar el alcance y los criterios antes de programar",
        },
      },
    },
  ],
});

const revisarSeguridadEntrega = receta({
  id: "revisar-seguridad-entrega",
  name: "Revisar seguridad de la entrega",
  para: "Revisa los riesgos de seguridad antes de publicar o entregar un sistema y deja claro qué queda pendiente.",
  cuando: "Antes de entregar un proyecto o abrir un sistema a usuarios reales.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["revisar-calidad", "preparar-encargo-codigo", "entregar-proyecto"],
  alimentaA: ["entregar-proyecto", "revisar-datos-personales"],
  inputs: [{ name: "proyecto", description: "proyecto o cliente" }, { name: "entrega", description: "qué se va a publicar o entregar y cómo se accede" }, { name: "activos_ref", description: "referencia de lectura de activos de seguridad aprobada", required: false }, { name: "findings_ref", description: "referencia de lectura de hallazgos de seguridad aprobada", required: false }, { name: "jobs_ref", description: "referencia de lectura de trabajos de seguridad aprobada", required: false }],
  steps: [
    {
      id: "activos",
      title: "Leer activos de seguridad con la capacidad si esta disponible",
      tool: "capability",
      required: false,
      when: "{{input.activos_ref}}",
      params: {
        capabilityId: "security.assets.read",
        input: { requestRef: "{{input.activos_ref}}" },
      },
    },
    {
      id: "hallazgos",
      title: "Leer hallazgos de seguridad con la capacidad si esta disponible",
      tool: "capability",
      required: false,
      when: "{{input.findings_ref}}",
      params: {
        capabilityId: "security.findings.read",
        input: { requestRef: "{{input.findings_ref}}" },
      },
    },
    {
      id: "trabajos",
      title: "Leer trabajos de seguridad con la capacidad si esta disponible",
      tool: "capability",
      required: false,
      when: "{{input.jobs_ref}}",
      params: {
        capabilityId: "security.jobs.read",
        input: { requestRef: "{{input.jobs_ref}}" },
      },
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Seguridad entrega {{input.proyecto}} {{input.entrega}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Pedro, responsable técnico.\nTarea: Revisa los riesgos de seguridad de la entrega de {{input.proyecto}} antes de publicarla.\nCriterios de calidad: Repasa: accesos y permisos mínimos, secretos y claves fuera del código, datos personales tratados y dónde se guardan, copias de seguridad, cómo se revierte la publicación, dependencias externas y qué pasa si alguien entra donde no debe. Clasifica cada riesgo como ALTO, MEDIO o BAJO con una acción concreta. Lo que no se haya podido leer con las capacidades queda como PENDIENTE y se dice.\nFormato de salida: Tabla de riesgos con nivel, motivo y acción; lista de bloqueos que impiden publicar y lista de pendientes. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No afirmes que algo es seguro del todo ni inventes resultados de escaneos. No inventes los datos de las capacidades si no vinieron.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Activos: {{activos}}. Hallazgos: {{hallazgos}}. Trabajos: {{trabajos}}. Entrega: {{input.entrega}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada riesgo debe salir de la entrega o de las capacidades; lo no comprobado queda PENDIENTE y no como aprobado. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: entrega={{input.entrega}} activos={{activos}} hallazgos={{hallazgos}} trabajos={{trabajos}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Seguridad de la entrega: {{input.proyecto}}",
        summary: "Riesgos antes de publicar y pendientes",
        data: {
          revision: "{{revisar}}",
          capacidades: {
            activos: "{{activos}}",
            hallazgos: "{{hallazgos}}",
            trabajos: "{{trabajos}}",
          },
          falta: "lo que indique la línea FALTA_DATO de la revisión",
          decision: "resolver los bloqueos ALTOS o decidir publicar sin ellos, con motivo",
        },
      },
    },
  ],
});

const formarCliente = receta({
  id: "formar-cliente",
  name: "Formar cliente",
  para: "Escribe una guía de uso sencilla para que el cliente use lo entregado sin depender de nadie.",
  cuando: "Al entregar un proyecto o al formar a una persona del cliente en una herramienta.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["entregar-proyecto", "revisar-calidad"],
  alimentaA: ["pedir-testimonio", "resolver-incidencia", "pedir-accesos"],
  inputs: [{ name: "cliente", description: "nombre del cliente" }, { name: "servicio", description: "servicio o herramienta entregada" }, { name: "dudas_frecuentes", description: "dudas que ya han surgido", required: false }, { name: "manual_ref", description: "material o manual existente", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Formación {{input.cliente}} {{input.servicio}} {{input.dudas_frecuentes}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Pedro, responsable de entrega.\nTarea: Escribe la guía de uso de {{input.servicio}} para el equipo de {{input.cliente}}.\nCriterios de calidad: Empieza por lo más simple: cómo entrar, qué se ve al entrar y tres tareas frecuentes paso a paso con lo que debe aparecer en cada paso. Después: qué no tocar, cómo pedir ayuda y qué hacer si algo falla. Sin jerga; si un tecnicismo es inevitable, se explica entre paréntesis. Responde las dudas frecuentes si vienen.\nFormato de salida: Guía breve por tareas con pasos numerados, sección de ayuda y lista de dudas frecuentes. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes pantallas, botones, contraseñas ni direcciones. No prometas soporte ni plazos que no estén en los datos.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Dudas frecuentes: {{input.dudas_frecuentes}}. Manual: {{input.manual_ref}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada paso debe poder seguirse sin conocimiento previo; no puede aparecer ninguna pantalla ni dirección inventada. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: servicio={{input.servicio}} dudas={{input.dudas_frecuentes}} manual={{input.manual_ref}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Guía de uso: {{input.servicio}}",
        summary: "Guía de uso sencilla para el equipo del cliente",
        data: {
          guia: "{{revisar}}",
          cliente: "{{input.cliente}}",
          falta: "lo que indique la línea FALTA_DATO de la guía",
          decision: "aprobar la guía y quién hace la sesión de formación",
        },
      },
    },
  ],
});

const cambioDeAlcance = receta({
  id: "cambio-de-alcance",
  name: "Cambio de alcance",
  para: "Dice qué cambia en trabajo, plazo y coste cuando el cliente pide algo nuevo, con el precio nuevo calculado.",
  cuando: "Cuando el cliente pide algo que no estaba en el acuerdo o en la propuesta.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["empezar-cliente", "entregar-proyecto"],
  alimentaA: ["preparar-propuesta-piloto", "calcular-presupuesto", "informe-de-avance"],
  inputs: [{ name: "cliente", description: "nombre del cliente" }, { name: "servicio", description: "servicio acordado" }, { name: "cambio", description: "qué pide el cliente y por qué" }, { name: "precio_actual", description: "precio neto actual en céntimos enteros" }, { name: "importe_cambio", description: "importe del cambio en céntimos enteros (0 si es solo plazo)" }, { name: "moneda", description: "moneda ISO 4217 si no viene en los demás datos", required: false }, { name: "impacto_plazo", description: "efecto en el plazo según lo consultado", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Cambio alcance {{input.cliente}} {{input.cambio}}" },
    },
    {
      id: "precio_nuevo",
      title: "Calcular el precio nuevo",
      tool: "calculate",
      params: {
        op: "sum",
        values: ["{{input.precio_actual}}", "{{input.importe_cambio}}"],
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Pedro, responsable de entrega.\nTarea: Explica el cambio de alcance pedido por {{input.cliente}}: {{input.cambio}}.\nCriterios de calidad: Separa lo que está dentro del acuerdo de lo que es nuevo. Cita el importe del cambio y el precio nuevo tal como los calcula el motor. Indica qué pasa con el plazo usando solo lo que se haya dicho; si no se sabe, queda como «a confirmar». Propón cómo se documenta el cambio y qué pasa si no se acepta.\nFormato de salida: Ficha de cambio con dentro/fuera, cifras del motor, plazo, opciones (aceptar, rechazar, aplazar) y texto breve para el cliente. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes importes ni plazos. No empieces el trabajo nuevo ni prometas fecha antes de que el cliente acepte.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Cambio: {{input.cambio}}. Precio actual: {{input.precio_actual}}. Importe del cambio: {{input.importe_cambio}}. Precio nuevo: {{precio_nuevo}}. Plazo: {{input.impacto_plazo}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Las cifras deben coincidir con el cálculo; el plazo solo puede darse si está en los datos. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: precio_actual={{input.precio_actual}} importe_cambio={{input.importe_cambio}} precio_nuevo={{precio_nuevo}} plazo={{input.impacto_plazo}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Cambio de alcance: {{input.cliente}}",
        summary: "Qué cambia en alcance, plazo y coste",
        data: {
          cambio: "{{revisar}}",
          cifras: { precio_nuevo: "{{precio_nuevo}}" },
          falta: "lo que indique la línea FALTA_DATO del cambio",
          decision: "aprobar la propuesta de cambio y enviarla al cliente",
        },
      },
    },
  ],
});

const informeDeAvance = receta({
  id: "informe-de-avance",
  name: "Informe de avance",
  para: "Cuenta al cliente cómo va el proyecto, qué viene después y qué bloquea, con un correo preparado para aprobarlo.",
  cuando: "Cada semana o al llegar una fecha de revisión acordada.",
  category: "Produccion",
  assignedTo: "pedro",
  recibeDe: ["plan-implementacion-piloto", "revisar-calidad", "cambio-de-alcance"],
  alimentaA: ["entregar-proyecto", "salud-cliente", "resolver-incidencia"],
  inputs: [{ name: "cliente", description: "nombre del cliente" }, { name: "email", description: "correo del cliente" }, { name: "servicio", description: "proyecto o servicio" }, { name: "avances", description: "qué se ha hecho desde el último informe" }, { name: "bloqueos", description: "qué está esperando al cliente o a terceros", required: false }, { name: "siguiente", description: "qué toca después", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Avance {{input.cliente}} {{input.servicio}} {{input.avances}} {{input.bloqueos}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Pedro, responsable de entrega.\nTarea: Escribe el informe de avance de {{input.servicio}} para {{input.cliente}}.\nCriterios de calidad: Tres apartados: hecho desde el último informe, pendiente de tu lado (con la acción concreta que se espera) y siguiente paso con fecha solo si está acordada. Cada avance debe salir de los datos; no se redondean ni se adornan avances que no existan.\nFormato de salida: Correo breve en texto llano con los tres apartados y una frase de cierre. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes fechas, avances ni compromisos. No afirmes que el correo está enviado.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Avances: {{input.avances}}. Bloqueos: {{input.bloqueos}}. Siguiente: {{input.siguiente}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Lo que se dice hecho debe estar en los avances; las fechas solo pueden aparecer si están en los datos. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: avances={{input.avances}} bloqueos={{input.bloqueos}} siguiente={{input.siguiente}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Informe de avance: {{input.cliente}}",
        summary: "Cómo va el proyecto, para el cliente",
        data: {
          informe: "{{revisar}}",
          cliente: "{{input.cliente}}",
          falta: "lo que indique la línea FALTA_DATO del informe",
          decision: "aprobar el envío del informe al cliente",
        },
      },
    },
    {
      id: "enviar",
      title: "Preparar el correo de avance",
      tool: "prepare_email",
      params: {
        to: ["{{input.email}}"],
        subject: "Avance de {{input.servicio}}",
        body: "{{revisar}}",
      },
    },
  ],
});

export const entregarSops: SOP[] = [
  diagnosticarProblema,
  prepararEncargoCodigo,
  revisarSeguridadEntrega,
  formarCliente,
  cambioDeAlcance,
  informeDeAvance,
  empezarCliente,
  pedirAccesos,
  revisarCalidad,
  entregarProyecto,
  resolverIncidencia,
  pilotPlan
];
