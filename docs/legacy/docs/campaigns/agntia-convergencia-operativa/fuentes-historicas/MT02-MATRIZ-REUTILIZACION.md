# MT02 · Matriz de reutilización BA-001…BA-100

Fecha 2026-12-10; main fijado a a3def598a81fa249099e3dd7b7308de00fd20ca3. Esta matriz cruza el catálogo MT01 con
evidencia del padre y metadatos/README de hijos. P = primitiva o circuito parcial observado (no equivalencia completa);
D = SOP de empresa relacionado observado (normalmente borrador, no ejecución certificada); U = operación de dominio no
verificada en esta auditoría (puede haber soporte genérico o código en hijo); ninguna fila implica instalación,
autorización ni certificación. Dueños son candidatos funcionales, no una asignación de repos ni permisos. Cada fila debe
resolver ID/digest, inputs/outputs, permisos, contrato proveedor y test C1 en MT03/04. C4/C5/C7/C8 y publicación son
gates comunes; no fallback legacy. Los nombres de servicio y SOP son referencias al código, no nuevos IDs.

## CRM y captación

- **BA-001 · P · clientes/ventas**
  - Evidencia: leads.ts accept (Places), business schema
  - Brecha: admisión formulario externa distinta de Places; consentimiento y dedup

- **BA-002 · P · clientes/ventas**
  - Evidencia: WhatsAppOutbound.inboxPage, leads.ts accept
  - Brecha: resolver identidad y convertir mensaje a lead sin asumir PlaceId

- **BA-003 · U · marketing/ventas**
  - Evidencia: stubs/social.ts; marketing README proveedor bloqueado
  - Brecha: webhook Ads real, validación y lead gen

- **BA-004 · P · clientes/ventas**
  - Evidencia: GoogleClient.listMail/getThread, read_mail_thread
  - Brecha: extraer campos y upsert tipado, consentimiento

- **BA-005 · P · ventas**
  - Evidencia: investigar-leads composite y SOP homónimo; LeadsService.discover
  - Brecha: contrastar ficha existente; distinguir investigación de update contacto

- **BA-006 · U · clientes**
  - Evidencia: LeadsService.accept dedup por leadRef de Place
  - Brecha: dedup y fusión general autorizada, no equivale a Places

- **BA-007 · P · ventas**
  - Evidencia: investigar-leads y ficha LeadFicha
  - Brecha: score determinista por política de empresa, evitar LLM decisor

- **BA-008 · U · ventas/organización**
  - Evidencia: core13 assignments en rama no integrada
  - Brecha: asignación de lead CAS y disponibilidad

- **BA-009 · U · marketing/clientes**
  - Evidencia: agntia-marketing README audiencias; no proveedor
  - Brecha: segmento tipado, reglas y opt-in

- **BA-010 · U · clientes**
  - Evidencia: GoogleClient sin métodos de contactos observados
  - Brecha: fuente maestra, cursor, proveedor y resolución conflictos


## Ventas y conversión

- **BA-011 · D · ventas**
  - Evidencia: primer-contacto / responder-interesado; prepare_email y send_email
  - Brecha: respuesta a evento lead; hoy borrador, nunca envío implícito

- **BA-012 · D · ventas**
  - Evidencia: follow-up-3-dias; LeadsService.scheduleFollowUp/recordInbound/oppose
  - Brecha: reutilizar oposición y sweep, selección determinista, C6/C7

- **BA-013 · D · ventas**
  - Evidencia: preparar-propuesta-piloto; ventas README CPQ en fábrica
  - Brecha: cálculo tipado de precios e impuestos, revisión

- **BA-014 · P · ventas**
  - Evidencia: LeadsService.followUps y followUpEligibility
  - Brecha: binding quoteRef/estado y política, no seguimiento si aceptado

- **BA-015 · P · ventas**
  - Evidencia: transition_entity registrado; query_business; lead/client schema
  - Brecha: FSM de oportunidad versionada y fence, A07

- **BA-016 · D · ventas**
  - Evidencia: revisar-pipeline, follow-up-3-dias
  - Brecha: umbral/fechas deterministas; alerta durable

- **BA-017 · U · legal/ventas**
  - Evidencia: legal README contrato parcial; save_artifact genérico
  - Brecha: plantillas/versiones y generación contrato específico

- **BA-018 · P · ventas/marketing**
  - Evidencia: LeadsService.oppose/followUpEligibility; marketing audiencias
  - Brecha: reactivación distinta de follow-up, lote autorizado

- **BA-019 · U · ventas**
  - Evidencia: query_business genérico; ventas conceptual
  - Brecha: historial de compras, catálogo, regla de recomendación

- **BA-020 · U · legal/ventas**
  - Evidencia: legal README y SOP cron como sustrato
  - Brecha: vencimiento verificado y renovación


## Atención y comunicaciones

- **BA-021 · P · clientes**
  - Evidencia: WhatsAppOutbound.inbox/createReply/review/approve/reconcile; RAG
  - Brecha: FAQ con evidencia; sin autoenvío no aprobado

- **BA-022 · P · clientes**
  - Evidencia: chat V2 + RAG, responder-consulta-alumno (email)
  - Brecha: canal web externo autenticado y escalado; no exponer chat interno

- **BA-023 · P · clientes/comunicación**
  - Evidencia: GoogleClient.listMail/getThread; WhatsAppOutbound.inboxPage
  - Brecha: modelo multicanal y unión de identidades

- **BA-024 · P · comunicación/clientes**
  - Evidencia: read_mail_thread; llm_generate declarado
  - Brecha: clasificación versionada y etiquetas autorizadas

- **BA-025 · U · clientes**
  - Evidencia: agntia-clientes README slice atención local
  - Brecha: binding tickets en padre y dedup

- **BA-026 · U · clientes**
  - Evidencia: agntia-clientes README tickets/SLA; core13 rama
  - Brecha: reglas y asignación de ticket

- **BA-027 · U · clientes**
  - Evidencia: agntia-clientes README riesgos; alertas genéricas
  - Brecha: regla severidad, revisión y escalado

- **BA-028 · U · clientes**
  - Evidencia: WhatsApp outbound / Google envío como soporte
  - Brecha: estado ticket autorizado, destinatario vinculado

- **BA-029 · U · clientes**
  - Evidencia: Google email/WhatsApp como transporte
  - Brecha: encuesta, elegibilidad y persistencia

- **BA-030 · P · clientes**
  - Evidencia: read_mail_thread/llm_generate/save_artifact; C3
  - Brecha: resumen con evidencia y actualización de contacto tipada


## Agenda y reservas

- **BA-031 · P · clientes/ventas**
  - Evidencia: GoogleClient.listEvents/createEvent; LeadsService.bookAppointment
  - Brecha: reserva recurso con capacidad concurrencia, no solo evento

- **BA-032 · D · ventas/clientes**
  - Evidencia: agendar-discovery-call; LeadsService.bookAppointment; WhatsAppOutbound
  - Brecha: propuesta y reserva aprobada, vincular recurso, conversación

- **BA-033 · P · agenda/ventas**
  - Evidencia: GoogleClient.listEvents; V1 check_availability
  - Brecha: disponibilidad fresca y catálogo recurso/servicio

- **BA-034 · P · agenda**
  - Evidencia: GoogleClient.listCalendars/listEvents/updateEvent/deleteEvent
  - Brecha: cursor multi calendario, reconciliación y anti-bucle

- **BA-035 · P · agenda/comunicación**
  - Evidencia: create_calendar_event y WhatsApp/email
  - Brecha: confirmar reserva real y dedup de aviso

- **BA-036 · P · agenda/comunicación**
  - Evidencia: SOPTriggerEvaluator; prepare_email/send_whatsapp
  - Brecha: estado vigente, política y hora local

- **BA-037 · P · agenda**
  - Evidencia: GoogleClient.reviewEvent/updateEvent/deleteEvent
  - Brecha: acción aprobada, versión y penalización; C6

- **BA-038 · U · agenda/clientes**
  - Evidencia: LeadsService.bookAppointment sólo caso lead
  - Brecha: estado no-show y regla de recuperación

- **BA-039 · U · agenda**
  - Evidencia: listEvents genérico
  - Brecha: modelo waitlist/oferta TTL, concurrencia

- **BA-040 · U · finanzas/agenda**
  - Evidencia: Stripe stub 503
  - Brecha: proveedor pago real, depósito distinto del cobro


## Marketing y reputación

- **BA-041 · U · redes**
  - Evidencia: agntia-redes README slice publicación sin proveedor; social stub
  - Brecha: scheduler y publicación real autorizada

- **BA-042 · P · marketing/redes**
  - Evidencia: llm_generate/save_artifact; redes README
  - Brecha: formatos y restricciones por canal, borrador

- **BA-043 · P · marketing**
  - Evidencia: read_web/recall_memory/llm_generate/save_artifact
  - Brecha: fuentes/licencias y validación de afirmaciones

- **BA-044 · U · marketing/redes**
  - Evidencia: GMB stub; inventario 04/05
  - Brecha: API perfil real, revisión y recibo

- **BA-045 · U · redes/clientes**
  - Evidencia: redes README comunidad; social stub
  - Brecha: binding comentarios real, revisión de respuesta

- **BA-046 · U · clientes/marketing**
  - Evidencia: WhatsApp/email como soporte; GMB stub
  - Brecha: solicitud neutral y elegibilidad; no incentivar

- **BA-047 · U · redes/marketing**
  - Evidencia: redes/marketing README sin proveedor
  - Brecha: lectura de menciones autorizada, cursor y dedup

- **BA-048 · U · marketing**
  - Evidencia: send_email individual; ResendClient.send usado en alta
  - Brecha: consentimiento, lotes, bajas, límites, entrega

- **BA-049 · U · marketing**
  - Evidencia: marketing README medición bloqueada por proveedor
  - Brecha: API Ads real, métricas y moneda

- **BA-050 · P · marketing**
  - Evidencia: read_web/llm_generate/save_artifact
  - Brecha: fuentes autorizadas y brief con trazabilidad


## Finanzas

- **BA-051 · U · gestoría/finanzas**
  - Evidencia: agency schema invoice, finance.ts CSV, finanzas README catálogo vacío
  - Brecha: emisión fiscal, numeración y requisitos por jurisdicción

- **BA-052 · P · gestoría/finanzas**
  - Evidencia: Files.import + inspectPdf; no OCR factura verificado
  - Brecha: OCR tipado, líneas/totales, evidencia; no posting

- **BA-053 · P · gestoría/finanzas**
  - Evidencia: Files.import/save_artifact; analyzeSpending CSV
  - Brecha: captura foto/ticket, validación y borrador

- **BA-054 · P · finanzas**
  - Evidencia: analyzeSpending categorías CSV; no ledger
  - Brecha: taxonomía publicada, clasificación de justificante

- **BA-055 · P · gestoría/finanzas**
  - Evidencia: prepare_email/send_email y archivos
  - Brecha: emitida y revisión exacta de adjunto y destinatario

- **BA-056 · D · finanzas**
  - Evidencia: recordar-pago-vencido y recordar-cuota-pendiente
  - Brecha: consulta fresca de pagos, no envío automático

- **BA-057 · D · finanzas**
  - Evidencia: conciliacion-mensual/cuadre-mensual-academia
  - Brecha: sólo resumen actual, banco y matching determinista no comprobados

- **BA-058 · P · gestoría/finanzas**
  - Evidencia: Files.import/hash revisar; invoice schema
  - Brecha: duplicado por NIF/serie/número e importe; no borrar

- **BA-059 · D · finanzas**
  - Evidencia: resumen-negocio/conciliacion-mensual; analyzeSpending
  - Brecha: saldo real vs forecast, fuentes, cobertura

- **BA-060 · P · gestoría**
  - Evidencia: GoogleClient.listDriveFiles/readDriveFile; save_artifact/prepare_email
  - Brecha: paquete fiscal, exportación aprobada, minimización


## Ecommerce y logística

- **BA-061 · U · ecommerce sin repo canónico confirmado**
  - Evidencia: workspaces declarativos, mapa de comandos vacío
  - Brecha: catálogo externo y sistema maestro

- **BA-062 · U · ecommerce**
  - Evidencia: workspaces scaffold, transition_entity genérico
  - Brecha: SKU/stock y revisión CAS, proveedor real

- **BA-063 · U · ecommerce**
  - Evidencia: query_business genérico
  - Brecha: snapshot existencias/umbral tipados

- **BA-064 · U · ecommerce**
  - Evidencia: workspaces scaffold
  - Brecha: webhook pedido autenticado, pago y preparación

- **BA-065 · U · ecommerce/marketing**
  - Evidencia: email/WhatsApp transporte, marketing audiencias
  - Brecha: carrito proveedor y consentimiento

- **BA-066 · U · ecommerce/logística**
  - Evidencia: sin adaptador transportista localizado
  - Brecha: API etiqueta, dirección protegida, precio

- **BA-067 · U · ecommerce/logística**
  - Evidencia: sin tracking provider localizado
  - Brecha: webhook carrier y transiciones monotónicas

- **BA-068 · U · ecommerce**
  - Evidencia: sin modelo devolución verificado; Stripe stub
  - Brecha: RMA, stock y reembolso separado

- **BA-069 · U · ecommerce/compras**
  - Evidencia: sin inventario/proveedor verificados
  - Brecha: reglas demanda, compra draft

- **BA-070 · U · ecommerce**
  - Evidencia: sin historial SKU verificado
  - Brecha: métricas rotación y cobertura


## Documentación y conocimiento

- **BA-071 · P · documentos nativo**
  - Evidencia: Files.import/list, RAG, inspectPdf
  - Brecha: MIME, taxonomía, cuarentena y clasificación

- **BA-072 · P · documentos/comunicación**
  - Evidencia: GoogleClient.getAttachment, Files.import
  - Brecha: ruta autorizada, hash y dedup por mensaje

- **BA-073 · P · documentos**
  - Evidencia: inspectPdf/fillPdf, Files.import
  - Brecha: extracción campos y página; no confundir formulario PDF con OCR

- **BA-074 · U · documentos/VM**
  - Evidencia: attachment-vision Code no prueba OCR empresarial
  - Brecha: manuscrito/visión con evidencia y aislamiento, A09

- **BA-075 · U · documentos/VM**
  - Evidencia: voz Vapi no equivale a STT archivos; inventario 04
  - Brecha: STT media y segmentos, consentimiento

- **BA-076 · P · documentos**
  - Evidencia: llm_generate/save_artifact; voz V2 dormida
  - Brecha: transcripción autorizada, acuerdos y revisión de tareas

- **BA-077 · P · documentos**
  - Evidencia: fillPdf y Files.fill
  - Brecha: formulario externo, mapping y revisión de plantilla

- **BA-078 · U · legal**
  - Evidencia: legal README efectos externos no verificados
  - Brecha: proveedor firma, revisión y receipt

- **BA-079 · U · legal**
  - Evidencia: legal README; SOPTriggerEvaluator
  - Brecha: fecha y cláusula verificada, alerta

- **BA-080 · P · conocimiento nativo**
  - Evidencia: rag-routes ingest/search/reingest; core11 pendiente
  - Brecha: scope, revisión y revocación C3/C10


## RRHH y equipos

- **BA-081 · U · RRHH sin repo canónico confirmado**
  - Evidencia: Files.import como soporte; sin ATS demostrado
  - Brecha: vacante, candidatura, base legal

- **BA-082 · U · RRHH**
  - Evidencia: PDF/llm genéricos
  - Brecha: extracción permitida, no score sensible

- **BA-083 · P · RRHH/agenda**
  - Evidencia: GoogleClient.listEvents/createEvent, prepare_event
  - Brecha: entrevista y candidato autorizado

- **BA-084 · U · RRHH**
  - Evidencia: agntia-clientes slice onboarding no laboral
  - Brecha: checklist laboral, tareas y accesos separados

- **BA-085 · U · RRHH**
  - Evidencia: sin saldo vacaciones demostrado
  - Brecha: reglas, solape, aprobador

- **BA-086 · U · RRHH**
  - Evidencia: sin registro jornada laboral demostrado
  - Brecha: eventos laborales, privacidad y corrección

- **BA-087 · U · RRHH**
  - Evidencia: A16 agenda empleados; core13 rama
  - Brecha: restricciones de turnos y publicación

- **BA-088 · U · RRHH**
  - Evidencia: cron y documentos como soporte
  - Brecha: documentación y acceso restringido

- **BA-089 · P · formación/RRHH**
  - Evidencia: preparar-leccion-personalizada, plan-dia-challenge
  - Brecha: matrícula interna y asignación real, no sólo material

- **BA-090 · U · RRHH/identidad**
  - Evidencia: core02 identidad del producto no offboarding laboral
  - Brecha: revocación vinculada a baja, recibo proveedor


## Operaciones y control

- **BA-091 · P · tareas nativo**
  - Evidencia: read_mail_thread; tareas nativas, V1 delegate_task
  - Brecha: C4/C5 y extracción declarada, sin ejecutar correo

- **BA-092 · P · tareas/organización**
  - Evidencia: tareas nativas; core13 assignments aún separado
  - Brecha: rol vigente, disponibilidad, CAS

- **BA-093 · P · autoridad nativa**
  - Evidencia: actions.ts y WhatsAppOutbound; C5 interfaz
  - Brecha: A05/A06 genérico, no otro aprobador

- **BA-094 · P · tareas nativo**
  - Evidencia: tablero tareas y portfolio; analítica
  - Brecha: cálculo retraso, cobertura y alertas

- **BA-095 · U · integraciones nativo**
  - Evidencia: integraciones Google/WhatsApp por separado
  - Brecha: binding por entidad, ownership, cursor y conflictos

- **BA-096 · U · compras**
  - Evidencia: sin compra verificable; legal/finanzas parciales
  - Brecha: orden, presupuesto y emisión autorizada

- **BA-097 · D · analítica nativa**
  - Evidencia: resumen-negocio/resumen-academia; eventos/analítica
  - Brecha: informe diario y cobertura determinista

- **BA-098 · P · analítica nativa**
  - Evidencia: analítica overview, query_business y eventos
  - Brecha: definición KPI por empresa, fuentes/unidades

- **BA-099 · P · observabilidad nativa**
  - Evidencia: Observer y salud; inventario 04
  - Brecha: salud por conexión y alertas autorizadas

- **BA-100 · P · infra nativa**
  - Evidencia: inventario 04 backup/rollback; ruta backup-routes.ts 404
  - Brecha: localizar handler exacto, restore aislado y pruebas sin tocar prod


## Resumen
9 SOPs relacionados observados; 43 primitivas/circuitos parciales; 48 operaciones de dominio no verificadas. Total 100.
0/100 certificadas por esta campaña. U no significa ausencia definitiva; P/D tampoco disponibilidad en producción. La
clasificación refleja la evidencia disponible, no prioridad.
