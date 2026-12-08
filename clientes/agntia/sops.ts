// AGENCY_SOPS_V1 - las SOPs con las que opera la agencia (tenant `agntia`).
//
// Reglas de diseno de esta primera tanda:
//   - Solo herramientas que funcionan en el despliegue de fase 1
//     (`COMPUTER_ENABLED=false`, sin sandbox Python): por eso no hay
//     `computer_command` ni `skillId`. Donde antes habia un script, hay
//     `llm_generate` + `save_artifact`.
//   - `query_business` consulta el schema del tenant (`clientes/agntia/agency.json`
//     define lead/client/invoice/call).
//   - Todo lo que manda algo a un tercero termina en `prepare_email` o
//     `prepare_event`: son propuestas que requieren aprobacion, nunca envios
//     automaticos.
//   - `allowedTools` se declara por SOP y el executor lo verifica paso a paso.
//
// Esto no sustituye al guion comercial: es el esqueleto ejecutable. Los textos
// que el fundador quiera cambiar viven aqui, no en el codigo del motor.

import { sopSchema, type SOP } from "../../packages/domain/src/sop.ts";

const draft = sopSchema.parse({
  id: "resumen-negocio",
  name: "Resumen del negocio",
  description: "Informe semanal de leads, clientes y facturacion de la agencia.",
  category: "Operaciones",
  trigger: { type: "cron", value: "weekly:fri:18:00" },
  allowedTools: ["query_business", "llm_generate", "save_artifact", "prepare_email"],
  steps: [
    {
      id: "leads",
      title: "Leer leads",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" },
    },
    {
      id: "clientes",
      title: "Leer clientes",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'client'" },
    },
    {
      id: "facturas",
      title: "Leer facturas",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice'" },
    },
    {
      id: "informe",
      title: "Redactar el informe",
      tool: "llm_generate",
      params: {
        instruction:
          "Resume en castellano, en menos de 200 palabras, la semana de la agencia: leads nuevos, " +
          "leads contactados sin respuesta, clientes activos, facturas cobradas y pendientes. " +
          "Termina con una sola accion recomendada para la proxima semana. " +
          "Datos: leads={{leads}} clientes={{clientes}} facturas={{facturas}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar el informe",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Resumen del negocio",
        summary: "Leads, clientes y facturacion de la semana",
        data: { informe: "{{informe}}", leads: "{{leads}}", clientes: "{{clientes}}", facturas: "{{facturas}}" },
      },
    },
    {
      id: "enviar",
      title: "Preparar el email del informe",
      tool: "prepare_email",
      required: false,
      params: {
        to: ["{{input.email}}"],
        subject: "Resumen de la semana",
        body: "{{informe}}",
      },
    },
  ],
});

const followUp = sopSchema.parse({
  id: "follow-up-3-dias",
  name: "Follow-up de oportunidades paradas",
  description:
    "Cada manana lista las oportunidades con auditoria o propuesta enviada y sin respuesta, y " +
    "deja un borrador de recordatorio por cada una en la cola del fundador. No envia nada.",
  category: "Ventas",
  trigger: { type: "cron", value: "daily:09:00" },
  allowedTools: ["query_business", "llm_generate", "save_artifact"],
  steps: [
    {
      id: "parados",
      title: "Oportunidades en diagnostico o propuesta",
      tool: "query_business",
      // DOGFOODING_TENANT_SCOPED_QUERY_V1 - "csv" lee los business-records del
      // tenant; "postgres" con DATABASE_URL ejecuta el SQL contra la tabla
      // records entera y no filtra por empresa.
      params: {
        source: "csv",
        query: "SELECT * FROM records WHERE type = 'lead'",
      },
    },
    {
      id: "mensaje",
      title: "Redactar los recordatorios",
      tool: "llm_generate",
      params: {
        instruction:
          "De la lista, quedate solo con las filas de type 'lead' cuyo status sea 'diagnostico' o " +
          "'propuesta' y sin respuesta desde hace 3 dias o mas. Para cada una escribe un recordatorio " +
          "de maximo 60 palabras, cercano y sin jerga, que recuerde el hallazgo concreto de su " +
          "auditoria y termine con una sola pregunta. Indica nombre y email de cada destinatario. " +
          "No inventes datos. Si no hay ninguna, dilo en una linea. Lista: {{parados}}",
      },
    },
    {
      id: "guardar",
      title: "Dejar los borradores en la cola del fundador",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Follow-ups del dia",
        summary: "Borradores para revisar y enviar a mano",
        data: { recordatorios: "{{mensaje}}" },
      },
    },
  ],
});

const firstContact = sopSchema.parse({
  id: "primer-contacto",
  name: "Primer contacto personalizado",
  description: "Prepara el primer email a un lead concreto, usando lo que ya sabemos del negocio.",
  category: "Ventas",
  trigger: { type: "api", value: "" },
  allowedTools: ["recall_memory", "llm_generate", "prepare_email", "save_artifact"],
  steps: [
    {
      id: "contexto",
      title: "Recuperar lo que sabemos del lead",
      tool: "recall_memory",
      params: { query: "{{input.lead}} {{input.city}} {{input.sector}}" },
    },
    {
      id: "email",
      title: "Escribir el primer email",
      tool: "llm_generate",
      params: {
        instruction:
          "Escribe un primer email en castellano a {{input.lead}} ({{input.city}}). Maximo 120 " +
          "palabras. Presentate como profesional independiente que ayuda a empresas a vender mas " +
          "con IA y tecnologia adaptadas a su negocio. Cuenta UNA observacion concreta sacada de " +
          "su informacion publica (no inventes nada que no este en el contexto), su consecuencia " +
          "probable dicha como hipotesis, y ofrece ensenarle la auditoria y una forma sencilla de " +
          "probar la mejora en una llamada de 15 minutos. No hables de AgntiaPro, agentes, " +
          "modelos ni software propio. No prometas resultados. Termina con una sola pregunta. " +
          "Contexto: {{contexto}} {{input.hallazgo}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar el borrador",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Primer contacto: {{input.lead}}",
        summary: "Borrador listo para revisar",
        data: { email: "{{email}}", contexto: "{{contexto}}" },
      },
    },
    {
      id: "enviar",
      title: "Preparar el envio",
      tool: "prepare_email",
      params: {
        to: ["{{input.email}}"],
        subject: "Una idea para {{input.lead}}",
        body: "{{email}}",
      },
    },
  ],
});

const paymentReminder = sopSchema.parse({
  id: "recordar-pago-vencido",
  name: "Recordar pago pendiente",
  description: "Aviso amable de facturas pendientes, con la cifra exacta.",
  category: "Cobros",
  trigger: { type: "cron", value: "daily:10:00" },
  allowedTools: ["query_business", "llm_generate", "prepare_email"],
  steps: [
    {
      id: "pendientes",
      title: "Facturas pendientes",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice' AND status = 'pendiente'" },
    },
    {
      id: "mensaje",
      title: "Redactar el aviso",
      tool: "llm_generate",
      params: {
        instruction:
          "Escribe un recordatorio de pago de maximo 80 palabras: importe, mes y una via de pago. " +
          "Tono cordial, sin amenazas. Facturas: {{pendientes}}",
      },
    },
    {
      id: "enviar",
      title: "Preparar el email de cobro",
      tool: "prepare_email",
      params: { to: ["{{input.email}}"], subject: "Factura pendiente", body: "{{mensaje}}" },
    },
  ],
});

const pipeline = sopSchema.parse({
  id: "revisar-pipeline",
  name: "Revisar pipeline de ventas",
  description: "Foto del pipeline por estado, con el siguiente paso por lead.",
  category: "Ventas",
  trigger: { type: "manual", value: "" },
  allowedTools: ["query_business", "llm_generate", "save_artifact"],
  steps: [
    {
      id: "leads",
      title: "Todos los leads",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" },
    },
    {
      id: "analisis",
      title: "Analizar el pipeline",
      tool: "llm_generate",
      params: {
        instruction:
          "Agrupa los leads por estado y di, para cada grupo, el siguiente paso concreto. " +
          "Senala los leads sin siguiente paso. Leads: {{leads}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar la revision",
      tool: "save_artifact",
      params: { kind: "report", title: "Pipeline actual", summary: "Leads por estado", data: { analisis: "{{analisis}}" } },
    },
  ],
});

const monthly = sopSchema.parse({
  id: "conciliacion-mensual",
  name: "Conciliacion mensual",
  description: "Cuadra lo cobrado y lo pendiente del mes.",
  category: "Operaciones",
  trigger: { type: "cron", value: "monthly:1:08:00" },
  allowedTools: ["query_business", "llm_generate", "save_artifact"],
  steps: [
    {
      id: "cobradas",
      title: "Facturas cobradas",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice' AND status = 'cobrada'" },
    },
    {
      id: "pendientes",
      title: "Facturas pendientes",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice' AND status = 'pendiente'" },
    },
    {
      id: "cuadre",
      title: "Cuadrar el mes",
      tool: "llm_generate",
      params: {
        instruction:
          "Calcula el total cobrado, el total pendiente y la diferencia. Si hay facturas sin cliente " +
          "asociado, dilo. Cobradas: {{cobradas}} Pendientes: {{pendientes}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar la conciliacion",
      tool: "save_artifact",
      params: { kind: "report", title: "Conciliacion del mes", summary: "Cobros y pendientes", data: { cuadre: "{{cuadre}}" } },
    },
  ],
});

const auditWeb = sopSchema.parse({
  id: "auditar-web-lead",
  name: "Auditoria personalizada de un negocio",
  description:
    "Fase A de la estrategia comercial: lee la informacion publica del negocio sin enviar nada, " +
    "saca tres hallazgos con su evidencia y recomienda UNA primera intervencion de los servicios " +
    "1-5. Es el freebie que se ensena al empresario.",
  category: "Ventas",
  trigger: { type: "api", value: "" },
  allowedTools: ["read_web", "llm_generate", "save_artifact"],
  assignedTo: "marcos",
  steps: [
    {
      id: "home",
      title: "Leer la web publica",
      tool: "read_web",
      params: { url: "https://{{input.domain}}" },
    },
    {
      id: "auditoria",
      title: "Sacar tres hallazgos y una recomendacion",
      tool: "llm_generate",
      params: {
        instruction:
          "Eres un auditor comercial. Negocio: {{input.lead}} ({{input.sector}}, {{input.city}}). " +
          "Con el texto de su web, escribe en castellano llano:\n" +
          "1. Tres hallazgos sobre como le llegan los clientes y que les frena (contacto movil, " +
          "formularios, reservas, WhatsApp, horarios, presupuestos, ficha de Google). Para cada uno: " +
          "que se observa (cita el texto o el elemento), si es HECHO OBSERVADO o HIPOTESIS, y que " +
          "consecuencia probable tiene para sus ventas, sin cifras inventadas.\n" +
          "2. UNA primera intervencion recomendada, elegida de esta lista por impacto, rapidez y " +
          "facilidad de medir: #1 arreglar formularios que no llegan (03.29.19), #2 recuperar " +
          "presupuestos pendientes (14.13.22), #3 reducir ausencias a citas (06.14.20), #4 reservar " +
          "desde WhatsApp (06.14.01), #5 corregir la ficha de Google (07.03.30). Di como se mediria.\n" +
          "3. Que datos faltan y habria que preguntar al responsable.\n" +
          "No sondees vulnerabilidades, no supongas datos internos y no menciones AgntiaPro. " +
          "Texto de la web: {{home}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar la auditoria",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Auditoria {{input.lead}}",
        summary: "Tres hallazgos y una primera intervencion",
        data: { auditoria: "{{auditoria}}", web: "https://{{input.domain}}" },
      },
    },
  ],
});

const discoveryCall = sopSchema.parse({
  id: "agendar-discovery-call",
  name: "Agendar discovery call",
  description: "Propone la cita en el calendario y guarda el resultado (requiere aprobacion).",
  category: "Ventas",
  trigger: { type: "api", value: "" },
  allowedTools: ["prepare_event", "save_artifact"],
  steps: [
    {
      id: "cita",
      title: "Proponer la cita",
      tool: "prepare_event",
      params: {
        calendarId: "primary",
        title: "Discovery call: {{input.lead}}",
        start: "{{input.start}}",
        end: "{{input.end}}",
        timeZone: "Europe/Madrid",
        description: "Llamada de 15 minutos para ver si encaja. Lead: {{input.lead}} ({{input.email}})",
        attendees: ["{{input.email}}"],
      },
    },
    {
      id: "registro",
      title: "Registrar la propuesta",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Cita propuesta: {{input.lead}}",
        summary: "Pendiente de aprobacion en el panel",
        data: { lead: "{{input.lead}}", inicio: "{{input.start}}" },
      },
    },
  ],
});

// LEAD_INVESTIGATION_SOP_V1 (campana 18) - contrato versionado del trabajo
// tipado. `service.execute` enruta por este id al executor del worker, que
// valida la entrada, puntua el encaje y acredita la fuente de cada campo. Los
// pasos describen el contrato para el catalogo; el ejecutor es el unico camino.
const investigateLeads = sopSchema.parse({
  id: "investigar-leads",
  name: "Cualificar fichas aceptadas",
  description:
    "Normaliza y puntua el encaje de las fichas aceptadas, acredita la fuente de cada campo " +
    "y devuelve la ficha revisable con los datos que faltan y el siguiente paso.",
  category: "Ventas",
  trigger: { type: "api", value: "" },
  allowedTools: ["recall_memory", "llm_generate", "save_artifact"],
  assignedTo: "marcos",
  version: 1,
  steps: [
    {
      id: "contexto",
      title: "Leer las fichas aceptadas de la empresa",
      tool: "recall_memory",
      params: { query: "fichas aceptadas Places {{input.leadRefs}}" },
    },
    {
      id: "ficha",
      title: "Cualificar y verificar por campo",
      tool: "llm_generate",
      params: {
        instruction:
          "Contrasta la ficha con los criterios de la empresa. No inventes contacto ni datos ausentes: " +
          "declara lo que falta. Criterios: {{input.criteria}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar la ficha revisable",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Ficha comercial cualificada",
        summary: "Encaje y verificacion por campo",
        data: { ficha: "{{ficha}}" },
      },
    },
  ],
});

// DOGFOODING_PILOT_PROPOSAL_V1 - Fase D/E de la estrategia comercial: de la
// auditoria y la llamada a una propuesta de precio cerrado que el fundador
// revisa. El email queda como propuesta pendiente de aprobacion.
const pilotProposal = sopSchema.parse({
  id: "preparar-propuesta-piloto",
  name: "Preparar propuesta de piloto",
  description:
    "Convierte la auditoria y las notas de la llamada en una propuesta de una sola intervencion, " +
    "con alcance, precio cerrado, indicador y reversion, lista para revisar y enviar.",
  category: "Ventas",
  trigger: { type: "api", value: "" },
  allowedTools: ["recall_memory", "llm_generate", "save_artifact", "prepare_email"],
  assignedTo: "marcos",
  steps: [
    {
      id: "contexto",
      title: "Recuperar auditoria y notas del negocio",
      tool: "recall_memory",
      params: { query: "Auditoria {{input.lead}} {{input.notas}}" },
    },
    {
      id: "propuesta",
      title: "Redactar la propuesta",
      tool: "llm_generate",
      params: {
        instruction:
          "Redacta en castellano llano una propuesta de piloto para {{input.lead}} sobre la " +
          "intervencion {{input.servicio}}. Apartados cortos: problema observado, hipotesis, que " +
          "haremos, que no incluye, que necesitamos de ellos (accesos delegados, nunca contrasenas), " +
          "como lo probamos, indicador principal con su linea base, precio cerrado {{input.precio}} " +
          "y costes de terceros aparte, plazo, como se deshace si no funciona y soporte. Incluye un " +
          "calculo ilustrativo solo si hay datos reales en el contexto, y di que no es una promesa. " +
          "No menciones AgntiaPro. Contexto: {{contexto}} Notas de la llamada: {{input.notas}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar la propuesta",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Propuesta piloto: {{input.lead}}",
        summary: "Pendiente de revisar por el fundador",
        data: { propuesta: "{{propuesta}}", servicio: "{{input.servicio}}", precio: "{{input.precio}}" },
      },
    },
    {
      id: "enviar",
      title: "Preparar el envio de la propuesta",
      tool: "prepare_email",
      params: {
        to: ["{{input.email}}"],
        subject: "Propuesta para {{input.lead}}",
        body: "{{propuesta}}",
      },
    },
  ],
});

// DOGFOODING_PILOT_DELIVERY_V1 - Fase E: un piloto aceptado se planifica antes
// de tocar nada del cliente. Pedro prepara; el fundador aprueba.
const pilotPlan = sopSchema.parse({
  id: "plan-implementacion-piloto",
  name: "Plan de implementacion del piloto",
  description:
    "Cuando el cliente acepta un piloto, prepara el plan: accesos delegados, pasos, prueba de " +
    "extremo a extremo, criterio de aceptacion, como se deshace y que se le entrega.",
  category: "Produccion",
  trigger: { type: "api", value: "" },
  allowedTools: ["recall_memory", "llm_generate", "save_artifact"],
  assignedTo: "pedro",
  steps: [
    {
      id: "contexto",
      title: "Recuperar propuesta aceptada y auditoria",
      tool: "recall_memory",
      params: { query: "Propuesta piloto {{input.lead}} Auditoria {{input.lead}}" },
    },
    {
      id: "plan",
      title: "Redactar el plan",
      tool: "llm_generate",
      params: {
        instruction:
          "Prepara el plan de implementacion del piloto {{input.servicio}} para {{input.lead}}. " +
          "Apartados: accesos que hay que pedir (delegados y minimos, nunca contrasenas por " +
          "mensajeria), herramientas existentes del cliente que se usan, pasos numerados, prueba de " +
          "extremo a extremo con autorizacion (sin envios ficticios a terceros), criterio de " +
          "aceptacion medible, linea base del indicador, como se revierte cada cambio, manual breve " +
          "para el cliente y fecha de revision. Evita migraciones en los dias de mas venta. " +
          "Contexto: {{contexto}}",
      },
    },
    {
      id: "guardar",
      title: "Guardar el plan",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Plan piloto: {{input.lead}}",
        summary: "Pendiente de aprobacion del fundador antes de tocar nada",
        data: { plan: "{{plan}}", servicio: "{{input.servicio}}" },
      },
    },
  ],
});

// DOGFOODING_CONTACT_BASIS_V1 - antes de un contacto comercial, Juan comprueba
// la base legal (LSSI/RGPD). Un contacto publico no autoriza publicidad.
const contactBasis = sopSchema.parse({
  id: "verificar-base-contacto",
  name: "Verificar base legal del contacto",
  description:
    "Antes de escribir a un negocio, revisa por que canal se puede contactar y con que base " +
    "legal, y deja la decision registrada. Si no hay base valida, propone la alternativa.",
  category: "Legal",
  trigger: { type: "api", value: "" },
  allowedTools: ["llm_generate", "save_artifact"],
  assignedTo: "juan",
  steps: [
    {
      id: "analisis",
      title: "Analizar canal y base legal",
      tool: "llm_generate",
      params: {
        instruction:
          "Negocio: {{input.lead}}. Canal previsto: {{input.canal}}. Como se obtuvo el contacto: " +
          "{{input.origen}}. Con la LSSI y el RGPD en Espana, di si ese canal es valido para una " +
          "comunicacion comercial: solicitud previa, relacion existente, contacto profesional en " +
          "persona o por telefono, formulario de la propia empresa, etc. Recuerda que un email o " +
          "WhatsApp publico no autoriza publicidad electronica. Responde: VALIDO / NO VALIDO / " +
          "DUDOSO, la razon en dos lineas, que hay que registrar (consentimiento, excepcion, " +
          "oposicion) y, si no es valido, una alternativa legitima. No es asesoramiento juridico.",
      },
    },
    {
      id: "guardar",
      title: "Registrar la decision",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Base de contacto: {{input.lead}}",
        summary: "Decision previa al primer contacto",
        data: { decision: "{{analisis}}", canal: "{{input.canal}}", origen: "{{input.origen}}" },
      },
    },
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
