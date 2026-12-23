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

const elegirSector = receta({
  id: "elegir-sector",
  name: "Elegir sector",
  para: "Propone por qué sectores y zonas empezar a vender, con motivos, dudas y lo que falta comprobar.",
  cuando: "Al arrancar o al abrir una zona nueva, antes de investigar leads.",
  category: "Captar",
  assignedTo: "marcos",
  recibeDe: [],
  alimentaA: ["investigar-leads", "definir-publico", "estudiar-competencia"],
  inputs: [{ name: "zona", description: "zona geográfica o remota donde se quiere vender" }, { name: "experiencia", description: "sectores o trabajos ya hechos por el fundador", required: false }, { name: "recursos", description: "tiempo y presupuesto disponibles para probar", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Sectores trabajados {{input.zona}} {{input.experiencia}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Marcos, responsable de captación.\nTarea: Propón tres sectores y zonas por los que empezar en {{input.zona}} y ordénalos.\nCriterios de calidad: Para cada uno: tamaño y acceso a los contactos, dolor que se puede resolver, facilidad de prueba, competencia visible y motivo para empezar o descartar. Separa lo comprobado de lo que hay que comprobar. Usa la experiencia del fundador si viene.\nFormato de salida: Tabla de tres opciones con motivo, duda principal y primera comprobación; termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes tamaños de mercado ni nombres de empresas. No prometas resultados.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Experiencia: {{input.experiencia}}. Recursos: {{input.recursos}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada motivo debe apoyarse en el contexto o en los datos; lo no comprobado debe quedar marcado como duda. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: zona={{input.zona}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Sector y zona de partida: {{input.zona}}",
        summary: "Tres sectores con motivos, dudas y primera comprobación",
        data: {
          eleccion: "{{revisar}}",
          zona: "{{input.zona}}",
          falta: "lo que indique la línea FALTA_DATO de la elección",
          decision: "elegir el sector y la zona para investigar leads",
        },
      },
    },
  ],
});

const estudiarCompetencia = receta({
  id: "estudiar-competencia",
  name: "Estudiar competencia",
  para: "Compara ofertas públicas de la competencia y dice qué hueco queda para la oferta propia.",
  cuando: "Antes de diseñar la oferta o una campaña, con ofertas y precios públicos ya recogidos.",
  category: "Captar",
  assignedTo: "ana-publicista",
  recibeDe: ["elegir-sector"],
  alimentaA: ["disenar-oferta", "preparar-campana", "escribir-anuncios"],
  inputs: [{ name: "negocio", description: "negocio o servicio propio" }, { name: "sector", description: "sector que se estudia" }, { name: "competidores", description: "ofertas públicas observadas (nombre, promesa, precio si es público y canal)", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Competencia {{input.sector}} {{input.negocio}} {{input.competidores}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, estratega de marketing.\nTarea: Compara las ofertas públicas de competidores de {{input.sector}} con {{input.negocio}} y señala el hueco que queda.\nCriterios de calidad: Compara promesa, público, precio si es público, prueba que ofrecen y canal. Distingue lo observado de lo supuesto. El hueco debe ser una diferencia concreta que el fundador pueda demostrar, no una frase de marketing.\nFormato de salida: Tabla comparativa, tres conclusiones y un hueco posible con cómo comprobarlo. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes precios, clientes ni características de competidores que no estén en los datos. No copies textos ajenos.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Sector: {{input.sector}}. Competidores: {{input.competidores}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Ningún dato de competidor puede aparecer sin estar en los datos; los precios ausentes se marcan como no públicos. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: competidores={{input.competidores}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Competencia de {{input.sector}}",
        summary: "Comparación de ofertas públicas y hueco posible",
        data: {
          comparacion: "{{revisar}}",
          sector: "{{input.sector}}",
          falta: "lo que indique la línea FALTA_DATO de la comparación",
          decision: "confirmar el hueco y en qué se diferencia la oferta propia",
        },
      },
    },
  ],
});

const definirPublico = receta({
  id: "definir-publico",
  name: "Definir público",
  para: "Concreta a quién se habla, qué problema tiene y con qué mensaje, a partir de datos de clientes y del negocio.",
  cuando: "Antes de campaña, oferta o contenidos; con la oferta y los clientes o leads ya conocidos.",
  category: "Captar",
  assignedTo: "ana-publicista",
  recibeDe: ["elegir-sector", "estudiar-competencia"],
  alimentaA: ["disenar-oferta", "preparar-campana", "preparar-landing", "plan-contenido-semanal"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "sector", description: "sector o grupo de clientes" }, { name: "snapshot_ref", description: "referencia del snapshot autorizado de contactos para la capacidad de marketing", required: false }, { name: "criteria_ref", description: "referencia de criterios aprobados de segmentación", required: false }, { name: "revision_publico", description: "revisión del snapshot de contactos", required: false }],
  steps: [
    {
      id: "segmento",
      title: "Segmentar con la capacidad de marketing si esta disponible",
      tool: "capability",
      required: false,
      when: "{{input.snapshot_ref}}",
      params: {
        capabilityId: "marketing_segment_audience",
        input: {
          snapshotRef: "{{input.snapshot_ref}}",
          criteriaRef: "{{input.criteria_ref}}",
          revision: "{{input.revision_publico}}",
        },
      },
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Público clientes {{input.negocio}} {{input.sector}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, estratega de marketing.\nTarea: Define el público prioritario de {{input.negocio}} dentro de {{input.sector}}: quién es, qué problema tiene y qué mensaje le mueve.\nCriterios de calidad: El público debe ser un grupo concreto al que se pueda reconocer y encontrar. El problema se escribe con palabras del cliente, sacadas de los datos. El mensaje promete solo lo que el servicio puede demostrar. Si hay segmento calculado, úsalo y cita sus cifras.\nFormato de salida: Ficha de público: quién es, problema, dónde está, mensaje principal, tres mensajes de apoyo y lo que no prometer. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes tamaños de público, edades ni ingresos. No uses datos personales de los clientes en el texto.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Segmento: {{segmento}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: El público no puede apoyarse en datos personales; cada afirmación del problema debe salir del contexto o quedar como hipótesis. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: negocio={{input.negocio}} segmento={{segmento}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Público de {{input.negocio}}",
        summary: "A quién se habla, problema y mensaje",
        data: {
          publico: "{{revisar}}",
          segmento: "{{segmento}}",
          falta: "lo que indique la línea FALTA_DATO de la ficha",
          decision: "aprobar el público y el mensaje principal",
        },
      },
    },
  ],
});

const disenarOferta = receta({
  id: "disenar-oferta",
  name: "Diseñar oferta",
  para: "Arma una oferta clara con promesa demostrable, qué incluye, qué no y por qué se puede confiar en ella.",
  cuando: "Con el público definido y antes de preparar la propuesta o la campaña.",
  category: "Captar",
  assignedTo: "ana-publicista",
  recibeDe: ["definir-publico", "estudiar-competencia"],
  alimentaA: ["preparar-campana", "preparar-propuesta-piloto", "escribir-anuncios", "preparar-landing"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "publico", description: "público al que se dirige" }, { name: "precios", description: "precios o condiciones que pone el fundador; si faltan, no se inventan", required: false }, { name: "limites", description: "lo que el fundador no quiere ofrecer o no puede cumplir", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Oferta {{input.negocio}} {{input.publico}} {{input.precios}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, estratega de marketing.\nTarea: Diseña la oferta de {{input.negocio}} para {{input.publico}}.\nCriterios de calidad: Define: promesa demostrable en una frase, para quién no es, qué incluye, qué no incluye, cómo se demuestra, plazo y precio solo si están en los datos, y motivo para actuar ahora sin presión falsa. La promesa debe poder probarse con el servicio real.\nFormato de salida: Ficha de oferta con esos apartados y una lista de afirmaciones que no se pueden usar. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes precios, plazos, garantías ni resultados. No prometas nada que el fundador no haya confirmado.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Precios: {{input.precios}}. Límites: {{input.limites}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada promesa debe ser demostrable y cada precio o plazo debe salir de los datos; lo demás se quita. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: precios={{input.precios}} limites={{input.limites}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Oferta: {{input.negocio}}",
        summary: "Oferta, promesa demostrable y límites",
        data: {
          oferta: "{{revisar}}",
          publico: "{{input.publico}}",
          falta: "lo que indique la línea FALTA_DATO de la oferta",
          decision: "aprobar la oferta, el precio si está y el límite de lo que se promete",
        },
      },
    },
  ],
});

const prepararCampana = receta({
  id: "preparar-campana",
  name: "Preparar campaña",
  para: "Prepara el briefing de una campaña: objetivo medible, piezas, presupuesto calculado y cuándo parar.",
  cuando: "Con oferta y público listos y presupuesto decidido por el fundador.",
  category: "Captar",
  assignedTo: "ana-publicista",
  recibeDe: ["definir-publico", "disenar-oferta"],
  alimentaA: ["escribir-anuncios", "preparar-landing", "leer-resultados-campana"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "objetivo", description: "qué acción medible se busca (por ejemplo reservar una llamada)" }, { name: "presupuesto_lineas", description: "partidas de gasto en céntimos enteros con moneda" }, { name: "moneda", description: "moneda ISO 4217 si las partidas no traen currency", required: false }, { name: "cuando_parar", description: "criterio del fundador para cortar la campaña", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Campaña {{input.negocio}} {{input.objetivo}}" },
    },
    {
      id: "presupuesto",
      title: "Sumar el presupuesto",
      tool: "calculate",
      params: {
        op: "sum",
        rows: "{{input.presupuesto_lineas}}",
        field: "amount",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, estratega de marketing.\nTarea: Prepara el briefing de la campaña de {{input.negocio}} para conseguir {{input.objetivo}}.\nCriterios de calidad: Incluye objetivo y cómo se mide, público, mensaje, canales, piezas necesarias, calendario en fases, presupuesto tal como lo da el cálculo y criterio para pausar o cortar. Si el presupuesto trae importes ausentes (complete=false), dilo y pide los importes.\nFormato de salida: Briefing en secciones: objetivo, público, mensaje, piezas, calendario, presupuesto y cuándo parar. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes presupuesto, plazos, resultados esperados ni canales con coste. No lances nada.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Presupuesto calculado: {{presupuesto}}. Cuándo parar: {{input.cuando_parar}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: El presupuesto debe coincidir con el cálculo del motor y el criterio de parada debe ser una cifra o condición comprobable. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: presupuesto={{presupuesto}} objetivo={{input.objetivo}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Campaña: {{input.objetivo}}",
        summary: "Briefing, piezas, presupuesto calculado y criterio de parada",
        data: {
          briefing: "{{revisar}}",
          presupuesto: "{{presupuesto}}",
          falta: "lo que indique la línea FALTA_DATO del briefing",
          decision: "aprobar presupuesto y criterio de parada antes de escribir piezas",
        },
      },
    },
  ],
});

const escribirAnuncios = receta({
  id: "escribir-anuncios",
  name: "Escribir anuncios",
  para: "Escribe variantes de texto y un cartel para una campaña, sin exagerar y sin enviar nada.",
  cuando: "Con el briefing de campaña aprobado y antes de publicar.",
  category: "Captar",
  assignedTo: "ana-publicista",
  recibeDe: ["preparar-campana", "disenar-oferta"],
  alimentaA: ["preparar-landing", "leer-resultados-campana"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "oferta", description: "oferta o mensaje aprobado" }, { name: "publico", description: "público al que se habla" }, { name: "tono", description: "tono pedido por el fundador", required: false }, { name: "marca_ref", description: "referencia del snapshot de marca aprobado, si existe", required: false }],
  steps: [
    {
      id: "marca",
      title: "Compilar la marca con la capacidad si esta disponible",
      tool: "capability",
      required: false,
      when: "{{input.marca_ref}}",
      params: {
        capabilityId: "branding.compile-design-tokens",
        input: { snapshotRef: "{{input.marca_ref}}" },
      },
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Anuncios marca {{input.negocio}} {{input.oferta}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, redactora publicitaria.\nTarea: Escribe tres variantes de anuncio y el texto de un cartel para {{input.negocio}} dirigiéndonos a {{input.publico}}.\nCriterios de calidad: Cada variante empieza por el problema o la escena concreta, presenta la oferta y termina con una llamada a la acción clara. Sin superlativos ni promesas que no estén en la oferta. El cartel debe poder leerse en tres segundos e indicar la marca tal como venga.\nFormato de salida: Tres anuncios con título, texto y llamada a la acción; después el cartel con titular, texto corto y llamada. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes testimonios, cifras, premios ni precios. No publiques ni envíes nada. No copies textos de la competencia.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Tono: {{input.tono}}. Marca compilada: {{marca}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Ningún texto puede prometer más que la oferta ni incluir cifras o testimonios que no estén en los datos. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: oferta={{input.oferta}} publico={{input.publico}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Anuncios: {{input.negocio}}",
        summary: "Tres variantes de texto y cartel para revisar",
        data: {
          anuncios: "{{revisar}}",
          marca: "{{marca}}",
          falta: "lo que indique la línea FALTA_DATO de los anuncios",
          decision: "elegir la variante y aprobar el cartel antes de publicar",
        },
      },
    },
  ],
});

const prepararLanding = receta({
  id: "preparar-landing",
  name: "Preparar landing",
  para: "Prepara la estructura, los textos y la medición de una página de aterrizaje para una oferta.",
  cuando: "Antes de montar la página, con oferta, público y campaña definidos.",
  category: "Captar",
  assignedTo: "ana-publicista",
  recibeDe: ["disenar-oferta", "preparar-campana", "escribir-anuncios"],
  alimentaA: ["auditar-web-lead", "leer-resultados-campana"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "oferta", description: "oferta y llamada a la acción" }, { name: "publico", description: "público al que se dirige" }, { name: "medicion", description: "qué cuenta como resultado y cómo se mide", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Landing {{input.negocio}} {{input.oferta}} {{input.medicion}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, estratega de marketing.\nTarea: Prepara la página de aterrizaje de {{input.negocio}} para {{input.publico}}.\nCriterios de calidad: Secciones en orden: qué problema resuelve, para quién, cómo funciona, prueba disponible, quién está detrás, preguntas frecuentes y formulario o botón de acción. Cada texto debe caber en pantalla móvil sin párrafos largos. Indica qué evento se mide para saber si funciona.\nFormato de salida: Guion de página por secciones con titular, texto y botón de cada una; después el plan de medición con el evento y la meta. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes pruebas, clientes ni cifras. No prometas resultados. No escribas datos personales.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Medición: {{input.medicion}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: La promesa de la página no puede superar la oferta; las pruebas citadas deben existir en los datos. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: oferta={{input.oferta}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Landing: {{input.negocio}}",
        summary: "Estructura, textos y medición de la página",
        data: {
          landing: "{{revisar}}",
          medicion: "{{input.medicion}}",
          falta: "lo que indique la línea FALTA_DATO de la página",
          decision: "aprobar textos y medición antes de montar la página",
        },
      },
    },
  ],
});

const leerResultadosCampana = receta({
  id: "leer-resultados-campana",
  name: "Leer resultados de campaña",
  para: "Dice qué seguir, cambiar o cortar con los leads y el gasto reales, sin hacer cuentas de cabeza.",
  cuando: "Con la campaña ya en marcha y gasto y leads anotados.",
  category: "Captar",
  assignedTo: "ana-publicista",
  recibeDe: ["preparar-campana", "escribir-anuncios", "preparar-landing"],
  alimentaA: ["preparar-decision", "revisar-precios", "plan-contenido-semanal"],
  inputs: [{ name: "campana", description: "nombre o código de la campaña" }, { name: "gasto_lineas", description: "gasto de la campaña en céntimos enteros con moneda", required: false }, { name: "moneda", description: "moneda ISO 4217 si el gasto no trae currency", required: false }],
  steps: [
    {
      id: "leads",
      title: "Leer leads",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'lead'" },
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
      id: "gasto",
      title: "Sumar el gasto",
      tool: "calculate",
      params: {
        op: "sum",
        rows: "{{input.gasto_lineas}}",
        field: "amount",
        money: true,
        currency: "{{input.moneda}}",
      },
      required: false,
      when: "{{input.gasto_lineas}}",
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Resultados campaña {{input.campana}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Ana, analista de marketing.\nTarea: Evalúa los resultados de la campaña {{input.campana}} y di qué seguir, qué cambiar y qué cortar.\nCriterios de calidad: Usa los conteos y grupos calculados y el gasto tal como viene; no calcules porcentajes ni costes de cabeza, cítalos como cifras. Si no hay gasto o hay importes ausentes, dilo y no estimes retorno. Cada recomendación debe colgar de un dato.\nFormato de salida: Resumen en tres apartados (seguir, cambiar, cortar), cada uno con el dato que lo sostiene. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes retorno, conversiones ni gasto. No prometas resultados futuros.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Leads: {{n_leads}}. Por estado: {{leads_por_estado}}. Gasto: {{gasto}}. Leads: {{leads}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada cifra debe coincidir con los cálculos y ninguna recomendación puede salir sin dato que la sostenga. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: n_leads={{n_leads}} leads_por_estado={{leads_por_estado}} gasto={{gasto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Resultados de campaña: {{input.campana}}",
        summary: "Qué seguir, cambiar o cortar según los datos",
        data: {
          resultados: "{{revisar}}",
          cifras: {
            leads: "{{n_leads}}",
            por_estado: "{{leads_por_estado}}",
            gasto: "{{gasto}}",
          },
          falta: "lo que indique la línea FALTA_DATO del análisis",
          decision: "seguir, cambiar o cortar la campaña",
        },
      },
    },
  ],
});

const planContenidoSemanal = receta({
  id: "plan-contenido-semanal",
  name: "Plan de contenido semanal",
  para: "Planea las piezas de contenido de la semana y para qué sirve cada una dentro del embudo.",
  cuando: "Cada semana, con la oferta y los canales ya definidos.",
  category: "Captar",
  assignedTo: "carla",
  recibeDe: ["definir-publico", "disenar-oferta", "caso-de-exito"],
  alimentaA: ["adaptar-contenido", "guion-video-corto", "revisar-perfiles"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "publico", description: "público al que se habla" }, { name: "semana", description: "fechas de la semana que se planea", required: false }, { name: "canales", description: "canales disponibles donde publicar", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Contenido semanal {{input.negocio}} {{input.publico}} {{input.semana}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Carla, responsable de contenido.\nTarea: Planea el contenido de la semana {{input.semana}} para {{input.negocio}}.\nCriterios de calidad: Cada pieza indica canal, formato, idea concreta, para qué sirve (dar a conocer, enseñar, resolver una duda o llevar a la siguiente acción) y qué se puede medir. Mezcla piezas que enseñan algo útil con piezas de oferta sin saturar. Si no hay canal indicado, propón los que ya tenga sentido según el contexto y márcalo como supuesto.\nFormato de salida: Calendario de lunes a domingo con piezas, canal, formato, idea y objetivo; después una regla de respuesta para comentarios. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes tendencias, fechas festivas ni cifras. No prometas publicar por tu cuenta.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Semana: {{input.semana}}. Canales: {{input.canales}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada pieza debe tener un objetivo comprobable y un canal real; nada de temas genéricos sin sentido para el público. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: semana={{input.semana}} canales={{input.canales}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Contenido de la semana {{input.semana}}",
        summary: "Piezas de la semana y para qué sirve cada una",
        data: {
          plan: "{{revisar}}",
          semana: "{{input.semana}}",
          falta: "lo que indique la línea FALTA_DATO del plan",
          decision: "aprobar las piezas y quién responde en cada canal",
        },
      },
    },
  ],
});

const adaptarContenido = receta({
  id: "adaptar-contenido",
  name: "Adaptar contenido",
  para: "Convierte una idea aprobada en una versión por canal, respetando la idea y la marca, sin publicar.",
  cuando: "Cuando la idea ya está aprobada y hay que repartirla en varios canales.",
  category: "Captar",
  assignedTo: "carla",
  recibeDe: ["plan-contenido-semanal", "caso-de-exito"],
  alimentaA: ["revisar-perfiles", "leer-resultados-campana"],
  inputs: [{ name: "idea", description: "idea o pieza original aprobada" }, { name: "canales", description: "canales a los que hay que adaptar la idea" }, { name: "negocio", description: "negocio o servicio" }, { name: "contenido_ref", description: "referencia de contenido aprobado para la capacidad de redes", required: false }, { name: "revision_empresa", description: "revisión de empresa aprobada para la capacidad de redes", required: false }, { name: "cuenta_ref", description: "referencia de la cuenta vinculada autorizada", required: false }],
  steps: [
    {
      id: "preparar_publicacion",
      title: "Preparar la publicación con la capacidad de redes si esta disponible",
      tool: "capability",
      required: false,
      when: "{{input.contenido_ref}}",
      params: {
        capabilityId: "social.publication.prepare",
        input: {
          contentRef: "{{input.contenido_ref}}",
          companyRevision: "{{input.revision_empresa}}",
          accountBindingId: "{{input.cuenta_ref}}",
        },
      },
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Contenido {{input.negocio}} {{input.idea}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Carla, responsable de contenido.\nTarea: Adapta la idea aprobada a cada uno de estos canales: {{input.canales}}.\nCriterios de calidad: La idea y la promesa no cambian entre versiones; cambia la forma: longitud, gancho, formato y llamada a la acción propios de cada canal. En cada versión indica formato (texto, carrusel, imagen, vídeo corto) y un texto alternativo para la imagen.\nFormato de salida: Una ficha por canal con texto final, formato, gancho y llamada; al final una versión corta de respaldo. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes datos, cifras ni promesas nuevas. No publiques ni programes nada. No copies texto de otro canal sin adaptarlo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Idea: {{input.idea}}. Preparación de la capacidad: {{preparar_publicacion}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Todas las versiones deben decir lo mismo que la idea aprobada y ninguna puede afirmar que ya se publicó. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: idea={{input.idea}} canales={{input.canales}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Contenido adaptado por canal",
        summary: "Versiones de una idea aprobada para cada canal, sin publicar",
        data: {
          versiones: "{{revisar}}",
          publicacion: "{{preparar_publicacion}}",
          falta: "lo que indique la línea FALTA_DATO de las versiones",
          decision: "aprobar cada versión y decidir el día de publicación",
        },
      },
    },
  ],
});

const guionVideoCorto = receta({
  id: "guion-video-corto",
  name: "Guion de vídeo corto",
  para: "Escribe un guion de vídeo corto con planos, textos en pantalla y llamada a la acción, listo para grabar.",
  cuando: "Cuando el plan de contenido pide un vídeo corto o hay que explicar una idea en menos de un minuto.",
  category: "Captar",
  assignedTo: "carla",
  recibeDe: ["plan-contenido-semanal", "adaptar-contenido"],
  alimentaA: ["revisar-perfiles", "leer-resultados-campana"],
  inputs: [{ name: "idea", description: "idea o tema del vídeo" }, { name: "negocio", description: "negocio o servicio" }, { name: "duracion", description: "duración máxima aproximada en segundos", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Vídeo corto {{input.negocio}} {{input.idea}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Carla, responsable de contenido.\nTarea: Escribe el guion de un vídeo corto sobre {{input.idea}} para {{input.negocio}}.\nCriterios de calidad: Primeros tres segundos con un gancho concreto; después una idea por plano; cada plano indica imagen o acción, lo que se dice y el texto en pantalla; cierre con una sola llamada a la acción. Duración coherente con lo que se pide leer y grabar.\nFormato de salida: Tabla de planos con columnas: segundo aproximado, imagen o acción, locución y texto en pantalla; debajo, lista de comprobación antes de grabar. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes datos, cifras ni afirmaciones exageradas. No prometas resultados. No uses música ni imágenes con derechos sin indicarlo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Duración: {{input.duracion}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: El gancho debe ser honesto y cada dato dicho en el vídeo debe existir en el contexto; si no, se marca FALTA_DATO. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: idea={{input.idea}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Guion de vídeo: {{input.idea}}",
        summary: "Guion, planos y textos en pantalla para grabar",
        data: {
          guion: "{{revisar}}",
          idea: "{{input.idea}}",
          falta: "lo que indique la línea FALTA_DATO del guion",
          decision: "aprobar el guion y quién graba",
        },
      },
    },
  ],
});

const responderComunidad = receta({
  id: "responder-comunidad",
  name: "Responder comunidad",
  para: "Prepara borradores de respuesta a mensajes y comentarios, y avisa de los que necesitan atención del fundador.",
  cuando: "Al revisar mensajes y comentarios acumulados en los canales de la empresa.",
  category: "Captar",
  assignedTo: "carla",
  recibeDe: ["revisar-perfiles", "plan-contenido-semanal"],
  alimentaA: ["resolver-incidencia", "atender-reclamacion", "preparar-decision"],
  inputs: [{ name: "mensajes", description: "mensajes o comentarios recibidos, con canal y texto" }, { name: "negocio", description: "negocio o servicio" }, { name: "tono", description: "tono habitual de la marca", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Comunidad respuestas {{input.negocio}} {{input.mensajes}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Carla, responsable de comunidad.\nTarea: Clasifica los mensajes recibidos y redacta una respuesta para cada uno.\nCriterios de calidad: Clasifica en duda, queja, oportunidad o comentario público. Para dudas y comentarios, respuesta breve, útil y cercana que no invente información. Para quejas, respuesta que reconozca el problema sin culpar a nadie e indicar que el fundador lo revisará. Marca como AVISO IMPORTANTE lo que hable de dinero, datos personales, salud, seguridad o amenaza legal.\nFormato de salida: Tabla con mensaje, clasificación, respuesta propuesta y aviso. Al final, lista de AVISOS IMPORTANTES con lo que debe mirar el fundador. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes solución, plazos ni política de devolución. No respondas con datos personales de otros. No envíes nada.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Tono: {{input.tono}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Ninguna respuesta puede prometer plazos, devoluciones ni soluciones que no estén en los datos, ni incluir datos personales. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: mensajes={{input.mensajes}} tono={{input.tono}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Respuestas a la comunidad",
        summary: "Borradores de respuesta y avisos importantes para el fundador",
        data: {
          respuestas: "{{revisar}}",
          falta: "lo que indique la línea FALTA_DATO de las respuestas",
          decision: "aprobar las respuestas y atender los avisos importantes",
        },
      },
    },
  ],
});

const revisarPerfiles = receta({
  id: "revisar-perfiles",
  name: "Revisar perfiles",
  para: "Revisa el estado y la coherencia de los perfiles de la empresa y propone arreglos concretos, sin acceder a ninguna cuenta.",
  cuando: "Cada mes o antes de lanzar una campaña.",
  category: "Captar",
  assignedTo: "carla",
  recibeDe: ["plan-contenido-semanal"],
  alimentaA: ["responder-comunidad", "adaptar-contenido", "preparar-campana"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "perfiles", description: "qué perfiles existen y qué muestra cada uno, según lo observado", required: false }, { name: "marca_ref", description: "referencia de marca aprobada que deberían seguir", required: false }],
  steps: [
    {
      id: "salud_cuentas",
      title: "Leer la salud de las cuentas con la capacidad de redes si esta disponible",
      tool: "capability",
      required: false,
      when: "{{input.perfiles}}",
      params: { capabilityId: "social.account.health", input: {  } },
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Perfiles {{input.negocio}} {{input.perfiles}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Carla, responsable de contenido.\nTarea: Revisa los perfiles de {{input.negocio}} y propón arreglos concretos.\nCriterios de calidad: Para cada perfil: nombre, descripción, foto o logo, enlace, coherencia con la marca y última publicación visible según los datos. Cada problema lleva un arreglo concreto y prioridad (alta, media, baja). Si no hay datos de un perfil, ponlo en PENDIENTE y pide el dato.\nFormato de salida: Tabla de perfiles con estado, problemas y arreglo; después lista de arreglos ordenados por prioridad. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes métricas ni datos de audiencia. No accedas a las cuentas ni cambies nada.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Perfiles: {{input.perfiles}}. Salud de cuentas: {{salud_cuentas}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada estado debe apoyarse en los datos observados o en la salud de cuentas; lo no observado queda PENDIENTE. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: perfiles={{input.perfiles}} salud_cuentas={{salud_cuentas}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Perfiles de {{input.negocio}}",
        summary: "Estado de los perfiles y arreglos priorizados",
        data: {
          revision: "{{revisar}}",
          salud: "{{salud_cuentas}}",
          falta: "lo que indique la línea FALTA_DATO de la revisión",
          decision: "aprobar los arreglos y quién los aplica",
        },
      },
    },
  ],
});

export const captarSops: SOP[] = [
  elegirSector,
  estudiarCompetencia,
  definirPublico,
  disenarOferta,
  prepararCampana,
  escribirAnuncios,
  prepararLanding,
  leerResultadosCampana,
  planContenidoSemanal,
  adaptarContenido,
  guionVideoCorto,
  responderComunidad,
  revisarPerfiles,
  auditWeb,
  investigateLeads
];
