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
    { id: "enviar", title: "Preparar el email de cobro", tool: "prepare_email", params: { to: ["{{input.email}}"], subject: "Factura pendiente", body: "{{revisar}}" } },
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

export const dineroSops: SOP[] = [
  calcularPresupuesto,
  prepararFactura,
  paymentReminder,
  monthly
];
