type Layout = "table" | "board" | "inbox" | "timeline" | "checklist" | "library";
type Flow = "clientes" | "caja" | "entrega" | "equipo" | "crecimiento" | "gobierno";

export interface DemoRecord {
  id: string;
  title: string;
  subject: string;
  value: string;
  stage: number;
  detail: string;
}
export interface DemoWorkspace {
  id: string;
  name: string;
  heading: string;
  description: string;
  layout: Layout;
  flow: Flow;
  unit: string;
  valueLabel: string;
  stages: readonly string[];
  action: string;
  records: DemoRecord[];
}

const workspace = (
  id: string, name: string, heading: string, description: string, layout: Layout, flow: Flow,
  unit: string, valueLabel: string, stages: readonly string[], action: string,
  rows: readonly (readonly [string, string, string, number, string])[],
): DemoWorkspace => ({
  id, name, heading, description, layout, flow, unit, valueLabel, stages, action,
  records: rows.map(([title, subject, value, stage, detail], index) => ({
    id: `${id}:${index + 1}`, title, subject, value, stage, detail,
  })),
});

export const FLOWS = {
  clientes: { title: "Relación con clientes", trail: ["03-hubspot", "14-zendesk", "25-intercom", "31-suitedash"] },
  caja: { title: "Del pedido al cobro", trail: ["24-shopify", "04-holded", "21-stripe", "11-holded-tesoreria"] },
  entrega: { title: "De la planificación a la entrega", trail: ["07-linear", "12-odoo-purchase", "26-odoo-inventory", "28-odoo-manufacturing", "27-maintainx", "13-productive"] },
  equipo: { title: "Talento y organización", trail: ["19-personio", "18-factorial", "30-microsoft-entra", "10-perdoo"] },
  crecimiento: { title: "De la marca a la oportunidad", trail: ["22-canva", "23-buffer", "03-hubspot"] },
  gobierno: { title: "Gobierno y trazabilidad", trail: ["09-airtable", "17-process-street", "29-isms-online", "33-langsmith"] },
} satisfies Record<Flow, { title: string; trail: readonly string[] }>;

export const WORKSPACE_SCENARIOS = [
  workspace("01-gmail", "Correo de Empresa", "Bandeja del negocio", "Lee y prepara respuestas a los mensajes del equipo.", "inbox", "clientes", "Hilos", "Hora", ["Por leer", "Borrador", "Archivado"], "Avanzar hilo", [
    ["Confirmación de la entrega", "Estudio Lumen", "09:40", 0, "Buenos días. Tenemos reservado el jueves para revisar la entrega. ¿Nos confirmáis quién se suma a la reunión?"],
    ["Documentación comercial", "Casa Botánica", "09:15", 1, "Ya tenemos los materiales. Falta la ficha final para dar luz verde al pedido."],
    ["Cierre de la solicitud", "Taller Noroeste", "Ayer", 2, "La solicitud se resolvió con la documentación compartida por el equipo."],
  ]),
  workspace("02-whatsapp", "Canales", "Conversaciones con clientes", "Abre un hilo y prepara una respuesta en la bandeja de prueba.", "inbox", "clientes", "Conversaciones", "Último mensaje", ["Sin leer", "En conversación", "Cerrada"], "Avanzar conversación", [
    ["Consulta sobre el pedido", "Casa Botánica", "10:18", 0, "Hola. ¿Podemos recibir una actualización del pedido y la fecha estimada de entrega?"],
    ["Materiales para la revisión", "Estudio Lumen", "09:42", 1, "Te enviamos el material final esta mañana. Avísanos si falta alguna imagen."],
    ["Horario de atención", "Taller Noroeste", "Ayer", 2, "Gracias por indicarnos el horario del equipo. Ya quedó anotado."],
  ]),
  workspace("03-hubspot", "Relaciones", "Oportunidades comerciales", "Sigue el avance de cada cuenta y su próximo movimiento.", "board", "clientes", "Oportunidades", "Valor estimado", ["Por contactar", "En propuesta", "Ganada"], "Avanzar etapa", [
    ["Auditoría de operaciones", "Taller Noroeste", "4.200 €", 0, "Contacto inicial para documentar compras, stock y tiempos de entrega."],
    ["Renovación de servicio", "Estudio Lumen", "8.400 €", 1, "La propuesta contempla tres meses de coordinación, entregas y seguimiento."],
    ["Catálogo comercial", "Casa Botánica", "2.480 €", 2, "La oportunidad ganada comparte referencia con el pedido y la factura del cliente."],
  ]),
  workspace("04-holded", "Facturas", "Facturas y vencimientos", "Revisa importes y prepara el siguiente estado de cada factura.", "table", "caja", "Facturas", "Importe", ["Borrador", "Emitida", "Cobrada"], "Avanzar factura", [
    ["F-0248 · Catálogo comercial", "Casa Botánica", "2.480 €", 0, "Base de 2.049,59 € e impuesto de 430,41 €. La factura se vincula al pedido P-0248."],
    ["F-0239 · Primer hito", "Estudio Lumen", "4.200 €", 1, "Vencimiento el 10 de diciembre. Primer hito de la renovación de servicio."],
    ["F-0231 · Soporte mensual", "Taller Noroeste", "520 €", 2, "Cobrado el 24 de noviembre y conciliado en la cuenta operativa."],
  ]),
  workspace("05-google-drive", "Archivo", "Biblioteca de documentos", "Explora documentos, previsualiza su contenido y marca revisiones.", "library", "entrega", "Documentos", "Formato", ["Por revisar", "En revisión", "Vigente"], "Avanzar revisión", [
    ["Brief de catálogo", "Casa Botánica", "Documento", 0, "Objetivo: renovar las fichas de producto y ordenar activos para la tienda."],
    ["Acta de seguimiento", "Estudio Lumen", "Documento", 1, "Acuerdos de entrega, responsables y fecha de revisión con el cliente."],
    ["Guía de recepción", "Taller Noroeste", "Documento", 2, "Procedimiento interno para documentar recepción de materiales."],
  ]),
  workspace("06-google-calendar", "Agenda", "Agenda de la empresa", "Organiza reuniones y confirma los próximos compromisos.", "timeline", "equipo", "Citas", "Horario", ["Propuesta", "Confirmada", "Realizada"], "Avanzar cita", [
    ["Revisión de catálogo", "Casa Botánica", "Lun 30 · 10:30", 0, "Participan coordinación y diseño. Duración prevista de 30 minutos, hora peninsular."],
    ["Seguimiento de servicio", "Estudio Lumen", "Mar 1 · 12:00", 1, "Comprobar el primer hito y repasar las decisiones sobre contenidos."],
    ["Recogida de requisitos", "Taller Noroeste", "Vie 27 · 09:00", 2, "Se registró un resumen con tres necesidades operativas."],
  ]),
  workspace("07-linear", "Plan de Trabajo", "Prioridades de entrega", "Ordena el trabajo y mueve cada tarea según su avance.", "board", "entrega", "Tareas", "Prioridad", ["Pendiente", "En curso", "Terminada"], "Avanzar tarea", [
    ["Validar fichas de producto", "Casa Botánica", "Alta", 0, "Revisar nombres, variantes y disponibilidad antes de cerrar el catálogo."],
    ["Maquetar propuesta", "Estudio Lumen", "Media", 1, "Preparar la versión para la siguiente revisión con el cliente."],
    ["Registrar requisitos", "Taller Noroeste", "Media", 2, "Las necesidades iniciales se guardaron en el expediente."],
  ]),
  workspace("08-chatgpt", "LAIA", "Conversación de empresa", "Consulta registros de la empresa y abre su workspace desde el contexto.", "inbox", "gobierno", "Conversaciones", "Tema", ["Nueva", "En consulta", "Resuelta"], "Avanzar consulta", [
    ["¿Dónde está la factura del catálogo?", "Casa Botánica", "Facturación", 0, "Puedo llevarte a Facturas, donde se prepara F-0248 por 2.480 € para el pedido de catálogo."],
    ["Revisar la entrega de esta semana", "Estudio Lumen", "Operaciones", 1, "El seguimiento del primer hito está en Plan de Trabajo y en la ficha del cliente."],
    ["Qué controles están pendientes", "Interfaz", "Gobierno", 2, "Puedes comparar las evidencias pendientes en Cumplimiento y el historial en Trazas."],
  ]),
  workspace("09-airtable", "Registros", "Datos de la empresa", "Filtra registros y actualiza su validación desde el detalle.", "table", "gobierno", "Registros", "Colección", ["Nuevo", "En validación", "Validado"], "Avanzar validación", [
    ["Pedido de catálogo · P-0248", "Casa Botánica", "Pedidos", 0, "Registro de origen interno. Se comparte la referencia P-0248 con Pedidos y Facturas."],
    ["Contacto de coordinación", "Estudio Lumen", "Clientes", 1, "Contacto autorizado para revisar entregas y facturación del proyecto."],
    ["Orden de recepción", "Taller Noroeste", "Operaciones", 2, "Validada por operaciones con referencia al documento de recepción."],
  ]),
  workspace("10-perdoo", "Rumbo", "Objetivos del trimestre", "Revisa resultados clave y acuerda cambios de seguimiento.", "table", "equipo", "Objetivos", "Avance", ["Borrador", "En seguimiento", "Revisado"], "Avanzar revisión", [
    ["Reducir el plazo de entrega", "Operaciones", "42 %", 0, "Medir días entre pedido registrado y entrega confirmada. Meta de siete días."],
    ["Mejorar la respuesta inicial", "Atención", "68 %", 1, "Resolver las primeras consultas dentro de una jornada laborable."],
    ["Cerrar la revisión de accesos", "Gobierno", "100 %", 2, "Las asignaciones del trimestre quedaron revisadas."],
  ]),
  workspace("11-holded-tesoreria", "Caja", "Tesorería y conciliación", "Compara movimientos con facturas y deja constancia de la revisión.", "table", "caja", "Movimientos", "Importe", ["Pendiente", "En revisión", "Conciliado"], "Avanzar conciliación", [
    ["Previsión de cobro · F-0248", "Casa Botánica", "2.480 €", 0, "Previsión vinculada a una factura en borrador. Aún no hay movimiento bancario."],
    ["Transferencia · F-0239", "Estudio Lumen", "4.200 €", 1, "Comparar importe, fecha y referencia antes de conciliar."],
    ["Ingreso · F-0231", "Taller Noroeste", "520 €", 2, "Movimiento conciliado contra la factura de soporte mensual."],
  ]),
  workspace("12-odoo-purchase", "Compras", "Solicitudes y órdenes", "Prepara compras y comprueba qué debe llegar al almacén.", "table", "entrega", "Órdenes", "Importe", ["Solicitada", "Preparada", "Recibida"], "Avanzar orden", [
    ["Material de embalaje", "Casa Botánica", "310 €", 0, "80 unidades para el pedido P-0248. La recepción se registra en Inventario."],
    ["Impresión de muestras", "Estudio Lumen", "185 €", 1, "Orden preparada para el primer hito de entrega."],
    ["Accesorios de montaje", "Taller Noroeste", "96 €", 2, "Recepción de seis unidades confirmada por el almacén."],
  ]),
  workspace("13-productive", "Márgenes", "Rentabilidad por proyecto", "Revisa horas, costes e ingresos antes del cierre.", "table", "entrega", "Proyectos", "Margen estimado", ["Por calcular", "Analizado", "Revisado"], "Avanzar análisis", [
    ["Catálogo comercial", "Casa Botánica", "36 %", 0, "Ingreso previsto de 2.480 €. Queda validar el coste de preparación."],
    ["Renovación de servicio", "Estudio Lumen", "42 %", 1, "La estimación incorpora 36 horas de trabajo del primer hito."],
    ["Soporte mensual", "Taller Noroeste", "52 %", 2, "El coste registrado se comparó con el ingreso de soporte."],
  ]),
  workspace("14-zendesk", "Mesa de Atención", "Cola de solicitudes", "Prioriza tickets y registra la respuesta de seguimiento.", "inbox", "clientes", "Tickets", "Prioridad", ["Abierto", "En atención", "Resuelto"], "Avanzar ticket", [
    ["T-104 · Fecha de entrega", "Casa Botánica", "Alta", 0, "Confirmar el alcance y la fecha del pedido P-0248 con operaciones."],
    ["T-098 · Documento pendiente", "Estudio Lumen", "Media", 1, "El equipo de proyecto está preparando el enlace al acta."],
    ["T-087 · Horario de soporte", "Taller Noroeste", "Baja", 2, "Se informó al cliente y se cerró la solicitud."],
  ]),
  workspace("15-docusign", "Acuerdos", "Contratos y firma", "Prepara expedientes y revisa quién tiene que firmar.", "table", "gobierno", "Expedientes", "Tipo", ["Borrador", "En revisión", "Validado"], "Avanzar expediente", [
    ["Anexo de renovación", "Estudio Lumen", "Servicio", 0, "Actualizar período de servicio y responsables antes de la firma de prueba."],
    ["Encargo de catálogo", "Casa Botánica", "Encargo", 1, "La ficha de cliente y el alcance están listos para revisión."],
    ["Conformidad de soporte", "Taller Noroeste", "Conformidad", 2, "El expediente de ejemplo conserva su versión validada."],
  ]),
  workspace("16-n8n", "Orquesta", "Automatizaciones", "Inspecciona los pasos de un flujo y registra una prueba local.", "checklist", "gobierno", "Flujos", "Disparador", ["Borrador", "En prueba", "Probado"], "Avanzar prueba", [
    ["Aviso de factura vencida", "Caja", "Diario", 0, "Consultar vencimientos → filtrar pendientes → preparar aviso para revisión."],
    ["Seguimiento de pedido", "Casa Botánica", "Pedido actualizado", 1, "Leer pedido → reunir estado de almacén → preparar actualización para el cliente."],
    ["Cierre de atención", "Clientes", "Ticket resuelto", 2, "Registrar resolución → actualizar expediente → marcar seguimiento."],
  ]),
  workspace("17-process-street", "Procedimientos", "Procedimientos de trabajo", "Abre un checklist y registra el progreso de cada revisión.", "checklist", "gobierno", "Procedimientos", "Revisión", ["Pendiente", "En ejecución", "Revisado"], "Avanzar revisión", [
    ["Preparar una entrega", "Casa Botánica", "V3", 0, "Revisar alcance, recopilar activos y confirmar fecha antes de la entrega."],
    ["Conciliar un cobro", "Caja", "V2", 1, "Verificar el movimiento, cotejar factura y guardar evidencia."],
    ["Cerrar un ticket", "Atención", "V1", 2, "Documentar respuesta y revisar que el cliente tiene acceso al resultado."],
  ]),
  workspace("18-factorial", "Personas y Turnos", "Equipo y ausencias", "Consulta turnos y gestiona el estado de las solicitudes.", "timeline", "equipo", "Solicitudes", "Periodo", ["Solicitada", "En revisión", "Confirmada"], "Avanzar solicitud", [
    ["Cambio de turno", "Nora · Operaciones", "Lun 30", 0, "Cambio solicitado para cubrir la entrega de la mañana."],
    ["Ausencia planificada", "Diego · Atención", "2–4 dic", 1, "Se está verificando cobertura de la bandeja y de las cuentas activas."],
    ["Guardia de soporte", "Lucía · Equipo", "Vie 27", 2, "Turno confirmado y reflejado en la agenda del equipo."],
  ]),
  workspace("19-personio", "Talento", "Selección y candidaturas", "Recorre las etapas de selección y revisa el siguiente paso.", "board", "equipo", "Candidaturas", "Vacante", ["Recibida", "Entrevista", "Finalista"], "Avanzar candidatura", [
    ["Clara M.", "Personas", "Operaciones", 0, "Perfil de prueba con experiencia en coordinación de entregas."],
    ["Álex R.", "Personas", "Atención", 1, "Entrevista simulada agendada con el equipo de clientes."],
    ["Vera S.", "Personas", "Diseño", 2, "El portfolio de prueba cumple los requisitos del proceso."],
  ]),
  workspace("20-ramp", "Gastos", "Gastos y justificantes", "Identifica gastos pendientes y revisa su evidencia.", "table", "caja", "Gastos", "Importe", ["Sin verificar", "En revisión", "Verificado"], "Avanzar revisión", [
    ["Material de muestra", "Casa Botánica", "58,30 €", 0, "Compra asociada al diseño del catálogo. El justificante está pendiente."],
    ["Desplazamiento a revisión", "Estudio Lumen", "34,50 €", 1, "Se adjuntó un justificante sintético bajo la política de transporte."],
    ["Herramientas de taller", "Taller Noroeste", "72 €", 2, "Importe cotejado con las evidencias aportadas."],
  ]),
  workspace("21-stripe", "Cobros", "Pagos y devoluciones", "Revisa pagos y prepara estados sin ejecutar transacciones.", "table", "caja", "Pagos", "Importe", ["Previsto", "Pendiente", "Confirmado"], "Avanzar cobro", [
    ["Cobro previsto · P-0248", "Casa Botánica", "2.480 €", 0, "El importe coincide con el pedido y la factura F-0248."],
    ["Cobro del primer hito", "Estudio Lumen", "4.200 €", 1, "Pago pendiente de confirmación en el escenario sintético."],
    ["Cuota de soporte", "Taller Noroeste", "520 €", 2, "Pago de ejemplo confirmado y enlazado a la factura F-0231."],
  ]),
  workspace("22-canva", "Taller de Marca", "Activos y revisiones", "Abre un activo, inspecciona su versión y registra la revisión.", "library", "crecimiento", "Piezas", "Formato", ["En preparación", "En revisión", "Aprobada"], "Avanzar revisión", [
    ["Portada de catálogo", "Casa Botánica", "Editorial", 0, "Versión clara con fotografía de producto y jerarquía de marca."],
    ["Ficha de servicio", "Estudio Lumen", "Presentación", 1, "Material en revisión antes de incorporarlo a la propuesta."],
    ["Guía de color operativa", "Taller Noroeste", "Identidad", 2, "Pieza aprobada para las comunicaciones del proyecto."],
  ]),
  workspace("23-buffer", "Calendario Editorial", "Publicaciones y contenidos", "Ordena borradores y prepara el calendario del equipo.", "timeline", "crecimiento", "Publicaciones", "Fecha", ["Borrador", "Programada", "Revisada"], "Avanzar publicación", [
    ["Presentación del catálogo", "Casa Botánica", "Lun 30", 0, "Borrador de campaña para presentar los nuevos productos."],
    ["Caso de coordinación", "Estudio Lumen", "Mar 1", 1, "El equipo programó una pieza sobre el primer hito."],
    ["Novedades de soporte", "Taller Noroeste", "Vie 27", 2, "La pieza ficticia se revisó contra el calendario editorial."],
  ]),
  workspace("24-shopify", "Pedidos", "Catálogo y preparación", "Revisa pedidos y registra el avance de la preparación.", "table", "caja", "Pedidos", "Total", ["Por preparar", "En preparación", "Entregado"], "Avanzar pedido", [
    ["P-0248 · Catálogo comercial", "Casa Botánica", "2.480 €", 0, "80 unidades. El pedido comparte referencia con factura, cobro e inventario."],
    ["P-0239 · Material de muestra", "Estudio Lumen", "185 €", 1, "El envío de muestra espera revisión del embalaje."],
    ["P-0231 · Accesorios", "Taller Noroeste", "96 €", 2, "Las unidades de prueba figuran en el registro de recepción."],
  ]),
  workspace("25-intercom", "Posventa", "Seguimiento de clientes", "Consulta el historial de una cuenta y registra su próximo seguimiento.", "inbox", "clientes", "Seguimientos", "Motivo", ["Nuevo", "En seguimiento", "Cerrado"], "Avanzar seguimiento", [
    ["Seguimiento del catálogo", "Casa Botánica", "Entrega", 0, "El cliente ha pedido una actualización del pedido P-0248."],
    ["Revisión del primer hito", "Estudio Lumen", "Servicio", 1, "Esperamos el acta para compartir próximos pasos."],
    ["Validación de soporte", "Taller Noroeste", "Soporte", 2, "El cliente de prueba confirmó que el cambio ha resuelto el problema."],
  ]),
  workspace("26-odoo-inventory", "Existencias", "Inventario por ubicación", "Inspecciona existencias y avanza las reservas de muestra.", "table", "entrega", "Referencias", "Disponible", ["Disponible", "Reservado", "Asignado"], "Avanzar reserva", [
    ["EMB-080 · Embalaje", "Casa Botánica", "80 uds.", 0, "Almacén principal. Disponible para el pedido P-0248."],
    ["MUE-015 · Muestras", "Estudio Lumen", "15 uds.", 1, "Reserva ubicada en la zona de expedición."],
    ["ACC-006 · Accesorios", "Taller Noroeste", "6 uds.", 2, "Unidades vinculadas a la orden de montaje."],
  ]),
  workspace("27-maintainx", "Activos", "Mantenimiento operativo", "Revisa activos y avanza órdenes de trabajo de ejemplo.", "board", "entrega", "Órdenes", "Activo", ["Pendiente", "En curso", "Cerrada"], "Avanzar orden", [
    ["Inspección de embalaje", "Casa Botánica", "Mesa A", 0, "Comprobar superficie, herramientas y materiales de la estación."],
    ["Calibrar cortadora", "Estudio Lumen", "Cortadora 2", 1, "La inspección está en curso antes de preparar muestras."],
    ["Revisar estantería", "Taller Noroeste", "Almacén B", 2, "La revisión confirmó el estado de la zona de accesorios."],
  ]),
  workspace("28-odoo-manufacturing", "Producción", "Órdenes y materiales", "Consulta componentes y recorre el avance de fabricación.", "board", "entrega", "Órdenes", "Lote", ["Planificada", "En producción", "Terminada"], "Avanzar orden", [
    ["Preparar conjunto de catálogo", "Casa Botánica", "Lote 248", 0, "Comprueba la disponibilidad de 80 unidades de embalaje."],
    ["Montar piezas de muestra", "Estudio Lumen", "Lote 239", 1, "La producción sigue la versión revisada de la ficha de servicio."],
    ["Montaje de accesorios", "Taller Noroeste", "Lote 231", 2, "Se revisó el resultado de muestra y se cerró el lote."],
  ]),
  workspace("29-isms-online", "Controles", "Cumplimiento y evidencias", "Inspecciona controles, vigencia y acciones de revisión.", "checklist", "gobierno", "Controles", "Familia", ["Pendiente", "En evaluación", "Verificado"], "Avanzar control", [
    ["Revisión de permisos", "Gobierno", "Accesos", 0, "Comprobar que las asignaciones coinciden con las responsabilidades del equipo."],
    ["Verificación de entrega documental", "Estudio Lumen", "Contratos", 1, "Revisar que la versión vigente del expediente está disponible."],
    ["Validación de recibos", "Caja", "Trazabilidad", 2, "Las evidencias de prueba corresponden a los movimientos conciliados."],
  ]),
  workspace("30-microsoft-entra", "Accesos", "Roles y permisos", "Revisa qué personas tienen acceso y el estado de sus asignaciones.", "table", "equipo", "Asignaciones", "Ámbito", ["Por revisar", "En revisión", "Validada"], "Avanzar revisión", [
    ["Nora · Inventario", "Operaciones", "Almacén", 0, "El rol trabajador de muestra puede leer stock y preparar órdenes."],
    ["Diego · Mesa de Atención", "Clientes", "Tickets", 1, "Revisar que solo ve los expedientes asignados."],
    ["Ana · Administración", "Corporativo", "Empresa", 2, "El rol owner de ejemplo tiene acceso a configuración y revisión."],
  ]),
  workspace("31-suitedash", "Portal", "Entregas y expedientes", "Consulta los entregables que se comparten con cada cliente.", "library", "clientes", "Entregables", "Proyecto", ["En preparación", "Listo para compartir", "Publicado"], "Avanzar entrega", [
    ["Dossier de catálogo", "Casa Botánica", "Catálogo comercial", 0, "Contiene el brief, los activos y la ficha del pedido P-0248."],
    ["Informe del primer hito", "Estudio Lumen", "Renovación de servicio", 1, "Pendiente de confirmar la versión con el responsable."],
    ["Resumen de soporte", "Taller Noroeste", "Soporte mensual", 2, "El cliente de prueba puede consultar el resumen aprobado."],
  ]),
  workspace("32-notion", "Archivo Vivo", "Conocimiento de empresa", "Navega decisiones y valida la revisión de cada página.", "library", "gobierno", "Páginas", "Colección", ["Borrador", "En revisión", "Vigente"], "Avanzar página", [
    ["Cómo preparar un catálogo", "Casa Botánica", "Operaciones", 0, "Guía de inventario, revisión, activos y publicación."],
    ["Acuerdos del primer hito", "Estudio Lumen", "Decisiones", 1, "Resumen de los acuerdos que orientan la próxima entrega."],
    ["Preguntas habituales de soporte", "Taller Noroeste", "Atención", 2, "Colección revisada que orienta la respuesta inicial del equipo."],
  ]),
  workspace("33-langsmith", "Trazas", "Actividad y evidencia", "Recorre ejecuciones ficticias y contrasta de dónde sale cada resultado.", "timeline", "gobierno", "Trazas", "Duración", ["Por revisar", "En análisis", "Revisada"], "Avanzar diagnóstico", [
    ["TR-248 · Consulta del pedido", "Casa Botánica", "420 ms", 0, "Resolución local: contexto del cliente → lectura de pedido → vista."],
    ["TR-239 · Preparación de resumen", "Estudio Lumen", "860 ms", 1, "El flujo de muestra vinculó el expediente y una propuesta de seguimiento."],
    ["TR-231 · Lectura de soporte", "Taller Noroeste", "310 ms", 2, "Consulta de prueba completada con referencia al historial."],
  ]),
  workspace("34-trello", "Tableros", "Trabajo visual", "Ordena tarjetas y avanza tareas con su contexto a mano.", "board", "entrega", "Tarjetas", "Etiqueta", ["Por hacer", "En marcha", "Hecho"], "Mover tarjeta", [
    ["Revisar contenido comercial", "Casa Botánica", "Catálogo", 0, "Verificar portada, textos y enlaces a productos."],
    ["Preparar revisión de entrega", "Estudio Lumen", "Entrega", 1, "Reunir acta, archivos y decisiones pendientes."],
    ["Cerrar seguimiento de soporte", "Taller Noroeste", "Soporte", 2, "Guardar la confirmación y el resumen de la solución."],
  ]),
];

export const WORKSPACES_BY_ID = new Map(WORKSPACE_SCENARIOS.map(item => [item.id, item]));

export function relatedWorkspaceIds(workspace: DemoWorkspace): readonly string[] {
  const trail: readonly string[] = FLOWS[workspace.flow].trail;
  if (workspace.id === "08-chatgpt") return ["04-holded", "07-linear", "29-isms-online"];
  return trail.filter(id => id !== workspace.id);
}
