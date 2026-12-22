# Auditoría técnica de chat, runtime y transversal

**Fecha:** 2026-12-22  
**Repositorio:** uniscrolliabrain-cloud/agente  
**Rama:** audit/chat-issues-2026-12-22  
**Base:** main  
**Estado:** diagnóstico estático inicial; no se han aplicado correcciones.

## 1. Alcance y método

Se consolidan los hallazgos de la revisión de documentación/manuales, commits relacionados con chat de las últimas dos semanas (8–22 dic 2026) y lectura estática de código en main.

Áreas revisadas:
- Chat editable y persistencia de revisiones.
- Runtime transversal v3: transferencia a personas, encargos y autoridad.
- Continuidad conversacional y UX de chat.
- Contexto cognitivo/memoria profesional.
- Buscador de conversaciones y documentación operativa.

**Limitación importante:** esta revisión no ejecutó typecheck, build, tests unitarios, integración ni E2E. Por tanto, los problemas de código se clasifican por evidencia estática y requieren reproducción/pruebas antes de declararlos confirmados en ejecución. No se modificó código de producto.

## 2. Hallazgos priorizados

### AUD-001 — Validación incompleta de la decisión de autoridad en toHuman()

- **Prioridad:** P1 potencial — integridad del control de autorización.
- **Archivo:** apps/server/src/engine/transversal/orchestrator/index.ts
- **Evidencia estática:** toHuman() construye una propuesta, llama a ports.authority.decide(identity, proposal) y comprueba decision.status === "allowed" antes de continuar con disponibilidad/envío. No comprueba que decision.proposalId coincida con proposal.proposalId de la solicitud actual. En la ruta de transferencia existe una comprobación equivalente de identidad de propuesta.
- **Impacto posible:** una decisión permitida asociada a otra propuesta podría ser aceptada si el puerto de autoridad devuelve una respuesta inconsistente o cruzada.
- **Estado:** riesgo de consistencia/defensa en profundidad; no se ha demostrado una explotación ni un escenario concurrente reproducible.
- **Corrección propuesta:** exigir coincidencia exacta del identificador y fallar cerrado antes de consultar disponibilidad o emitir cualquier mensaje. Añadir test para decisión allowed con proposalId distinto, ausente y correcto.
- **Referencia:** https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/transversal/orchestrator/index.ts

### AUD-002 — Límite de 2.000 caracteres no validado en la entrada de encargos

- **Prioridad:** P2 — validación/experiencia de error.
- **Archivo:** apps/server/src/engine/transversal/orchestrator/index.ts
- **Evidencia estática:** toErrand(target, instruction) comprueba que la instrucción no esté vacía tras trim(), pero el mensaje de rechazo afirma que también se rechaza si supera 2.000 caracteres. El esquema de dominio aplica shortText(2000), por lo que un texto largo puede acabar rechazado más abajo durante el parseo Zod, en lugar de recibir el error controlado previsto. La rama human_contact puede construir bodyAfter con contenido extenso.
- **Impacto posible:** errores menos claros y rechazo tardío de encargos largos.
- **Estado:** discrepancia entre validación/mensaje y validación efectiva; no se ha ejecutado reproducción.
- **Corrección propuesta:** validar longitud en el límite de entrada, devolver error tipado y cubrir 1.999, 2.000 y 2.001 caracteres.
- **Referencia:** https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/transversal/orchestrator/index.ts

### AUD-003 — Riesgo de pérdida del borrador al cambiar de hilo o navegar

- **Prioridad:** P1 funcional — continuidad de edición.
- **Área:** chat editable.
- **Evidencia documental:** el HANDOFF de chat editable describe implementación de edición manual conectada, pero señala que el borrador puede perderse al cambiar de hilo/navegar. La documentación no acredita una persistencia durable del borrador que cubra esos cambios de contexto.
- **Impacto:** pérdida de trabajo del usuario durante una edición.
- **Estado:** incidencia documentada; pendiente de verificar el comportamiento actual de la rama y reproducirlo en navegador.
- **Corrección propuesta:** persistencia explícita del borrador por conversación/mensaje, restauración al volver al hilo y pruebas E2E de navegación, recarga y cambio rápido de conversación.
- **Documentación:** https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/2026-12-16/chat-editable/HANDOFF.md

### AUD-004 — Edición agéntica response_edit incompleta

- **Prioridad:** P1 de alcance/capacidad — no anunciar como funcionalidad operativa.
- **Área:** chat editable / herramientas del runtime.
- **Evidencia documental:** faltan piezas para cerrar el flujo: binding de evidencias, verificador/validador, admisión en Slow y ejecutor registrado en tool-executors.ts. El documento reporta rechazo de propuestas sin evidencia.
- **Impacto:** la edición manual y la edición propuesta por agentes no tienen el mismo nivel de implementación; una propuesta del agente no dispone todavía del recorrido completo de admisión, verificación y ejecución.
- **Estado:** gap de implementación descrito en la documentación; pendiente de contrastar cada pieza contra el HEAD actual y tests.
- **Corrección propuesta:** definir contrato de evidencia, verificación, política de admisión, registro del ejecutor y tests de rechazo/aceptación end-to-end.
- **Documentación:** https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/2026-12-16/chat-editable/CONVERGENCIA.md

### AUD-005 — Certificación técnica y E2E no acreditados en los handoffs revisados

- **Prioridad:** P1 de release/operación — incertidumbre de calidad.
- **Área:** chat editable y transversal v3.
- **Evidencia documental:** el HANDOFF revisado declara que typecheck, pruebas, build y E2E no se habían ejecutado en ese estado. La documentación de transversal v3 describe cableado parcial y certificación E2E pendiente.
- **Impacto:** no se puede inferir que el sistema integrado funcione en condiciones reales a partir de que existan commits o cableado.
- **Estado:** gap de evidencia, no prueba de que los tests actuales fallen. La situación puede haber cambiado después del documento.
- **Corrección propuesta:** ejecutar y registrar typecheck, build, unit/integration y E2E sobre el HEAD actual de la rama candidata; adjuntar logs y SHA probado.
- **Documentación:**  
  - https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/2026-12-16/chat-editable/HANDOFF.md  
  - https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/2026-12-16/transversal-v3/DIAGNOSTICO.md

### AUD-006 — Documentación desfasada respecto al recibo de edición manual

- **Prioridad:** P2 — coherencia documental.
- **Área:** chat editable.
- **Evidencia:** el HANDOFF describe response_receipt_v1 como evento emitido, mientras que el commit b8810f4 retiró posteriormente el evento recibo de la edición manual.
- **Impacto:** los siguientes agentes/desarrolladores pueden implementar o verificar contra un contrato que ya no representa el comportamiento del código.
- **Estado:** discrepancia entre documento y secuencia de commits; revisar el HEAD antes de actualizar la guía.
- **Corrección propuesta:** actualizar HANDOFF/CONVERGENCIA con el contrato final y añadir prueba de contrato/eventos.
- **Referencias:**  
  - https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/operaciones/2026-12-16/chat-editable/HANDOFF.md  
  - Commit: https://github.com/uniscrolliabrain-cloud/agente/commit/b8810f4

## 3. Inventario de documentación revisada

### Chat editable
- docs/operaciones/2026-12-16/chat-editable/HANDOFF.md
- docs/operaciones/2026-12-16/chat-editable/CONVERGENCIA.md
- docs/operaciones/2026-12-16/chat-editable/README.md
- docs/operaciones/2026-12-16/chat-editable/MT03-SLOW-BINDING.md

### Transversal v3
- docs/operaciones/2026-12-16/transversal-v3/README.md
- docs/operaciones/2026-12-16/transversal-v3/CABLEADO.md
- docs/operaciones/2026-12-16/transversal-v3/DIAGNOSTICO.md
- docs/operaciones/2026-12-16/transversal-v3/MACROTURNOS.md
- docs/operaciones/2026-12-16/transversal-v3/PROMPT-MAESTRA.md

### Manual del buscador
- docs/manual/BUSCADOR.md

## 4. Commits relevantes identificados (8–22 dic 2026)

### Edición y persistencia del chat
- aae49d8 — persistencia/API de revisiones.
- 2292422 — editor integrado en ChatPanelUX.
- 4684fbf — integración con MessageListUX.
- 945b653 — recibo canónico.
- b8810f4 — retirada posterior del evento recibo en edición manual.
- 7f53b6e — reparación de funcionalidades de chat.
- 4870143 — cierre de stream/límites de guardado.

### Transversal v3
- 19c29b8 — puertos/runtime/worker/bus.
- dc89765 — chat web/notificaciones/RLS.
- 919103f — integración con el chat existente de LAIA.
- 075706c — identidad predeterminada del interlocutor.

### Cognición y memoria profesional
- d6c3cf0, b27be91 — historia profesional validada, documentos empresariales, fragmentos preparados y memoria profesional atribuida/revocable, con contexto compartido entre Fast, Slow, Atención y encargos.
- 4f84965 — optimización de checks de vigencia profesional.
- abf6a75 — preparación de conocimiento profesional.
- fd021c1 — ámbito profesional en el turno.
- a992279 — vinculación de conocimiento profesional confiable.

### UX y flujo de conversación
- 2138810 — delegación de agente de código desde chat.
- 1a9f740 — reconciliación chat/CodeWork/Fast.
- 42ebe53 — catálogo SOPs/selectores.
- 7d0f5d1 — persistencia de conversaciones por empresa.
- fc46faa — protección del interlocutor durante el turno.
- 4e5bb9d — recuperación de historial anterior.
- 2e16864 — errores de dictado/limpieza de reconocimiento.
- d52daa0 — escritura palabra a palabra con formato.
- 8243716 — desplazamiento de lectura a ritmo humano.
- 82c01d4 — envío primer toque/teclado inteligente.
- b46787f — flujo de palabras compartido entre chat y panel LAIA.
- a4ddbd6 — chat móvil fullscreen.
- 4efeb02 — menú y ajustes flotantes.

### Buscador de conversaciones
- bb924755 — documentación/implementación del buscador.
- 1f9df354 — incorporación de fichas de mediateca.
- El manual describe PostgreSQL read-only, BM25F, normalización española, agrupación de duplicados y procedencia. Declara una evaluación de 20 preguntas sobre 8.590 documentos: 16/20 en primer resultado y 20/20 en top-3. La indexación depende de crawler/actualización periódica; sin índice el endpoint no devuelve resultados.
- Manual: https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/manual/BUSCADOR.md

## 5. Arquitectura y riesgos de integración observados

- Transversal v3 describe 12 agentes (AG01–AG12), con cuatro macroturnos por agente; no debe confundirse con el alcance de ocho agentes de otra campaña.
- Hay feature flags TRANSVERSAL_V3 y TRANSVERSAL_V3_TENANTS; la existencia de flags y cableado no equivale a certificación de flujo completo.
- El diseño cubre transferencia entre profesionales/personas, continuidad de hilo, encargos y entrega/avisos.
- Los commits de cognición incorporan contexto profesional en varios modos de atención; falta certificar que la atribución, vigencia y revocación se preservan en todos los caminos reales.

## 6. Falsos positivos descartados durante la revisión

- bridge: null en toErrand: no se registra como pérdida de contexto. compose.ts reconstruye el brief desde historial/eventos del hilo y puede incluir respuestas, evidencia verificable, conocimiento profesional y documentos.
- Estado line en useChat: no se registra como bug. El hook actualiza el interlocutor por evento y el servidor mantiene estado durable; no se demostró inconsistencia.
- Rutas API: no se declara un fallo general de endpoints sin inspección exhaustiva y reproducción.

## 7. Plan de verificación recomendado

1. Añadir test unitario de autoridad para proposalId discordante y ausencia de identificador; confirmar que no se envía mensaje.
2. Añadir tests de frontera de longitud para encargos (1.999/2.000/2.001) y validar error tipado.
3. Reproducir pérdida/restauración de borrador en navegador: cambiar hilo, volver, navegar atrás/adelante y recargar.
4. Completar o marcar explícitamente como no disponible el flujo response_edit; cubrir evidencia, verificador, Slow admission y executor.
5. Alinear documentación del recibo de edición con el contrato/eventos vigentes.
6. Ejecutar typecheck, build, unit, integration y E2E en un SHA concreto; guardar resultados como artefactos de CI.
7. Auditar permisos/RLS, aislamiento multi-tenant, concurrencia de turnos, cancelación, reintentos, duplicados y recuperación tras desconexión.

## 8. Estado de esta rama

- Rama creada desde main.
- Este documento registra hallazgos y referencias; no modifica código de producto.
- No se abre PR ni se integra en main.
- Los niveles P1/P2 son prioridades propuestas para ordenar la investigación, no severidades confirmadas por una prueba de explotación.


## Anexo de arqueología profunda del chat

Se añadieron nueve hallazgos específicos adicionales en [CHAT-DEEP-DIVE.md](./CHAT-DEEP-DIVE.md): borrador/adjunto entre hilos, render de adjuntos, envío durante edición, aclaración de interlocutor, fallo de test Markdown en CI, límite de tamaño del historial en conversaciones largas, carrera entre dictado y encargo al agente de código, y cola de envío engañosa cuando el historial está bloqueado.
