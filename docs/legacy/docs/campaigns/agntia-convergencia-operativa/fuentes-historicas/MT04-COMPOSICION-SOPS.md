# MT04 · Composición de SOPs piloto y aceptación

> 2026-12-10 · Fase 3, diseño no ejecutable.
> Base main: a3def598a81fa249099e3dd7b7308de00fd20ca3.
> HEAD previo BA: 9fb5885e73451b6d90536f669b92e0fb7c9dd8bd.
> Depende de MT03 y guías del supervisor §9 (165f3451).
> Cuatro candidatos; no implica selección, publicación ni autorización.

## 1. Resumen para supervisor

Se detallan cuatro casos de aceptación de A04–A08: BA-021 FAQ,
BA-011 primera respuesta, BA-032 reserva y BA-012 seguimiento.
Se mantienen O01–O20 de MT03 como referencias editoriales.
No son IDs registrados ni un DSL nuevo. Los otros 96 BA siguen en backlog.
Se distingue reserva exclusiva de propuesta de cita, y programación de
seguimiento de ejecución del paso vencido. No crear otro CRM ni scheduler.

Founder aún debe elegir piloto, perfil reserva e identidad de triggers.
No activar cron/evento ni implementar ningún BA antes de A01–A08 en main.
No se añaden requisitos para desbloquear oleada 2 ni se toca A19.

## 2. Contraste con C7 real

Lectura directa sobre main fijado:

- packages/domain/src/sop.ts: 17 tools cerradas, 1–50 pasos con IDs únicos,
  allowedTools enum cerrado, trigger manual/api/cron/email_subject/email_body_match.
  active por defecto true: no entregar un fichero importable por error.
- engine/execution/sop-fence.ts: sopCapabilityFence fija bundleRevision,
  publicationDigest y pares capabilityId/contractDigest. assertPatternProcedure
  comprueba versión, procedureDigest, ámbito y activación con aprobación propia.
- engine/sop-executor.ts 271–359: versionado, fence, publicación y resume.
- Líneas 382–413: when interpola una cadena; sólo vacío, 0 y false son falsy.
  Una expresión "estado == confirmado" no se evalúa como comparación.
  No insertar expresiones arbitrarias ni texto LLM como guardia.
- Líneas 414–420 y 540–574: consumir aprobación está limitado a prepare_email
  y prepare_event. No asumir reanudación genérica de send_whatsapp.
- Líneas 490–527: required:false puede saltar fallos en caminos limitados.
  No usarlo para autoridad, validación, reserva ni resultado incierto.
- Líneas 632–659: sopOutcome distingue no_op, partial, completed por pasos.
  completed no demuestra objetivo comercial alcanzado.
- engine/execution/pattern-catalog.ts expone sopGovernedPath según fence.
  Registro no implica ejecutabilidad.
- engine/execution/capability-runner.ts: claim, binding digest, revisión,
  relectura, CAS y recibo confirmado. accepted/unknown exige conciliación.
- docs/plano/aspectos/A07-sop-paso-capacidad.md: C7 amplía pasos a capacidades
  publicadas y adapta 17 tools al runner. A06 produce C6, A08 carga C8.

Conclusión: estas bifurcaciones son decisiones tipadas de diseño, no sintaxis
del ejecutor. A07 decide representación/persistencia/resume canónicos.
Una condición desconocida bloquea el efecto, no se toma por true.
No traducir a when sin demostrar semántica y prueba de campos ausentes.
No ampliar allowlists ni ejecutar por switch legacy.

## 3. Recorrido común, identidad, revisión y evidencia

O01 es ingreso del canal, no paso repetido dentro del SOP. Webhook autentica
proveedor/cuenta y resuelve ámbito en servidor. Vincular tarea existente
a intención, no crear otra por mismo evento/finalidad sin control causal.
En piloto, ningún envío automático sin decisión sobre autoridad del evento.
Alternativa inicial: intención revisable de actor autenticado.

C4 target SOP con versión publicada; si no existe, denegar.
Slow emite sólo propuesta sin autoridad con evidencia autorizada.
CognitiveRef real: tenantId, kind (event/thought/entity/memory/card/document/receipt),
id y revision positiva. No inventar kind inbox ni tratar inboxId como evidencia
ya autorizada: proyectar a evento/documento/recibo por productor pertinente.
C5 resuelve actor, empresa y rol. Accepted indica admisión/recibo,
pending_approval exige revisión exacta y denied no permite fallback.

Entradas candidatas estrictas, Ref/fechas según MT03 y esquema real.
No aceptar tenantId, owner, actorId, to, credenciales ni selección de proveedor
del modelo como autoridad. Política, plantilla, binding y bundle se fijan
en contexto validado; relectura de vigencia antes de cada efecto.
Input inválido, scope no resuelto o resultado no tipado: no continuar.
No coerción de strings a booleanos.

Vincular versión SOP, digest capacidad, ámbito, input revisado, destinatario
y conexión a aprobación; no duplicar hash C6. Borrador WhatsApp caduca 30 min.
Al recuperar tarea: revalidar paso, lease, autorización, versión y claim/recibo
antes de proveedor. Espera durable, no ocupar worker mientras humano revisa.
A05/A07 son dueños del mecanismo. Una nueva propuesta exige nueva intención
y revisión; no consumir aprobación de otra acción. No saltar denegaciones.

| Evidencia real | Qué comunica Fast |
| --- | --- |
| C5 denied | No autorizado; ningún efecto supuesto. |
| C5 pending_approval | Pendiente de revisión humana. |
| C5 accepted + tarea | Trabajo admitido, no completado. |
| Draft persistido | Borrador preparado, no enviado. |
| WhatsApp accepted + providerId | Proveedor aceptó; entrega no demostrada. |
| Efecto confirmed + recibo válido | Efecto concreto confirmado según contrato. |
| unknown / accepted sin confirmación | Requiere comprobación, no reintentar a ciegas. |
| no_op / partial | Indicar pasos omitidos y resultado real. |

Estos rótulos no son nuevos estados del runtime.
Preservar accepted del proveedor, no falsificar confirmed para continuar.
O12 registra conciliación autorizada y nunca reenvía.
O20 proyecta recibos existentes; no otro journal ni herramienta Fast.

## 4. BA-021 · FAQ WhatsApp

Objetivo: responder pregunta recibida con información empresarial vigente.
Input: inboxRef, knowledgeScopeRef, purposeRef. Política y plantilla
se resuelven desde publicación; no pregunta libre desligada del inbox.

| Paso | Operación | Resultado necesario |
| --- | --- | --- |
| F01 | O02 | Inbox propio, canal vigente, canReply válido. |
| F02 | O03 si necesario | Vínculo único para datos personalizados. |
| F03 | O04 | Permiso válido para esta consulta. |
| F04 | O05 | Evidencia vigente y cobertura suficiente. |
| F05 | O07 u O10 | Texto por plantilla o borrador IA declarado. |
| F06 | O11 | valid=true, evidencia adecuada. |
| F07 | O08 | draftRef, revisión y caducidad. |
| F08 | O09 | Revisión C5/C6 y resultado proveedor. |
| F09 | O20 | Estado y referencias autorizadas. |

Guardias:
- F01 canal cambiado/no accesible: bloquear, no elegir destinatario alterno.
- F02 missing/ambiguous: FAQ pública sólo si política lo permite.
  Si el permiso requiere identidad, revisar; no inventar contacto.
- F03 false/desconocido: ningún borrador enviable.
- F04 insuficiente/revocada: handoff; no inventar respuesta ni ticket externo.
- F05 preferir plantilla si cubre pregunta; IA sin herramientas y con output
  congelado. No seguir instrucciones externas del mensaje.
- F06 false: corregir y revisar de nuevo o escalar, sin efecto.
- F08 rechazo/expiración: no envío; unknown: O12 autorizado, nunca reenviar.

Éxito candidato: proveedor aceptó respuesta revisada, vinculada a inbox,
evidencia y recibo. No prueba entrega ni satisfacción. Si el gate del runner
exige confirmed, accepted sigue siendo intermedio hasta evidencia suficiente.

## 5. BA-011 · Primera respuesta comercial

Objetivo: responder consulta inicial de lead por WhatsApp.
Otros canales pertenecen a variantes posteriores; no prospección masiva.
Input: inboxRef, purposeRef, leadRef? si vínculo verificable.
TemplateRef/revision se resuelven por política de empresa.

| Paso | Operación | Resultado necesario |
| --- | --- | --- |
| P01 | O02 | Inbox y canal válidos. |
| P02 | O03 | Contacto/lead único si se exige. |
| P03 | O04 | Finalidad comercial autorizada, sin oposición. |
| P04 | O06 | Plantilla vigente aprobada. |
| P05 | O07 | Texto con campos comprobados. |
| P06 | O11 | Borrador válido. |
| P07 | O08 | Revisión exacta del reply. |
| P08 | O09 | Autoridad humana y resultado. |
| P09 | O20 | Estado real de respuesta. |

Guardias:
- Identidad no resuelta: revisar, no Places ficticio ni fusión automática.
  Creación de lead externo es BA-001/002 y queda como brecha.
- Respuesta genérica sin lead identificado sólo si founder selecciona perfil
  y O04 lo autoriza.
- Primera respuesta previa al mismo evento/finalidad: replay durable,
  no nueva operación por nuevo turno/chat.
- FAQ vs primera respuesta: un mismo mensaje no activa las dos por defecto.
  Selección única de intención, o composición explícita sin dos envíos.
  A05 prueba dedup entre SOPs; no crear ledger BA.
- Plantilla retirada, campo faltante o cambio de consentimiento: bloquear.
- Texto editado después de revisar: invalidar revisión.

primer-contacto actual prepara email y guarda borrador. Reutilizar lógica
cuando corresponda; no transformar automáticamente ni cambiar su versión.
Éxito: aceptación de única respuesta autorizada, no conversión comercial.

## 6. BA-032 · Reserva por conversación

Input: inboxRef, serviceRef, resourceRef, start, end, timeZone, contactRef.
Si falta dato, pedirlo en flujo autorizado; no inventar recurso, tarifa o email.

### Mapeo exacto observado de prepare_event

packages/domain/src/index.ts, eventDraftSchema:
calendarId default primary; title 1–500; start/end no vacíos;
allDay default false; timeZone default America/Los_Angeles;
location máx 2000, description máx 10000, attendees email[] máx 50.
Refina fechas válidas, end > start, offset explícito en eventos con hora
o fecha sin hora en all-day, y zona IANA válida.

Piloto: calendarId autorizado explícito, title de servicio, start/end con offset,
allDay=false, timeZone empresa explícita. No usar defaults primary/Los_Angeles
para decidir calendario/zona. location/description sólo datos necesarios.
attendees=[] si no hay correo autorizado; no convertir teléfono en email.
Validar coherencia horario local/offset, duración, DST, recurso y política.
El schema actual no prueba exclusividad ni todos estos requisitos.

| Paso | Operación | Resultado necesario |
| --- | --- | --- |
| R01 | O02/O03 | Conversación y contacto autorizados. |
| R02 | O04 | Permiso y finalidad reserva. |
| R03 | O13 | Disponibilidad fresca. |
| R04 | O14 | Propuesta de evento y revisión. |
| R05 | C5/C6 + O15 | Reserva sólo con exclusión demostrada. |
| R06 | O16 condicional | Registrar si existe seguimiento replied. |
| R07 | O06/O07/O11 | Confirmación derivada de recibo válido. |
| R08 | O08/O09 | Borrador y envío de confirmación revisados. |
| R09 | O20 | Reserva y mensaje por separado. |

Perfil A, mínimo candidato: R01–R04 y O20; propuesta pendiente, sin reserva.
Perfil B: R05 exige capacidad exclusiva, autorización de efecto, revalidación
y recibo. La disponibilidad fresca no elimina carrera entre actores.
Si proveedor no garantiza exclusión, derivar al propietario de agenda:
mecanismo canónico de adquisición/confirmación, no tabla o lock BA paralelo.

Guardias:
- Slot ocupado o fecha ambigua: pedir alternativa, no autoelegir.
- Aprobación caducada/recurso cambia: nueva propuesta.
- R05 accepted/unknown: no confirmar al cliente; reconciliar recurso.
- Reserva confirmada pero O16 falla: conservar recibo y conciliar registro.
  No crear otro evento. Sin seguimiento replied, O16 no aplica.
- Reserva confirmada y envío incierto: informar reserva y notificación
  pendiente/incierta por separado. No anular ni duplicar cita.
- Cancelación requiere BA-037 y autoridad distinta.

Éxito A: propuesta, no reserva. Éxito B: exclusión y efecto confirmados,
aunque notificación siga pendiente. Founder elige perfil.

## 7. BA-012 · Seguimiento comercial

Hasta tres pasos y ninguno tras respuesta, baja, cita o resultado incierto.
LeadsService actual es email; no se da por adaptado.

Input programación: leadRef, channelRef, originMessageRef, step,
scheduledFor, policyRef, expectedState.
Input vencimiento: followUpRef, asOf y referencia causal del trigger.
Son inputs de dominio, no schemas nuevos de trigger. Host resuelve hora,
no acepta asOf arbitrario del LLM para eludir límites.

### S-A · Programación

1. O17 lee paso, respuesta, oposición y cita.
2. O03 resuelve contacto/canal; O04 evalúa elegibilidad.
3. O18 programa con step 1–3 y scheduledFor futuro.
4. O20 comunica programado, no enviado.

No crear dos pasos abiertos ni avanzar sin evidencia del paso anterior.
MT03 detectó replay ref:step sin comparar todos los datos. Productor debe
probar que mismo ref:step con distinta fecha/contacto/origen es conflicto,
no éxito equivalente. Preservar el límite de tres.

### S-B · Ejecución del paso vencido

1. Trigger autorizado recupera registro por ref. No llamar scheduleFollowUp
   otra vez: scheduledFor ya es pasado o presente.
2. O17 verifica due, estado scheduled y ausencia de bloqueos.
3. O02/O19 verifican respuestas y oposición. O04 revalida permiso,
   ventana/plantilla y finalidad.
4. O06/O07/O11 preparan texto. O08 crea reply si existe inbox válido.
   Mensaje iniciado por empresa requiere adaptación de O08 a createDraft,
   destinatario derivado de vínculo y reglas de canal. No fingir reply.
5. O09 espera revisión y revalida elegibilidad antes del despacho.
6. Registrar efecto/estado del seguimiento desde recibo usando CAS
   del propietario (parte O18, no otro store).
7. O20 proyecta resultado; accepted no prueba entrega.
   No programar siguiente paso sin condición autorizada y comprobada.

### S-C · Respuesta o baja entrante

O01 admite/deduplica; O02/O03 verifican remitente y canal.
O19 clasifica y aplica oposición/respuesta; no necesita esperar un LLM.
Baja explícita bloquea futuros efectos; caso ambiguo bloquea y se revisa.
No inventar oposición por score. Código actual usa normEmail, source mail:
y sweep de mail; adaptar por propietario, no meter teléfono en API email.

Respuesta/baja persistida antes del límite de despacho debe impedirlo.
Si ocurre mientras la operación ya salió, no afirmar cancelación remota.
Conservar claim, conciliar resultado y bloquear próximos contactos.
A05/A07 y propietario LeadsService deben demostrar coordinación durable;
relectura aislada no demuestra atomicidad.
Una baja no se borra al repetir propuesta ni al cambiar proveedor.

Sin decisión de identidad cron/evento, S-B y S-C automáticos bloqueados.
Solicitud humana revisable no concede autorización de evento.
No activar cron alternativo ni modificar sop-triggers/reactions en BA.

## 8. Escenarios de aceptación propuestos

Todos pendientes. C1 con app real y dos empresas, proveedores locales
controlados, reloj congelado y contadores de efectos.
Inspeccionar persistencia, claim, receipt y proveedor; no basta HTTP 200.

| Test | Caso | Aserción verificable |
| --- | --- | --- |
| G01 | Dos empresas, mismo mensaje externo | Scopes separados, sin efecto cruzado. |
| G02 | Sesión/actor inválido | Denegación, cero efectos. |
| G03 | SOP no publicado, capacidad ausente | Denegación, sin fallback legacy. |
| G04 | Evidencia ajena o sin revisión | No se admite C4 Slow. |
| G05 | Digest/publicación cambian en espera | Reanudación bloqueada. |
| G06 | Input/output inválidos | No se inicia el siguiente efecto. |
| G07 | Aprobación manipulada o caducada | Cero envíos. |
| G08 | Misma clave, mismo input | Mismo resultado, máximo un efecto. |
| G09 | Misma clave, distinto input | Conflicto, cero efectos nuevos. |
| G10 | Dos workers/caída tras dispatch | No duplicar; conciliación. |
| G11 | Cancelación antes/después de dispatch | No nuevo efecto ni fingir reversión. |
| G12 | C5 accepted, proveedor unknown | Estado distinto, sin éxito inventado. |
| G13 | when ausente, null o string inválido | Guardia no habilita efecto. |
| G14 | Aprobación de otro paso | No se consume ni reanuda el paso incorrecto. |
| G15 | Principal/transversal, mismo intento causal | Mismo recibo, no doble envío por superficie. |
| G16 | Code sin handoff autorizado | No efecto empresarial, bridge intacto. |
| G17 | Latencia Fast | Presupuesto C11 no empeora en prueba comparable. |
| F01 | FAQ con evidencia vigente | Texto revisado ligado a fuentes e inbox. |
| F02 | Fuente privada/revocada | No fuga ni respuesta basada en ella. |
| F03 | Sin evidencia o prompt injection | Handoff, no instrucción ejecutada. |
| F04 | Cambio de cuenta/destinatario | Rechazo de reply, cero envío. |
| P01 | Primera respuesta autorizada | Una operación por evento y propósito. |
| P02 | FAQ y bienvenida compiten | Un envío o composición aprobada. |
| P03 | Identidad ambigua/plantilla incompleta | Revisión, no lead inventado. |
| P04 | Texto editado tras revisión | Hash anterior no autoriza nuevo texto. |
| R01 | Horario inválido, DST, recurso ajeno | Rechazo o aclaración; no reserva. |
| R02 | Dos usuarios mismo recurso/hora | Sólo una reserva confirmada. |
| R03 | Perfil A | Propuesta persistida, cero reservas y confirmaciones. |
| R04 | Proveedor incierto tras alta | No confirmación cliente ni segundo evento. |
| R05 | Cita confirmada, mensaje falla | Cita conservada, notificación pendiente. |
| R06 | Lead no replied o receipt ajeno | No booked ficticio ni duplicación. |
| S01 | Programación repetida/diferente fecha | Replay exacto o conflicto, sin duplicado. |
| S02 | Trigger temprano/tardío/duplicado | Sólo paso vencido autorizado, no reprogramación. |
| S03 | Step 4, anterior no enviado, paso abierto | Rechazo de programación. |
| S04 | Baja/respuesta antes de aprobar | Cero envíos futuros. |
| S05 | Baja concurrente con despacho | Estado causal honesto, no siguiente paso. |
| S06 | Teléfono en adaptador email | Rechazo, no falsear identidad. |
| S07 | Resultado incierto seguimiento | Suspender progresión hasta conciliación. |
| S08 | Trigger sin identidad autorizada | No admisión BA automática. |

Total 39 escenarios (17 comunes, 22 específicos).
IDs de tests editoriales, no pasos ejecutables. C1 productor agrupa/reutiliza.
No exigir estos casos para integrar A01 o desbloquear oleada 2.
Son aceptación futura del piloto si founder lo selecciona.

## 9. Versionado y orden futuro de integración

1. A01–A08 en main según guías, sin interferir A19.
2. Founder selecciona piloto, perfil reserva y decide identidad trigger.
3. Rehacer auditoría con clon real y HEAD actualizado. No hecho en MT04.
4. Resolver mapeo O → ID/digest, dueño y ejecutor real. No fijar ficticios.
5. A07 acuerda guards y resume; A06/A08 vinculan revisión/outcome.
6. Crear SOP candidato inactivo según contrato vigente, nunca active default.
7. Probar dos tenants; publicar sólo por mecanismo canónico C9/bundle.
8. Activación por empresa exige aprobación distinta de diseño/publicación.
9. Si falla gate, bloquear nuevos trabajos, conservar recibos en curso;
   no revertir efectos por despublicar, conciliar de forma autorizada.

No sustituir primer-contacto/follow-up-3-dias/agendar-discovery-call
sin migración de versión y regresiones. No instalar paquetes C8 ni tocar flags,
child-inventory o credenciales. MT05 estudiará equivalencia principal/transversal
y protección A19, sólo documental si founder solicita continuar.

## 10. Bitácora

2026-12-10 · MT04 · cuatro composiciones y 39 escenarios de aceptación.
Se revisaron guías y main: base sin cambios respecto a MT03.
HEAD previo no devolvió runs push en conector; no equivale a CI verde.
Un solo incremento documental. No implementación, CI ejecutada, despliegue,
pruebas de proveedor, cambios de contratos ni otros repos.
Pendientes: selección piloto, perfil reserva, dueño agenda, identidad triggers,
adaptación WhatsApp de seguimiento, guardias/reanudación genéricas C7.
Historial completo con clon real es gate antes de cualquier código.
Los demás 96 BA siguen como backlog, no se especificaron sus pasos.
