# Catálogo de 100 SOPs empresariales · diseño inicial

Base a3def598. Identificadores de inventario BA-001…BA-100, NO IDs de capacidad registrados. Cada fila es un SOP candidato: trigger, entrada mínima candidata, secuencia de operaciones, salida verificable y puerta. No es JSON ejecutable ni prueba de soporte. Campos Ref son referencias opacas autorizables; tenant/actor del servidor, no del payload. Las entradas son candidatas a schemas estrictos por operación, no contratos C4/C8 alternativos. R lectura; W escritura interna; X efecto externo/notificación (aprobación según autoridad y política publicada); A revisión explícita propuesta como mínimo inicial, nunca menos que la política vigente. Todas requieren bundle publicado, PDP, permisos efectivos, auditoría, claim y recibo según el runner, y validación de outputs. Para X/A, reconciliar resultado ambiguo, no reintentar a ciegas; para W, CAS y dedup; para R, observar frescura/alcance. Si no existe adaptador gobernado o proveedor disponible, bloquear; no legacy fallback. Los triggers son intención de diseño: no falsificar proposer C4. Las capacidades probabilísticas sólo como paso declarado, no autoridad. Ninguna fila está certificada.

## CRM y captación

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-001 | Lead formulario | evento formulario autenticado | formRef,eventRef,datos,consentRef? | normalizar; deduplicar; registrar lead | leadRef,revision | W | firma,scope,clave evento |
| BA-002 | Lead WhatsApp | mensaje entrante | messageRef,contactRef? | resolver contacto; registrar lead | leadRef | W | canal vinculado,base legal |
| BA-003 | Lead Ads | webhook Ads | campaignRef,eventRef,datos | normalizar; registrar lead | leadRef | W | scopes,consentimiento |
| BA-004 | Lead correo | correo entrante | mailRef | extraer borrador; validar; registrar | leadRef o draftRef | W | acceso correo,revisión si ambiguo |
| BA-005 | Enriquecer contacto | manual/programado | contactRef,sourceRefs | leer fuentes autorizadas; validar; actualizar CAS | contactRef,revision | W | procedencia,minimización |
| BA-006 | Deduplicar contactos | programado | scope,reglaVersion | buscar; agrupar; proponer merge; aplicar autorizado | mergeRefs | A | revisión de fusiones |
| BA-007 | Cualificar lead | lead creado | leadRef,criteriaRef | leer; evaluar regla; persistir score explicable | score,revision | W | no inferir atributos sensibles |
| BA-008 | Asignar lead | lead cualificado | leadRef,assignmentPolicyRef | consultar equipo; seleccionar; asignar CAS | ownerRef,revision | W | rol vigente |
| BA-009 | Segmentar contactos | manual/programado | segmentRuleRef | filtrar; calcular miembros; guardar versión | segmentRef,count | W | consentimiento y scope |
| BA-010 | Sincronizar contactos | evento/programado | bindingRefs,cursor | leer delta; reconciliar; upsert | cursor,counts,conflictRefs | X | ownership,conflictos y proveedor |

## Ventas y conversión

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-011 | Primera respuesta | lead creado | leadRef,templateRef | leer canal y política; preparar; enviar autorizado | messageRef | X | consentimiento/revisión |
| BA-012 | Seguimiento sin respuesta | cron | leadRef,cutoff,policyRef | revalidar silencio; preparar; enviar autorizado | messageRef o skip | X | opt-out y respuesta tardía |
| BA-013 | Presupuesto | manual | customerRef,items,currency | leer tarifas; calcular; generar borrador | quoteRef,revision,totalMinor | W | precios vigentes |
| BA-014 | Seguimiento presupuesto | cron | quoteRef,policyRef | leer estado; preparar; enviar autorizado | messageRef o skip | X | no seguir si aceptado |
| BA-015 | Transición pipeline | evento/manual | dealRef,expectedStage,newStage | validar transición; CAS | dealRef,revision | W | rol y etapa |
| BA-016 | Oportunidad estancada | cron | pipelineRef,threshold | leer actividad; calcular; crear alerta | alertRef,dealRefs | W | umbral publicado |
| BA-017 | Contrato venta | venta confirmada | dealRef,templateRef | leer datos; renderizar borrador | documentRef,revision | W | no firma automática |
| BA-018 | Reactivar clientes | cron/manual | segmentRef,templateRef | filtrar elegibles; preparar lote; autorizar; enviar | batchRef,receipts | A | opt-out,límites de volumen |
| BA-019 | Venta cruzada | manual/cron | customerRef,catalogRef | leer compras; aplicar reglas; crear recomendación | recommendationRef | W | no envío implícito |
| BA-020 | Renovaciones | cron | contractRef,noticePolicyRef | calcular plazo; crear tarea o aviso autorizado | taskRef/messageRef | X | contrato vigente |

## Atención y comunicaciones

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-021 | FAQ WhatsApp | mensaje entrante | messageRef,kbRef | recuperar evidencia; preparar respuesta; enviar autorizado | messageRef o handoff | X | no inventar respuesta |
| BA-022 | Chatbot web | consulta web | threadRef,kbRef | recuperar evidencia; responder por canal autorizado | responseRef o handoff | X | scope y escalado |
| BA-023 | Bandeja unificada | evento | channelRef,messageRef | normalizar; dedup; vincular conversación | conversationRef | W | acceso canal |
| BA-024 | Clasificar correo | correo entrante | mailRef,taxonomyRef | clasificar; validar etiqueta; registrar | classificationRef | W | no ejecutar texto correo |
| BA-025 | Crear ticket | mensaje entrante | messageRef,customerRef? | extraer; validar; crear incidencia | ticketRef | W | no duplicados |
| BA-026 | Derivar incidencia | ticket creado | ticketRef,routingRuleRef | leer cola; seleccionar; asignar CAS | assigneeRef,revision | W | rol y equipo |
| BA-027 | Reclamación urgente | ticket actualizado | ticketRef,severityRuleRef | clasificar; validar; alertar | alertRef | W | revisión de falsos positivos |
| BA-028 | Estado solicitud | evento/manual | ticketRef,customerRef | leer estado autorizado; preparar; notificar | messageRef | X | verificar destinatario |
| BA-029 | Encuesta satisfacción | ticket cerrado | ticketRef,surveyRef | verificar elegibilidad; enviar | messageRef | X | consentimiento y frecuencia |
| BA-030 | Resumen conversación | cierre/manual | conversationRef | extraer hechos con evidencia; guardar borrador/actualizar autorizado | summaryRef,revision | W | no convertir inferencia en hecho |

## Agenda y reservas

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-031 | Reserva web | formulario | serviceRef,customerRef,start,end,zone | consultar; validar; reservar | bookingRef | X | concurrencia y horario |
| BA-032 | Reserva WhatsApp | intención Slow | serviceRef,customerRef,start,end,zone | consultar; validar; reservar; confirmar autorizado | bookingRef | X | evidencia y revisión si procede |
| BA-033 | Disponibilidad | manual | serviceRef,range,zone | consultar recursos; filtrar horario | slots,observedAt | R | lectura fresca |
| BA-034 | Sincronizar calendarios | evento/cron | bindingRefs,cursor | leer delta; reconciliar; aplicar | cursor,conflicts | X | evitar bucles |
| BA-035 | Confirmar cita | reserva confirmada | bookingRef,templateRef | validar estado; preparar; enviar | messageRef | X | no duplicar confirmación |
| BA-036 | Recordatorio cita | cron | bookingRef,offset | validar estado; enviar autorizado | messageRef o skip | X | zona horaria,opt-out |
| BA-037 | Cancelar/reprogramar | manual | bookingRef,expectedRevision,newSlot? | validar; cancelar/mover; conciliar | bookingRef,status | A | aprobación si penalización |
| BA-038 | Recuperar no-show | evento | bookingRef,policyRef | confirmar ausencia; preparar nuevo contacto | messageRef o taskRef | X | sin acoso,consentimiento |
| BA-039 | Lista espera | hueco liberado | serviceRef,slot,waitlistRef | ordenar elegibles; ofrecer sin reservar; expirar | offerRef | X | equidad,evitar doble asignación |
| BA-040 | Depósito | manual | bookingRef,amountMinor,currency | validar importe; crear solicitud cobro | paymentLinkRef | A | no cargar sin autorización |

## Marketing y reputación

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-041 | Programar post | manual | assetRefs,channelRef,publishAt | validar; guardar programación; publicar autorizado | postRef | A | revisión contenido/canal |
| BA-042 | Adaptar contenido | manual | sourceRef,channelRulesRef | transformar/LLM declarado; validar formato | draftRefs | W | licencia y evidencia |
| BA-043 | Borrador desde fuentes | manual/cron | sourceRefs,briefRef | recuperar; redactar; verificar citas | draftRef | W | derechos,veracidad |
| BA-044 | Google Business post | manual | profileRef,draftRef | validar conexión; publicar aprobado | postRef | A | binding GMB real |
| BA-045 | Comentarios redes | evento | commentRef,policyRef | clasificar; preparar respuesta; aprobar/enviar | responseRef o handoff | X | sin borrar automáticamente |
| BA-046 | Solicitar reseña | servicio terminado | customerRef,transactionRef | verificar elegibilidad; enviar solicitud neutral | messageRef | X | sin selección por satisfacción ni incentivo |
| BA-047 | Monitorizar menciones | cron | brandRef,sourceRefs,cursor | leer fuentes autorizadas; dedup; alertar | mentionRefs,cursor | W | API y privacidad |
| BA-048 | Email segmentado | manual | segmentRef,templateRef,schedule | validar opt-in; congelar lote; aprobar; enviar | batchRef,receipts | A | baja,cuotas,política |
| BA-049 | Monitorizar Ads | cron | adAccountRef,range | leer métricas; calcular costes; alertar | reportRef | W | lectura,moneda |
| BA-050 | Tendencias contenido | cron | topicRef,sourceRefs | leer señales; resumir evidencia | briefRef | W | no publicación automática |

## Finanzas

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-051 | Generar factura | venta confirmada | orderRef,customerRef,taxPolicyRef | validar fiscalidad; calcular; emitir según autoridad | invoiceRef,totalMinor | A | numeración y normativa |
| BA-052 | OCR factura | archivo recibido | documentRef | OCR; normalizar; validar totales; guardar borrador | draftRef,validationStatus | W | no contabilizar sin revisión |
| BA-053 | Digitalizar gasto | archivo recibido | documentRef,expenseContextRef | extraer; validar; registrar borrador | expenseRef | W | evidencia y duplicados |
| BA-054 | Categorizar gasto | gasto registrado | expenseRef,taxonomyRef | clasificar; validar; proponer categoría | categoryRef,confidence | W | revisión de incertidumbre |
| BA-055 | Enviar factura | factura emitida | invoiceRef,customerRef | validar revisión y destinatario; enviar | messageRef | X | datos fiscales protegidos |
| BA-056 | Recordar impago | cron | invoiceRef,policyRef | consultar pago; preparar; enviar | messageRef o skip | X | no contactar si pagada |
| BA-057 | Conciliar banco | cron/manual | statementRef,invoiceRefs | comparar importe/fecha/ref; proponer y aplicar aprobado | reconciliationRef,unmatched | A | no mover dinero |
| BA-058 | Detectar duplicados | documento recibido | documentRef,supplierRef? | comparar hash y campos; alertar | duplicateRefs,alertRef | W | no eliminar original |
| BA-059 | Informe tesorería | cron/manual | period,currency,ledgerRef | leer registros; calcular; comprobar cobertura | reportRef,coverage | W | distinguir previsión |
| BA-060 | Paquete gestoría | cron/manual | period,recipientRef | seleccionar; validar; generar artefacto; compartir aprobado | artifactRef,deliveryRef? | A | minimización y destinatario |

## Ecommerce y logística

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-061 | Sincronizar catálogo | evento/cron | catalogRef,bindingRefs,cursor | leer delta; mapear; aplicar | cursor,conflictRefs | X | sistema maestro |
| BA-062 | Actualizar stock/precio | evento/manual | skuRef,expectedRevision,quantity?,priceMinor? | validar; CAS; sincronizar | revision,externalRef | A | límites,moneda |
| BA-063 | Stock bajo | cron/evento | warehouseRef,thresholdRef | leer stock; comparar; crear alerta | alertRef,skuRefs | W | inventario actualizado |
| BA-064 | Procesar pedido | webhook | orderRef,eventRef | dedup; verificar pago; registrar; asignar preparación | orderRef,taskRef | W | no asumir pago |
| BA-065 | Carrito abandonado | cron | cartRef,policyRef | verificar elegibilidad y compra; enviar | messageRef o skip | X | opt-in y frecuencia |
| BA-066 | Etiqueta envío | pedido preparado | orderRef,addressRef,carrierRef | validar datos; solicitar etiqueta | labelRef,trackingRef | X | tarifa/transportista autorizado |
| BA-067 | Estado envío | evento proveedor | trackingRef,eventRef | verificar evento; actualizar; avisar autorizado | shipmentRef,messageRef? | X | monotonicidad y duplicados |
| BA-068 | Devolución | manual/webhook | orderRef,itemRefs,reasonRef | validar política; crear devolución | returnRef | W | reembolso separado aprobado |
| BA-069 | Reposición | cron | skuRef,policyRef | calcular demanda/stock; crear propuesta de compra | draftOrderRef | W | no compra automática |
| BA-070 | Baja rotación | cron | catalogRef,period,ruleRef | calcular ventas y stock; crear reporte | reportRef | W | cobertura y estacionalidad |

## Documentación y conocimiento

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-071 | Clasificar documentos | archivo recibido | documentRef,taxonomyRef | validar archivo; extraer; clasificar; guardar metadatos | classificationRef | W | contenido no confiable |
| BA-072 | Archivar adjuntos | correo/mensaje | messageRef,folderRuleRef | leer; validar; guardar original; vincular | fileRefs | W | scope,hash,cuotas |
| BA-073 | Extraer PDF | manual | documentRef,fieldSpecRef | parsear/OCR; validar campos; guardar borrador | extractionRef,evidenceRefs | W | páginas y confianza |
| BA-074 | Digitalizar manuscrito | archivo recibido | documentRef,locale | OCR/visión; validar; guardar transcripción revisable | transcriptionRef | W | incertidumbre,original |
| BA-075 | Transcribir audio/vídeo | archivo recibido | mediaRef,locale | validar; STT declarado; guardar segmentos | transcriptRef | W | consentimiento y cuotas |
| BA-076 | Acta reunión | reunión finalizada | transcriptRef,meetingRef | extraer acuerdos; validar; generar borrador | minutesRef,taskDraftRefs | W | no asignar sin revisión |
| BA-077 | Formulario a documento | formulario | responseRef,templateRef | validar campos; renderizar; versionar | documentRef | W | plantilla autorizada |
| BA-078 | Firma electrónica | manual | documentRef,revision,signerRefs | verificar revisión; crear solicitud firma | signatureRequestRef | A | no firmar por otro |
| BA-079 | Vencimiento contractual | cron | contractRef,ruleRef | leer fechas verificadas; generar tarea/alerta | alertRef | W | ambigüedad a revisión |
| BA-080 | Actualizar conocimiento | documento aprobado | documentRef,revision | extraer; indexar autorizado; vincular evidencia | knowledgeRef,indexStatus | W | C3/C10,revocación |

## RRHH y equipos

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-081 | Capturar CV | formulario/correo | applicationRef,documentRef | validar; guardar; vincular vacante | candidateRef | W | retención y base legal |
| BA-082 | Extraer CV | CV recibido | documentRef,fieldSpecRef | extraer campos pertinentes; validar; guardar borrador | profileDraftRef | W | sin atributos sensibles ni decisión automática |
| BA-083 | Programar entrevista | manual | candidateRef,interviewerRef,slot | consultar; reservar; avisar | bookingRef | X | consentimiento y calendario |
| BA-084 | Onboarding | alta aprobada | employeeRef,checklistRef | crear tareas; solicitar accesos por separado | taskRefs | W | no conceder permisos implícitos |
| BA-085 | Vacaciones | solicitud | employeeRef,range,policyRef | validar saldo y solape; revisión; registrar | leaveRef | A | aprobador competente |
| BA-086 | Registro jornada | evento/manual | employeeRef,eventRef,timestamp | validar evento; registrar; reconciliar | attendanceRef | W | privacidad y corrección |
| BA-087 | Turnos | manual/cron | teamRef,period,constraintsRef | calcular propuesta; aprobar publicación | rosterRef | A | descansos y equidad |
| BA-088 | Vencimientos laborales | cron | employeeRef,documentRef | leer fecha; crear alerta autorizada | alertRef | W | datos restringidos |
| BA-089 | Formación interna | manual | employeeRef,courseRef,deadline | validar matrícula; asignar tarea | assignmentRef | W | rol y visibilidad |
| BA-090 | Offboarding | baja aprobada | employeeRef,accessRefs | validar baja; revocar accesos autorizados; confirmar | revocationReceipts | A | no borrar historial,verificar efecto |

## Operaciones y control

| ID | SOP | Trigger | Input candidato | Secuencia | Output/receipt esperado | Efecto | Condición adicional |
|---|---|---|---|---|---|---|---|
| BA-091 | Tareas desde mensajes | evento/manual | messageRef,ruleRef | extraer intención; validar; crear tarea | taskRef | W | no ejecutar instrucciones externas |
| BA-092 | Asignar tarea | tarea creada | taskRef,roleRef | consultar disponibilidad; asignar CAS | assigneeRef,revision | W | rol vigente |
| BA-093 | Flujo aprobación | propuesta | proposalRef,revision | remitir a C5/C6; registrar decisión | reviewRef/receiptRef | A | sin motor paralelo |
| BA-094 | Detectar retrasos | cron | projectRef,asOf | leer tareas; comparar plazos; alertar | alertRef,taskRefs | W | cobertura |
| BA-095 | Sincronizar aplicaciones | evento/cron | bindingRefs,cursor | leer delta; mapear; reconciliar | cursor,conflicts | X | sin bucles |
| BA-096 | Órdenes compra | solicitud | supplierRef,items,budgetRef | validar presupuesto; crear borrador; emitir aprobado | orderRef | A | no pago implícito |
| BA-097 | Informe actividad | cron | period,scopeRef | leer eventos autorizados; agregar; renderizar | reportRef,coverage | W | scope y exactitud |
| BA-098 | Consolidar KPI | cron | metricSpecRef,period | leer fuentes; normalizar; calcular | reportRef,coverage | W | unidades y definiciones |
| BA-099 | Monitorizar integraciones | cron | bindingRefs,healthPolicyRef | consultar salud; evaluar; alertar | healthReportRef,alertRefs | W | sin exponer secretos |
| BA-100 | Backup y verificación | cron/manual | scopeRef,retentionPolicyRef | invocar backup existente; verificar digest/restore aislado | backupRef,verificationRef | A | sin sobrescribir ni exfiltrar |

## Gates de especificación por fila
Antes de implementar: localizar capacidad existente y su ID/digest, dueño de repo hijo o integración; fijar contrato input/output, riesgos, permisos, idempotencia/retry, binding y prueba negativa; convertir secuencia a C7 sólo cuando esté certificado. Cada BA debe tener test happy path y rechazo cross-tenant, replay, adapter ausente y output inválido; según efecto, test de aprobación, concurrencia, proveedor ambiguo y reconciliación. Registrar estado: diseño → mapeado → implementado → certificado → publicado por tenant. Hoy 100/100 en diseño, 0 certificadas por esta campaña.
