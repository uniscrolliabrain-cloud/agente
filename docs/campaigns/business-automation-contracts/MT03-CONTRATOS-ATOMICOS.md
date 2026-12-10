# MT03 · Operaciones atómicas y contratos candidatos

> 2026-12-10 · Fase 3 / diseño documental, sin código ni activación.
> Base main: a3def598a81fa249099e3dd7b7308de00fd20ca3.
> HEAD previo BA: fe2bc51c80303063894708863ea97beb8f84a823.
> Prevalecen las guías del supervisor, incluida su sección 9 (165f3451).
> Piloto candidato: BA-021, BA-011, BA-032 y BA-012.
> El founder aún debe seleccionar los casos y resolver la autoridad de triggers.

## 1. Resultado y alcance

Se especifican 20 operaciones reutilizables para los cuatro casos piloto.
No son 20 nuevas capabilities: 12 son reutilizaciones o adaptaciones candidatas,
8 son brechas de dominio o de composición aún no verificadas.

Los otros 96 SOPs conservan su inventario MT02 y se agrupan por operaciones
compartidas en el §7. Su descomposición campo a campo queda pendiente.
No registrar IDs, publicar paquetes, ejecutar SOPs ni modificar contratos.
La prioridad de A01, A19 y la oleada 2 no se altera.

## 2. Evidencia que cambia el diseño

Lectura directa de código en la base fijada:

- packages/domain/src/capability.ts: inputs/outputs son mapas de unknown.
  Un manifiesto válido no demuestra que los datos satisfagan su semántica.
- packages/domain/src/capability-package.ts: C8 usa input unknown y devuelve
  {output, externalRef?}. Contexto: tenantId, actorId, idempotencyKey, signal.
  No contiene owner ni declaración de outcome explícita.
- packages/domain/src/operation-proposal.ts: C4 sólo admite slow/human
  y sop/capability. Evidencia Slow no vacía, misma empresa. authority none.
- apps/server/src/engine/authority/contract.ts: C5 es una interfaz.
  Accepted puede ser admisión durable, no éxito comercial.
- packages/domain/src/sop.ts: tools cerradas a 17 IDs; A07 debe ampliar C7.
- engine/execution/outcome.ts: classifyAdapterResult exige declaración
  accepted/confirmed/unknown; sin ella, resultado desconocido.
- engine/execution/tool-executors.ts: prepare_event valida task scope,
  conexión, eventDraftSchema y retorna actionId, no evento creado.
  llm_generate retorna texto, no un recibo de efecto empresarial.
- engine/whatsapp-inbound.ts y whatsapp-routes.ts: HMAC Meta o secreto
  dedicado Evolution, binding proveedor/cuenta → tenant/owner/SOP.
  Inbox durable y createTask con clave estable; responde queued, no enviado.
  Binding actual exige owner primario dedicado y SOP activo.
- engine/whatsapp-outbound.ts: createReply deriva el destinatario desde inbox,
  no permite que el modelo lo elija. Draft caduca en 30 minutos.
  Revision liga tenant, owner, destinatario, texto, generación, expiración,
  inbox y canal. approve hace claim durable, envía como máximo una vez
  por operación y reconoce accepted, failed u outcome_unknown.
  reconcile registra comprobación, no reenvía.
  El estado accepted no equivale a entregado/leído.
- engine/leads.ts: followUpEligibility valida email; detectFollowUpReply
  normaliza email y exige hilo/fecha; recordInbound usa remitente email
  y fuente mail:. sweepFollowUps en sop-triggers.ts lee sólo mail.
  No declarar BA-012 WhatsApp listo ni meter un teléfono en campos email.
  MAX_FOLLOW_UP_STEPS=3: preservar límite.
- scheduleFollowUp devuelve existente por ref:step sin comparar todos los
  inputs. El camino de carrera devuelve el registro existente.
  No basta para certificar replay de misma clave con distinto contenido.
  Debe caracterizarse con C1 y derivarse a propietario de LeadsService.
- bookAppointment requiere seguimiento replied y receiptId/eventId/hora;
  registra estado booked por CAS. No adquiere un recurso ni comprueba
  por sí solo el recibo remoto: no es un sistema de reservas.
- engine/rag.ts: RagHit incluye verified? y revision?, no siempre presentes.
  C3/C10 y B02 deben resolver evidencia vigente/visibilidad para FAQ.

### Preguntas a productores, no cambios de contrato

A05/A07/A08: ¿cómo se resuelve owner efectivo desde principal/mandato
sin añadirlo al input del ejecutor C8? actorId no es owner por definición.
¿Cómo se proyecta C8 output/externalRef al outcome del runner sin asumir
que un externalRef prueba confirmación? No añadir un campo a C8 aquí.
El cargador debe disponer de adaptación certificada y evidencia explícita.
Hasta que los productores acuerden el binding, bloquear el efecto.
A06: preservar la aprobación exacta y la operación durable de WhatsApp.
Un único efecto y una única decisión de autoridad; no llamar approve
desde un ejecutor sin que A05/A06 resuelvan la vinculación.
A19: hilos no se consideran aislados hasta certificación; usar referencias
de inbox con scope, no copiar hilos de chat ni usar rutas crudas.

## 3. Convención para las fichas

Los códigos O01…O20 son referencias editoriales, no IDs de registro.
Tipo de operación propuesto para CapabilityContract: tool salvo O10 (skill
probabilístico existente, llm_generate hoy tool; preservar su kind real).
No redefinir kind, ID ni versión de operaciones existentes.
No se fija digest hasta disponer del contrato aprobado.
Para nuevas operaciones, la versión candidata inicial sería 1.0.0.
No asignar IDs ni permisos de producción en esta campaña.

Cada ficha declara entrada y salida de dominio (no schemas C4/C8 alternativos).
Todas las entradas se proponen como objetos estrictos sin campos extra.
Ref = string opaco no vacío, máx 200, salvo límites existentes más estrictos.
Rev = hash exacto de 64 hex cuando el contrato real lo exige.
Instante = ISO 8601 con offset y fecha válida; zona = IANA validada.
Refs múltiples: máx 30 inicialmente, por validar con productor.
Texto WhatsApp: 1–4000 caracteres y no blanco; respuesta sólo {text}.
Teléfono, cuando lo exija createDraft: esquema phone real, no identidad libre.
Scope/owner/tenant/actor no se reciben del navegador, modelo o webhook body.
Los resuelve el host autenticado o el binding confiable ya existente.
Para cada lectura, autoridad por PDP y alcance de recurso/campo.
Para cada escritura, rol vigente, acción y objeto específico, claim y recibo.
No inventar nombres de permisos; mapear a policy real con A05/A07.
Si falta regla explícita, denegar. No relajar allowlist.

Efectos: R=read; W=write interno; X=external_write.
N=sin efecto empresarial declarado (cómputo), con coste y registro si aplica.
Risk propuesto: low/medium/high según ficha, nunca reduce el contrato real.
Idempotencia (I)=idempotent; (M)=at-most-once para efecto irreversible.
Retryable false en X por defecto. Sólo reintento autorizado con evidencia
positiva de no efecto y política del runner; nunca un timeout ambiguo.
Compensatable false por defecto; no inventar compensación.
Aprobación: no para lectura/cómputo o borrador reversible si PDP permite;
sí para efecto externo del piloto. La política vigente puede exigir más.
Coste: no estimado; A07/A08 deben fijar límites y medir. No inventar coste 0.
Tags de inventario BA no son permisos. actionType/family usan enums reales.

## 4. Fichas atómicas del piloto

R = reutilización/adaptación de código observado.
G = brecha de dominio o composición, no capacidad instalada.

### O01 · Admitir mensaje del canal (R)
- Evidencia: whatsappWebhookRoutes, validateBinding, enqueueIncoming.
- Dueño candidato: canal nativo / A05, A07; no nuevo webhook.
- Input de frontera: evento autenticado proveedor/cuenta/id/from/text.
  El binding resuelve tenant/owner/SOP; no exponer credencial en capability.
- Output: inboxRef, taskRef, admission=queued. Nunca delivery.
- Create / COMMUNICATION; W inbox/tasks, medium, I; no aprobación de lectura.
- Clave existente: hash tenant/owner/provider/account/messageId.
  Repetición mismo contenido devuelve tarea; distinto contenido 409.
- No separar admisión de inbox y tarea de forma que pierda reparación por replay.
- Gate: C1, A05/A07 y decisión founder sobre identidad de evento.
- Test: firma inválida, cuenta de otra empresa, mismo evento, payload distinto,
  caída entre persistencia y encolado; no envío por admisión.

### O02 · Leer mensaje y contexto autorizado (R)
- Evidencia: WhatsAppOutbound.inboxPage, createReply valida inboxSchema.
- Input: inboxRef; opcional cursor de contexto según proveedor real.
- Output: inboxRef, channelRef, receivedAt, text, canReply, sourceRef.
  Mantener PII bajo scope; no devolver credencial o datos de otra cuenta.
- Read / COMMUNICATION; R inbox, low, I; sin aprobación salvo política.
- Lectura fresca, match exacto tenant/owner/cuenta/generación.
  inboxPage no sustituye lectura individual segura; reutilizar su esquema.
- Test: inbox ajeno, cursor ajeno, canal desconectado, texto manipulado.
- Gate C1/A07; no usar chat threads crudo.

### O03 · Vincular contacto o lead al canal (G)
- Evidencia parcial: LeadFicha/leadRef de Places y replyRecipient.
- Dueño candidato: clientes/ventas; A11/A12 para modelo publicado.
- Input: inboxRef, leadRef? (referencia comprobable, no PlaceId inventado).
- Output: match=unique|missing|ambiguous, contactRef?, leadRef?, evidenceRefs.
- Retrieve / CRM; R identidad/negocio, medium, I.
- Coincidencia exacta con vínculo autorizado; normalizar según canal.
  No fusionar por similitud ni crear lead tácitamente. Missing/ambiguous:
  revisar o crear mediante operación específica de BA-001/002.
- Test: mismo número en dos tenants, dos candidatos, cuenta distinta.
- Gate: contrato de vínculo a modelo nativo o repo hijo, no segundo CRM.

### O04 · Consultar permiso de contacto y elegibilidad (G)
- Evidencia parcial: opposition, followUpEligibility (email), allowedRecipients.
- Input: contactRef, leadRef?, inboxRef?, purposeRef, policyRef, asOf.
- Output: eligible, reasons[], evidenceRefs, policyRevision, checkedAt.
- Validate / CRM; R política/contacto, medium, I.
- Allowlist del piloto, consentimiento/base legal según finalidad,
  ventana de canal y plantilla cuando aplique, oposición y límites.
  No inferir consentimiento por un mensaje recibido ni confundir FAQ
  solicitada con reactivación comercial. Fail closed si falta evidencia.
- Releer en frontera de efecto; esta lectura no otorga aprobación.
- Test: baja tras borrador, permiso expirado, propósito distinto, allowlist.
- Gate A05/A06, datos de consentimiento y política publicados.

### O05 · Leer conocimiento autorizado para FAQ (R)
- Evidencia: RAG search y RagHit; recall_memory es registro existente.
- Input: question, sourceScopeRef, limit (1–10 candidato), inboxRef.
- Output: evidenceRefs, passages con sourceRef/revision y evidencia vigente,
  coverage=sufficient|insufficient. No marcar fuente verificada por score.
- Search / DATA; R conocimiento, low, I.
- Filtro PDP antes de retorno, visibilidad por empresa/rol/privado.
  Cita de fuente revocada no sirve aunque esté cacheada.
- Test: dos empresas misma pregunta, fuente privada/revocada, sin resultados.
- Gate B02/C3/C10; no indexador nuevo ni segundo almacén.

### O06 · Recuperar plantilla empresarial aprobada (G)
- Input: templateRef, expectedRevision?, locale, purposeRef.
- Output: templateRef, revision, text/pattern, requiredFields, validity.
- Read / CONTENT; R plantilla, low, I.
- La fuente es la definición/artefacto versionado existente que A11/A12
  determine. No crear un store de plantillas por iniciativa BA.
- Test: versión retirada, idioma no soportado, campo obligatorio ausente.
- Gate publicación de empresa y reglas de canal.

### O07 · Preparar respuesta por regla/plantilla (G)
- Input: templateRef, revision, facts (campos tipados según plantilla).
- Output: text, evidenceRefs, templateRevision; sin efecto externo.
- Transform / CONTENT; N, low, I.
- Render determinista, escapar contenido, no inventar campos o precios.
  Texto máximo 4000, sin instrucciones ejecutables. Campo faltante bloquea.
- Test: misma plantilla/datos mismo texto; datos ajenos o incompletos.
- Gate: plantilla autorizada y validator real; no registrar herramienta
  separada si se puede resolver como función pura interna de un adapter.

### O08 · Crear borrador de respuesta (R)
- Evidencia: WhatsAppOutbound.createReply(identity, inboxId, {text}, key).
- Input: inboxRef, text. Key desde claim/intent existente.
- Output: draftRef, revision, expiresAt, status=awaiting_review.
- Create / COMMUNICATION; W actions/draft real, medium, I.
- Destinatario deriva del inbox, no del LLM ni de un campo to.
  Preservar scope, allowlist, canal, generación, 30 minutos y revisión.
- Test: mismo key+contenido, distinto texto, cambio de conexión, to extra.
- Gate A06/A07: adaptar el método existente, no crear otra tabla de borradores.

### O09 · Aprobar y despachar mensaje (R)
- Evidencia: send_whatsapp registrado; WhatsAppOutbound.approve.
- Input de dominio: draftRef, revision. Decisión humana por C5/C6, no por LLM.
- Output: operationRef, providerRef?, status accepted|failed|outcome_unknown,
  replay, requiresReconciliation. Referencia externa no es delivery.
- Communicate / COMMUNICATION; X whatsapp irreversible, medium, M.
- Aprobación obligatoria en piloto, revisión exacta y expiración vigentes.
  Revalidar rol, binding y O04 antes del efecto. No invocar approve
  directamente desde Slow; preservar única reserva durable por efecto.
- Test: hash distinto, vencimiento, baja posterior, doble aprobación,
  timeout tras envío y caída antes de persistir resultado.
- Gate A05/A06/A07/A08 y policy efectiva; no simular éxito del proveedor.

### O10 · Redactar borrador con IA declarada (R)
- Evidencia: llm_generate, permitido por SOP legacy, no C7 general.
- Input: instruction/brief autorizado, facts y evidenceRefs, límite de salida.
- Output candidato: text, evidenceRefs y resultado de validación.
  El wrapper actual devuelve sólo text: no afirmar salida estructurada hoy.
- Transform / CONTENT; N, low, I sobre resultado persistido, no inferencia.
- La generación es probabilística; el contrato de validación/admisión
  es determinista. Repetir modelo no garantiza mismo texto: congelar
  borrador/receipt para replay. Sin herramientas ejecutables.
- Si no hay evidencia suficiente, responder con handoff, no inventar.
- Test: prompt injection desde inbox, sin evidencia, salida no conforme,
  replay y coste/timeout. Gate A07, presupuesto y registro de inferencia.

### O11 · Validar borrador y decidir handoff (G)
- Input: draftText, purposeRef, evidenceRefs, policyRevision.
- Output: valid, reasons[], reviewRequired, normalizedText? (si válido).
- Validate / CONTENT; N, medium, I.
- Validar forma, longitud, destinatario no presente en texto de control,
  referencias vigentes, hechos exactos si provienen de campos estructurados.
  No prometer prueba semántica universal; incertidumbre → revisión humana.
- Test: precio inventado, texto vacío, evidencia revocada, dato de otra empresa.
- Puede ser función interna de O08; no nueva capability si no hay consumidor.

### O12 · Conciliar envío incierto (R)
- Evidencia: WhatsAppOutbound.reconcile y whatsappReconciliationInput.
- Input: operationRef, revision, result=provider_accepted|confirmed_not_sent,
  evidenceRef, providerChecked=true, providerId obligatorio para accepted.
- Output: operationRef, estado registrado, reconciled, evidenceRef.
- Update / COMMUNICATION; W registro, medium, I; operador autorizado.
- No reenviar ni limpiar el claim. No afirmar prueba independiente del proveedor
  si sólo hay comprobación humana. A06 determina revisión requerida.
- Test: conciliación sin evidencia, dos resultados distintos, operación en curso.
- Gate C5/C6; no segundo ledger de efectos.

### O13 · Consultar disponibilidad (R)
- Evidencia: GoogleClient.listEvents, V1 check_availability.
- Input: calendarRef/resourceRef, rangeStart, rangeEnd, timeZone.
- Output: slots, observedAt, sourceRef, availabilityRevision? si soportada.
- Read / AUTOMATION; R calendar, low, I.
- Verificar permiso calendario y rango acotado; duración según servicio.
  No equivale a reserva ni bloquea hueco.
- Test: solape, DST, calendario ajeno, conexión caída, rango inválido.
- Gate A10/A07; adaptador de lectura vigente.

### O14 · Preparar propuesta de cita (R)
- Evidencia: prepare_event wrapper, eventDraftSchema, ActionService.propose.
- Input: campos eventDraftSchema (calendarId, start, end, timeZone,
  título y demás campos exigidos por el esquema real).
  MT04 debe resolver todos los campos del schema antes de fixture ejecutable.
- Output observado: actionId, status, calendarId, start, end, timeZone.
- Create / AUTOMATION; W actions, medium, I.
- Task/connection verificadas, slot validado al preparar.
  Es una propuesta, nunca un evento creado ni una reserva confirmada.
- Test: conexión cambia, solape, revisión exacta, replay.
- Gate A06/A07; no duplicar prepare_event ni autorizar desde O10.

### O15 · Reservar recurso de forma concurrente (G)
- Evidencia parcial: create_calendar_event y GoogleClient.createEvent.
  No se ha demostrado una primitiva atómica de reserva exclusiva.
- Input: serviceRef, resourceRef, contactRef, start, end, timeZone,
  reviewedActionRef y revision según C6.
- Output: reservationRef, externalRef, outcome explícito según runner.
  Confirmed requiere evidencia de exclusividad y evento creado.
- Create / AUTOMATION; X calendar/booking irreversible para el despacho,
  high, M; aprobación piloto. Cancelación es otra acción autorizada.
- A05/A07/A08 deben comprobar revalidación y mecanismo del proveedor
  que impida dos reservas. Si el proveedor no lo garantiza, bloquear BA-032
  o limitar el piloto aprobado a propuesta de cita sin confirmación.
- Test: dos actores mismo recurso/hora, timeout tras alta, calendario cambia.
- No crear lock/tabla de reservas paralelos sin dueño y decisión arquitectónica.

### O16 · Registrar cita en seguimiento comercial (R)
- Evidencia: LeadsService.bookAppointment(tenantId, ref, input).
- Input: leadRef, receiptRef, eventId, startsAt, threadRef? autorizado.
- Output: followUpRef, status=booked, appointment refs.
- Update / SALES; W lead follow-up, medium, I candidato, CAS.
- Método actual exige seguimiento replied; verificar recibo real y ámbito
  antes de invocar; el string no demuestra el efecto.
  Si no hay seguimiento previo, no inventar uno: omitir según SOP publicado.
- Test: receipt ajeno/inexistente, lead no replied, carrera, replay.
- Gate propietario LeadsService/C1/A07; conservar semántica original.

### O17 · Consultar seguimiento y oposición (R)
- Evidencia: LeadsService.followUps/opposition y followUpEligibility.
- Input: leadRef, policyRef, asOf; canal autorizado.
- Output: estado, currentStep, nextDue?, oppositionRef?, reasons[].
- Read / SALES; R negocio, low, I.
- El método actual es email; reutilizar datos sólo dentro del alcance
  compatible y adaptar canal con productor, no asumir identidad telefónica.
- Test: lead ajeno, baja, paso fuera de rango, respuesta/cita existente.
- Gate C1/A07 y vínculo de O03.

### O18 · Programar y reservar paso de seguimiento (R)
- Evidencia: LeadsService.scheduleFollowUp/markFollowUp, trigger evaluator.
- Input: leadRef, channelRef, step (1–3), scheduledFor, originMessageRef,
  policyRef y expectedState. No ampliar firma real por iniciativa BA.
- Output: followUpRef, created, estado, eligibility.
- Create / SALES; W follow-up, medium, I candidato.
- Reutilizar clave ref:step, CAS y límites; adaptar únicamente por productor.
  En email scheduleFollowUp exige threadId, replyToMessageId, to, subject.
  No pasar teléfono en to; comprobar colisión de payload y carreras.
- Test: mismo paso distinta fecha/contacto, límite tres, dos programaciones.
- Gate identidad cron/evento, C7 y prueba de alcance WhatsApp.

### O19 · Registrar respuesta/baja del canal (G)
- Evidencia parcial: detectFollowUpReply, looksLikeOptOut, recordInbound/oppose.
- Input: inboxRef, leadRef, channelRef (todos resueltos por host).
- Output: disposition=reply|opt_out|ignore|review, followUpRef?, oppositionRef?,
  evidenceRefs. Estado aplicado sólo con CAS/recibo.
- Update / SALES; W seguimiento/oposición, medium, I candidato.
- Validar identidad, hilo/canal y fecha posterior al envío.
  Email actual no prueba WhatsApp; fuente de oposición no debe decir mail.
  Baja explícita detiene futuros envíos; casos ambiguos bloquear y revisar.
- Test: mensaje ajeno, replay, baja antes de aprobación, baja simultánea
  a despacho. No afirmar que cancela un efecto ya enviado.
- Gate propietario LeadsService, A05/A07, autoridad de evento.

### O20 · Proyectar resultado a chat/tarea (G)
- Evidencia: receipts existentes, C5, Fast/CodeWork, save_artifact.
- Input: proposalRef/taskRef/receiptRef con vínculo causal autorizado.
- Output: estado real, refs permitidas, explicación sin éxito inventado.
- Read / DATA; R receipts, low, I. No guardar un ledger paralelo.
- No publicar secretos, texto de otro tenant ni datos del bridge.
  accepted C5 no equivale a confirmed del runner ni a delivered WhatsApp.
- Test: refs de otra empresa, aprobación pendiente, proveedor desconocido,
  cancelación y replay; mismo estado en principal/transversal.
- Gate A10/A19, C3/C10/C11; Code sólo handoff explícito autorizado.
  Preferir proyección existente, no convertirla en capability si es UI interna.

## 5. Composición de los cuatro SOPs

Son secuencias de diseño, no YAML/JSON que el runtime pueda importar.
Las decisiones condicionales deben ser deterministas; C7 es de A07.

| BA | Secuencia candidata |
| --- | --- |
| 021 FAQ | O01 → O02 → O04 → O05 → O10/O07 → O11 → O08 → O09 → O20 |
| 011 Primera respuesta | O01 → O02 → O03 → O04 → O06 → O07 → O11 → O08 → O09 → O20 |
| 032 Reserva | O01 → O02 → O03 → O04 → O13 → O14 → O15 → O16? → O08 → O09 → O20 |
| 012 Seguimiento | O17 → O04 → O18 → O02/O19 → O04 → O06/O07 → O08 → O09 → O20 |

O12 se invoca por autoridad en caso de outcome incierto, no automáticamente
como reenvío. O19 debe actuar también ante respuesta entrante independiente.
O01 es ingreso del canal, no paso repetido dentro del SOP. La secuencia
representa el recorrido causal completo, no un mandato para reenviar webhook.
O08 sirve para reply con inbox existente. Seguimientos iniciados por empresa
sin inbox válido necesitan createDraft con destinatario derivado de vínculo
autorizado y reglas de plantilla/ventana; no usar O08 para fingir reply.
BA-012 no se programa si cron/evento no tiene autoridad resuelta.
BA-011 puede partir de otro canal de captación en fase 3; piloto sólo WhatsApp.
FAQ sin evidencia → handoff. Reserva no confirmada → informar pendiente,
nunca enviar confirmación. Follow-up con respuesta/baja → stop, no borrador.
El envío requiere aprobación y revalidación en el límite del efecto.
No registrar las secuencias como SOP activo ni añadir a allowlists.

## 6. Reutilización y ownership

| Grupo | Operaciones | Dueño propuesto / bloqueo |
| --- | --- | --- |
| Canal WhatsApp | O01, O02, O08, O09, O12 | Padre, A05–A08; conservar circuito existente. |
| Contacto y ventas | O03, O04, O16–O19 | LeadsService + clientes/ventas; adaptación de canal pendiente. |
| Conocimiento y texto | O05–O07, O10, O11 | RAG/C3/C10, A07 y empresa publicada. |
| Agenda | O13–O15 | Google/ActionService; exclusión de recurso pendiente. |
| Comunicación de estado | O20 | Fast y superficies existentes; A10/A19/C11. |

No hacer un paquete por cada SOP ni crear un paquete BA genérico con los 20.
Funciones puras de validación, formato y cálculo pueden vivir dentro del
ejecutor apropiado; sólo se exponen si hay necesidad de composición y
contrato verificable. Separar permisos de lectura, borrador y efecto.
Resolver cada equivalencia por ID/digest antes de crear ID nuevo.
agntia-clientes y agntia-ventas son candidatos funcionales; MT02 sólo
verificó manifests/README, no operaciones instaladas. C8 requiere pin real,
export, ejecutor por ID, validación y activación por tenant. No instalar ahora.

## 7. Resto del catálogo: familias de reutilización

Mapa preliminar, sin firmas de cada operación restante. Cubre los diez
grupos de MT01; la evidencia individual permanece en MT02.

| BA | Reutilizar / brecha de dominio pendiente |
| --- | --- |
| 001–010 | O03/O04/O17, lead intake tipado, dedup/merge, scoring, asignación, segmentos, sync. |
| 011–020 | O04/O06–O12/O16–O19, CPQ, FSM deal, contratos, renovación. |
| 021–030 | O01–O12/O20, ticket, SLA, routing, encuesta y resumen con evidencia. |
| 031–040 | O13–O16, calendarios delta, cancelación/reprogramación, espera y depósito. |
| 041–050 | O04/O06/O07/O10/O11/O12, adaptadores redes/GMB/Ads, métricas, lotes. |
| 051–060 | Artefactos, PDF, dinero, conciliación y emisión fiscal; sin OCR ni banco certificado. |
| 061–070 | Catálogo/stock/pedido/logística/return; no binding de proveedor comprobado. |
| 071–080 | Files/RAG, O05/O10/O11, OCR/STT, firmas, revisión y extracción archive. |
| 081–090 | Documentos, tareas, agenda; candidatura/turnos/ausencias y acceso laboral. |
| 091–100 | Runtime, O20, asignaciones, autoridad, métricas, sync y backup verificado. |

Aplicar el mismo criterio al resto: identificar fuente de verdad,
separar lectura y efecto, esquema estricto, política, clave causal,
resultados y prueba negativa. No ampliar enums por familias nuevas.
No diseñar implementación ecommerce/RRHH sin dueño aprobado.
Los 96 restantes quedan como backlog, no se declara MT03 exhaustivo
a nivel de cada firma. Prioridad acordada: evitar diseñar de más.

## 8. Aceptación futura: casos para productores

- C1: usar app real con dos empresas. Conservar modo legacy/gobernado
  en registro de A01; no llamar a un test sample certificación de proveedor.
- A04: propuesta tipada a target publicado con evidencia válida;
  ID inventado, revisión ajena y actor no autorizado se rechazan.
- A05/A06: aprobación exacta, revisión caducada, conexión revocada,
  misma idempotencyKey/diferente input, doble intento y resultado ambiguo.
- A07/A08: cada paso permitido por bundle, validación de input y output,
  digest/revisión frescos, executor ausente bloquea, cancelación no es reversión.
- A19: probar aislamiento de todos los hilos; antes, no handoff dependiente
  de ese estado. Principal/transversal comparten circuito; Code preservado.
- C11: no agregar trabajo al camino caliente de Fast.
- Piloto sólo con proveedor local simulado controlado y arnés real hasta
  que founder autorice explícitamente clientes/proveedores live.

## 9. Handoff y bitácora

2026-12-10 · MT03 · 20 fichas candidatas, cuatro secuencias y mapa de familias.
El alcance fue priorizado según guías supervisor, no se han cerrado firmas
de los otros 96. A01 informa 15 capacidades verificadas en su rama; no se
atribuye esa CI a BA. La decisión de autoridad de cron/evento sigue abierta.
Antes de cualquier código BA: clon real, comparación histórica completa,
revisión HEAD/ramas y A01–A08 en main, más gates específicos del caso.
No se ha hecho ese clon en MT03 (sólo lectura por conector GitHub).
No ejecutadas pruebas, CI local, proveedores ni cambios de producción.
El HEAD previo no devolvió runs push en el conector; no equivale a CI verde.
Un solo commit documental para este turno. No se toca bitácora compartida.
Siguiente MT04, si founder lo pide: diseño de pasos y criterios de aceptación
de los cuatro casos, contrastando C7 vigente; no implementación.

Fuentes: rutas exactas de §2, MT01/MT02, informe supervisor, guías §9.
