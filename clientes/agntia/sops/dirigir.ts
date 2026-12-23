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
  inputs: [{ name: "moneda", description: "moneda ISO 4217 para sumar importes si las facturas no traen el campo currency", required: false }, { name: "email", description: "correo del fundador para el resumen semanal, si quiere propuesta de envío", required: false }],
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
    { id: "enviar", title: "Preparar el email del informe", tool: "prepare_email", required: false, when: "{{input.email}}", params: { to: ["{{input.email}}"], subject: "Resumen de la semana", body: "{{revisar}}" } },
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

const briefingDelDia = receta({
  id: "briefing-del-dia",
  name: "Briefing del día",
  para: "Deja lo importante de hoy y la decisión que toca al fundador, con los datos de leads y facturas.",
  cuando: "Al empezar la mañana o después de varios días sin mirar el panel.",
  category: "Direccion",
  assignedTo: "laia",
  recibeDe: ["resumen-negocio", "cierre-semanal", "leer-resultados-campana"],
  alimentaA: ["preparar-decision", "revisar-pipeline", "recordar-pago-vencido"],
  inputs: [{ name: "fecha", description: "día que se prepara; si falta, usa la fecha de hoy", required: false }, { name: "prioridades", description: "lo que el fundador ya sabe que quiere tocar hoy", required: false }],
  steps: [
    {
      id: "leads",
      title: "Leer leads",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" },
    },
    {
      id: "facturas",
      title: "Leer facturas",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice'" },
    },
    {
      id: "notas",
      title: "Recuperar notas de la semana",
      tool: "recall_memory",
      params: { query: "Briefing {{input.fecha}}" },
    },
    {
      id: "n_leads",
      title: "Contar leads",
      tool: "calculate",
      params: { op: "count", rows: "{{leads}}", where: { type: "lead" } },
    },
    {
      id: "leads_por_estado",
      title: "Agrupar leads por estado",
      tool: "calculate",
      params: {
        op: "group",
        rows: "{{leads}}",
        where: { type: "lead" },
        by: "status",
        aggregate: "count",
      },
    },
    {
      id: "n_facturas",
      title: "Contar facturas",
      tool: "calculate",
      params: { op: "count", rows: "{{facturas}}", where: { type: "invoice" } },
    },
    {
      id: "facturas_por_estado",
      title: "Agrupar facturas por estado",
      tool: "calculate",
      params: {
        op: "group",
        rows: "{{facturas}}",
        where: { type: "invoice" },
        by: "status",
        aggregate: "count",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres LAIA, analista de operaciones.\nTarea: Prepara el briefing del día {{input.fecha}} para el fundador.\nCriterios de calidad: Lo importante va primero: facturas vencidas o pendientes, leads esperando respuesta, citas de hoy si aparecen en las notas y plazos comprometidos. Usa los conteos y grupos calculados sin contar tú. Separa HECHOS de RECOMENDACIONES y no repitas lo que no ha cambiado. Cada punto dice por qué importa hoy.\nFormato de salida: Tres puntos como máximo en «Lo importante de hoy» y una lista corta de «Decisiones del fundador» con tiempo estimado. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes citas, importes ni urgencias. No digas que algo está cobrado sin dato.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Fecha: {{input.fecha}}. Prioridades: {{input.prioridades}}. Leads: {{n_leads}}; por estado: {{leads_por_estado}}. Facturas: {{n_facturas}}; por estado: {{facturas_por_estado}}. Notas: {{notas}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada punto de hoy debe apoyarse en un dato calculado o en las notas; si un dato falta, se dice en vez de suponerlo. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: leads={{n_leads}} leads_por_estado={{leads_por_estado}} facturas={{n_facturas}} facturas_por_estado={{facturas_por_estado}} notas={{notas}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Briefing del día {{input.fecha}}",
        summary: "Lo importante de hoy y las decisiones del fundador",
        data: {
          briefing: "{{revisar}}",
          cifras: {
            leads: "{{n_leads}}",
            leads_por_estado: "{{leads_por_estado}}",
            facturas: "{{n_facturas}}",
            facturas_por_estado: "{{facturas_por_estado}}",
          },
          falta: "lo que indique la línea FALTA_DATO del briefing",
          decision: "elegir la primera decisión del día",
        },
      },
    },
  ],
});

const prepararDecision = receta({
  id: "preparar-decision",
  name: "Preparar decisión",
  para: "Pone en orden las opciones de una decisión, sus consecuencias y una recomendación con motivos.",
  cuando: "Cuando hay que decidir algo importante y el fundador quiere verlo por escrito antes.",
  category: "Direccion",
  assignedTo: "laia",
  recibeDe: ["briefing-del-dia", "resumen-negocio", "prevision-caja", "negociar-condiciones"],
  alimentaA: ["cierre-semanal", "plan-contenido-semanal", "revisar-precios"],
  inputs: [{ name: "decision", description: "la decisión que hay que tomar" }, { name: "opciones", description: "opciones que baraja el fundador" }, { name: "datos", description: "cifras o hechos que hay que tener en cuenta", required: false }, { name: "restricciones", description: "límites de tiempo, dinero o compromisos", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Decisión {{input.decision}} {{input.datos}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres LAIA, analista de operaciones.\nTarea: Prepara la decisión: {{input.decision}}.\nCriterios de calidad: Expón cada opción con lo que se gana, lo que se pierde, el coste de equivocarse y si se puede deshacer. Separa lo que se sabe de lo que se supone. La recomendación debe ser una sola, con motivos sacados de los datos, y debe decir qué dato nuevo la cambiaría. Si faltan datos para decidir, dilo antes de recomendar.\nFormato de salida: Una ficha por opción, recomendación final y dato que falta. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes cifras, plazos ni consecuencias que no se deriven de los datos. No decidas en nombre del fundador.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Opciones: {{input.opciones}}. Datos: {{input.datos}}. Restricciones: {{input.restricciones}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada consecuencia debe apoyarse en un dato o marcarse como supuesto; la recomendación no puede contradecir las restricciones. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: decision={{input.decision}} opciones={{input.opciones}} datos={{input.datos}} restricciones={{input.restricciones}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Decisión: {{input.decision}}",
        summary: "Opciones, consecuencias y recomendación",
        data: {
          decision: "{{revisar}}",
          falta: "lo que indique la línea FALTA_DATO del análisis",
          decision_fundador: "elegir una opción y anotar el motivo",
        },
      },
    },
  ],
});

const pedirTestimonio = receta({
  id: "pedir-testimonio",
  name: "Pedir testimonio",
  para: "Prepara una petición honesta de testimonio al cliente, con preguntas fáciles y un correo listo para aprobar.",
  cuando: "Después de una entrega que fue bien o cuando el cliente ha dicho algo bueno.",
  category: "Direccion",
  assignedTo: "carla",
  recibeDe: ["entregar-proyecto", "salud-cliente"],
  alimentaA: ["caso-de-exito", "preparar-landing"],
  inputs: [{ name: "cliente", description: "nombre del cliente" }, { name: "email", description: "correo del cliente" }, { name: "servicio", description: "servicio entregado" }, { name: "resultado", description: "resultado concreto que el cliente ha mencionado, si lo hay", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Testimonio {{input.cliente}} {{input.servicio}} {{input.resultado}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Carla, responsable de contenido.\nTarea: Prepara la petición de testimonio a {{input.cliente}} sobre {{input.servicio}}.\nCriterios de calidad: El correo pide un testimonio sincero, dice que puede decir lo que quiera (también lo que se podría mejorar), explica para qué se usará y pide permiso para usar su nombre y su negocio. Incluye de tres a cinco preguntas concretas y fáciles de responder. No ofrece nada a cambio sin permiso del fundador.\nFormato de salida: Correo breve de solicitud y lista de preguntas. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No pongas palabras en boca del cliente ni inventes resultados. No ofrezcas descuentos ni regalos.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Resultado: {{input.resultado}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Las preguntas deben ser abiertas y sinceras; el texto no puede sugerir la respuesta ni prometer nada a cambio. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: cliente={{input.cliente}} servicio={{input.servicio}} resultado={{input.resultado}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Petición de testimonio: {{input.cliente}}",
        summary: "Petición honesta y preguntas para el cliente",
        data: {
          peticion: "{{revisar}}",
          cliente: "{{input.cliente}}",
          falta: "lo que indique la línea FALTA_DATO de la petición",
          decision: "aprobar el correo y decidir si se envía",
        },
      },
    },
    {
      id: "enviar",
      title: "Preparar el correo de petición",
      tool: "prepare_email",
      params: {
        to: ["{{input.email}}"],
        subject: "Tu opinión sobre {{input.servicio}}",
        body: "{{revisar}}",
      },
    },
  ],
});

const casoDeExito = receta({
  id: "caso-de-exito",
  name: "Caso de éxito",
  para: "Cuenta un caso de éxito con antes, después y prueba, solo con el permiso que exista y sin exagerar.",
  cuando: "Cuando hay un testimonio y permiso del cliente para contar el trabajo.",
  category: "Direccion",
  assignedTo: "ana-publicista",
  recibeDe: ["pedir-testimonio", "entregar-proyecto"],
  alimentaA: ["plan-contenido-semanal", "preparar-landing", "preparar-campana"],
  inputs: [{ name: "cliente", description: "nombre del cliente o alias permitido" }, { name: "antes", description: "cómo estaba la situación antes, según el cliente o los datos" }, { name: "despues", description: "qué cambió y cómo se comprobó" }, { name: "permiso", description: "si se puede usar el nombre y para qué (web, redes, propuesta)" }, { name: "prueba", description: "testimonio, cifra o documento que lo respalda", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Caso de éxito {{input.cliente}} {{input.antes}} {{input.despues}} {{input.permiso}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, estratega de marketing.\nTarea: Escribe el caso de éxito de {{input.cliente}}: antes, después y prueba.\nCriterios de calidad: Estructura: situación de partida, problema, qué se hizo, resultado comprobado y cita o prueba. Si el permiso no incluye el nombre, usa un alias y quita cualquier dato que identifique al cliente. Toda cifra debe salir de los datos. Si falta prueba, márcalo y no lo detalles como caso publicable.\nFormato de salida: Texto de caso en cuatro o cinco párrafos cortos y una ficha de permiso y pruebas. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes cifras, testimonios ni resultados. No uses el nombre del cliente fuera del permiso indicado.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Antes: {{input.antes}}. Después: {{input.despues}}. Permiso: {{input.permiso}}. Prueba: {{input.prueba}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Ningún dato identificativo puede aparecer si el permiso no lo cubre; cada resultado debe estar en los datos. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: cliente={{input.cliente}} permiso={{input.permiso}} prueba={{input.prueba}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Caso de éxito: {{input.cliente}}",
        summary: "Antes, después y prueba con el permiso disponible",
        data: {
          caso: "{{revisar}}",
          permiso: "{{input.permiso}}",
          falta: "lo que indique la línea FALTA_DATO del caso",
          decision: "confirmar el permiso y aprobar el caso para publicar",
        },
      },
    },
  ],
});

const proponerRenovacion = receta({
  id: "proponer-renovacion",
  name: "Proponer renovación",
  para: "Propone el siguiente servicio útil para un cliente o dice que hoy no toca ninguno, con motivo.",
  cuando: "Al acercarse el final de un servicio o al revisar la cartera de clientes.",
  category: "Direccion",
  assignedTo: "marcos",
  recibeDe: ["salud-cliente", "entregar-proyecto", "rentabilidad-cliente"],
  alimentaA: ["preparar-propuesta-piloto", "preparar-reunion", "caso-de-exito"],
  inputs: [{ name: "cliente", description: "nombre del cliente" }, { name: "servicio_actual", description: "servicio que tiene contratado" }, { name: "resultado", description: "qué se consiguió con el servicio actual", required: false }, { name: "necesidades", description: "otras necesidades que el cliente ha mencionado", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Renovación {{input.cliente}} {{input.servicio_actual}} {{input.resultado}} {{input.necesidades}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Marcos, responsable de ventas.\nTarea: Propón si {{input.cliente}} debe renovar o pasar a otro servicio.\nCriterios de calidad: Primero decide si hay motivo real para renovar o ampliar; si el resultado no está demostrado o no hay necesidad nueva, propón no renovar y explica por qué. Si sí, propón como máximo dos opciones, cada una con qué problema resuelve, qué hace falta comprobar y qué no se puede prometer. No repitas la oferta actual sin más.\nFormato de salida: Recomendación breve y hasta dos opciones con motivo, siguiente paso y datos que faltan. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes precios, plazos ni resultados. No presiones al cliente ni prometas mejoras.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Servicio actual: {{input.servicio_actual}}. Resultado: {{input.resultado}}. Necesidades: {{input.necesidades}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: La recomendación debe apoyarse en resultados o necesidades reales; si no hay, debe recomendar no renovar. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: cliente={{input.cliente}} resultado={{input.resultado}} necesidades={{input.necesidades}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Renovación: {{input.cliente}}",
        summary: "Siguiente servicio útil, o ninguno",
        data: {
          propuesta: "{{revisar}}",
          cliente: "{{input.cliente}}",
          falta: "lo que indique la línea FALTA_DATO de la propuesta",
          decision: "aprobar la propuesta de renovación o cerrar el servicio",
        },
      },
    },
  ],
});

const aprenderDeUnProyecto = receta({
  id: "aprender-de-un-proyecto",
  name: "Aprender de un proyecto",
  para: "Saca de un proyecto terminado qué repetir, qué evitar y qué receta de la empresa hay que mejorar.",
  cuando: "Al cerrar un proyecto o después de una incidencia importante.",
  category: "Direccion",
  assignedTo: "laia",
  recibeDe: ["entregar-proyecto", "resolver-incidencia", "revisar-calidad", "cierre-semanal"],
  alimentaA: ["revisar-calidad", "plan-implementacion-piloto", "preparar-propuesta-piloto"],
  inputs: [{ name: "proyecto", description: "cliente o proyecto cerrado" }, { name: "hechos", description: "qué pasó: qué funcionó, qué no y por qué, según los datos" }, { name: "desviaciones", description: "cambios de plazo, coste o alcance", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Lecciones proyecto {{input.proyecto}} {{input.hechos}} {{input.desviaciones}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres LAIA, analista de operaciones.\nTarea: Saca las lecciones del proyecto {{input.proyecto}}.\nCriterios de calidad: Tres apartados: qué repetir, qué evitar y qué mejorar en las recetas o en el plan. Separa causa comprobada de coincidencia. No busques culpables: busca cambios concretos en pasos, criterios o textos de las recetas. Si un hecho no tiene explicación en los datos, ponlo como duda a comprobar.\nFormato de salida: Listas breves de repetir, evitar y mejorar, con la receta o paso concreto a cambiar cuando se sepa. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes causas, cifras ni nombres de personas. No cambies recetas por tu cuenta.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Hechos: {{input.hechos}}. Desviaciones: {{input.desviaciones}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada lección debe apoyarse en un hecho de los datos; lo no explicado queda como duda. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: proyecto={{input.proyecto}} hechos={{input.hechos}} desviaciones={{input.desviaciones}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Lecciones de: {{input.proyecto}}",
        summary: "Qué repetir, qué evitar y qué receta mejorar",
        data: {
          lecciones: "{{revisar}}",
          proyecto: "{{input.proyecto}}",
          falta: "lo que indique la línea FALTA_DATO de las lecciones",
          decision: "aprobar qué cambio concreto se aplica en la próxima receta o proyecto",
        },
      },
    },
  ],
});

export const dirigirSops: SOP[] = [
  briefingDelDia,
  prepararDecision,
  pedirTestimonio,
  casoDeExito,
  proponerRenovacion,
  aprenderDeUnProyecto,
  saludCliente,
  cierreSemanal,
  draft
];
