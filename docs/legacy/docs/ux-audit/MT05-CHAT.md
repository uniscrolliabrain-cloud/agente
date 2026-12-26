# MT05 — Chat y presentación empresarial
Base fija: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Estudio estático. No Spatial, no modificación funcional ni nuevas ramas. Alcance: Chat actual y sus superficies compactas; no reconstruir arquitectura cognitiva.

## 1. Circuito real comprobado por lectura
App.tsx usa useChat y ChatPanel. ChatPanel.tsx activa ChatPanelUX por defecto (VITE_CHAT_UX_V2 !== false). ChatPanelUX conserva compositor único, MessageListUX, MessageBubbleUX, selectores y CognitionTimeline; CodeWorkDock y useCodeWork son circuito separado de encargos de código (auditar MT14). SidebarChat usa MessageList y ChatInput antiguos, por lo que existe divergencia de presentación. MobileChatSheet requiere inspección adicional de su composición.
useChat.ts: carga hilo, versión expectedUpdatedAt, revision de sesión, cancela en cambio de hilo, captura sesión; envía por api/chat.ts a POST /api/copilotkit/run, con threadId/runId, texto, roleId/personaId opcionales y workspaceReference opcional. api/chat.ts valida X-Tenant-Id de respuesta, aborta al cambiar sesión. api/chat-stream.ts exige RUN_STARTED/RUN_FINISHED correlacionados, rechaza errores y EOF sin terminal. useChat agrega deltas y herramientas, construye un ChatMessage final con ID local y persiste historial por PUT /api/threads/:id con CAS. Si persistencia incierta bloquea nuevos envíos. No relajar estos controles.
conversation.ts: líneas 151–155 delegan a cognitionV2 cuando habilitada o sirve persona; existen caminos legacy. runtime.ts de cognition/v2 autoriza perfil profesional/contexto, historial de servidor por persona, referencia workspace y revalida durante entrega. Líneas 447–454 filtran eventos de proveedor por publicTextEvent; línea 498 terminal. public-text-event.ts reconstruye eventos públicos mínimos de texto y descarta otros eventos de proveedor; esto protege razonamiento interno y debe mantenerse. No convertir metadatos de proveedor en presentación.
Presenter existente: apps/server/src/kernel/observers/presenter.ts puntúa thoughts por rol/confianza/atención y selecciona/composición primaria/secundaria; presenter-sse.ts extrae texto, no bloque visual. conversation.ts líneas 1218–1221 usa presenterText para texto persistido en camino legacy; 1294–1303 calcula presenterText y lo descarta (void). No afirmar que este presenter controla el stream de cognitionV2 ni que todo el camino esté conectado.
## 2. Componentes de presentación reutilizables
- packages/domain/src/views.ts RuntimeViewSpec: dashboard (hasta 6 KPI), queue/inbox (50 ítems), board (200 tarjetas), table (200 filas), detail (50 propiedades), form (50 campos). Son siete tipos; no hay gráfico temporal, calendario o recibo tipado en este contrato.
- packages/domain/src/view-envelope.ts ViewEnvelope añade tenant, fuente, entidad, procedencia, frescura y permisos. Validación coherencia de workspace/fuente, fechas y permisos; no eliminar.
- apps/web/src/view/ViewRenderer.tsx mapea siete tipos a templates; solo queue/inbox reciben onAction. No interpretar board/form como escritura ya disponible.
- api/workspaces.ts requireSessionView valida identidad/tenant/proveedor y permiso; useViewResolver.ts cancela solicitud anterior y llama POST /api/views/resolve.
- App.tsx handleResolveView retorna inmediatamente fuera de demo, porque resolver con intención libre no tiene workspace asociado. No quitar guard a ciegas: resolver desde referencia autorizada, no desde cada mensaje del usuario.
- ContextualPanel.tsx usa presentationSpec y comprueba canView, freshness, canAct y callback antes de actuar. Reutilizar la lógica; verificar módulo presentationSpec antes de cambios.
- ChatMessage (types/api.ts) carece de autoría empresarial confirmada, bloques estructurados, resultados/recibos y referencias de vistas. MessageBubbleUX pinta Markdown, avatar IA y ToolCallsGroup. Preview de adjunto siempre null en código inspeccionado y rama user no renderiza attachment. No afirmar preview funcional.
- ChatComposerUX: dictado navegador, upload, SOP, enviar/detener y delegación Code opcional. Limpia borrador inmediatamente después de onSend void: no recibe confirmación de admisión, puede perder texto en carrera. Preservar borrador por hilo y sesión, no copiarlo entre empresas.
- PersonaSelector: GET /api/agent-personas, chatSelectable, avatar y selección explícita. No acredita autoría de respuesta ni traspaso conversacional. useChat reinicia role/persona al cambiar hilo. No persistir una instancia computacional: solo contexto de conversación autorizado y referencia departamental.
- CognitionTimeline: consulta /api/cognition-v2/journey?after=cursor, polling, dedup eventId; en petición visible no se aporta threadId, por lo que no se acredita correspondencia con turno actual. No mostrar análisis recientes como actividad de esa conversación sin prueba de alcance.
- Thread API: GET/list, POST create, PATCH título/proyecto/responsable, PUT historial CAS, POST append, presencia. No hay resumen breve de progreso en interfaz Thread inspeccionada.

## 3. Hallazgos priorizados
P0: texto y presentación estructurada son circuitos separados; el chat no consume ViewEnvelope real por respuesta ni persiste referencia visual. No inferir datos o controles parseando Markdown generado. P0: avatar IA fijo y selector solicitado no acreditan quién respondió. La conversación «pásame con Marcos» no queda demostrada por selección manual. P0: no confundir RUN_FINISHED, aceptación, cierre de tarea y efecto empresarial. La cancelación de stream no acredita cancelación de trabajo durable. P0: historial visible se construye en cliente; no aceptar autoría, recibos o permisos suministrados por browser como evidencia. Verificar contrato servidor de persistencia antes de extender.
P1: ToolCallsGroup imprime t.name sin traducción; mensajes err.message / respuesta HTTP cruda se muestran en chat. Ocultar diagnóstico técnico, normalizar categorías. P1: useChat junta todos los deltas en un único assistantText e ignora messageId para agregación; la futura presentación multiinterlocutor necesita correlación por mensaje y orden. P1: finalAssistant usa ID generado local, no identidad del evento/recibo; vincular referencias de servidor sin romper historial. P1: send devuelve sin admisión en varias condiciones y compositor borra borrador; introducir resultado de admisión y reconciliación. P1: compactos y chat principal no comparten renderer; riesgo de capacidades inconsistentes. P2: sugerencias fijas pueden prometer acciones sin capacidad conectada; filtrar por funciones disponibles. No afirmar conexión real de voz, adjuntos, handoff ni acciones enriquecidas solo por presencia de controles.

## 4. Miniprogramas propuestos
| ID | Programa | Materialización concreta |
|---|---|---|
| CH01 | Conversación y borrador | conservar useChat y SSE; admisión explícita, borrador aislado por hilo, retry de lectura/historial sin repetir operación; estado y recibo confirmados |
| CH02 | Comunicación entre departamentos | Slow interpreta petición «pásame con Marcos», Kernel autoriza destino y contexto, Runtime materializa invocación efímera según SOP/configuración, Fast presenta evento público de conexión/autoría confirmado; selección manual reutiliza mismo contrato de autorización; no nuevo modelo por departamento |
| CH03 | Presentador empresarial | adaptador servidor de resultados públicos tipados y fuentes autorizadas a RuntimeViewSpec/ViewEnvelope; reutilizar presenter existente donde corresponda sin confundir selección de thought con autorización; nunca transmitir reasoning ni IDs internos por defecto |
| CH04 | Bloques visuales en chat | MessageBubbleUX + ViewRenderer y lógica de ContextualPanel; render de vistas verificadas por mensaje, identidad/tenant/frescura; texto alternativo si falla; sin HTML/JS generado |
| CH05 | Indicadores y consultas | reutilizar CM/ES/AP y futuros KPI de MT12; consultar fuente real con periodo/unidad/cobertura; una cifra→KPI, conjunto→dashboard, registros→tabla, estado→board; gráfica solo tras ampliar contrato tipado y comprobar datos |
| CH06 | Decisiones y formularios | mostrar datos exactos autorizados, validación, confirmar intención y enviar circuito Kernel/Runtime existente; canAct no sustituye autorización en servidor; no activar approve sin contenido informado |
| CH07 | Resultados y recibos | referencia server-issued a trabajo, artefacto o efecto verificado; texto conciso, enlace autorizado; actualización por consulta/evento confirmado; outcome_unknown explícito |
| CH08 | Archivos y documentos | upload existente, metadatos y referencia autorizada, vista/descarga real con permiso; no interpolar identificadores como autoridad; coordinar MT08 |
| CH09 | Historial y continuidad | título, resumen breve del estado del trabajo derivado de hechos confirmados, referencia de interlocutor/contexto de hilo y bloques persistidos; no inventar memoria de instancia; recuperar al reabrir; mantener CAS y separación tenant |
| CH10 | Estados y acciones rápidas | estados públicos reales de petición, conexión, ejecución, espera y respuesta; normalizar errores; acciones copiar, abrir, responder según contexto; mismo renderer para chat principal, lateral y móvil |
| CH11 | Secuencias conversacionales | propuesta futura de pulsación larga Enviar para editar secuencia de instrucciones, incluida S como entrada explícita; primera fase especificar borrador y controles, no activar automatización repetitiva hasta estudiar ejecución durable, cancelación, límites y permisos |

CH11 recoge requisito previo de producto; se deja diferido para respetar mandato de no desarrollar automatización avanzada. No asumir necesidad de once ramas: agrupar tras convergencia. CH03–07 constituyen el sistema compartido de impresión. CH02 depende del circuito transversal existente y debe recuperar lo que funcione, no recrearlo.

## 5. Contrato de impresión propuesto (no congelado)
Reutilizar ViewEnvelope como representación de datos empresariales. Añadir, solo si no existe contrato equivalente en ramas recuperables, referencia pública por bloque: messageId/turnId/runId correlacionados, tipo, referencia de vista/resultado emitida por servidor, autoría pública confirmada y estado de entrega. No duplicar tenant ni permisos como autoridad del cliente. El servidor resuelve origen y scope, emite bloques validados mediante eventos públicos separados de publicTextEvent; no aceptar eventos arbitrarios de proveedor. Mantener separación entre stream de texto y efectos confirmados.
Persistir referencia autorizada y versión/fecha de presentación en historial de servidor o almacenamiento existente tras verificar esquema; al reabrir, comprobar permiso actual y resolver. Para informe histórico diferenciar snapshot autorizado fechado de vista actualizada; no alterar silenciosamente respuesta histórica. Para widget vivo refrescar consulta al recibir evento empresarial confirmado; no sumar cifras en browser por eventos duplicados. Si referencia revocada, ocultar datos y mostrar aviso neutro.
Extensión mínima: tabla, dashboard, board, detail, inbox/queue primero; form lectura o escritura exclusivamente con circuito real. Gráficos, calendario, documentos, recibos, tarjetas multimedia requieren estudiar contrato y componente ya existente antes de añadir. Un mismo miniprograma se proyecta en workspace y chat, no dos fuentes de verdad.

## 6. Matriz de reglas de impresión
| Hecho | Qué imprime LAIA | Representación/acción |
|---|---|---|
| Petición admitida | «Estoy preparando tu respuesta» | estado breve, no éxito |
| Traspaso autorizado iniciado | «Conectando con Marcos…» | retrato publicado/initiales; solo tras evento real |
| Respuesta de Ventas confirmada | nombre Marcos y contenido | autoría confirmada por servidor, no por selector |
| Destino no disponible | «Ahora no puedo conectarte con Marcos» | alternativa autorizada, no suplantación |
| Consulta de cifra | «Este es el resultado» + periodo | KPI con unidad/cobertura |
| Comparación de cifras | explicación breve | dashboard o tabla; gráfico solo si contrato soportado |
| Listado empresarial | resumen de lo solicitado | tabla paginada o lista, no 200 filas sin navegación |
| Estado de trabajo | «Así va el trabajo» | tablero de lectura real, enlaces autorizados |
| Detalle de entidad | nombre y datos pertinentes | ficha detail |
| Información faltante | «Necesito [dato]» | formulario exacto o respuesta de texto |
| Decisión requerida | «¿Me autorizas a [acción exacta]?» | revisión vigente; rechazar/aprobar según capacidad real |
| Operación admitida | «He recibido tu encargo» | referencia de trabajo, no efecto |
| Efecto confirmado | «[Resultado concreto]» | recibo/enlace verificable |
| Resultado incierto | «Todavía no puedo confirmar si se ha realizado» | consulta/reconciliación, no repetir automáticamente |
| Archivo disponible | nombre, formato, acción abrir | adjunto autorizado |
| Cambio de dato empresarial | actualización del bloque vivo | invalidar y consultar fuente, no modificar snapshot histórico |
| Fuente parcial | «Esta es la información que tengo disponible» | cobertura visible, no cero falso |
| Error de lectura | «No he podido consultar esa información» | reintentar lectura; detalle técnico solo diagnóstico |
| Stream detenido | «He detenido la respuesta» | no afirmar cancelación de actividad |
| Historial no confirmado | «La respuesta no se ha guardado todavía» | conservar texto y recuperar antes de continuar |
| Permiso revocado | «Esta información ya no está disponible» | retirar bloque y acciones |
| Cambio de empresa/hilo | limpiar estado de presentación anterior | cancelar fetch, cargar scope correcto |

## 7. Lenguaje y controles
ChatPanelUX: «Turno en curso. El interlocutor solicitado no acredita por sí solo la autoría...» → estado breve neutral «Preparando la respuesta…», seguido de autoría solo confirmada. PersonaSelector: «Interlocutor seleccionado... La autorización se comprueba al enviar» → nombre/función seleccionados, no diagnóstico; si falla «No he podido consultar tu equipo». Evitar ID de persona como desambiguador visible; usar función empresarial verificada. Un selector discreto de departamento, no dos filas de botones permanentes; revisar role/persona semántica antes de eliminar selector, no perder permisos.
ChatComposerUX: placeholder «Pregunta lo que quieras o pide que ejecute un SOP...» → «¿En qué puedo ayudarte?». SopCatalogChip → Procedimientos, contextual; Code solo si disponibilidad y contexto. Mantener adjunto, micrófono, enviar/detener; acciones secundarias en contexto.
ToolCallsGroup: no nombres de funciones, duración técnica ni pasos internos por defecto; presentar etapas empresariales públicas únicamente cuando existen. CognitionTimeline: ocultar de chat general o mostrar actividad pertinente confirmada; diagnóstico en Observabilidad. MessageBubbleUX: avatar real cuando autoría confirmada; fallback neutral; no atribución ficticia. Errores HTTP/stream y CAS: categorías comprensibles, conservar diagnóstico con acceso autorizado. Mensajes Markdown seguros, sin interpretar código como UI ejecutable. Términos técnicos legítimos en conversación Code/Formación no son contaminación de interfaz.

## 8. Ejemplos de aceptación
1. Usuario «Pásame con Marcos» → estado de conexión solo tras autorización → respuesta firmada por Ventas → nuevo turno usa contexto autorizado según contrato; denegación no simula traspaso. No crear agente persistente.
2. «¿Qué tareas están en marcha?» → CM03 consulta real → dashboard/lista en chat → misma cifra y ámbito en Centro de mando → recarga conserva referencia y revalida permiso.
3. «Prepara un presupuesto» → propuesta/solicitud concreta → confirmar autorización si necesaria → Runtime ejecuta → resultado verificable o estado incierto → bloque de recibo; no confundir RUN_FINISHED con presupuesto enviado.
4. Usuario cambia de tenant durante entrega → abortar y no mostrar bloque del anterior; hilo reabierto con permiso revocado no recupera datos. Evento duplicado o fuera de orden no duplica resultado.
5. Error de red antes de admitir mensaje conserva borrador; terminal ausente no persiste respuesta como completada; CAS fallido no reenvía operación; detener respuesta no dice que trabajo externo fue cancelado.
6. Mismo bloque se lee en chat principal, lateral y móvil; navegación por teclado, scroll y adjuntos accesibles; no botones inertes ni jerga interna.

## 9. Plan posterior
A. Arqueología de contratos transversales/entregas de ramas y ruta real cognitionV2, persistencia de hilo y eventos de handoff. No congelar nuevo esquema hasta comparar código recuperable. B. CH01/09: useChat, api/chat-stream, api/threads, types/api, rutas/almacenamiento servidor verificados; admisión, correlación y persistencia. C. CH02: reutilizar implementación Slow/Kernel/Runtime/Fast existente; verificar circuito E2E y autoría. D. CH03–07: packages/domain/src/views.ts/view-envelope.ts, presenter.ts/presenter-sse.ts solo si aplica al camino activo, useViewResolver, api/workspaces, ViewRenderer, ContextualPanel, MessageBubbleUX y equivalentes compactos; no modificar filtro público de reasoning para pasar eventos arbitrarios. E. CH08 y CH10: composer, archivos, selectores, errores, móvil/lateral; coordinar MT08/11/14/15. F. CH11 diferido.
Pruebas: recuperar tests/core-07/chat-sse.test.ts y tests/cognition-v2-runtime.test.ts localizados; añadir pruebas de autoría, autorización, correlación, scope, render 7 tipos, persistencia/recarga, lectura de snapshots, acciones denegadas, duplicados, outcome_unknown, borrador, terminal, CAS y paridad móvil. No se ejecutaron pruebas.

## 10. Cierre
11 miniprogramas (1 diferido), 22 reglas de impresión. Se inspeccionaron contratos y puntos de conexión reales; no se verificó despliegue, todas las ramas, endpoints de escritura, integración completa del presenter en camino activo ni el handoff conversacional E2E. No hay modificación funcional. Siguiente MT06 Tareas y automatizaciones.
