// Recetas del área: dinero. Se reexportan desde clientes/agntia/sops.ts.
import { receta, instruccion, revision, guardar } from "./base.ts";
import type { SOP } from "../../../packages/domain/src/sop.ts";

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
    { id: "enviar", title: "Preparar el email de cobro", tool: "prepare_email", required: false, when: "{{input.email}}", params: { to: ["{{input.email}}"], subject: "Factura pendiente", body: "{{revisar}}" } },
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

const calcularPresupuesto = receta({
  id: "calcular-presupuesto",
  name: "Calcular presupuesto",
  para: "Calcula coste, precio y margen de una propuesta a partir de las líneas y los datos del fundador, con toda la aritmética hecha por el motor.",
  cuando: "Antes de enviar una propuesta o cuando cambia el alcance. El fundador da las líneas, el precio y el descuento; la receta no los inventa.",
  category: "Dinero",
  assignedTo: "antonio",
  recibeDe: ["empezar-cliente", "cambio-de-alcance"],
  alimentaA: ["preparar-propuesta-piloto", "preparar-factura", "rentabilidad-cliente"],
  inputs: [
    { name: "lead", description: "nombre del cliente o negocio" },
    { name: "lineas", description: "lista de conceptos con importe en céntimos enteros y su moneda, por ejemplo [{\"concepto\":\"Piloto\",\"amount\":36000,\"currency\":\"EUR\"}]" },
    { name: "descuento_pct", description: "porcentaje de descuento entero (0 si no hay descuento)" },
    { name: "moneda", description: "moneda ISO 4217 si las líneas no traen el campo currency", required: false },
    { name: "costes", description: "lista de costes con importe en céntimos y moneda, si se quiere calcular el margen", required: false },
    { name: "solicitud_ref", description: "referencia de la solicitud de presupuesto aprobada, si existe", required: false },
    { name: "revision_snapshot", description: "revisión del snapshot de precios aprobado", required: false },
    { name: "snapshot_digest", description: "huella del snapshot de precios aprobado", required: false },
  ],
  steps: [
    { id: "cotizacion_hija", title: "Cotizacion con la capacidad de ventas si esta instalada", tool: "capability", required: false, when: "{{input.solicitud_ref}}", params: { capabilityId: "sales.quote.calculate", input: { requestRef: "{{input.solicitud_ref}}", revision: "{{input.revision_snapshot}}", snapshotDigest: "{{input.snapshot_digest}}" } } },
    { id: "base", title: "Sumar las lineas", tool: "calculate", params: { op: "sum", rows: "{{input.lineas}}", field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "descuento", title: "Calcular el descuento", tool: "calculate", params: { op: "percent", of: "{{base.total}}", rate: "{{input.descuento_pct}}", money: true, currency: "{{base.currency}}" } },
    { id: "neto", title: "Calcular el precio neto", tool: "calculate", params: { op: "subtract", left: "{{base.total}}", right: "{{descuento.total}}", money: true, currency: "{{base.currency}}" } },
    { id: "coste", title: "Sumar los costes", tool: "calculate", required: false, when: "{{input.costes}}", params: { op: "sum", rows: "{{input.costes}}", field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "margen", title: "Calcular el margen", tool: "calculate", required: false, when: "{{coste.total}}", params: { op: "subtract", left: "{{neto.value}}", right: "{{coste.total}}", money: true, currency: "{{base.currency}}" } },
    { id: "presupuesto", title: "Redactar el presupuesto", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Antonio, responsable financiero.",
      tarea: "Redacta el resumen del presupuesto para {{input.lead}} con las cifras calculadas.",
      criterios: "Cita base, descuento y precio neto tal como los ha calculado el motor; no sumes ni descuentes tú. Si complete=false o missing es mayor que cero en un cálculo, dilo y no des el total por bueno. Si no hay margen calculado, escribe «margen no calculado: faltan costes».",
      formato: "Ficha con conceptos, base, descuento, neto en céntimos y moneda (indica también el importe con dos decimales), margen si existe y una línea DECISIÓN DEL FUNDADOR.",
      limites: "No inventes precios, impuestos, descuentos ni costes. No afirmes que el presupuesto se ha enviado.",
      datos: "Líneas: {{input.lineas}}. Base={{base}} Descuento={{descuento}} Neto={{neto}} Coste={{coste}} Margen={{margen}} Capacidad hija: {{cotizacion_hija}}",
    }) } },
    revision("revisar", "Revisar el presupuesto", "presupuesto", "Cada cifra debe coincidir con el cálculo del motor y la moneda debe estar presente; no puede aparecer un precio que no esté en las líneas.", "base={{base}} descuento={{descuento}} neto={{neto}} coste={{coste}} margen={{margen}} lineas={{input.lineas}}"),
    guardar("guardar", "Presupuesto: {{input.lead}}", "Coste, precio y margen calculados por el motor", { presupuesto: "{{revisar}}", cifras: { base: "{{base}}", descuento: "{{descuento}}", neto: "{{neto}}", coste: "{{coste}}", margen: "{{margen}}", solicitud: "{{cotizacion_hija}}" }, falta: "lo que indique la línea FALTA_DATO del presupuesto", decision: "aprobar el precio neto y las condiciones antes de enviar la propuesta" }),
  ],
});

const prepararFactura = receta({
  id: "preparar-factura",
  name: "Preparar factura",
  para: "Comprueba y deja listos los datos de una factura con base, impuesto y total calculados por el motor. No la emite ni la envía.",
  cuando: "Cuando la entrega está conformada y toca facturar. La numeración, el tipo de IVA y el vencimiento los da el fundador o la gestoría.",
  category: "Dinero",
  assignedTo: "antonio",
  recibeDe: ["entregar-proyecto", "calcular-presupuesto"],
  alimentaA: ["recordar-pago-vencido", "conciliacion-mensual", "rentabilidad-cliente"],
  inputs: [
    { name: "cliente", description: "razón social del cliente" },
    { name: "cliente_id", description: "referencia interna del cliente" },
    { name: "lineas", description: "conceptos facturados con importe en céntimos enteros y moneda" },
    { name: "iva_pct", description: "porcentaje de IVA aplicable que indica el fundador (0 si no aplica)" },
    { name: "vencimiento", description: "fecha de vencimiento indicada por el fundador" },
    { name: "numero_factura", description: "número de factura asignado por el fundador o la gestoría", required: false },
    { name: "moneda", description: "moneda ISO 4217 si las líneas no traen el campo currency", required: false },
  ],
  steps: [
    { id: "base", title: "Sumar la base imponible", tool: "calculate", params: { op: "sum", rows: "{{input.lineas}}", field: "amount", money: true, currency: "{{input.moneda}}" } },
    { id: "iva", title: "Calcular el IVA", tool: "calculate", params: { op: "percent", of: "{{base.total}}", rate: "{{input.iva_pct}}", money: true, currency: "{{base.currency}}" } },
    { id: "total", title: "Calcular el total", tool: "calculate", params: { op: "sum", values: ["{{base.total}}", "{{iva.total}}"], money: true, currency: "{{base.currency}}" } },
    { id: "factura", title: "Comprobar los datos de la factura", tool: "llm_generate", params: { instruction: instruccion({
      papel: "Eres Antonio, responsable financiero.",
      tarea: "Ordena los datos de la factura de {{input.cliente}} y comprueba que son coherentes.",
      criterios: "Cita base, IVA y total tal como los ha calculado el motor; no calcules tú. Comprueba que las líneas tienen moneda e importe en céntimos, que el vencimiento está y que hay datos fiscales suficientes. Enumera lo que falta (por ejemplo número de factura, NIF, dirección).",
      formato: "Ficha de factura con cliente, cliente_id, número si viene, líneas, base, IVA, total, vencimiento y lista FALTA_DATO. Termina con DECISIÓN DEL FUNDADOR.",
      limites: "No emitas la factura, no la envíes y no inventes numeración, NIF, importes ni IVA.",
      datos: "Cliente: {{input.cliente}} ({{input.cliente_id}}). Número: {{input.numero_factura}}. Vencimiento: {{input.vencimiento}}. Líneas: {{input.lineas}}. Base={{base}} IVA={{iva}} Total={{total}}",
    }) } },
    revision("revisar", "Revisar los datos de factura", "factura", "Las cifras deben coincidir con el motor y el IVA aplicado debe ser el que indicó el fundador; ningún dato fiscal se inventa.", "base={{base}} iva={{iva}} total={{total}} lineas={{input.lineas}}"),
    guardar("guardar", "Datos de factura: {{input.cliente}}", "Datos de la factura comprobados por el motor; no emitida", { factura: "{{revisar}}", cifras: { base: "{{base}}", iva: "{{iva}}", total: "{{total}}", vencimiento: "{{input.vencimiento}}" }, falta: "lo que indique la línea FALTA_DATO de la ficha", decision: "revisar los datos y emitir la factura con la gestoría" }),
  ],
});

const previsionCaja = receta({
  id: "prevision-caja",
  name: "Previsión de caja",
  para: "Calcula las entradas, las salidas y la caja que queda, y dice si faltan datos para saber cuánto aguanta el negocio.",
  cuando: "Una vez al mes o antes de un gasto grande.",
  category: "Dinero",
  assignedTo: "antonio",
  recibeDe: ["conciliacion-mensual", "preparar-factura"],
  alimentaA: ["preparar-decision", "revisar-gastos", "revisar-precios"],
  inputs: [{ name: "saldo_actual", description: "saldo disponible hoy en céntimos enteros" }, { name: "entradas", description: "entradas previstas con importe en céntimos y moneda" }, { name: "salidas", description: "salidas previstas con importe en céntimos y moneda" }, { name: "moneda", description: "moneda ISO 4217 si las filas no traen currency", required: false }, { name: "gasto_semanal", description: "gasto medio semanal en céntimos enteros, si el fundador lo tiene", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: {
        query: "Caja {{input.saldo_actual}} {{input.entradas}} {{input.salidas}}",
      },
    },
    {
      id: "total_entradas",
      title: "Sumar las entradas",
      tool: "calculate",
      params: {
        op: "sum",
        rows: "{{input.entradas}}",
        field: "amount",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "total_salidas",
      title: "Sumar las salidas",
      tool: "calculate",
      params: {
        op: "sum",
        rows: "{{input.salidas}}",
        field: "amount",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "caja_con_entradas",
      title: "Sumar el saldo y las entradas",
      tool: "calculate",
      params: {
        op: "sum",
        values: ["{{input.saldo_actual}}", "{{total_entradas.total}}"],
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "caja_final",
      title: "Restar las salidas",
      tool: "calculate",
      params: {
        op: "subtract",
        left: "{{caja_con_entradas.total}}",
        right: "{{total_salidas.total}}",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "flujo",
      title: "Calcular el flujo previsto",
      tool: "calculate",
      params: {
        op: "subtract",
        left: "{{total_entradas.total}}",
        right: "{{total_salidas.total}}",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Antonio, responsable financiero.\nTarea: Explica la previsión de caja con las cifras calculadas.\nCriterios de calidad: Cita saldo, entradas, salidas, flujo y caja final tal como los ha calculado el motor; no sumes ni restes tú. Si alguna suma trae complete=false o missing mayor que cero, dilo y no des el total por bueno. No calcules semanas de margen: si el fundador quiere ese dato, pídelo con FALTA_DATO indicando que se necesita el gasto semanal y que se calculará al añadirlo.\nFormato de salida: Ficha con las cifras en céntimos y moneda (indica también el importe con dos decimales), avisos de datos ausentes y lista de decisiones posibles. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes entradas, salidas, saldos ni plazos de cobro. No prometas que la caja alcanza para algo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Saldo: {{input.saldo_actual}}. Entradas: {{total_entradas}}. Salidas: {{total_salidas}}. Flujo: {{flujo}}. Caja final: {{caja_final}}. Gasto semanal: {{input.gasto_semanal}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Las cifras deben coincidir con el motor y las sumas incompletas deben quedar avisadas; no puede aparecer un cálculo de semanas inventado. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: total_entradas={{total_entradas}} total_salidas={{total_salidas}} flujo={{flujo}} caja_final={{caja_final}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Previsión de caja",
        summary: "Entradas, salidas y caja final calculadas por el motor",
        data: {
          prevision: "{{revisar}}",
          cifras: {
            entradas: "{{total_entradas}}",
            salidas: "{{total_salidas}}",
            flujo: "{{flujo}}",
            caja_final: "{{caja_final}}",
          },
          falta: "lo que indique la línea FALTA_DATO de la previsión",
          decision: "aprobar si se mantiene, retrasa o cancela algún gasto",
        },
      },
    },
  ],
});

const revisarGastos = receta({
  id: "revisar-gastos",
  name: "Revisar gastos",
  para: "Agrupa los gastos por categoría con el total calculado y señala los que sobran o suben.",
  cuando: "Cada mes o cuando el fundador quiere recortar gastos.",
  category: "Dinero",
  assignedTo: "antonio",
  recibeDe: ["conciliacion-mensual", "prevision-caja", "coste-herramientas"],
  alimentaA: ["prevision-caja", "preparar-decision", "revisar-precios"],
  inputs: [{ name: "gastos", description: "lista de gastos con concepto, categoría, importe en céntimos enteros y moneda" }, { name: "moneda", description: "moneda ISO 4217 si las filas no traen currency", required: false }, { name: "periodo", description: "mes o periodo revisado", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Gastos {{input.periodo}} {{input.gastos}}" },
    },
    {
      id: "total",
      title: "Sumar los gastos",
      tool: "calculate",
      params: {
        op: "sum",
        rows: "{{input.gastos}}",
        field: "amount",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "por_categoria",
      title: "Agrupar los gastos por categoría",
      tool: "calculate",
      params: {
        op: "group",
        rows: "{{input.gastos}}",
        by: "categoria",
        aggregate: "sum",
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
        instruction: "Papel: Eres Antonio, responsable financiero.\nTarea: Revisa los gastos de {{input.periodo}} y señala los que sobran o suben.\nCriterios de calidad: Cita el total y los grupos por categoría tal como los ha calculado el motor; no sumes tú. Distingue gasto imprescindible de gasto revisable. Para cada gasto revisable propón una acción concreta (cancelar, cambiar de plan, posponer, renegociar) y lo que habría que preguntar antes. Si la suma trae importes ausentes, dilo.\nFormato de salida: Tabla por categoría con importe calculado, comentario y acción propuesta; lista de preguntas para el fundador. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes importes, proveedores ni ahorros. No canceles nada.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Total: {{total}}. Por categoría: {{por_categoria}}. Gastos: {{input.gastos}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Los importes deben coincidir con el cálculo y toda acción propuesta debe ir acompañada de su duda o comprobación. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: total={{total}} por_categoria={{por_categoria}} gastos={{input.gastos}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Gastos revisados: {{input.periodo}}",
        summary: "Gastos por categoría y cuáles sobran o suben",
        data: {
          revision: "{{revisar}}",
          cifras: { total: "{{total}}", por_categoria: "{{por_categoria}}" },
          falta: "lo que indique la línea FALTA_DATO de la revisión",
          decision: "aprobar qué gasto se cancela o se cambia y cuándo",
        },
      },
    },
  ],
});

const rentabilidadCliente = receta({
  id: "rentabilidad-cliente",
  name: "Rentabilidad de cliente",
  para: "Suma lo facturado a un cliente y lo pone junto a los costes conocidos para decir si deja margen o no.",
  cuando: "Al revisar precios, antes de renovar o cuando un cliente pide más por el mismo dinero.",
  category: "Dinero",
  assignedTo: "antonio",
  recibeDe: ["preparar-factura", "calcular-presupuesto", "conciliacion-mensual"],
  alimentaA: ["revisar-precios", "proponer-renovacion", "salud-cliente"],
  inputs: [{ name: "cliente_id", description: "referencia interna del cliente" }, { name: "coste_total", description: "coste conocido del trabajo en céntimos enteros", required: false }, { name: "moneda", description: "moneda ISO 4217 si las facturas no traen currency", required: false }],
  steps: [
    {
      id: "facturas",
      title: "Leer facturas",
      tool: "query_business",
      params: { source: "csv", query: "SELECT * FROM records WHERE type = 'invoice'" },
    },
    {
      id: "facturado",
      title: "Sumar lo facturado al cliente",
      tool: "calculate",
      params: {
        op: "sum",
        rows: "{{facturas}}",
        where: { type: "invoice", client_id: "{{input.cliente_id}}" },
        field: "amount",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "n_facturas",
      title: "Contar las facturas del cliente",
      tool: "calculate",
      params: {
        op: "count",
        rows: "{{facturas}}",
        where: { type: "invoice", client_id: "{{input.cliente_id}}" },
      },
    },
    {
      id: "margen",
      title: "Calcular el margen conocido",
      tool: "calculate",
      params: {
        op: "subtract",
        left: "{{facturado.total}}",
        right: "{{input.coste_total}}",
        money: true,
        currency: "{{input.moneda}}",
      },
      required: false,
      when: "{{input.coste_total}}",
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Rentabilidad cliente {{input.cliente_id}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Antonio, responsable financiero.\nTarea: Explica la rentabilidad del cliente {{input.cliente_id}} con los datos calculados.\nCriterios de calidad: Cita lo facturado, el número de facturas y el margen (si se ha calculado) tal como vienen del motor. Si no hay coste, di que el margen no está calculado y no lo estimes. Si hay facturas sin importe o sin moneda, dilo. No confundas lo facturado con lo cobrado.\nFormato de salida: Ficha con cifras calculadas, lo que se sabe del trabajo hecho y conclusión provisional. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes costes, horas ni cobros. No afirmes que una factura está pagada sin dato.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Facturado: {{facturado}}. Facturas: {{n_facturas}}. Coste: {{input.coste_total}}. Margen: {{margen}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Las cifras deben coincidir con el motor y lo facturado no puede presentarse como cobrado. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: facturado={{facturado}} margen={{margen}} coste={{input.coste_total}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Rentabilidad del cliente: {{input.cliente_id}}",
        summary: "Lo facturado, el coste conocido y el margen calculado",
        data: {
          rentabilidad: "{{revisar}}",
          cifras: {
            facturado: "{{facturado}}",
            facturas: "{{n_facturas}}",
            margen: "{{margen}}",
          },
          falta: "lo que indique la línea FALTA_DATO del análisis",
          decision: "revisar el precio o el alcance de este cliente",
        },
      },
    },
  ],
});

const revisarPrecios = receta({
  id: "revisar-precios",
  name: "Revisar precios",
  para: "Comprueba con el motor si el precio de un servicio cubre el trabajo hecho y cuánto margen deja.",
  cuando: "Cuando un servicio se tarda más de lo previsto o antes de fijar precios nuevos.",
  category: "Dinero",
  assignedTo: "antonio",
  recibeDe: ["rentabilidad-cliente", "revisar-gastos", "cambio-de-alcance"],
  alimentaA: ["calcular-presupuesto", "proponer-renovacion", "preparar-decision"],
  inputs: [{ name: "servicio", description: "servicio o piloto que se revisa" }, { name: "precio_actual", description: "precio neto actual en céntimos enteros" }, { name: "coste_trabajo", description: "coste real del trabajo (horas, herramientas, proveedores) en céntimos enteros" }, { name: "moneda", description: "moneda ISO 4217", required: false }],
  steps: [
    {
      id: "margen",
      title: "Calcular el margen",
      tool: "calculate",
      params: {
        op: "subtract",
        left: "{{input.precio_actual}}",
        right: "{{input.coste_trabajo}}",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "margen_pct",
      title: "Calcular el porcentaje de margen sobre el precio",
      tool: "calculate",
      params: {
        op: "percent",
        part: "{{margen.value}}",
        total: "{{input.precio_actual}}",
        decimals: 1,
      },
    },
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Precios {{input.servicio}}" },
    },
    {
      id: "borrador",
      title: "Redactar",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres Antonio, responsable financiero.\nTarea: Revisa el precio de {{input.servicio}} con el margen calculado.\nCriterios de calidad: Cita el margen y el porcentaje sobre el precio tal como los ha calculado el motor. Si el margen es cero o negativo, dilo con claridad y explica que el precio no cubre el trabajo con los datos dados. Propón opciones: subir precio, reducir alcance, automatizar una parte o no ofrecerlo, solo como posibilidades a validar con el fundador.\nFormato de salida: Ficha con cifras del motor, diagnóstico y opciones con su duda principal. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes horas, costes ni precios de mercado. No fijes un precio nuevo sin decisión del fundador.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Precio: {{input.precio_actual}}. Coste: {{input.coste_trabajo}}. Margen: {{margen}}. Porcentaje: {{margen_pct}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Las cifras deben coincidir con el cálculo y ninguna opción puede presentarse como decidida. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: margen={{margen}} margen_pct={{margen_pct}} precio={{input.precio_actual}} coste={{input.coste_trabajo}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Revisión de precio: {{input.servicio}}",
        summary: "Margen calculado y opciones para cubrir el trabajo",
        data: {
          revision: "{{revisar}}",
          cifras: { margen: "{{margen}}", margen_pct: "{{margen_pct}}" },
          falta: "lo que indique la línea FALTA_DATO de la revisión",
          decision: "decidir si se sube el precio, se reduce el alcance o se deja de ofrecer así",
        },
      },
    },
  ],
});

const costeHerramientas = receta({
  id: "coste-herramientas",
  name: "Coste de herramientas",
  para: "Suma lo que se gasta en herramientas e IA por tipo, calculado por el motor, y señala dónde puede haber ahorro.",
  cuando: "Cada mes o al revisar la lista de suscripciones y consumos.",
  category: "Dinero",
  assignedTo: "antonio",
  recibeDe: ["revisar-gastos"],
  alimentaA: ["revisar-gastos", "prevision-caja", "preparar-decision"],
  inputs: [{ name: "herramientas", description: "lista con herramienta, tipo (ia o herramienta), importe en céntimos enteros y moneda" }, { name: "moneda", description: "moneda ISO 4217 si las filas no traen currency", required: false }],
  steps: [
    {
      id: "contexto",
      title: "Recuperar datos de la empresa",
      tool: "recall_memory",
      params: { query: "Herramientas {{input.herramientas}}" },
    },
    {
      id: "total",
      title: "Sumar el gasto total",
      tool: "calculate",
      params: {
        op: "sum",
        rows: "{{input.herramientas}}",
        field: "amount",
        money: true,
        currency: "{{input.moneda}}",
      },
    },
    {
      id: "por_tipo",
      title: "Agrupar por tipo",
      tool: "calculate",
      params: {
        op: "group",
        rows: "{{input.herramientas}}",
        by: "tipo",
        aggregate: "sum",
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
        instruction: "Papel: Eres Antonio, responsable financiero.\nTarea: Analiza el gasto en IA y herramientas y propón ahorros posibles.\nCriterios de calidad: Cita el total y el gasto por tipo tal como los ha calculado el motor; no sumes tú. Ordena las herramientas en imprescindibles, a revisar y prescindibles según los datos, y para cada una a revisar propón una comprobación concreta (plan, uso mensual, alternativa). Si hay importes ausentes, dilo.\nFormato de salida: Tabla de herramientas con tipo, importe y propuesta; cifras calculadas y lista de comprobaciones para el fundador. Termina con DECISIÓN DEL FUNDADOR.\nLo que no puedes hacer: No inventes importes, descuentos ni alternativas con precio. No canceles ninguna herramienta.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: Total: {{total}}. Por tipo: {{por_tipo}}. Herramientas: {{input.herramientas}}. Contexto: {{contexto}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "revisar",
      title: "Revisar el borrador",
      tool: "llm_generate",
      params: {
        instruction: "Papel: Eres el revisor de calidad de la empresa.\nTarea: Revisa el borrador que está en {{borrador}} y devuelve la versión final corregida.\nCriterios de calidad: Los importes deben coincidir con el cálculo y cada ahorro propuesto debe depender de una comprobación que se indica. Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.\nFormato de salida: Texto final completo, listo para leer, con los mismos apartados que el borrador.\nLo que no puedes hacer: No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.\nSi no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.\nDatos de los pasos anteriores: total={{total}} por_tipo={{por_tipo}} herramientas={{input.herramientas}}\nBorrador: {{borrador}}\nReglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.",
      },
    },
    {
      id: "guardar",
      title: "Guardar el resultado",
      tool: "save_artifact",
      params: {
        kind: "report",
        title: "Coste de herramientas e IA",
        summary: "Gasto total y por tipo, y ahorro posible",
        data: {
          analisis: "{{revisar}}",
          cifras: { total: "{{total}}", por_tipo: "{{por_tipo}}" },
          falta: "lo que indique la línea FALTA_DATO del análisis",
          decision: "aprobar qué suscripción se revisa o se cancela",
        },
      },
    },
  ],
});

export const dineroSops: SOP[] = [
  previsionCaja,
  revisarGastos,
  rentabilidadCliente,
  revisarPrecios,
  costeHerramientas,
  calcularPresupuesto,
  prepararFactura,
  paymentReminder,
  monthly
];
