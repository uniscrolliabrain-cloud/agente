# MT03 — Vinculación de selección con Slow

## Hallazgo del código vivo
- slow.ts ya admite operationDraftSchema, catálogo de capacidades, evidencia autorizada y readOperationDrafts. app.ts ya entrega los borradores a proposeFromSlow. No duplicar cola ni productor.
- HumanTurnJournal.readCompletedResponse verifica respuesta, recibo, digest, actor, hilo y revocación. recentCompleted usa receipt.id como identificador de asistente.
- useChat.ts genera actualmente finalAssistant.id con uid() local. No existe una correspondencia demostrada entre ese identificador de presentación y el recibo cognitivo. El texto coincidente no constituye prueba de identidad. No convertir una revisión de presentación en evidencia cognitiva auténtica.

## Contrato de integración pendiente
1. (Pendiente: el evento que la transportaba se retiró en b8810f409.) Retener en el mensaje de presentación una referencia verificable al recibo del turno (threadId, runId, inputEventId, receiptId), emitida por el servidor, no inventada por el navegador. Verificarla mediante HumanTurnJournal y migrar sólo cuando exista prueba.
2. El usuario selecciona rango UTF-16 y formula instrucción. Resolver en servidor la revisión vigente de ese mensaje, confirmar acceso, origen y digest; ligar selección e instrucción al turno humano admitido.
3. Servir a Slow esa evidencia por su ContextServingFacade y el catálogo autorizado de la empresa. Usar buildResponseEditDraft para validar exactamente selección, snapshot y destino. No incorporar un campo de autoridad controlado por el modelo.
4. Persistir la propuesta validada mediante el circuito de slow.ts existente; readOperationDrafts/proposeFromSlow mantienen el binding de evidencias. No modificar después el borrador persistido porque matchesSlowDraft exige identidad exacta.
5. Revisar y aprobar por la puerta existente; CapabilityRunner ejecuta response_edit. Confirmar recibo y recargar GET /response-revisions en el editor. No interpretar texto de Fast como confirmación.

## Bloqueo explícito
La capacidad registrada no está publicada ni tiene grant en un tenant. No hay emisión de selección real ni enlace probado entre mensaje local y recibo cognitivo. No habilitar un botón de IA que prometa ejecución hasta cerrar ambos puntos. No cambiar main, política general ni esquemas de cognición sin comprobar consumidores.
