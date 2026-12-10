# MT05 · Chat principal y transversal: equivalencia operativa

> 2026-12-10 · Fase 3, diseño no ejecutable.
> Base main: a3def598a81fa249099e3dd7b7308de00fd20ca3.
> HEAD BA previo: 9ce4e67b15f306c2ffcfd2f9abad414308d96c77.
> Consume MT03/MT04; no modifica A19, A10, A02, A04 ni A05.
> Agntia Code se trata en MT06; aquí se conserva su frontera.

## 1. Resumen para supervisor

El chat principal, lateral de escritorio y hoja móvil ya comparten un
único useChat desde App.tsx. No necesitan tres integraciones de BA.
La propuesta es conservar ese circuito y proyectar resultados autorizados
de Slow/Kernel/Runtime a las superficies actuales, una vez estén listos.

A19 tiene una rama separada con aislamiento de hilos y conversaciones.
No está en main en esta lectura. No se presupone que los hilos antiguos
se hayan migrado ni que el despliegue use sus cambios.
La puerta para implementar BA sigue siendo A01–A08 en main, más A10/A19
y los gates específicos de visibilidad, publicación y pruebas.
Ninguna tarea nueva para desbloquear la oleada 2.

## 2. Evidencia del código

Rutas relativas al repo padre, base fijada en cabecera.

| Ruta | Evidencia |
| --- | --- |
| apps/web/src/App.tsx:195–204 | useChat(auth, threads.activeId, touch, handleResolveView). |
| App.tsx:293–302, 357, 507–518 | SidebarChat, ChatPanel, MobileChatSheet reciben chat={chat}. |
| components/SidebarChat.tsx:110–113 | onSend=chat.send, onCancel=chat.cancel. |
| components/MobileChatSheet.tsx:245 | Renderiza SidebarChat con el mismo DockChat. |
| components/ChatPanel.tsx:100–128 | Mismo send/cancel, timeline y mensajes. |
| hooks/useChat.ts:84–145 | Genera userMsg.id/runId, captura sesión, adjuntos, stream. |
| hooks/useChat.ts:205–234 | Guarda historial tras fin correcto; abort cancela stream. |
| api/chat.ts | POST /api/copilotkit/run, tools:[], context:[], state rol/persona. |
| api/chat-stream.ts | Comprueba run/thread, RUN_FINISHED; EOF no es éxito. |
| api/client.ts | Captura token, modo, tenant y revisión; protege respuesta. |
| hooks/useViewResolver.ts | POST /api/views/resolve en paralelo; controla sesión y secuencia. |
| api/threads.ts | CRUD, saveThreadMessages admite expectedUpdatedAt opcional. |
| apps/server/src/agent.ts | HttpAgent externo o ConversationAgent V1 o CognitionV2ChatAgent. |
| engine/cognition/v2/chat-agent.ts | Adaptador llama cognition.chat(owner,input). |
| engine/cognition/v2/runtime.ts:185–227 | Identidad, runKey y journal de entrada humana. |
| runtime.ts:337–365 | Recibo durable y ACK; luego fin de stream. |
| engine/cognition/v2/slow-observation.ts | Bridge verifica identidad, fuente, revisión y recibo. |
| engine/cognition/v2/slow.ts | Cola durable, valida evidencia, estado y causalidad. |
| packages/domain/src/cognition-v2.ts:84–90 | slowOutputSchema no admite aún propuesta C4. |
| apps/server/src/app.ts:1065,1402–1428 | En main siguen montajes/lecturas de store crudo. |

Las rutas web abreviadas de la tabla son bajo apps/web/src.
Las rutas engine abreviadas son bajo apps/server/src.

### Límites observados, no bugs arreglados aquí

- useChat crea runId nuevo en cada send. El bloqueo streaming/abortRef evita
  solapes locales, no garantiza un efecto único tras recarga o nueva petición.
- useChat guarda finalHistory sin expectedUpdatedAt en la llamada observada.
  El cliente API ya admite ese parámetro. Revisar concurrencia de historial
  con A19/A20/A10; no editarlo ni asumir CAS en el cliente actual.
- handleResolveView recibe intent/messageId/threadId, no workspaceId ni entityId
  en la llamada de App. El resolver permite esos campos, pero el chat lateral
  no acredita automáticamente qué registro está abierto en la vista.
- Adjuntos viajan en contenido como nombre/id. Es texto de referencia,
  no autoridad sobre el fichero ni evidencia ya validada.
- La presentación lateral tiene notas/informes locales asociados a threadId.
  Revisar aislamiento de esos estados en QA de A19/B01; no afirmar fuga
  demostrada sin test. El scope de sesión no puede depender de threadId solo.
- Los flags de V2 y configuración de agente externo afectan enrutado.
  No se han leído secretos ni certificado producción; no activar flags.
- Los eventos TOOL_CALL_* que la web representa son compatibilidad existente.
  No incorporar nuevas tools ejecutables a Fast o V1 por BA.

## 3. A19: consumir su solución, no competir

Compare main...plano/a19-multiempresa-pendiente: 1 ahead, 0 behind,
8 ficheros afectados. Informe leído: docs/plano/informes/A19.md de esa rama.
El agente propietario declara 29 pruebas de persistencia/Agent API,
concurrencia, automatizaciones, AG-UI y arquitectura aprobadas,
y typecheck raíz aprobado. La suite completa queda para CI en su informe.
Son resultados del propietario, no tests ejecutados por BA.

A19 cambia threadRoutes a tdb, puntero principal y conversaciones a partición
de empresa; V1 reutiliza AutomationThreads con el ámbito activo.
Quita /api/threads de la excepción de store crudo.
No modifica PDP ni resolución de tenant.

En main aún están los caminos crudos. BA no hace cherry-pick, rebase
ni cambia archivos calientes. Antes de código: verificar integración A19,
CI, diff real y pruebas de todos los caminos que el supervisor enumera.
Las filas históricas globales quedan fuera de la lectura en la rama A19.
No reasignarlas usando membresía actual, no reintroducir fallback global.
Sólo migración autorizada con procedencia y plan seco del propietario.
La referencia a un hilo histórico ambiguo no sirve para ejecutar BA.

## 4. Recorrido objetivo: una sola intención operativa

1. ChatPanel / SidebarChat / MobileChatSheet llaman al useChat existente.
2. api/chat.ts captura sesión y envía el sobre AG-UI actual.
3. Servidor deriva tenant y actor autenticados; comprueba hilo, referencias,
   persona y política. UI state, cabecera o texto no conceden autoridad.
4. Fast V2 responde sin esperar Slow, sin consultar proveedores BA ni ejecutar.
5. Tras recibo durable, A02 proyecta evidencia autorizada y encola Slow
   por el bridge existente, fuera del camino caliente.
6. Slow selecciona sólo SOP/capacidad publicada, interpreta datos y produce
   C4 tipada según A04. Si faltan datos, solicita aclaración, no inventa.
7. A05 recibe C4 y usa PDP/Kernel. A06 resuelve revisión exacta si requiere.
8. Runtime ejecuta SOP/capacidad con C7/C8 y claims/receipts existentes.
9. Fast / vistas / tareas presentan el estado autorizado del mismo trabajo.

No implementar middleware, endpoint, store, bus, cuarto chat ni catálogo
de tools BA. A10 migra herramientas V1; BA no adapta el chat V1.
Si falta V2 gobernado para la intención empresarial, no ofrecer BA operativo.
El chat normal conserva sus funciones vigentes; no cambiar enrutado aquí.
Agente AG-UI externo no se considera autorizado para BA sin su binding probado.

### Enlace de evidencia

CognitiveRef real exige tenantId, kind existente, id y revision positiva.
El bridge SlowObservationBridge admite card/memory activos y de ámbito
autorizado, verifica recibo por verifyObservation (default false),
no toma texto crudo de conversación por evidencia.
A02 debe definir el proyector de un turno humano/recibo verificable.
No pasar inboxRef, threadId o documento como nueva clase de CognitiveRef.
Si no existe proyección autorizada para la referencia, bloquear BA.

Identidad actual cognition V2 requiere actorId === owner y membresía vigente.
Rol/persona de UI no amplía permisos. Si un caso requiere delegación real
o servicio, A05 y founder resuelven mandato; no forzar owner en payload.
Preservar contexto y evidencia de cada turno, sin mezclar chats ni personas.

### Contexto del espacio transversal

El usuario puede pedir "envía el recordatorio de esta cita" desde Agenda.
El espacio o registro visible puede aportar contexto, no autoridad.
Actualmente el hook común no envía ese identificador automáticamente.
Primera variante segura: la intención contiene referencia explícita o se
pide seleccionar registro; servidor valida su existencia y ámbito por PDP.
A10/A18 deciden cómo transportar una referencia de espacio ya existente.
No extender RunInput/C4 o view envelope por cuenta de BA.

useViewResolver es presentación y lectura contextual.
No tratar su respuesta, su HTTP 200 ni su intent como propuesta ejecutable.
Si la vista cambia mientras Slow trabaja, el trabajo conserva su ámbito
causal y las referencias revisadas. No sustituirlas por la última vista.
Cambiar de espacio dentro de la misma empresa no crea una segunda ejecución.

## 5. Identidad, continuidad y latencia

C11: no agregar trabajo al camino entre admisión y primer token.
No esperas a inventario de capacidades, RAG adicional, proveedores o Slow
síncronos por BA. A02 produce observación tras recibo, según el plano.
Mantener throttling de ~80 ms, revalidación de persona y timing actuales.
Comparar admitMs, snapshotMs, dispatchMs, firstTokenMs y totalMs
antes/después en misma configuración y carga; umbral según founder/C11.

Identidad causal se deriva de la intención durable y el ámbito autorizado.
runId/threadId/messageId ayudan a correlacionar, pero no son permiso.
C4 idempotencyKey la emite infraestructura, no el LLM; usar el mecanismo
canónico de A04/A05 y claim del runtime, no hash alternativo en UI.
Mismo intento causal y mismo contenido → mismo resultado/decisión.
Mismo intento causal con contenido distinto → conflicto.
Un nuevo runId no implica por sí mismo nueva autorización de efecto.
Una petición humana realmente nueva puede ser otra intención; no deduplicar
por texto de forma global (dos citas distintas podrían tener mismo texto).
Si se abre otro chat para revisar el mismo trabajo, referenciarlo por
receipt/task autorizado; no volver a enviar la solicitud automáticamente.

Al cambiar empresa, sesión o hilo: abortar stream y descartar respuestas
obsoletas según las guardas existentes. Ocultar vistas, notas, borradores,
aprobaciones y recibos del ámbito anterior hasta reconsulta autorizada.
Cerrar dock, cambiar vista o cancelar stream no cancela una tarea durable.
La cancelación empresarial es una acción propia del runtime, con permisos
y resultado explícito; no prometer revertir un efecto despachado.
Recarga o reconexión: consultar estado real por referencia autorizada,
no regenerar propuesta para descubrir si se ejecutó.
No persiste un ledger nuevo en navegador.

## 6. Presentación común de los cuatro casos

| BA | Entrada explícita posible | Evidencia que se muestra |
| --- | --- | --- |
| 021 FAQ | Responde al mensaje seleccionado | Borrador, revisión y aceptación proveedor. |
| 011 Primera respuesta | Prepara respuesta al lead | Vínculo, borrador y resultado autorizado. |
| 032 Reserva | Prepara cita para este servicio | Propuesta o reserva confirmada, por separado. |
| 012 Seguimiento | Programa seguimiento de este lead | Programado, pendiente, omitido o efecto real. |

Son ejemplos de intención, no comandos registrados ni botones nuevos.
Aprobación se obtiene del circuito C5/C6, no de texto "sí" libre
en otro hilo sin reviewId/revision y ámbito validado.
Una aprobación rechazada, revocada o caducada no se reusa.
Los mensajes de Fast se derivan de estados y recibos, nunca de promesas.
RUN_FINISHED sólo prueba turno terminado, no envío, reserva o entrega.
Accepted C5 indica admisión; accepted WhatsApp indica aceptación proveedor.
Confirmed requiere el contrato de efecto y recibo real.
Si no hay recibo disponible, comunicar que no está confirmado.
No crear nuevas tarjetas/eventos de estado hasta acuerdo con A10/A05.
Reutilizar tareas, vistas, timeline y recibos con autorización C10.

## 7. Aceptación propuesta para dos superficies

Complementa G01–G17 de MT04. No son tests ejecutados, no duplicar arnés.
Usar app real y dos empresas; QA navegador adicional sin confundir mock
de red con certificación del backend.

| Caso | Estímulo | Resultado verificable |
| --- | --- | --- |
| T01 | Principal solicita BA con V2 no gobernado | No se ofrece ejecución BA por fallback V1. |
| T02 | Lateral solicita la misma intención causal | Misma decisión/recibo, no nuevo efecto. |
| T03 | Hoja móvil abre/cierra durante stream | Estado común; no nuevo send ni efecto. |
| T04 | Cambia tenant antes de respuesta SSE | Aborto y ningún dato del ámbito anterior. |
| T05 | SSE con tenant/thread/run distintos | Rechazo, sin persistir texto ajeno. |
| T06 | EOF antes de RUN_FINISHED | Error; no éxito ni commit de texto parcial. |
| T07 | Referencia de hilo/adjunto ajeno | Denegación, cero propuesta operativa válida. |
| T08 | Vista aporta ID de registro ajeno | Rechazo PDP; vista no concede autoridad. |
| T09 | Persona o rol revocado durante espera | Revalidación; no efecto. |
| T10 | Mismo intento reabierto tras reload | Recibo consultado, sin repetir efecto. |
| T11 | Input distinto con misma clave causal | Conflicto; ningún efecto nuevo. |
| T12 | Aprobación de otro tenant/paso | Denegación, no ejecución. |
| T13 | Cambio de espacio con tarea admitida | Conserva ámbito causal original. |
| T14 | Cerrar dock o cancelar stream | No se afirma cancelación de tarea durable. |
| T15 | Historial global sin procedencia | No lectura/fallback ni ejecución BA. |
| T16 | Dos clientes guardan historial simultáneo | Contrato de concurrencia preservado. |
| T17 | Slow tarda o está indisponible | Fast no queda esperando; estado honesto. |
| T18 | Demo vs sesión real | No datos simulados ni efectos ficticios. |
| T19 | Proveedor aceptó pero entrega desconocida | Ambos chats muestran mismo estado real. |
| T20 | Nota/informe local y cambio de empresa | No se muestra contenido del otro ámbito. |

20 escenarios de integración. A01/A19/A10 son dueños de sus pruebas.
El gate BA añade evidencia del efecto comercial, no una suite paralela.
Latencia C11 se mide en comparables; no se ha medido aquí.

## 8. Handoff

- A02/A04: resolver evidencia de turno humano y selección C4 publicada.
- A05/A06: decidir correlación de intención/revisión y proyección de estado.
- A10: conservar hook y stream compartidos al migrar a V2.
- A19/A20/B01: verificar persistencia, concurrencia y estado local de sesión.
- A14/B02: visibilidad de evidencia y recibos; no lectura por ID sin PDP.
- Founder: elegir cuatro candidatos y resolver autoridad cron/evento;
  confirmar perfil de reserva y eventual activación.

MT06: revisar Code como frontera separada; no confundir code_run
con intención empresarial ni introducir credenciales del cliente en coder.

## 9. Bitácora y límites

2026-12-10 · MT05 · diseño de equivalencia principal/lateral/móvil.
Main no cambió respecto a MT04 en la lectura; A19 tiene trabajo separado.
Guías §9 leídas; no se modifica su rama ni se integra A19.
HEAD previo no devolvió runs push en conector; no equivale a CI verde.
No tests, QA navegador, medición C11, deploy ni clon real ejecutados.
Se mantiene gate de auditoría con clon real antes de cualquier código BA.
Un solo incremento documental, sin cambios de runtime, web o contratos.
No se certifican 100 SOPs; sólo diseño de integración de cuatro candidatos.
