// SOP_GESTORIA_V1 - recetas deterministas de gestoria para autonomos y pymes.
//
// Cada receta ejecuta UNA capacidad concreta de Agntia Gestoria por el
// CapabilityRunner (permisos, recibo y ambito de empresa) y guarda la propuesta
// como artefacto. No usan modelo: el resultado es calculo o lectura; nada se
// emite, firma, presenta, cobra ni envia. La revision es del profesional o del
// titular. El paso de capacidad es opcional para que la receta se pueda validar
// en modo muestra sin el paquete instalado; en modo gobernado se ejecuta.
import type { SOP } from "../../../packages/domain/src/sop.ts";
import { guardar, receta } from "./base.ts";

type RecetaGestoria = {
  id: string;
  name: string;
  para: string;
  cuando: string;
  capabilityId: string;
  inputDesc: string;
  falta: string;
  decision: string;
};

function gestoria(spec: RecetaGestoria): SOP {
  const capability = spec.capabilityId;
  return receta({
    id: spec.id,
    name: spec.name,
    para: spec.para,
    cuando: spec.cuando,
    category: "Gestoría",
    assignedTo: "juan",
    alimentaA: [],
    inputs: [{ name: "datos", description: spec.inputDesc }],
    steps: [
      {
        id: "resultado",
        title: `Ejecutar ${capability} con los datos indicados`,
        tool: "capability",
        required: false,
        when: "{{input.datos}}",
        params: { capabilityId: capability, input: "{{input.datos}}" },
      },
      guardar("guardar", spec.capabilityId, `Propuesta de ${spec.name.toLowerCase()}; no es un documento emitido, firmado ni presentado.`, {
        capability,
        resultado: "{{resultado}}",
        falta: spec.falta,
        decision: spec.decision,
      }),
    ],
  });
}

const DEFS: RecetaGestoria[] = [
  {
    id: "revisar-verifactu-huella", name: "Calcular huella VeriFactu de alta",
    para: "Obtener la huella SHA-256 de un registro de alta VeriFactu con los datos de la factura.",
    cuando: "Antes de preparar un registro VeriFactu o para comprobar una huella existente.",
    capabilityId: "gestoria.verifactu.huella_alta",
    inputDesc: "nif_emisor, num_serie, fecha_expedicion, tipo_factura, cuota_total, importe_total, huella_anterior y fecha_hora_huso",
    falta: "Datos fiscales confirmados de la factura y huella anterior de la cadena.",
    decision: "El titular confirma que los datos son los de la factura emitida; esta huella no se envia a la AEAT.",
  },
  {
    id: "preparar-registro-verifactu", name: "Preparar registro de alta VeriFactu",
    para: "Construir el borrador JSON de un RegistroAlta con su huella y encadenamiento.",
    cuando: "Al preparar la remision de facturas a VeriFactu.",
    capabilityId: "gestoria.verifactu.registro_alta",
    inputDesc: "campos del RegistroAlta (emisor, serie, fecha, tipo, cuota, importe, fecha_hora_huso)",
    falta: "Sistema de facturacion conforme y revision profesional antes de remitir.",
    decision: "El titular decide cuando remitir el registro desde su sistema; esto es solo un borrador.",
  },
  {
    id: "preparar-anulacion-verifactu", name: "Preparar anulacion VeriFactu",
    para: "Construir el borrador JSON de un RegistroAnulacion con motivo y huella.",
    cuando: "Cuando una factura registrada debe anularse antes de remitirla a la AEAT.",
    capabilityId: "gestoria.verifactu.registro_anulacion",
    inputDesc: "nif_emisor, num_serie, fecha_expedicion, huella_anterior, fecha_hora_huso y motivo",
    falta: "Revision profesional del motivo y del registro original.",
    decision: "El titular confirma la anulacion; nada se envia desde esta receta.",
  },
  {
    id: "generar-qr-verifactu", name: "Generar URL y leyenda del QR VeriFactu",
    para: "Obtener la URL de cotejo del QR tributario y la leyenda VERI*FACTU.",
    cuando: "Al preparar la representacion impresa o digital de una factura con VeriFactu.",
    capabilityId: "gestoria.verifactu.qr_url",
    inputDesc: "nif, num_serie, fecha (AAAA-MM-DD), importe y entorno (pruebas o produccion)",
    falta: "Comprobacion del entorno y del importe antes de imprimir.",
    decision: "El titular decide el entorno y la impresion; el QR no acredita por si solo el envio.",
  },
  {
    id: "validar-cadena-verifactu", name: "Validar cadena de registros VeriFactu",
    para: "Recalcular huellas y comprobar encadenamiento, orden y duplicados de una lista de registros.",
    cuando: "Al revisar un lote de registros VeriFactu antes de remitirlo.",
    capabilityId: "gestoria.verifactu.cadena_validar",
    inputDesc: "registros: lista ordenada de registros de alta o anulacion",
    falta: "Corregir las incidencias detectadas en el sistema de facturacion.",
    decision: "El titular decide corregir o no el lote; la validacion es aritmetica.",
  },
  {
    id: "preparar-lote-verifactu", name: "Preparar lote VeriFactu",
    para: "Construir un lote encadenado de registros con su resumen de importes y huellas.",
    cuando: "Al agrupar registros para una remision.",
    capabilityId: "gestoria.verifactu.lote_construir",
    inputDesc: "registros (1 a 1000) y huella_anterior opcional",
    falta: "Envio real desde el sistema de facturacion y acuse de la AEAT.",
    decision: "El titular decide si y cuando se envia el lote; esta receta no envia nada.",
  },
  {
    id: "simular-envio-verifactu", name: "Simular remision VeriFactu",
    para: "Simular la validacion de un lote y contar aceptados y rechazados sin enviar nada.",
    cuando: "Antes de una remision real, para detectar errores de forma.",
    capabilityId: "gestoria.verifactu.simulacion_remision",
    inputDesc: "registros del lote a simular",
    falta: "Remision real y acuse de la AEAT; la simulacion no es un justificante.",
    decision: "El titular decide si remite el lote desde su sistema; la simulacion no envia.",
  },
  {
    id: "revisar-numeracion-verifactu", name: "Revisar numeracion de facturas",
    para: "Detectar duplicados y huecos en una serie de numeros de factura.",
    cuando: "Al cerrar una serie o revisar la numeracion antes de VeriFactu.",
    capabilityId: "gestoria.verifactu.numeracion_validar",
    inputDesc: "serie y numeros (lista de numeros de factura)",
    falta: "Justificacion documental de los huecos o duplicados encontrados.",
    decision: "El titular confirma si los huecos o duplicados son correctos.",
  },
  {
    id: "calendario-fiscal", name: "Consultar calendario fiscal",
    para: "Listar obligaciones fiscales aplicables a la empresa con fechas orientativas y avisos.",
    cuando: "Al inicio de cada trimestre o al planificar obligaciones.",
    capabilityId: "gestoria.fiscal.calendario",
    inputDesc: "hoy (AAAA-MM-DD) opcional para fijar la fecha de referencia",
    falta: "Confirmar el calendario oficial y las particularidades de cada territorio.",
    decision: "El titular revisa las obligaciones aplicables; no se crea ningun expediente.",
  },
  {
    id: "revisar-iva-periodo", name: "Resumir IVA de un periodo",
    para: "Resumir IVA devengado, soportado y deducible declarado de registros economicos revisados.",
    cuando: "Al revisar el IVA de un trimestre o mes antes de preparar un modelo.",
    capabilityId: "gestoria.fiscal.iva_resumen",
    inputDesc: "year y period (1T, 2T, 3T, 4T o mes)",
    falta: "Registros revisados completos y casillas oficiales del modelo.",
    decision: "El profesional revisa el resumen antes de preparar el modelo; no es el modelo 303.",
  },
  {
    id: "calcular-prorrata-iva", name: "Calcular porcentaje de prorrata de IVA",
    para: "Calcular la prorrata general aritmetica con cuotas deducibles y totales.",
    cuando: "Cuando la empresa realiza actividades con derecho a deduccion parcial.",
    capabilityId: "gestoria.fiscal.iva_prorrata",
    inputDesc: "cuotas_deducibles y cuotas_totales",
    falta: "Confirmar si procede prorrata especial o sectores diferenciados.",
    decision: "El profesional decide la prorrata aplicable; el calculo es aritmetico.",
  },
  {
    id: "preparar-borrador-factura", name: "Calcular totales de una factura borrador",
    para: "Calcular base, impuesto, retencion y total de un borrador con redondeo por linea.",
    cuando: "Antes de emitir una factura, para comprobar importes.",
    capabilityId: "gestoria.factura.totales_borrador",
    inputDesc: "lineas (descripcion, cantidad, precio_unitario, tipo_impuesto) y retencion_pct opcional",
    falta: "Emision en el sistema de facturacion con numeracion y VeriFactu.",
    decision: "El titular confirma los importes antes de emitir; esta receta no emite facturas.",
  },
  {
    id: "calcular-vencimiento-factura", name: "Calcular vencimiento de factura",
    para: "Calcular la fecha de vencimiento a partir de la fecha de emision y los dias de plazo.",
    cuando: "Al preparar una factura o al fijar condiciones de cobro.",
    capabilityId: "gestoria.factura.vencimiento",
    inputDesc: "fecha_emision, dias y metodo (naturales o laborables) opcional",
    falta: "Condiciones pactadas con el cliente y posibles festivos.",
    decision: "El titular confirma el plazo y las condiciones de cobro.",
  },
  {
    id: "revisar-antiguedad-cobros", name: "Revisar antiguedad de cobros",
    para: "Clasificar facturas pendientes por tramos de vencimiento a una fecha de corte.",
    cuando: "Al revisar la tesoreria o preparar recordatorios de cobro.",
    capabilityId: "gestoria.cobro.antiguedad",
    inputDesc: "fecha_corte y facturas (cliente, importe, vencimiento)",
    falta: "Confirmar con el cliente los saldos y pagos no reflejados.",
    decision: "El titular decide si reclama el cobro; esta receta no envia recordatorios.",
  },
  {
    id: "preparar-recordatorios-cobro", name: "Preparar plan de recordatorios de cobro",
    para: "Proponer un tramo de recordatorio para cada factura vencida sin enviar nada.",
    cuando: "Al preparar la gestion de cobros de la semana.",
    capabilityId: "gestoria.cobro.recordatorios",
    inputDesc: "fecha_corte y facturas (cliente, importe, vencimiento)",
    falta: "Revisar el tono y los datos bancarios antes de cualquier comunicacion.",
    decision: "El titular decide a que clientes escribir y cuando; nada se envia.",
  },
  {
    id: "validar-asiento-contable", name: "Validar asiento contable",
    para: "Comprobar que las lineas de un asiento estan cuadradas (debe igual a haber) y bien formadas.",
    cuando: "Antes de registrar un asiento en el programa de contabilidad.",
    capabilityId: "gestoria.contabilidad.asiento_validar",
    inputDesc: "entry_date, concept y lines (account, debit, credit)",
    falta: "Registro en el programa contable y revision profesional.",
    decision: "El profesional valida el asiento; esta receta no contabiliza.",
  },
  {
    id: "preparar-amortizacion", name: "Preparar cuadro de amortizacion",
    para: "Calcular un cuadro de amortizacion lineal por anos con valor residual.",
    cuando: "Al registrar un inmovilizado o revisar la amortizacion anual.",
    capabilityId: "gestoria.contabilidad.amortizacion_cuadro",
    inputDesc: "valor_adquisicion, valor_residual, vida_util_anios y anio_inicio",
    falta: "Confirmar el metodo fiscal y el porcentaje admisible del inmovilizado.",
    decision: "El profesional confirma la amortizacion antes de contabilizarla.",
  },
  {
    id: "revisar-ratios-empresa", name: "Revisar ratio de liquidez",
    para: "Calcular la liquidez con activo corriente y pasivo corriente.",
    cuando: "Al revisar la salud financiera de la empresa.",
    capabilityId: "gestoria.contabilidad.ratio_liquidez",
    inputDesc: "activo_corriente y pasivo_corriente",
    falta: "Balance cerrado o saldos confirmados.",
    decision: "El titular decide acciones de tesoreria a partir del ratio.",
  },
  {
    id: "preparar-finiquito", name: "Preparar finiquito propuesto",
    para: "Calcular un finiquito orientativo con salario, dias trabajados y vacaciones pendientes.",
    cuando: "Al preparar una baja o una salida de personal.",
    capabilityId: "gestoria.laboral.finiquito",
    inputDesc: "salario_mensual, dias_trabajados_mes y vacaciones_pendientes_dias",
    falta: "Revisar convenio, antiguedad y conceptos con el asesor laboral.",
    decision: "El titular o asesor laboral confirma el importe antes de pagar o firmar.",
  },
  {
    id: "revisar-rgpd-actividades", name: "Revisar registro de actividades RGPD",
    para: "Comprobar que las actividades de tratamiento tienen finalidad, base juridica, datos, destinatarios y plazo.",
    cuando: "Al crear o actualizar el registro de actividades de tratamiento.",
    capabilityId: "gestoria.legal.rgpd_registro",
    inputDesc: "actividades: lista con nombre, finalidad, base_juridica, categorias_datos, destinatarios y plazo_conservacion",
    falta: "Revision legal del registro y de los encargados de tratamiento.",
    decision: "El titular aprueba el registro; esta receta solo comprueba campos.",
  },
  {
    id: "plan-retencion-documental", name: "Plan de retencion documental",
    para: "Calcular la fecha minima de conservacion de documentos y si se cumple a la fecha de corte.",
    cuando: "Al ordenar el archivo o revisar documentos antiguos.",
    capabilityId: "gestoria.legal.retencion_plan",
    inputDesc: "documentos (id, tipo, fecha) y fecha_corte",
    falta: "Revisar plazos especiales y litigios abiertos.",
    decision: "El titular decide si conserva o elimina cada documento.",
  },
  {
    id: "buscar-modulos-odoo", name: "Buscar modulos de Odoo Community 19",
    para: "Buscar modulos de Odoo Community 19 y ver su resumen, dependencias y categoria.",
    cuando: "Al valorar que funciones de Odoo cubren una necesidad de la empresa.",
    capabilityId: "odoo.modules.search",
    inputDesc: "consulta (texto a buscar en id, resumen o categoria)",
    falta: "Comprobar la instalacion real y la licencia de cada modulo en la instancia Odoo.",
    decision: "El titular decide que modulos instalar o activar; esta receta no instala nada.",
  },
];

export const gestoriaSops: SOP[] = DEFS.map(gestoria);
