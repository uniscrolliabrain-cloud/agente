# MT02 · Matriz de reutilización BA-001…BA-100

Fecha 2026-12-10; main fijado a a3def598a81fa249099e3dd7b7308de00fd20ca3. Esta matriz cruza el catálogo MT01 con evidencia del padre y metadatos/README de hijos. P = primitiva o circuito parcial observado (no equivalencia completa); D = SOP de empresa relacionado observado (normalmente borrador, no ejecución certificada); U = operación de dominio no verificada en esta auditoría (puede haber soporte genérico o código en hijo); ninguna fila implica instalación, autorización ni certificación. Dueños son candidatos funcionales, no una asignación de repos ni permisos. Cada fila debe resolver ID/digest, inputs/outputs, permisos, contrato proveedor y test C1 en MT03/04. C4/C5/C7/C8 y publicación son gates comunes; no fallback legacy. Los nombres de servicio y SOP son referencias al código, no nuevos IDs.

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-001 | P | leads.ts accept (Places), business schema | clientes/ventas | admisión formulario externa distinta de Places; consentimiento y dedup |
| BA-002 | P | WhatsAppOutbound.inboxPage, leads.ts accept | clientes/ventas | resolver identidad y convertir mensaje a lead sin asumir PlaceId |
| BA-003 | U | stubs/social.ts; marketing README proveedor bloqueado | marketing/ventas | webhook Ads real, validación y lead gen |
| BA-004 | P | GoogleClient.listMail/getThread, read_mail_thread | clientes/ventas | extraer campos y upsert tipado, consentimiento |
| BA-005 | P | investigar-leads composite y SOP homónimo; LeadsService.discover | ventas | contrastar ficha existente; distinguir investigación de update contacto |
| BA-006 | U | LeadsService.accept dedup por leadRef de Place | clientes | dedup y fusión general autorizada, no equivale a Places |
| BA-007 | P | investigar-leads y ficha LeadFicha | ventas | score determinista por política de empresa, evitar LLM decisor |
| BA-008 | U | core13 assignments en rama no integrada | ventas/organización | asignación de lead CAS y disponibilidad |
| BA-009 | U | agntia-marketing README audiencias; no proveedor | marketing/clientes | segmento tipado, reglas y opt-in |
| BA-010 | U | GoogleClient sin métodos de contactos observados | clientes | fuente maestra, cursor, proveedor y resolución conflictos |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-011 | D | primer-contacto / responder-interesado; prepare_email y send_email | ventas | respuesta a evento lead; hoy borrador, nunca envío implícito |
| BA-012 | D | follow-up-3-dias; LeadsService.scheduleFollowUp/recordInbound/oppose | ventas | reutilizar oposición y sweep, selección determinista, C6/C7 |
| BA-013 | D | preparar-propuesta-piloto; ventas README CPQ en fábrica | ventas | cálculo tipado de precios e impuestos, revisión |
| BA-014 | P | LeadsService.followUps y followUpEligibility | ventas | binding quoteRef/estado y política, no seguimiento si aceptado |
| BA-015 | P | transition_entity registrado; query_business; lead/client schema | ventas | FSM de oportunidad versionada y fence, A07 |
| BA-016 | D | revisar-pipeline, follow-up-3-dias | ventas | umbral/fechas deterministas; alerta durable |
| BA-017 | U | legal README contrato parcial; save_artifact genérico | legal/ventas | plantillas/versiones y generación contrato específico |
| BA-018 | P | LeadsService.oppose/followUpEligibility; marketing audiencias | ventas/marketing | reactivación distinta de follow-up, lote autorizado |
| BA-019 | U | query_business genérico; ventas conceptual | ventas | historial de compras, catálogo, regla de recomendación |
| BA-020 | U | legal README y SOP cron como sustrato | legal/ventas | vencimiento verificado y renovación |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-021 | P | WhatsAppOutbound.inbox/createReply/review/approve/reconcile; RAG | clientes | FAQ con evidencia; sin autoenvío no aprobado |
| BA-022 | P | chat V2 + RAG, responder-consulta-alumno (email) | clientes | canal web externo autenticado y escalado; no exponer chat interno |
| BA-023 | P | GoogleClient.listMail/getThread; WhatsAppOutbound.inboxPage | clientes/comunicación | modelo multicanal y unión de identidades |
| BA-024 | P | read_mail_thread; llm_generate declarado | comunicación/clientes | clasificación versionada y etiquetas autorizadas |
| BA-025 | U | agntia-clientes README slice atención local | clientes | binding tickets en padre y dedup |
| BA-026 | U | agntia-clientes README tickets/SLA; core13 rama | clientes | reglas y asignación de ticket |
| BA-027 | U | agntia-clientes README riesgos; alertas genéricas | clientes | regla severidad, revisión y escalado |
| BA-028 | U | WhatsApp outbound / Google envío como soporte | clientes | estado ticket autorizado, destinatario vinculado |
| BA-029 | U | Google email/WhatsApp como transporte | clientes | encuesta, elegibilidad y persistencia |
| BA-030 | P | read_mail_thread/llm_generate/save_artifact; C3 | clientes | resumen con evidencia y actualización de contacto tipada |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-031 | P | GoogleClient.listEvents/createEvent; LeadsService.bookAppointment | clientes/ventas | reserva recurso con capacidad concurrencia, no solo evento |
| BA-032 | D | agendar-discovery-call; LeadsService.bookAppointment; WhatsAppOutbound | ventas/clientes | propuesta y reserva aprobada, vincular recurso, conversación |
| BA-033 | P | GoogleClient.listEvents; V1 check_availability | agenda/ventas | disponibilidad fresca y catálogo recurso/servicio |
| BA-034 | P | GoogleClient.listCalendars/listEvents/updateEvent/deleteEvent | agenda | cursor multi calendario, reconciliación y anti-bucle |
| BA-035 | P | create_calendar_event y WhatsApp/email | agenda/comunicación | confirmar reserva real y dedup de aviso |
| BA-036 | P | SOPTriggerEvaluator; prepare_email/send_whatsapp | agenda/comunicación | estado vigente, política y hora local |
| BA-037 | P | GoogleClient.reviewEvent/updateEvent/deleteEvent | agenda | acción aprobada, versión y penalización; C6 |
| BA-038 | U | LeadsService.bookAppointment sólo caso lead | agenda/clientes | estado no-show y regla de recuperación |
| BA-039 | U | listEvents genérico | agenda | modelo waitlist/oferta TTL, concurrencia |
| BA-040 | U | Stripe stub 503 | finanzas/agenda | proveedor pago real, depósito distinto del cobro |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-041 | U | agntia-redes README slice publicación sin proveedor; social stub | redes | scheduler y publicación real autorizada |
| BA-042 | P | llm_generate/save_artifact; redes README | marketing/redes | formatos y restricciones por canal, borrador |
| BA-043 | P | read_web/recall_memory/llm_generate/save_artifact | marketing | fuentes/licencias y validación de afirmaciones |
| BA-044 | U | GMB stub; inventario 04/05 | marketing/redes | API perfil real, revisión y recibo |
| BA-045 | U | redes README comunidad; social stub | redes/clientes | binding comentarios real, revisión de respuesta |
| BA-046 | U | WhatsApp/email como soporte; GMB stub | clientes/marketing | solicitud neutral y elegibilidad; no incentivar |
| BA-047 | U | redes/marketing README sin proveedor | redes/marketing | lectura de menciones autorizada, cursor y dedup |
| BA-048 | U | send_email individual; ResendClient.send usado en alta | marketing | consentimiento, lotes, bajas, límites, entrega |
| BA-049 | U | marketing README medición bloqueada por proveedor | marketing | API Ads real, métricas y moneda |
| BA-050 | P | read_web/llm_generate/save_artifact | marketing | fuentes autorizadas y brief con trazabilidad |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-051 | U | agency schema invoice, finance.ts CSV, finanzas README catálogo vacío | gestoría/finanzas | emisión fiscal, numeración y requisitos por jurisdicción |
| BA-052 | P | Files.import + inspectPdf; no OCR factura verificado | gestoría/finanzas | OCR tipado, líneas/totales, evidencia; no posting |
| BA-053 | P | Files.import/save_artifact; analyzeSpending CSV | gestoría/finanzas | captura foto/ticket, validación y borrador |
| BA-054 | P | analyzeSpending categorías CSV; no ledger | finanzas | taxonomía publicada, clasificación de justificante |
| BA-055 | P | prepare_email/send_email y archivos | gestoría/finanzas | emitida y revisión exacta de adjunto y destinatario |
| BA-056 | D | recordar-pago-vencido y recordar-cuota-pendiente | finanzas | consulta fresca de pagos, no envío automático |
| BA-057 | D | conciliacion-mensual/cuadre-mensual-academia | finanzas | sólo resumen actual, banco y matching determinista no comprobados |
| BA-058 | P | Files.import/hash revisar; invoice schema | gestoría/finanzas | duplicado por NIF/serie/número e importe; no borrar |
| BA-059 | D | resumen-negocio/conciliacion-mensual; analyzeSpending | finanzas | saldo real vs forecast, fuentes, cobertura |
| BA-060 | P | GoogleClient.listDriveFiles/readDriveFile; save_artifact/prepare_email | gestoría | paquete fiscal, exportación aprobada, minimización |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-061 | U | workspaces declarativos, mapa de comandos vacío | ecommerce sin repo canónico confirmado | catálogo externo y sistema maestro |
| BA-062 | U | workspaces scaffold, transition_entity genérico | ecommerce | SKU/stock y revisión CAS, proveedor real |
| BA-063 | U | query_business genérico | ecommerce | snapshot existencias/umbral tipados |
| BA-064 | U | workspaces scaffold | ecommerce | webhook pedido autenticado, pago y preparación |
| BA-065 | U | email/WhatsApp transporte, marketing audiencias | ecommerce/marketing | carrito proveedor y consentimiento |
| BA-066 | U | sin adaptador transportista localizado | ecommerce/logística | API etiqueta, dirección protegida, precio |
| BA-067 | U | sin tracking provider localizado | ecommerce/logística | webhook carrier y transiciones monotónicas |
| BA-068 | U | sin modelo devolución verificado; Stripe stub | ecommerce | RMA, stock y reembolso separado |
| BA-069 | U | sin inventario/proveedor verificados | ecommerce/compras | reglas demanda, compra draft |
| BA-070 | U | sin historial SKU verificado | ecommerce | métricas rotación y cobertura |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-071 | P | Files.import/list, RAG, inspectPdf | documentos nativo | MIME, taxonomía, cuarentena y clasificación |
| BA-072 | P | GoogleClient.getAttachment, Files.import | documentos/comunicación | ruta autorizada, hash y dedup por mensaje |
| BA-073 | P | inspectPdf/fillPdf, Files.import | documentos | extracción campos y página; no confundir formulario PDF con OCR |
| BA-074 | U | attachment-vision Code no prueba OCR empresarial | documentos/VM | manuscrito/visión con evidencia y aislamiento, A09 |
| BA-075 | U | voz Vapi no equivale a STT archivos; inventario 04 | documentos/VM | STT media y segmentos, consentimiento |
| BA-076 | P | llm_generate/save_artifact; voz V2 dormida | documentos | transcripción autorizada, acuerdos y revisión de tareas |
| BA-077 | P | fillPdf y Files.fill | documentos | formulario externo, mapping y revisión de plantilla |
| BA-078 | U | legal README efectos externos no verificados | legal | proveedor firma, revisión y receipt |
| BA-079 | U | legal README; SOPTriggerEvaluator | legal | fecha y cláusula verificada, alerta |
| BA-080 | P | rag-routes ingest/search/reingest; core11 pendiente | conocimiento nativo | scope, revisión y revocación C3/C10 |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-081 | U | Files.import como soporte; sin ATS demostrado | RRHH sin repo canónico confirmado | vacante, candidatura, base legal |
| BA-082 | U | PDF/llm genéricos | RRHH | extracción permitida, no score sensible |
| BA-083 | P | GoogleClient.listEvents/createEvent, prepare_event | RRHH/agenda | entrevista y candidato autorizado |
| BA-084 | U | agntia-clientes slice onboarding no laboral | RRHH | checklist laboral, tareas y accesos separados |
| BA-085 | U | sin saldo vacaciones demostrado | RRHH | reglas, solape, aprobador |
| BA-086 | U | sin registro jornada laboral demostrado | RRHH | eventos laborales, privacidad y corrección |
| BA-087 | U | A16 agenda empleados; core13 rama | RRHH | restricciones de turnos y publicación |
| BA-088 | U | cron y documentos como soporte | RRHH | documentación y acceso restringido |
| BA-089 | P | preparar-leccion-personalizada, plan-dia-challenge | formación/RRHH | matrícula interna y asignación real, no sólo material |
| BA-090 | U | core02 identidad del producto no offboarding laboral | RRHH/identidad | revocación vinculada a baja, recibo proveedor |

| BA | Estado | Evidencia actual | Dueño candidato | Brecha específica |
|---|---|---|---|---|
| BA-091 | P | read_mail_thread; tareas nativas, V1 delegate_task | tareas nativo | C4/C5 y extracción declarada, sin ejecutar correo |
| BA-092 | P | tareas nativas; core13 assignments aún separado | tareas/organización | rol vigente, disponibilidad, CAS |
| BA-093 | P | actions.ts y WhatsAppOutbound; C5 interfaz | autoridad nativa | A05/A06 genérico, no otro aprobador |
| BA-094 | P | tablero tareas y portfolio; analítica | tareas nativo | cálculo retraso, cobertura y alertas |
| BA-095 | U | integraciones Google/WhatsApp por separado | integraciones nativo | binding por entidad, ownership, cursor y conflictos |
| BA-096 | U | sin compra verificable; legal/finanzas parciales | compras | orden, presupuesto y emisión autorizada |
| BA-097 | D | resumen-negocio/resumen-academia; eventos/analítica | analítica nativa | informe diario y cobertura determinista |
| BA-098 | P | analítica overview, query_business y eventos | analítica nativa | definición KPI por empresa, fuentes/unidades |
| BA-099 | P | Observer y salud; inventario 04 | observabilidad nativa | salud por conexión y alertas autorizadas |
| BA-100 | P | inventario 04 backup/rollback; ruta backup-routes.ts 404 | infra nativa | localizar handler exacto, restore aislado y pruebas sin tocar prod |

## Resumen
9 SOPs relacionados observados; 43 primitivas/circuitos parciales; 48 operaciones de dominio no verificadas. Total 100. 0/100 certificadas por esta campaña. U no significa ausencia definitiva; P/D tampoco disponibilidad en producción. La clasificación refleja la evidencia disponible, no prioridad.
