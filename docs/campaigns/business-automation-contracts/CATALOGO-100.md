# Catálogo de 100 SOPs empresariales · diseño inicial

Base a3def598. Identificadores de inventario BA-001…BA-100, NO IDs de capacidad registrados. Cada fila es un SOP
candidato: trigger, entrada mínima candidata, secuencia de operaciones, salida verificable y puerta. No es JSON
ejecutable ni prueba de soporte. Campos Ref son referencias opacas autorizables; tenant/actor del servidor, no del
payload. Las entradas son candidatas a schemas estrictos por operación, no contratos C4/C8 alternativos. R lectura; W
escritura interna; X efecto externo/notificación (aprobación según autoridad y política publicada); A revisión explícita
propuesta como mínimo inicial, nunca menos que la política vigente. Todas requieren bundle publicado, PDP, permisos
efectivos, auditoría, claim y recibo según el runner, y validación de outputs. Para X/A, reconciliar resultado ambiguo,
no reintentar a ciegas; para W, CAS y dedup; para R, observar frescura/alcance. Si no existe adaptador gobernado o
proveedor disponible, bloquear; no legacy fallback. Los triggers son intención de diseño: no falsificar proposer C4. Las
capacidades probabilísticas sólo como paso declarado, no autoridad. Ninguna fila está certificada.

## CRM y captación

- **BA-001 · Lead formulario**
  - Trigger: evento formulario autenticado
  - Input candidato: formRef,eventRef,datos,consentRef?
  - Secuencia: normalizar; deduplicar; registrar lead
  - Output/receipt esperado: leadRef,revision
  - Efecto: W
  - Condición adicional: firma,scope,clave evento

- **BA-002 · Lead WhatsApp**
  - Trigger: mensaje entrante
  - Input candidato: messageRef,contactRef?
  - Secuencia: resolver contacto; registrar lead
  - Output/receipt esperado: leadRef
  - Efecto: W
  - Condición adicional: canal vinculado,base legal

- **BA-003 · Lead Ads**
  - Trigger: webhook Ads
  - Input candidato: campaignRef,eventRef,datos
  - Secuencia: normalizar; registrar lead
  - Output/receipt esperado: leadRef
  - Efecto: W
  - Condición adicional: scopes,consentimiento

- **BA-004 · Lead correo**
  - Trigger: correo entrante
  - Input candidato: mailRef
  - Secuencia: extraer borrador; validar; registrar
  - Output/receipt esperado: leadRef o draftRef
  - Efecto: W
  - Condición adicional: acceso correo,revisión si ambiguo

- **BA-005 · Enriquecer contacto**
  - Trigger: manual/programado
  - Input candidato: contactRef,sourceRefs
  - Secuencia: leer fuentes autorizadas; validar; actualizar CAS
  - Output/receipt esperado: contactRef,revision
  - Efecto: W
  - Condición adicional: procedencia,minimización

- **BA-006 · Deduplicar contactos**
  - Trigger: programado
  - Input candidato: scope,reglaVersion
  - Secuencia: buscar; agrupar; proponer merge; aplicar autorizado
  - Output/receipt esperado: mergeRefs
  - Efecto: A
  - Condición adicional: revisión de fusiones

- **BA-007 · Cualificar lead**
  - Trigger: lead creado
  - Input candidato: leadRef,criteriaRef
  - Secuencia: leer; evaluar regla; persistir score explicable
  - Output/receipt esperado: score,revision
  - Efecto: W
  - Condición adicional: no inferir atributos sensibles

- **BA-008 · Asignar lead**
  - Trigger: lead cualificado
  - Input candidato: leadRef,assignmentPolicyRef
  - Secuencia: consultar equipo; seleccionar; asignar CAS
  - Output/receipt esperado: ownerRef,revision
  - Efecto: W
  - Condición adicional: rol vigente

- **BA-009 · Segmentar contactos**
  - Trigger: manual/programado
  - Input candidato: segmentRuleRef
  - Secuencia: filtrar; calcular miembros; guardar versión
  - Output/receipt esperado: segmentRef,count
  - Efecto: W
  - Condición adicional: consentimiento y scope

- **BA-010 · Sincronizar contactos**
  - Trigger: evento/programado
  - Input candidato: bindingRefs,cursor
  - Secuencia: leer delta; reconciliar; upsert
  - Output/receipt esperado: cursor,counts,conflictRefs
  - Efecto: X
  - Condición adicional: ownership,conflictos y proveedor


## Ventas y conversión

- **BA-011 · Primera respuesta**
  - Trigger: lead creado
  - Input candidato: leadRef,templateRef
  - Secuencia: leer canal y política; preparar; enviar autorizado
  - Output/receipt esperado: messageRef
  - Efecto: X
  - Condición adicional: consentimiento/revisión

- **BA-012 · Seguimiento sin respuesta**
  - Trigger: cron
  - Input candidato: leadRef,cutoff,policyRef
  - Secuencia: revalidar silencio; preparar; enviar autorizado
  - Output/receipt esperado: messageRef o skip
  - Efecto: X
  - Condición adicional: opt-out y respuesta tardía

- **BA-013 · Presupuesto**
  - Trigger: manual
  - Input candidato: customerRef,items,currency
  - Secuencia: leer tarifas; calcular; generar borrador
  - Output/receipt esperado: quoteRef,revision,totalMinor
  - Efecto: W
  - Condición adicional: precios vigentes

- **BA-014 · Seguimiento presupuesto**
  - Trigger: cron
  - Input candidato: quoteRef,policyRef
  - Secuencia: leer estado; preparar; enviar autorizado
  - Output/receipt esperado: messageRef o skip
  - Efecto: X
  - Condición adicional: no seguir si aceptado

- **BA-015 · Transición pipeline**
  - Trigger: evento/manual
  - Input candidato: dealRef,expectedStage,newStage
  - Secuencia: validar transición; CAS
  - Output/receipt esperado: dealRef,revision
  - Efecto: W
  - Condición adicional: rol y etapa

- **BA-016 · Oportunidad estancada**
  - Trigger: cron
  - Input candidato: pipelineRef,threshold
  - Secuencia: leer actividad; calcular; crear alerta
  - Output/receipt esperado: alertRef,dealRefs
  - Efecto: W
  - Condición adicional: umbral publicado

- **BA-017 · Contrato venta**
  - Trigger: venta confirmada
  - Input candidato: dealRef,templateRef
  - Secuencia: leer datos; renderizar borrador
  - Output/receipt esperado: documentRef,revision
  - Efecto: W
  - Condición adicional: no firma automática

- **BA-018 · Reactivar clientes**
  - Trigger: cron/manual
  - Input candidato: segmentRef,templateRef
  - Secuencia: filtrar elegibles; preparar lote; autorizar; enviar
  - Output/receipt esperado: batchRef,receipts
  - Efecto: A
  - Condición adicional: opt-out,límites de volumen

- **BA-019 · Venta cruzada**
  - Trigger: manual/cron
  - Input candidato: customerRef,catalogRef
  - Secuencia: leer compras; aplicar reglas; crear recomendación
  - Output/receipt esperado: recommendationRef
  - Efecto: W
  - Condición adicional: no envío implícito

- **BA-020 · Renovaciones**
  - Trigger: cron
  - Input candidato: contractRef,noticePolicyRef
  - Secuencia: calcular plazo; crear tarea o aviso autorizado
  - Output/receipt esperado: taskRef/messageRef
  - Efecto: X
  - Condición adicional: contrato vigente


## Atención y comunicaciones

- **BA-021 · FAQ WhatsApp**
  - Trigger: mensaje entrante
  - Input candidato: messageRef,kbRef
  - Secuencia: recuperar evidencia; preparar respuesta; enviar autorizado
  - Output/receipt esperado: messageRef o handoff
  - Efecto: X
  - Condición adicional: no inventar respuesta

- **BA-022 · Chatbot web**
  - Trigger: consulta web
  - Input candidato: threadRef,kbRef
  - Secuencia: recuperar evidencia; responder por canal autorizado
  - Output/receipt esperado: responseRef o handoff
  - Efecto: X
  - Condición adicional: scope y escalado

- **BA-023 · Bandeja unificada**
  - Trigger: evento
  - Input candidato: channelRef,messageRef
  - Secuencia: normalizar; dedup; vincular conversación
  - Output/receipt esperado: conversationRef
  - Efecto: W
  - Condición adicional: acceso canal

- **BA-024 · Clasificar correo**
  - Trigger: correo entrante
  - Input candidato: mailRef,taxonomyRef
  - Secuencia: clasificar; validar etiqueta; registrar
  - Output/receipt esperado: classificationRef
  - Efecto: W
  - Condición adicional: no ejecutar texto correo

- **BA-025 · Crear ticket**
  - Trigger: mensaje entrante
  - Input candidato: messageRef,customerRef?
  - Secuencia: extraer; validar; crear incidencia
  - Output/receipt esperado: ticketRef
  - Efecto: W
  - Condición adicional: no duplicados

- **BA-026 · Derivar incidencia**
  - Trigger: ticket creado
  - Input candidato: ticketRef,routingRuleRef
  - Secuencia: leer cola; seleccionar; asignar CAS
  - Output/receipt esperado: assigneeRef,revision
  - Efecto: W
  - Condición adicional: rol y equipo

- **BA-027 · Reclamación urgente**
  - Trigger: ticket actualizado
  - Input candidato: ticketRef,severityRuleRef
  - Secuencia: clasificar; validar; alertar
  - Output/receipt esperado: alertRef
  - Efecto: W
  - Condición adicional: revisión de falsos positivos

- **BA-028 · Estado solicitud**
  - Trigger: evento/manual
  - Input candidato: ticketRef,customerRef
  - Secuencia: leer estado autorizado; preparar; notificar
  - Output/receipt esperado: messageRef
  - Efecto: X
  - Condición adicional: verificar destinatario

- **BA-029 · Encuesta satisfacción**
  - Trigger: ticket cerrado
  - Input candidato: ticketRef,surveyRef
  - Secuencia: verificar elegibilidad; enviar
  - Output/receipt esperado: messageRef
  - Efecto: X
  - Condición adicional: consentimiento y frecuencia

- **BA-030 · Resumen conversación**
  - Trigger: cierre/manual
  - Input candidato: conversationRef
  - Secuencia: extraer hechos con evidencia; guardar borrador/actualizar autorizado
  - Output/receipt esperado: summaryRef,revision
  - Efecto: W
  - Condición adicional: no convertir inferencia en hecho


## Agenda y reservas

- **BA-031 · Reserva web**
  - Trigger: formulario
  - Input candidato: serviceRef,customerRef,start,end,zone
  - Secuencia: consultar; validar; reservar
  - Output/receipt esperado: bookingRef
  - Efecto: X
  - Condición adicional: concurrencia y horario

- **BA-032 · Reserva WhatsApp**
  - Trigger: intención Slow
  - Input candidato: serviceRef,customerRef,start,end,zone
  - Secuencia: consultar; validar; reservar; confirmar autorizado
  - Output/receipt esperado: bookingRef
  - Efecto: X
  - Condición adicional: evidencia y revisión si procede

- **BA-033 · Disponibilidad**
  - Trigger: manual
  - Input candidato: serviceRef,range,zone
  - Secuencia: consultar recursos; filtrar horario
  - Output/receipt esperado: slots,observedAt
  - Efecto: R
  - Condición adicional: lectura fresca

- **BA-034 · Sincronizar calendarios**
  - Trigger: evento/cron
  - Input candidato: bindingRefs,cursor
  - Secuencia: leer delta; reconciliar; aplicar
  - Output/receipt esperado: cursor,conflicts
  - Efecto: X
  - Condición adicional: evitar bucles

- **BA-035 · Confirmar cita**
  - Trigger: reserva confirmada
  - Input candidato: bookingRef,templateRef
  - Secuencia: validar estado; preparar; enviar
  - Output/receipt esperado: messageRef
  - Efecto: X
  - Condición adicional: no duplicar confirmación

- **BA-036 · Recordatorio cita**
  - Trigger: cron
  - Input candidato: bookingRef,offset
  - Secuencia: validar estado; enviar autorizado
  - Output/receipt esperado: messageRef o skip
  - Efecto: X
  - Condición adicional: zona horaria,opt-out

- **BA-037 · Cancelar/reprogramar**
  - Trigger: manual
  - Input candidato: bookingRef,expectedRevision,newSlot?
  - Secuencia: validar; cancelar/mover; conciliar
  - Output/receipt esperado: bookingRef,status
  - Efecto: A
  - Condición adicional: aprobación si penalización

- **BA-038 · Recuperar no-show**
  - Trigger: evento
  - Input candidato: bookingRef,policyRef
  - Secuencia: confirmar ausencia; preparar nuevo contacto
  - Output/receipt esperado: messageRef o taskRef
  - Efecto: X
  - Condición adicional: sin acoso,consentimiento

- **BA-039 · Lista espera**
  - Trigger: hueco liberado
  - Input candidato: serviceRef,slot,waitlistRef
  - Secuencia: ordenar elegibles; ofrecer sin reservar; expirar
  - Output/receipt esperado: offerRef
  - Efecto: X
  - Condición adicional: equidad,evitar doble asignación

- **BA-040 · Depósito**
  - Trigger: manual
  - Input candidato: bookingRef,amountMinor,currency
  - Secuencia: validar importe; crear solicitud cobro
  - Output/receipt esperado: paymentLinkRef
  - Efecto: A
  - Condición adicional: no cargar sin autorización


## Marketing y reputación

- **BA-041 · Programar post**
  - Trigger: manual
  - Input candidato: assetRefs,channelRef,publishAt
  - Secuencia: validar; guardar programación; publicar autorizado
  - Output/receipt esperado: postRef
  - Efecto: A
  - Condición adicional: revisión contenido/canal

- **BA-042 · Adaptar contenido**
  - Trigger: manual
  - Input candidato: sourceRef,channelRulesRef
  - Secuencia: transformar/LLM declarado; validar formato
  - Output/receipt esperado: draftRefs
  - Efecto: W
  - Condición adicional: licencia y evidencia

- **BA-043 · Borrador desde fuentes**
  - Trigger: manual/cron
  - Input candidato: sourceRefs,briefRef
  - Secuencia: recuperar; redactar; verificar citas
  - Output/receipt esperado: draftRef
  - Efecto: W
  - Condición adicional: derechos,veracidad

- **BA-044 · Google Business post**
  - Trigger: manual
  - Input candidato: profileRef,draftRef
  - Secuencia: validar conexión; publicar aprobado
  - Output/receipt esperado: postRef
  - Efecto: A
  - Condición adicional: binding GMB real

- **BA-045 · Comentarios redes**
  - Trigger: evento
  - Input candidato: commentRef,policyRef
  - Secuencia: clasificar; preparar respuesta; aprobar/enviar
  - Output/receipt esperado: responseRef o handoff
  - Efecto: X
  - Condición adicional: sin borrar automáticamente

- **BA-046 · Solicitar reseña**
  - Trigger: servicio terminado
  - Input candidato: customerRef,transactionRef
  - Secuencia: verificar elegibilidad; enviar solicitud neutral
  - Output/receipt esperado: messageRef
  - Efecto: X
  - Condición adicional: sin selección por satisfacción ni incentivo

- **BA-047 · Monitorizar menciones**
  - Trigger: cron
  - Input candidato: brandRef,sourceRefs,cursor
  - Secuencia: leer fuentes autorizadas; dedup; alertar
  - Output/receipt esperado: mentionRefs,cursor
  - Efecto: W
  - Condición adicional: API y privacidad

- **BA-048 · Email segmentado**
  - Trigger: manual
  - Input candidato: segmentRef,templateRef,schedule
  - Secuencia: validar opt-in; congelar lote; aprobar; enviar
  - Output/receipt esperado: batchRef,receipts
  - Efecto: A
  - Condición adicional: baja,cuotas,política

- **BA-049 · Monitorizar Ads**
  - Trigger: cron
  - Input candidato: adAccountRef,range
  - Secuencia: leer métricas; calcular costes; alertar
  - Output/receipt esperado: reportRef
  - Efecto: W
  - Condición adicional: lectura,moneda

- **BA-050 · Tendencias contenido**
  - Trigger: cron
  - Input candidato: topicRef,sourceRefs
  - Secuencia: leer señales; resumir evidencia
  - Output/receipt esperado: briefRef
  - Efecto: W
  - Condición adicional: no publicación automática


## Finanzas

- **BA-051 · Generar factura**
  - Trigger: venta confirmada
  - Input candidato: orderRef,customerRef,taxPolicyRef
  - Secuencia: validar fiscalidad; calcular; emitir según autoridad
  - Output/receipt esperado: invoiceRef,totalMinor
  - Efecto: A
  - Condición adicional: numeración y normativa

- **BA-052 · OCR factura**
  - Trigger: archivo recibido
  - Input candidato: documentRef
  - Secuencia: OCR; normalizar; validar totales; guardar borrador
  - Output/receipt esperado: draftRef,validationStatus
  - Efecto: W
  - Condición adicional: no contabilizar sin revisión

- **BA-053 · Digitalizar gasto**
  - Trigger: archivo recibido
  - Input candidato: documentRef,expenseContextRef
  - Secuencia: extraer; validar; registrar borrador
  - Output/receipt esperado: expenseRef
  - Efecto: W
  - Condición adicional: evidencia y duplicados

- **BA-054 · Categorizar gasto**
  - Trigger: gasto registrado
  - Input candidato: expenseRef,taxonomyRef
  - Secuencia: clasificar; validar; proponer categoría
  - Output/receipt esperado: categoryRef,confidence
  - Efecto: W
  - Condición adicional: revisión de incertidumbre

- **BA-055 · Enviar factura**
  - Trigger: factura emitida
  - Input candidato: invoiceRef,customerRef
  - Secuencia: validar revisión y destinatario; enviar
  - Output/receipt esperado: messageRef
  - Efecto: X
  - Condición adicional: datos fiscales protegidos

- **BA-056 · Recordar impago**
  - Trigger: cron
  - Input candidato: invoiceRef,policyRef
  - Secuencia: consultar pago; preparar; enviar
  - Output/receipt esperado: messageRef o skip
  - Efecto: X
  - Condición adicional: no contactar si pagada

- **BA-057 · Conciliar banco**
  - Trigger: cron/manual
  - Input candidato: statementRef,invoiceRefs
  - Secuencia: comparar importe/fecha/ref; proponer y aplicar aprobado
  - Output/receipt esperado: reconciliationRef,unmatched
  - Efecto: A
  - Condición adicional: no mover dinero

- **BA-058 · Detectar duplicados**
  - Trigger: documento recibido
  - Input candidato: documentRef,supplierRef?
  - Secuencia: comparar hash y campos; alertar
  - Output/receipt esperado: duplicateRefs,alertRef
  - Efecto: W
  - Condición adicional: no eliminar original

- **BA-059 · Informe tesorería**
  - Trigger: cron/manual
  - Input candidato: period,currency,ledgerRef
  - Secuencia: leer registros; calcular; comprobar cobertura
  - Output/receipt esperado: reportRef,coverage
  - Efecto: W
  - Condición adicional: distinguir previsión

- **BA-060 · Paquete gestoría**
  - Trigger: cron/manual
  - Input candidato: period,recipientRef
  - Secuencia: seleccionar; validar; generar artefacto; compartir aprobado
  - Output/receipt esperado: artifactRef,deliveryRef?
  - Efecto: A
  - Condición adicional: minimización y destinatario


## Ecommerce y logística

- **BA-061 · Sincronizar catálogo**
  - Trigger: evento/cron
  - Input candidato: catalogRef,bindingRefs,cursor
  - Secuencia: leer delta; mapear; aplicar
  - Output/receipt esperado: cursor,conflictRefs
  - Efecto: X
  - Condición adicional: sistema maestro

- **BA-062 · Actualizar stock/precio**
  - Trigger: evento/manual
  - Input candidato: skuRef,expectedRevision,quantity?,priceMinor?
  - Secuencia: validar; CAS; sincronizar
  - Output/receipt esperado: revision,externalRef
  - Efecto: A
  - Condición adicional: límites,moneda

- **BA-063 · Stock bajo**
  - Trigger: cron/evento
  - Input candidato: warehouseRef,thresholdRef
  - Secuencia: leer stock; comparar; crear alerta
  - Output/receipt esperado: alertRef,skuRefs
  - Efecto: W
  - Condición adicional: inventario actualizado

- **BA-064 · Procesar pedido**
  - Trigger: webhook
  - Input candidato: orderRef,eventRef
  - Secuencia: dedup; verificar pago; registrar; asignar preparación
  - Output/receipt esperado: orderRef,taskRef
  - Efecto: W
  - Condición adicional: no asumir pago

- **BA-065 · Carrito abandonado**
  - Trigger: cron
  - Input candidato: cartRef,policyRef
  - Secuencia: verificar elegibilidad y compra; enviar
  - Output/receipt esperado: messageRef o skip
  - Efecto: X
  - Condición adicional: opt-in y frecuencia

- **BA-066 · Etiqueta envío**
  - Trigger: pedido preparado
  - Input candidato: orderRef,addressRef,carrierRef
  - Secuencia: validar datos; solicitar etiqueta
  - Output/receipt esperado: labelRef,trackingRef
  - Efecto: X
  - Condición adicional: tarifa/transportista autorizado

- **BA-067 · Estado envío**
  - Trigger: evento proveedor
  - Input candidato: trackingRef,eventRef
  - Secuencia: verificar evento; actualizar; avisar autorizado
  - Output/receipt esperado: shipmentRef,messageRef?
  - Efecto: X
  - Condición adicional: monotonicidad y duplicados

- **BA-068 · Devolución**
  - Trigger: manual/webhook
  - Input candidato: orderRef,itemRefs,reasonRef
  - Secuencia: validar política; crear devolución
  - Output/receipt esperado: returnRef
  - Efecto: W
  - Condición adicional: reembolso separado aprobado

- **BA-069 · Reposición**
  - Trigger: cron
  - Input candidato: skuRef,policyRef
  - Secuencia: calcular demanda/stock; crear propuesta de compra
  - Output/receipt esperado: draftOrderRef
  - Efecto: W
  - Condición adicional: no compra automática

- **BA-070 · Baja rotación**
  - Trigger: cron
  - Input candidato: catalogRef,period,ruleRef
  - Secuencia: calcular ventas y stock; crear reporte
  - Output/receipt esperado: reportRef
  - Efecto: W
  - Condición adicional: cobertura y estacionalidad


## Documentación y conocimiento

- **BA-071 · Clasificar documentos**
  - Trigger: archivo recibido
  - Input candidato: documentRef,taxonomyRef
  - Secuencia: validar archivo; extraer; clasificar; guardar metadatos
  - Output/receipt esperado: classificationRef
  - Efecto: W
  - Condición adicional: contenido no confiable

- **BA-072 · Archivar adjuntos**
  - Trigger: correo/mensaje
  - Input candidato: messageRef,folderRuleRef
  - Secuencia: leer; validar; guardar original; vincular
  - Output/receipt esperado: fileRefs
  - Efecto: W
  - Condición adicional: scope,hash,cuotas

- **BA-073 · Extraer PDF**
  - Trigger: manual
  - Input candidato: documentRef,fieldSpecRef
  - Secuencia: parsear/OCR; validar campos; guardar borrador
  - Output/receipt esperado: extractionRef,evidenceRefs
  - Efecto: W
  - Condición adicional: páginas y confianza

- **BA-074 · Digitalizar manuscrito**
  - Trigger: archivo recibido
  - Input candidato: documentRef,locale
  - Secuencia: OCR/visión; validar; guardar transcripción revisable
  - Output/receipt esperado: transcriptionRef
  - Efecto: W
  - Condición adicional: incertidumbre,original

- **BA-075 · Transcribir audio/vídeo**
  - Trigger: archivo recibido
  - Input candidato: mediaRef,locale
  - Secuencia: validar; STT declarado; guardar segmentos
  - Output/receipt esperado: transcriptRef
  - Efecto: W
  - Condición adicional: consentimiento y cuotas

- **BA-076 · Acta reunión**
  - Trigger: reunión finalizada
  - Input candidato: transcriptRef,meetingRef
  - Secuencia: extraer acuerdos; validar; generar borrador
  - Output/receipt esperado: minutesRef,taskDraftRefs
  - Efecto: W
  - Condición adicional: no asignar sin revisión

- **BA-077 · Formulario a documento**
  - Trigger: formulario
  - Input candidato: responseRef,templateRef
  - Secuencia: validar campos; renderizar; versionar
  - Output/receipt esperado: documentRef
  - Efecto: W
  - Condición adicional: plantilla autorizada

- **BA-078 · Firma electrónica**
  - Trigger: manual
  - Input candidato: documentRef,revision,signerRefs
  - Secuencia: verificar revisión; crear solicitud firma
  - Output/receipt esperado: signatureRequestRef
  - Efecto: A
  - Condición adicional: no firmar por otro

- **BA-079 · Vencimiento contractual**
  - Trigger: cron
  - Input candidato: contractRef,ruleRef
  - Secuencia: leer fechas verificadas; generar tarea/alerta
  - Output/receipt esperado: alertRef
  - Efecto: W
  - Condición adicional: ambigüedad a revisión

- **BA-080 · Actualizar conocimiento**
  - Trigger: documento aprobado
  - Input candidato: documentRef,revision
  - Secuencia: extraer; indexar autorizado; vincular evidencia
  - Output/receipt esperado: knowledgeRef,indexStatus
  - Efecto: W
  - Condición adicional: C3/C10,revocación


## RRHH y equipos

- **BA-081 · Capturar CV**
  - Trigger: formulario/correo
  - Input candidato: applicationRef,documentRef
  - Secuencia: validar; guardar; vincular vacante
  - Output/receipt esperado: candidateRef
  - Efecto: W
  - Condición adicional: retención y base legal

- **BA-082 · Extraer CV**
  - Trigger: CV recibido
  - Input candidato: documentRef,fieldSpecRef
  - Secuencia: extraer campos pertinentes; validar; guardar borrador
  - Output/receipt esperado: profileDraftRef
  - Efecto: W
  - Condición adicional: sin atributos sensibles ni decisión automática

- **BA-083 · Programar entrevista**
  - Trigger: manual
  - Input candidato: candidateRef,interviewerRef,slot
  - Secuencia: consultar; reservar; avisar
  - Output/receipt esperado: bookingRef
  - Efecto: X
  - Condición adicional: consentimiento y calendario

- **BA-084 · Onboarding**
  - Trigger: alta aprobada
  - Input candidato: employeeRef,checklistRef
  - Secuencia: crear tareas; solicitar accesos por separado
  - Output/receipt esperado: taskRefs
  - Efecto: W
  - Condición adicional: no conceder permisos implícitos

- **BA-085 · Vacaciones**
  - Trigger: solicitud
  - Input candidato: employeeRef,range,policyRef
  - Secuencia: validar saldo y solape; revisión; registrar
  - Output/receipt esperado: leaveRef
  - Efecto: A
  - Condición adicional: aprobador competente

- **BA-086 · Registro jornada**
  - Trigger: evento/manual
  - Input candidato: employeeRef,eventRef,timestamp
  - Secuencia: validar evento; registrar; reconciliar
  - Output/receipt esperado: attendanceRef
  - Efecto: W
  - Condición adicional: privacidad y corrección

- **BA-087 · Turnos**
  - Trigger: manual/cron
  - Input candidato: teamRef,period,constraintsRef
  - Secuencia: calcular propuesta; aprobar publicación
  - Output/receipt esperado: rosterRef
  - Efecto: A
  - Condición adicional: descansos y equidad

- **BA-088 · Vencimientos laborales**
  - Trigger: cron
  - Input candidato: employeeRef,documentRef
  - Secuencia: leer fecha; crear alerta autorizada
  - Output/receipt esperado: alertRef
  - Efecto: W
  - Condición adicional: datos restringidos

- **BA-089 · Formación interna**
  - Trigger: manual
  - Input candidato: employeeRef,courseRef,deadline
  - Secuencia: validar matrícula; asignar tarea
  - Output/receipt esperado: assignmentRef
  - Efecto: W
  - Condición adicional: rol y visibilidad

- **BA-090 · Offboarding**
  - Trigger: baja aprobada
  - Input candidato: employeeRef,accessRefs
  - Secuencia: validar baja; revocar accesos autorizados; confirmar
  - Output/receipt esperado: revocationReceipts
  - Efecto: A
  - Condición adicional: no borrar historial,verificar efecto


## Operaciones y control

- **BA-091 · Tareas desde mensajes**
  - Trigger: evento/manual
  - Input candidato: messageRef,ruleRef
  - Secuencia: extraer intención; validar; crear tarea
  - Output/receipt esperado: taskRef
  - Efecto: W
  - Condición adicional: no ejecutar instrucciones externas

- **BA-092 · Asignar tarea**
  - Trigger: tarea creada
  - Input candidato: taskRef,roleRef
  - Secuencia: consultar disponibilidad; asignar CAS
  - Output/receipt esperado: assigneeRef,revision
  - Efecto: W
  - Condición adicional: rol vigente

- **BA-093 · Flujo aprobación**
  - Trigger: propuesta
  - Input candidato: proposalRef,revision
  - Secuencia: remitir a C5/C6; registrar decisión
  - Output/receipt esperado: reviewRef/receiptRef
  - Efecto: A
  - Condición adicional: sin motor paralelo

- **BA-094 · Detectar retrasos**
  - Trigger: cron
  - Input candidato: projectRef,asOf
  - Secuencia: leer tareas; comparar plazos; alertar
  - Output/receipt esperado: alertRef,taskRefs
  - Efecto: W
  - Condición adicional: cobertura

- **BA-095 · Sincronizar aplicaciones**
  - Trigger: evento/cron
  - Input candidato: bindingRefs,cursor
  - Secuencia: leer delta; mapear; reconciliar
  - Output/receipt esperado: cursor,conflicts
  - Efecto: X
  - Condición adicional: sin bucles

- **BA-096 · Órdenes compra**
  - Trigger: solicitud
  - Input candidato: supplierRef,items,budgetRef
  - Secuencia: validar presupuesto; crear borrador; emitir aprobado
  - Output/receipt esperado: orderRef
  - Efecto: A
  - Condición adicional: no pago implícito

- **BA-097 · Informe actividad**
  - Trigger: cron
  - Input candidato: period,scopeRef
  - Secuencia: leer eventos autorizados; agregar; renderizar
  - Output/receipt esperado: reportRef,coverage
  - Efecto: W
  - Condición adicional: scope y exactitud

- **BA-098 · Consolidar KPI**
  - Trigger: cron
  - Input candidato: metricSpecRef,period
  - Secuencia: leer fuentes; normalizar; calcular
  - Output/receipt esperado: reportRef,coverage
  - Efecto: W
  - Condición adicional: unidades y definiciones

- **BA-099 · Monitorizar integraciones**
  - Trigger: cron
  - Input candidato: bindingRefs,healthPolicyRef
  - Secuencia: consultar salud; evaluar; alertar
  - Output/receipt esperado: healthReportRef,alertRefs
  - Efecto: W
  - Condición adicional: sin exponer secretos

- **BA-100 · Backup y verificación**
  - Trigger: cron/manual
  - Input candidato: scopeRef,retentionPolicyRef
  - Secuencia: invocar backup existente; verificar digest/restore aislado
  - Output/receipt esperado: backupRef,verificationRef
  - Efecto: A
  - Condición adicional: sin sobrescribir ni exfiltrar


## Gates de especificación por fila
Antes de implementar: localizar capacidad existente y su ID/digest, dueño de repo hijo o integración; fijar contrato
input/output, riesgos, permisos, idempotencia/retry, binding y prueba negativa; convertir secuencia a C7 sólo cuando
esté certificado. Cada BA debe tener test happy path y rechazo cross-tenant, replay, adapter ausente y output inválido;
según efecto, test de aprobación, concurrencia, proveedor ambiguo y reconciliación. Registrar estado: diseño → mapeado →
implementado → certificado → publicado por tenant. Hoy 100/100 en diseño, 0 certificadas por esta campaña.
