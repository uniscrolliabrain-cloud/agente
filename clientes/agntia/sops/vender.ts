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

const prepararReunion = receta({
  id: "preparar-reunion",
  name: "Preparar reunión",
  para: "Prepara el contexto, las preguntas y el objetivo de una llamada con un lead o cliente antes de entrar.",
  cuando: "Con la cita acordada y antes de la llamada.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["agendar-discovery-call", "investigar-leads"],
  alimentaA: ["resumir-reunion", "preparar-propuesta-piloto"],
  inputs: [{ name: "lead", description: "nombre del negocio o persona" }, { name: "objetivo", description: "qué se quiere conseguir en la llamada", required: false }, { name: "contexto_previo", description: "correos o notas anteriores de la relación", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Reunión {{input.lead}} {{input.contexto_previo}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Marcos, responsable de ventas.\nTarea: Prepara la llamada con {{input.lead}}: contexto, preguntas y objetivo.\nCriterios de calidad: Resume lo que ya sabemos del lead y lo que no. Propón un objetivo de llamada comprobable, de seis a ocho preguntas abiertas ordenadas para entender el problema y una pregunta de cierre para acordar el siguiente paso. Marca los datos que habría que confirmar en la llamada.\nFormato de salida: Ficha de una página: contexto, objetivo, preguntas numeradas, datos a confirmar y siguiente paso deseado. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes lo que dijo el lead ni presupongas presupuesto. No prometas precio ni plazo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Objetivo: {{input.objetivo}}. Contexto previo: {{input.contexto_previo}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Las preguntas deben ser abiertas y no sugerir la respuesta; el contexto no puede incluir datos que no estén en las notas. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: lead={{input.lead}} objetivo={{input.objetivo}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Preparación de la reunión: {{input.lead}}",
        summary: "Contexto, preguntas y objetivo para la llamada",
        data: {
          preparacion: "{{revisar}}",
          lead: "{{input.lead}}",
          falta: "lo que indique la línea FALTA_DATO de la preparación",
          decision: "confirmar el objetivo de la llamada antes de entrar",
        },
      },
    },
  ],
});

const resumirReunion = receta({
  id: "resumir-reunion",
  name: "Resumir reunión",
  para: "Deja por escrito lo acordado en una reunión, la necesidad del cliente y el siguiente paso con responsable.",
  cuando: "Al terminar una llamada o visita, con las notas a mano.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["preparar-reunion", "agendar-discovery-call"],
  alimentaA: ["preparar-propuesta-piloto", "negociar-condiciones", "empezar-cliente"],
  inputs: [{ name: "lead", description: "nombre del negocio o persona" }, { name: "notas", description: "lo tratado y lo acordado en la reunión" }, { name: "asistentes", description: "quién asistió", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Reunión acuerdos {{input.lead}} {{input.notas}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Marcos, responsable de ventas.\nTarea: Resume la reunión con {{input.lead}} y separa lo acordado de lo pendiente.\nCriterios de calidad: Apartados: lo que necesita el cliente con sus palabras, lo acordado con responsable y fecha solo si se dijeron, lo que quedó dudoso o pendiente y el siguiente paso. Si algo no está en las notas, no aparece o queda como no hablado.\nFormato de salida: Resumen breve por apartados y lista de siguientes pasos con responsable y fecha o «a confirmar». Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes acuerdos, importes ni fechas que no estén en las notas. No afirmes que se envió nada.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Notas: {{input.notas}}. Asistentes: {{input.asistentes}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada acuerdo debe salir literalmente de las notas; lo que no se dijo no puede convertirse en acuerdo. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: notas={{input.notas}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Resumen de la reunión: {{input.lead}}",
        summary: "Acuerdos, necesidad y siguiente paso",
        data: {
          resumen: "{{revisar}}",
          lead: "{{input.lead}}",
          falta: "lo que indique la línea FALTA_DATO del resumen",
          decision: "confirmar los acuerdos y el siguiente paso con el cliente",
        },
      },
    },
  ],
});

const responderObjeciones = receta({
  id: "responder-objeciones",
  name: "Responder objeciones",
  para: "Prepara respuestas sinceras a las dudas concretas de un lead, sin bajar el precio ni prometer de más.",
  cuando: "Cuando un lead plantea dudas o frenos después de una llamada o propuesta.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["preparar-propuesta-piloto", "resumir-reunion"],
  alimentaA: ["negociar-condiciones", "recuperar-oportunidad"],
  inputs: [{ name: "lead", description: "nombre del negocio o persona" }, { name: "objeciones", description: "dudas o frenos planteados, en sus palabras" }, { name: "oferta", description: "qué se ha ofrecido y en qué condiciones", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Objeciones {{input.lead}} {{input.objeciones}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Marcos, responsable de ventas.\nTarea: Prepara la respuesta a cada objeción de {{input.lead}}: {{input.objeciones}}.\nCriterios de calidad: Para cada objeción: qué está preguntando de verdad, qué se puede responder con honestidad, qué no se puede prometer y una pregunta para seguir hablando. Si la objeción es de precio, defiende el valor con lo que incluye la oferta y no rebajes sin permiso del fundador.\nFormato de salida: Una ficha por objeción con respuesta breve para decir en voz alta y pregunta de seguimiento; al final, lo que no se puede responder sin el fundador. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes descuentos, plazos, garantías ni casos de clientes. No prometas resultados.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Oferta: {{input.oferta}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Ninguna respuesta puede ofrecer descuentos ni condiciones que no estén en la oferta; las preguntas deben ser sinceras. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: objeciones={{input.objeciones}} oferta={{input.oferta}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Respuestas a objeciones: {{input.lead}}",
        summary: "Respuestas sinceras a las dudas concretas del lead",
        data: {
          respuestas: "{{revisar}}",
          lead: "{{input.lead}}",
          falta: "lo que indique la línea FALTA_DATO de las respuestas",
          decision: "aprobar la respuesta y si se puede ceder algo",
        },
      },
    },
  ],
});

const negociarCondiciones = receta({
  id: "negociar-condiciones",
  name: "Negociar condiciones",
  para: "Prepara qué ceder y qué pedir a cambio en una negociación, con el precio resultante calculado y el límite del fundador.",
  cuando: "Cuando el cliente pide cambios de precio, plazo o alcance y hay que decidir antes de responder.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["responder-objeciones", "calcular-presupuesto"],
  alimentaA: ["preparar-propuesta-piloto", "cambio-de-alcance", "recuperar-oportunidad"],
  inputs: [{ name: "lead", description: "nombre del negocio o persona" }, { name: "peticion_cliente", description: "qué pide el cliente (descuento, más alcance, otro plazo)" }, { name: "precio_actual", description: "precio neto actual en céntimos enteros" }, { name: "descuento_pct", description: "porcentaje entero de descuento que se está evaluando (0 si no hay)" }, { name: "minimo", description: "precio mínimo que acepta el fundador en céntimos enteros", required: false }, { name: "moneda", description: "moneda ISO 4217 si no viene en los demás datos", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Negociación {{input.lead}} {{input.peticion_cliente}}" },
    },
    {
      id: "descuento",
      title: "Calcular el descuento evaluado",
      tool: "calculate",
      params: {
        op: "percent",
        of: "{{input.precio_actual}}",
        rate: "{{input.descuento_pct}}",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "precio_nuevo",
      title: "Calcular el precio con descuento",
      tool: "calculate",
      params: {
        op: "subtract",
        left: "{{input.precio_actual}}",
        right: "{{descuento.total}}",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "margen_sobre_minimo",
      title: "Comparar con el mínimo",
      tool: "calculate",
      params: {
        op: "subtract",
        left: "{{precio_nuevo.value}}",
        right: "{{input.minimo}}",
        money: true,
        currency: "{{input.moneda}}",
      },
      required: false,
      when: "{{input.minimo}}",
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Marcos, responsable de ventas.\nTarea: Prepara la negociación con {{input.lead}} sobre: {{input.peticion_cliente}}.\nCriterios de calidad: Cita el descuento y el precio nuevo tal como los ha calculado el motor; si hay mínimo, di cuánto queda por encima o por debajo. Propón qué pedir a cambio de cada cesión (plazo, forma de pago, alcance, testimonio). Si el precio nuevo queda por debajo del mínimo, dilo con claridad y no lo recomiendes.\nFormato de salida: Ficha con tres opciones (ceder, intercambiar, no ceder), cifras del motor, frases para decir y límite. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes precios, plazos ni descuentos. No prometas nada en nombre del fundador.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Petición: {{input.peticion_cliente}}. Precio actual: {{input.precio_actual}}. Descuento calculado: {{descuento}}. Precio nuevo: {{precio_nuevo}}. Diferencia con el mínimo: {{margen_sobre_minimo}}. Mínimo: {{input.minimo}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Las cifras deben coincidir con el cálculo; ninguna opción puede quedar por debajo del mínimo sin avisarlo. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: descuento={{descuento}} precio_nuevo={{precio_nuevo}} margen_sobre_minimo={{margen_sobre_minimo}} minimo={{input.minimo}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Negociación: {{input.lead}}",
        summary: "Qué ceder, qué pedir a cambio y precio calculado",
        data: {
          negociacion: "{{revisar}}",
          cifras: {
            descuento: "{{descuento}}",
            precio_nuevo: "{{precio_nuevo}}",
            margen_sobre_minimo: "{{margen_sobre_minimo}}",
          },
          falta: "lo que indique la línea FALTA_DATO de la negociación",
          decision: "elegir la opción y confirmar el límite antes de responder al cliente",
        },
      },
    },
  ],
});

const recuperarOportunidad = receta({
  id: "recuperar-oportunidad",
  name: "Recuperar oportunidad",
  para: "Explica por qué se perdió una oportunidad y si merece la pena volver a escribir, sin presión ni datos inventados.",
  cuando: "Cuando un lead lleva tiempo sin responder o dijo que no.",
  category: "Ventas",
  assignedTo: "marcos",
  recibeDe: ["revisar-pipeline", "responder-objeciones"],
  alimentaA: ["preparar-reunion", "primer-contacto", "preparar-decision"],
  inputs: [{ name: "lead", description: "nombre del negocio o persona" }, { name: "motivo_perdida", description: "lo último que dijo o lo que se sabe", required: false }, { name: "ultimo_contacto", description: "cuándo y cómo fue el último contacto", required: false }, { name: "oferta", description: "qué se le ofreció", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Oportunidad perdida {{input.lead}} {{input.motivo_perdida}} {{input.ultimo_contacto}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Marcos, responsable de ventas.\nTarea: Analiza la oportunidad con {{input.lead}} y decide si tiene sentido volver a escribir.\nCriterios de calidad: Separa lo que el lead dijo de lo que suponemos. Distingue si el motivo fue precio, momento, decisión de otro o falta de necesidad. Si conviene volver, propón un mensaje corto con una novedad útil y máxima de dos intentos; si no conviene, dilo y explica por qué.\nFormato de salida: Diagnóstico breve, recomendación (volver o cerrar) y mensaje propuesto si conviene. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes motivos, culpes al cliente ni prometas descuentos. No escribas más de un mensaje.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Motivo: {{input.motivo_perdida}}. Último contacto: {{input.ultimo_contacto}}. Oferta: {{input.oferta}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: La recomendación debe apoyarse en los motivos conocidos; si no hay datos suficientes, debe decirlo. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: lead={{input.lead}} motivo={{input.motivo_perdida}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Oportunidad: {{input.lead}}",
        summary: "Por qué se perdió y si conviene volver a escribir",
        data: {
          analisis: "{{revisar}}",
          lead: "{{input.lead}}",
          falta: "lo que indique la línea FALTA_DATO del análisis",
          decision: "volver a escribir con el mensaje propuesto o cerrar la oportunidad",
        },
      },
    },
  ],
});

export const venderSops: SOP[] = [
  prepararReunion,
  resumirReunion,
  responderObjeciones,
  negociarCondiciones,
  recuperarOportunidad,
  followUp,
  firstContact,
  pipeline,
  discoveryCall,
  pilotProposal
];
