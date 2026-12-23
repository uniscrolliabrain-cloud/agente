// Recetas del área: legal. Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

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

const prepararContrato = receta({
  id: "preparar-contrato",
  name: "Preparar contrato",
  para: "Prepara un borrador de contrato con los puntos acordados y señala lo que debe revisar un abogado.",
  cuando: "Cuando cliente y fundador han acordado el servicio y hace falta dejarlo por escrito.",
  category: "Legal",
  assignedTo: "juan",
  recibeDe: ["preparar-propuesta-piloto", "negociar-condiciones", "empezar-cliente"],
  alimentaA: ["revisar-contrato", "ordenar-expediente"],
  inputs: [{ name: "cliente", description: "nombre o razón social del cliente" }, { name: "servicio", description: "servicio o piloto contratado" }, { name: "condiciones", description: "lo acordado: alcance, precio, plazo, forma de pago, responsables y datos de las partes" }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Contrato {{input.cliente}} {{input.servicio}} {{input.condiciones}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Juan, responsable legal y de administración.\nTarea: Prepara un borrador de contrato de {{input.servicio}} entre el fundador y {{input.cliente}} con las condiciones acordadas.\nCriterios de calidad: Estructura: partes, objeto y alcance, lo que no incluye, plazos, precio y forma de pago solo si están, obligaciones de cada parte, confidencialidad, datos personales, propiedad de los entregables, causa de terminación y cómo se resuelven las diferencias. Marca con [REVISAR ABOGADO] cada cláusula que dependa de la ley aplicable o de un dato que falta.\nFormato de salida: Borrador con cláusulas numeradas y un cuadro final de puntos para el abogado y datos que faltan. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes datos de las partes, precios, plazos ni leyes. No presentes el borrador como asesoría legal definitiva.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Condiciones: {{input.condiciones}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada condición del contrato debe salir de lo acordado; los huecos deben quedar marcados y no rellenados. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: cliente={{input.cliente}} condiciones={{input.condiciones}} contexto={{contexto}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Borrador de contrato: {{input.cliente}}",
        summary: "Borrador con los puntos acordados y lo que debe revisar un abogado",
        data: {
          contrato: "{{revisar}}",
          cliente: "{{input.cliente}}",
          falta: "lo que indique la línea FALTA_DATO del contrato",
          decision: "enviar el borrador al abogado y completar los datos que faltan",
        },
      },
    },
  ],
});

const revisarContrato = receta({
  id: "revisar-contrato",
  name: "Revisar contrato",
  para: "Lee un contrato o cláusulas que ha enviado la otra parte y marca las dudas, los riesgos y las preguntas que hay que hacer.",
  cuando: "Cuando llega un contrato para firmar o una propuesta de condiciones.",
  category: "Legal",
  assignedTo: "juan",
  recibeDe: ["preparar-contrato"],
  alimentaA: ["negociar-condiciones", "ordenar-expediente", "preparar-decision"],
  inputs: [{ name: "contraparte", description: "quién envía el contrato" }, { name: "contrato", description: "texto o cláusulas del contrato recibido" }, { name: "nuestro_papel", description: "qué papel tenemos (proveedor, cliente, colaborador)", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Revisión contrato {{input.contraparte}} {{input.contrato}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Juan, responsable legal y de administración.\nTarea: Revisa el contrato de {{input.contraparte}} y señala las cláusulas dudosas y las preguntas que hay que hacer.\nCriterios de calidad: Revisa obligaciones, responsabilidad, pagos, renovación, terminación, exclusividad, propiedad intelectual, confidencialidad y datos personales. Para cada cláusula dudosa: qué dice, qué riesgo supone y qué se propone preguntar o cambiar. Distingue lo que es una duda de lo que es un riesgo grave.\nFormato de salida: Tabla de cláusulas dudosas con riesgo y propuesta; lista de preguntas para la contraparte y lista de puntos para un abogado. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No des por válida ni por inválida una cláusula sin abogado. No inventes cláusulas que no están en el texto.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Papel: {{input.nuestro_papel}}. Texto: {{input.contrato}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada duda debe citar la cláusula real; no se añaden riesgos que no estén en el texto. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: contrato={{input.contrato}} contraparte={{input.contraparte}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Revisión de contrato: {{input.contraparte}}",
        summary: "Cláusulas dudosas, riesgos y preguntas",
        data: {
          revision: "{{revisar}}",
          contraparte: "{{input.contraparte}}",
          falta: "lo que indique la línea FALTA_DATO de la revisión",
          decision: "decidir qué se pregunta a la contraparte antes de firmar",
        },
      },
    },
  ],
});

const revisarDatosPersonales = receta({
  id: "revisar-datos-personales",
  name: "Revisar datos personales",
  para: "Ordena qué datos personales se tratan, para qué y qué documentos o medidas faltan, con orientación para revisar con un especialista.",
  cuando: "Al empezar a tratar datos de clientes o al cambiar de servicio o proveedor.",
  category: "Legal",
  assignedTo: "juan",
  recibeDe: ["empezar-cliente", "pedir-accesos"],
  alimentaA: ["revisar-publicidad", "ordenar-expediente", "preparar-contrato"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "datos_tratados", description: "qué datos personales se recogen y dónde se guardan" }, { name: "finalidades", description: "para qué se usan esos datos", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Datos personales {{input.negocio}} {{input.datos_tratados}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Juan, responsable legal y de administración.\nTarea: Revisa qué datos personales trata {{input.negocio}} y qué falta por ordenar.\nCriterios de calidad: Tabla con: dato, de quién, para qué, dónde se guarda, quién accede y cuánto tiempo se conserva. Después señala lo que falta: aviso de privacidad, base para tratarlo, contrato con proveedores que ven datos, forma de atender bajas o accesos y medidas de seguridad básicas. Marca lo que necesita revisión de un especialista.\nFormato de salida: Inventario de datos, lista de faltas priorizada y preguntas para el fundador o su especialista. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes datos que no se hayan indicado, no cites leyes concretas ni des por hecho el cumplimiento.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Datos: {{input.datos_tratados}}. Finalidades: {{input.finalidades}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada dato del inventario debe salir de lo indicado; lo que no se sepa queda como pregunta, no como supuesto. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: datos={{input.datos_tratados}} finalidades={{input.finalidades}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Datos personales: {{input.negocio}}",
        summary: "Qué datos se tratan, para qué y qué falta",
        data: {
          revision: "{{revisar}}",
          falta: "lo que indique la línea FALTA_DATO de la revisión",
          decision: "aprobar qué se ordena primero y consultar con un especialista",
        },
      },
    },
  ],
});

const revisarPublicidad = receta({
  id: "revisar-publicidad",
  name: "Revisar publicidad",
  para: "Revisa anuncios, web o publicaciones y marca las afirmaciones que no se pueden sostener o necesitan condiciones.",
  cuando: "Antes de publicar una campaña, un anuncio o una página.",
  category: "Legal",
  assignedTo: "juan",
  recibeDe: ["escribir-anuncios", "preparar-landing", "adaptar-contenido"],
  alimentaA: ["preparar-campana", "preparar-decision"],
  inputs: [{ name: "negocio", description: "negocio o servicio" }, { name: "textos", description: "anuncios, textos de web o publicaciones que se van a revisar" }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Publicidad {{input.negocio}} {{input.textos}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Juan, responsable legal y de administración.\nTarea: Revisa los textos publicitarios de {{input.negocio}} y marca lo que no se puede sostener.\nCriterios de calidad: Señala: superlativos sin prueba, resultados garantizados, precios sin condiciones o impuestos, comparaciones con competidores, testimonios sin permiso y afirmaciones sobre salud, dinero o éxito que necesiten respaldo. Para cada punto: frase original, problema y versión más prudente que diga lo mismo sin exagerar.\nFormato de salida: Tabla de frases con problema y propuesta de versión; al final, lista de pruebas o condiciones que faltan. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No reescribas la oferta ni inventes pruebas. No cites leyes concretas; indica cuándo hace falta revisión de un especialista.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Textos: {{input.textos}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Cada frase señalada debe existir en el texto y la versión propuesta no puede añadir promesas nuevas. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: textos={{input.textos}} negocio={{input.negocio}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Revisión de publicidad: {{input.negocio}}",
        summary: "Afirmaciones que no se pueden sostener y versiones prudentes",
        data: {
          revision: "{{revisar}}",
          falta: "lo que indique la línea FALTA_DATO de la revisión",
          decision: "aprobar los cambios antes de publicar",
        },
      },
    },
  ],
});

const atenderReclamacion = receta({
  id: "atender-reclamacion",
  name: "Atender reclamación",
  para: "Ordena los hechos de una reclamación, el plazo y una respuesta en borrador que no admita culpa ni prometa de más.",
  cuando: "Cuando un cliente presenta una queja o reclamación formal o pide una devolución.",
  category: "Legal",
  assignedTo: "juan",
  recibeDe: ["responder-comunidad", "resolver-incidencia"],
  alimentaA: ["salud-cliente", "preparar-decision", "ordenar-expediente"],
  inputs: [{ name: "cliente", description: "nombre del cliente" }, { name: "email", description: "correo del cliente para la propuesta de respuesta" }, { name: "reclamacion", description: "lo que reclama el cliente, en sus palabras, con fecha si se sabe" }, { name: "pedido", description: "qué pide exactamente (devolución, arreglo, explicación)", required: false }, { name: "plazo_legal", description: "plazo o condición indicada por el fundador o su especialista", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Reclamación {{input.cliente}} {{input.reclamacion}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Juan, responsable legal y de administración.\nTarea: Atiende la reclamación de {{input.cliente}} y prepara la respuesta.\nCriterios de calidad: Separa hechos comprobados, afirmaciones del cliente y lo que falta por comprobar. Indica el plazo para responder solo si está en los datos; si no, queda «a confirmar con el fundador o especialista». La respuesta acusa recibo, dice qué se va a comprobar y cuándo se tendrá noticia sin admitir culpa y sin prometer devoluciones o compensaciones.\nFormato de salida: Ficha interna con hechos, dudas, plazos y decisión; después el texto de la respuesta al cliente. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No admitas culpa ni ofrezcas devoluciones, descuentos o compensaciones sin el fundador. No inventes plazos ni leyes.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Reclamación: {{input.reclamacion}}. Pedido: {{input.pedido}}. Plazo: {{input.plazo_legal}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: La respuesta al cliente no puede prometer plazos ni compensaciones que no estén en los datos ni reconocer responsabilidad. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: reclamacion={{input.reclamacion}} pedido={{input.pedido}} plazo={{input.plazo_legal}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Reclamación de {{input.cliente}}",
        summary: "Hechos, plazo y respuesta en borrador",
        data: {
          atencion: "{{revisar}}",
          cliente: "{{input.cliente}}",
          falta: "lo que indique la línea FALTA_DATO de la atención",
          decision: "aprobar la respuesta y decidir qué se comprueba y quién lo hace",
        },
      },
    },
    {
      id: "enviar",
      title: "Preparar la respuesta al cliente",
      tool: "prepare_email",
      params: {
        to: ["{{input.email}}"],
        subject: "Respuesta a su reclamación",
        body: "{{revisar}}",
      },
    },
  ],
});

const ordenarExpediente = receta({
  id: "ordenar-expediente",
  name: "Ordenar expediente",
  para: "Revisa qué documentos tiene un expediente, cuáles faltan y cómo se ordena, sin inventar papeles.",
  cuando: "Cuando el fundador reúne documentos de un cliente para un contrato, una reclamación o una entrega.",
  category: "Legal",
  assignedTo: "juan",
  recibeDe: ["preparar-contrato", "revisar-contrato", "atender-reclamacion"],
  alimentaA: ["preparar-decision", "revisar-datos-personales"],
  inputs: [{ name: "expediente", description: "cliente o asunto del expediente" }, { name: "tipo", description: "tipo de expediente (contrato, entrega, reclamación, proveedor)", required: false }, { name: "documentos", description: "documentos que hay hoy, con su fecha si se sabe" }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Expediente {{input.expediente}} {{input.documentos}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Juan, responsable legal y de administración.\nTarea: Ordena el expediente {{input.expediente}} y di qué documentos hay y cuáles faltan.\nCriterios de calidad: Clasifica cada documento por tipo y fecha. Según el tipo de expediente, indica la lista mínima esperable y cuáles faltan o están caducados. Propón un orden y un nombre de archivo claro para cada documento. Si un dato no está en la lista, queda como no consta.\nFormato de salida: Tabla de documentos con estado y nombre propuesto; lista de faltas y siguiente paso. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes documentos que no estén en la lista. No des por firmado ni válido nada que no se haya visto.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Tipo: {{input.tipo}}. Documentos: {{input.documentos}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Ningún documento puede aparecer como existente si no está en la lista; las faltas deben ser comprobables. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: expediente={{input.expediente}} documentos={{input.documentos}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Expediente: {{input.expediente}}",
        summary: "Documentos que hay, los que faltan y cómo ordenarlos",
        data: {
          expediente: "{{revisar}}",
          falta: "lo que indique la línea FALTA_DATO del expediente",
          decision: "confirmar qué documentos se piden y quién los consigue",
        },
      },
    },
  ],
});

export const legalSops: SOP[] = [
  prepararContrato,
  revisarContrato,
  revisarDatosPersonales,
  revisarPublicidad,
  atenderReclamacion,
  ordenarExpediente,
  contactBasis
];
