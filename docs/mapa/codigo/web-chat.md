<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Aplicación: chat y componentes

El chat, la voz, las llamadas, los menús y las piezas que se repiten. 167 archivos, 21.804 líneas. [Volver al mapa](../CODIGO.md).

## apps/web/src/asistente

Asistente de voz: «hey Laia» y reconocer solo tu voz.

- [Asistente.tsx](../../../apps/web/src/asistente/Asistente.tsx) · 228 líneas · lo usan 2 — «hey Laia»: escucha mientras la aplicación está delante y contesta en corto. Dentro: `reachable`, `Asistente`, `AssistantChat`.
- [AsistentePage.tsx](../../../apps/web/src/asistente/AsistentePage.tsx) · 113 líneas · lo usa SettingsMenu.tsx — Ajustes del asistente de voz. Dentro: `AsistentePage`.
- [ajustes.ts](../../../apps/web/src/asistente/ajustes.ts) · 26 líneas · lo usan 4 — Lo que cada persona ha elegido, en su móvil. Dentro: `SLEEP_MS`, `choicesNow`, `choose`, `report`, `useChoices`.
- [asistente.css](../../../apps/web/src/asistente/asistente.css) · 46 líneas · lo usan 2 — Estilos del asistente de voz.
- [huella.ts](../../../apps/web/src/asistente/huella.ts) · 68 líneas · lo usan 4 · 1 prueba — «solo mi voz»: convierte un trozo de audio en una huella y la compara con la guardada. Dentro: `features`, `to16k`, `trimmed`, `join`, `unit`.
- [huella.worker.ts](../../../apps/web/src/asistente/huella.worker.ts) · 20 líneas · se arranca aparte — La cuenta de la huella va aparte para no parar la pantalla.
- [motor.ts](../../../apps/web/src/asistente/motor.ts) · 176 líneas · lo usa Asistente.tsx · 1 prueba — Qué pasa desde que se oye un nombre hasta que contesta. Sin pantalla ni micrófono: lo que necesita del móvil le llega por «puertos», y así se puede probar entero. Dentro: `QUIET`, `Told`, `FOLLOW_MS`, `Asistente`, `Utterance`.
- [nombres.ts](../../../apps/web/src/asistente/nombres.ts) · 109 líneas · lo usan 5 · 2 pruebas — A quién se llama y qué se le pide. Solo texto: ni micrófono ni pantalla. Dentro: `TOOLS`, `isTool`, `WAKE_NAMES`, `labelOf`, `VOCABULARY`.
- [oido.ts](../../../apps/web/src/asistente/oido.ts) · 57 líneas · lo usan 2 — El oído del móvil. Reconoce los nombres aquí dentro: hasta oír uno, no sale nada de sonido. Dentro: `loadEar`, `openHearing`, `record`, `Heard`, `Ear`.
- [quien.ts](../../../apps/web/src/asistente/quien.ts) · 26 líneas · lo usan 2 — La huella de voz de esta persona. Vive en este móvil: no se envía a ningún sitio. Dentro: `readPrint`, `savePrint`, `forgetPrint`, `markOf`.

## apps/web/src/chat-flow

Cómo aparece el texto del chat, a ritmo de lectura.

- [Demo.tsx](../../../apps/web/src/chat-flow/Demo.tsx) · 104 líneas · se arranca aparte — Página de demo (/chat-flow-demo.html, solo en desarrollo). Usa la misma lista de mensajes que el chat; únicamente la red es simulada.
- [config.ts](../../../apps/web/src/chat-flow/config.ts) · 33 líneas · lo usan 4 · 1 prueba — Todos los valores del texto del asistente, en un solo sitio. Tiempos en milisegundos. Dentro: `CHAT_FLOW`, `ChatFlowConfig`.
- [demo-stream.ts](../../../apps/web/src/chat-flow/demo-stream.ts) · 34 líneas · lo usa Demo.tsx · 2 pruebas — Respuesta simulada para la demo y las mediciones. Sin red. Dentro: `sampleText`, `schedule`, `Pattern`.
- [planner.ts](../../../apps/web/src/chat-flow/planner.ts) · 69 líneas · lo usa LiveInk.tsx · 1 prueba — Capa de ritmo. Recibe palabras completas con su hora de llegada y decide cuántas se ven en cada instante. Dentro: `FlowPlanner`.

## apps/web/src/components

Piezas de la app: chat, menús, barras, ajustes y móvil.

- [AgentCreateModal.tsx](../../../apps/web/src/components/AgentCreateModal.tsx) · 182 líneas · lo usan 4 — Alta rapida de un rol de agente. Se extrajo de AgentsView para poder abrir el mismo formulario desde "Hoy" sin duplicar el contrato con POST /api/agent/roles. Dentro: `AgentCreateModal`.
- [AntesalaSwitch.tsx](../../../apps/web/src/components/AntesalaSwitch.tsx) · 28 líneas · lo usa SettingsMenu.tsx — Enciende o apaga la antesala: con ella apagada, los cambios van directos a la app. Dentro: `AntesalaSwitch`.
- [AppShell.tsx](../../../apps/web/src/components/AppShell.tsx) · 79 líneas · lo usa App.tsx — Marco de la app: columna lateral, contenido y chat. Dentro: `AppShell`.
- [ApprovalModal.tsx](../../../apps/web/src/components/ApprovalModal.tsx) · 249 líneas · lo usa App.tsx — Ventana para revisar y decidir aprobaciones. Dentro: `ApprovalModal`.
- [AttachmentPreview.tsx](../../../apps/web/src/components/AttachmentPreview.tsx) · 42 líneas · ningún archivo lo importa — Vista de un adjunto. Dentro: `AttachmentPreview`.
- [Avisos.tsx](../../../apps/web/src/components/Avisos.tsx) · 19 líneas · lo usa Pulgar.tsx — Los avisos en una hoja que sube desde abajo: tocar uno lo marca como leído y abre su trabajo. Dentro: `Avisos`.
- [BotonIdioma.tsx](../../../apps/web/src/components/BotonIdioma.tsx) · 29 líneas · lo usa SettingsMenu.tsx — La bandera de Ajustes, al lado del sol y la luna: se toca o se desliza y cambia el idioma de la app. Dentro: `BotonIdioma`.
- [BrandMark.tsx](../../../apps/web/src/components/BrandMark.tsx) · 74 líneas · lo usan 24 — Emblema y nombre de la marca. Dentro: `BrandMark`, `BrandLockup`.
- [BrowserPushSetting.tsx](../../../apps/web/src/components/BrowserPushSetting.tsx) · 64 líneas · lo usa SettingsMenu.tsx — Deja elegir si este navegador muestra avisos al cerrar la aplicación. Dentro: `BrowserPushSetting`.
- [CallFacesPage.tsx](../../../apps/web/src/components/CallFacesPage.tsx) · 111 líneas · lo usa SettingsMenu.tsx — Ajustes Voces y caras: con qué voz y con qué cara llama cada profesional. Dentro: `CallFacesPage`.
- [CallTimes.tsx](../../../apps/web/src/components/CallTimes.tsx) · 26 líneas · lo usan 2 — Dónde se van los segundos de cada respuesta. Se enciende en Ajustes Voces y caras. Dentro: `CopyTimes`, `CallTimes`.
- [ChatErrorNotice.tsx](../../../apps/web/src/components/ChatErrorNotice.tsx) · 16 líneas · lo usan 3 — Aviso único para el chat completo y el panel. Dentro: `ChatErrorNotice`.
- [ChatInput.tsx](../../../apps/web/src/components/ChatInput.tsx) · 366 líneas · lo usan 2 — Caja donde se escribe o dicta el mensaje. Dentro: `ChatInput`.
- [ChatPanel.tsx](../../../apps/web/src/components/ChatPanel.tsx) · 144 líneas · lo usa App.tsx — Pantalla completa del chat. Dentro: `ChatPanel`.
- [CommandCenterEditorialView.tsx](../../../apps/web/src/components/CommandCenterEditorialView.tsx) · 99 líneas · lo usa App.tsx — Carga los datos del Centro de mando. Dentro: `CommandCenterEditorialView`, `CommandCenterPresentation`.
- [CommandPalette.tsx](../../../apps/web/src/components/CommandPalette.tsx) · 195 líneas · lo usa App.tsx — Buscador rápido para ir a cualquier sitio. Dentro: `CommandPalette`.
- [CompanyBrandSettings.tsx](../../../apps/web/src/components/CompanyBrandSettings.tsx) · 97 líneas · lo usa SettingsMenu.tsx — Permite al propietario editar la marca de su empresa desde Ajustes. Dentro: `CompanyBrandSettings`.
- [ComposerKeys.tsx](../../../apps/web/src/components/ComposerKeys.tsx) · 144 líneas · lo usan 2 — Las teclas de la derecha del cajón, iguales en el chat completo y en el panel. Vacío: micrófono. Dentro: `nextVoiceMode`, `keepFocus`, `foldKeyboard`, `useQueuedSend`, `ComposerKeys`.
- [ContextualPanel.tsx](../../../apps/web/src/components/ContextualPanel.tsx) · 62 líneas · lo usa App.tsx — Panel que enseña una vista del servidor junto al chat. Dentro: `ContextualPanel`.
- [CookieBanner.tsx](../../../apps/web/src/components/CookieBanner.tsx) · 158 líneas · lo usan 2 — Aviso y preferencias de cookies. Dentro: `CookieBanner`.
- [DesktopChatDock.tsx](../../../apps/web/src/components/DesktopChatDock.tsx) · 103 líneas · lo usan 2 — Chat lateral de escritorio, con ancho ajustable. Dentro: `DesktopChatDock`.
- [FilaAgentes.tsx](../../../apps/web/src/components/FilaAgentes.tsx) · 38 líneas · lo usa SidebarV2.tsx — «Chat» y «Equipo» en el menú: al deslizarlos pasan por los nombres de tus agentes y tocar abre su chat. Dentro: `FilaAgentes`.
- [FloatingDictation.tsx](../../../apps/web/src/components/FloatingDictation.tsx) · 154 líneas · lo usa CompanyNotebook.tsx — Botón flotante para dictar sobre un bloque. Dentro: `FloatingDictation`, `FloatingDictationProps`.
- [GastoSheet.tsx](../../../apps/web/src/components/GastoSheet.tsx) · 46 líneas · lo usa ModelsPage.tsx — Lo gastado hoy, esta semana y este mes, por agente y por modelo. Sale encima de Ajustes › Modelos. Dentro: `GastoSheet`.
- [InkTitle.tsx](../../../apps/web/src/components/InkTitle.tsx) · 22 líneas · lo usan 12 — Título que aparece palabra a palabra. Dentro: `InkTitle`.
- [InstallAppNotice.tsx](../../../apps/web/src/components/InstallAppNotice.tsx) · 17 líneas · lo usa App.tsx — Ofrece instalar AgntiaPro al abrir el espacio desde el navegador del móvil. Dentro: `InstallAppNotice`.
- [JuegoSettings.tsx](../../../apps/web/src/components/JuegoSettings.tsx) · 56 líneas · lo usa SettingsMenu.tsx — Ajustes › Espacio de juegos: el fundador crea las dos primeras cuentas del espacio de Gonzo, el juego y Agntia Code. Dentro: `JuegoSettings`.
- [KnowledgeCamera.tsx](../../../apps/web/src/components/KnowledgeCamera.tsx) · 275 líneas · lo usan 2 — Graba un vídeo para que el equipo lo pueda leer. Dentro: `KnowledgeCamera`, `CaptureDialog`.
- [LearningReview.tsx](../../../apps/web/src/components/LearningReview.tsx) · 74 líneas · lo usa SettingsMenu.tsx — Muestra las recetas observadas y permite revisar un borrador de forma explícita. Dentro: `LearningReview`.
- [LiveCall.tsx](../../../apps/web/src/components/LiveCall.tsx) · 316 líneas · lo usa App.tsx — Llamada y videollamada con los profesionales. Dentro: `agentFor`, `LiveCall`, `CallChat`.
- [MenuAbajo.tsx](../../../apps/web/src/components/MenuAbajo.tsx) · 49 líneas · lo usa Pulgar.tsx — El menú del móvil: sube desde abajo hasta el 60% y deja el chat encima, para hablar y ordenar a la vez. Dentro: `MenuAbajo`.
- [MessageBubble.tsx](../../../apps/web/src/components/MessageBubble.tsx) · 97 líneas · lo usa MessageList.tsx — Un mensaje del chat clásico.
- [MessageList.tsx](../../../apps/web/src/components/MessageList.tsx) · 57 líneas · lo usa ChatPanel.tsx — Lista de mensajes del chat clásico. Dentro: `MessageList`.
- [MobileAudioNote.tsx](../../../apps/web/src/components/MobileAudioNote.tsx) · 43 líneas · lo usa SidebarChat.tsx — Nota de voz en el móvil. Dentro: `MobileAudioNote`, `AudioNote`.
- [MobileChatActions.tsx](../../../apps/web/src/components/MobileChatActions.tsx) · 107 líneas · lo usa ChatInput.tsx — Botones del chat en el móvil: llamar, vídeo y archivos. Dentro: `MobileChatActions`.
- [MobileChatCall.tsx](../../../apps/web/src/components/MobileChatCall.tsx) · 164 líneas · lo usan 2 — Pantalla de llamada de prueba en el móvil. Dentro: `MobileChatCall`, `MobileCallMode`, `MobileCallReport`.
- [MobileChatSheet.css](../../../apps/web/src/components/MobileChatSheet.css) · 480 líneas · lo usan 2 — Estilos de la hoja del chat en el móvil.
- [MobileChatSheet.tsx](../../../apps/web/src/components/MobileChatSheet.tsx) · 268 líneas · lo usan 2 — Hoja inferior arrastrable, como el panel de Google Maps. Dentro: `MobileChatSheet`.
- [MobileSheetDiagnostics.tsx](../../../apps/web/src/components/MobileSheetDiagnostics.tsx) · 89 líneas · lo usa App.tsx — Medidas de la hoja del móvil para arreglar fallos. Dentro: `MobileSheetDiagnostics`.
- [MobileVoiceButton.tsx](../../../apps/web/src/components/MobileVoiceButton.tsx) · 147 líneas · ningún archivo lo importa — Botón de voz del móvil. Dentro: `MobileVoiceButton`.
- [ModelsPage.tsx](../../../apps/web/src/components/ModelsPage.tsx) · 73 líneas · lo usa SettingsMenu.tsx — Ajustes Modelos: arriba se pasan los agentes con el dedo; debajo, el modelo del que está en el centro. Dentro: `ModelsPage`.
- [NavGroup.tsx](../../../apps/web/src/components/NavGroup.tsx) · 70 líneas · lo usa SidebarV2.tsx — «Mi espacio» y «Mi empresa» en el menú: se pliegan tocando su nombre y sus entradas se reordenan como las demás. Dentro: `NavGroup`.
- [NotificationsDropdown.tsx](../../../apps/web/src/components/NotificationsDropdown.tsx) · 172 líneas · lo usa TopBarV2.tsx — Campana en el topbar con lista. Dentro: `NotificationsDropdown`, `subscribeNotificationsSSE`.
- [PersonaSelector.tsx](../../../apps/web/src/components/PersonaSelector.tsx) · 101 líneas · lo usan 2 — Elige con qué profesional se habla. Dentro: `PersonaSelector`.
- [Pulgar.tsx](../../../apps/web/src/components/Pulgar.tsx) · 306 líneas · lo usa App.tsx — Lo de abajo en el móvil: cinco botones con capas, la caja del chat siempre a la vista y la pestaña que sube y baja la pantalla. Dentro: `Pulgar`, `PulgarProps`.
- [RoleSelector.tsx](../../../apps/web/src/components/RoleSelector.tsx) · 58 líneas · lo usan 2 — Elige el rol del chat. Dentro: `RoleSelector`.
- [SettingsMenu.css](../../../apps/web/src/components/SettingsMenu.css) · 137 líneas · lo usa SettingsMenu.tsx — Hoja inferior en móvil, panel bajo la tuerca en escritorio.
- [SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) · 444 líneas · lo usa App.tsx — Un solo sitio para cuenta, color, conexiones y cierre de sesión. Dentro: `SettingsMenu`.
- [SidebarChat.tsx](../../../apps/web/src/components/SidebarChat.tsx) · 240 líneas · lo usan 4 — Chat dentro de la columna lateral. Dentro: `SidebarChat`, `DockChat`.
- [SidebarListPanel.tsx](../../../apps/web/src/components/SidebarListPanel.tsx) · 113 líneas · lo usan 2 — Lista de la columna lateral con altura ajustable. Dentro: `SIDEBAR_LIST_MIN_HEIGHT`, `SidebarListPanel`.
- [SidebarThreads.tsx](../../../apps/web/src/components/SidebarThreads.tsx) · 397 líneas · lo usan 2 — Lista compacta de conversaciones con menu por hilo. Cada fila mide una linea + meta, para que la columna no parezca una pila de tarjetas. Dentro: `SidebarThreads`, `ThreadPatch`.
- [SidebarV2.tsx](../../../apps/web/src/components/SidebarV2.tsx) · 537 líneas · lo usan 16 — Columna lateral: conversaciones, proyectos y accesos. Dentro: `SidebarV2`, `AppView`.
- [SpaceNotConnected.tsx](../../../apps/web/src/components/SpaceNotConnected.tsx) · 36 líneas · lo usa App.tsx — Estado honesto de un espacio sin capa de datos real en una sesion real: no se muestran datos de ejemplo mezclados con la empresa. Dentro: `SpaceNotConnected`.
- [SuggestionChips.tsx](../../../apps/web/src/components/SuggestionChips.tsx) · 28 líneas · lo usan 2 — Sugerencias para empezar. Dentro: `SuggestionChips`.
- [TaskDetailModal.tsx](../../../apps/web/src/components/TaskDetailModal.tsx) · 165 líneas · lo usa App.tsx — Detalle de una tarea. Dentro: `TaskDetailModal`.
- [TaskTimeline.tsx](../../../apps/web/src/components/TaskTimeline.tsx) · 53 líneas · lo usa TaskDetailModal.tsx — Timeline vertical del plan de la tarea. Dentro: `TaskTimeline`.
- [TelemetryHealthPanel.tsx](../../../apps/web/src/components/TelemetryHealthPanel.tsx) · 41 líneas · lo usa RealObservability.tsx — Estado de la telemetría. Dentro: `TelemetryHealthPanel`.
- [ToolCallsGroup.tsx](../../../apps/web/src/components/ToolCallsGroup.tsx) · 43 líneas · lo usan 3 — Herramientas que ha usado el agente, agrupadas. Dentro: `ToolCallsGroup`.
- [TopBarV2.tsx](../../../apps/web/src/components/TopBarV2.tsx) · 143 líneas · lo usa App.tsx · 1 prueba — Barra superior: empresa, búsqueda y ajustes. Dentro: `TopBarV2`.
- [WhatsAppIcon.tsx](../../../apps/web/src/components/WhatsAppIcon.tsx) · 7 líneas · ningún archivo lo importa — Icono de WhatsApp. Dentro: `WhatsAppIcon`.
- [WorkspaceLoadBoundary.tsx](../../../apps/web/src/components/WorkspaceLoadBoundary.tsx) · 34 líneas · lo usa App.tsx — Evita que un fallo al cargar un espacio deje la app en blanco. Dentro: `WorkspaceLoadBoundary`.
- [command-palette.css](../../../apps/web/src/components/command-palette.css) · 18 líneas · lo usa CommandPalette.tsx — El buscador general, con el mismo aire que las hojas de la app.
- [composer-keys.css](../../../apps/web/src/components/composer-keys.css) · 39 líneas · lo usa ComposerKeys.tsx — Teclas del cajón: el micrófono se desliza a la izquierda al aparecer enviar.
- [cookie-consent.css](../../../apps/web/src/components/cookie-consent.css) · 235 líneas · lo usa CookieBanner.tsx — Pieza fija, sin empujar el layout, coherente con Legal V1.
- [fila-agentes.css](../../../apps/web/src/components/fila-agentes.css) · 14 líneas · lo usa FilaAgentes.tsx — Sin resumen.
- [floating-dictation.css](../../../apps/web/src/components/floating-dictation.css) · 23 líneas · lo usa FloatingDictation.tsx — Estilos del dictado flotante.
- [knowledge-camera.css](../../../apps/web/src/components/knowledge-camera.css) · 58 líneas · lo usa KnowledgeCamera.tsx — Conocimiento: mismo lenguaje visual de Ajustes, sin una paleta paralela.
- [live-call.css](../../../apps/web/src/components/live-call.css) · 57 líneas · lo usa LiveCall.tsx — La llamada ocupa la pantalla; cambia de persona con un fundido.
- [menu-abajo.css](../../../apps/web/src/components/menu-abajo.css) · 34 líneas · lo usa MenuAbajo.tsx — Lista de dos bloques que sube desde abajo, con el chat encima.
- [menu-filas.ts](../../../apps/web/src/components/menu-filas.ts) · 60 líneas · lo usan 2 · 1 prueba — Lo que hay en el menú de abajo: cada sitio con una explicación muy corta y lo que lleva dentro. Dentro: `QUE`, `filas`, `alcanza`, `DE_LA_EMPRESA`, `coloca`.
- [mi-empresa.ts](../../../apps/web/src/components/mi-empresa.ts) · 8 líneas · lo usa SidebarV2.tsx · 2 pruebas — Lo de la empresa que está siempre en el menú. Lo demás se abre desde Aplicaciones. Dentro: `MI_EMPRESA`.
- [mi-espacio.ts](../../../apps/web/src/components/mi-espacio.ts) · 13 líneas · lo usan 2 · 2 pruebas — Lo de cada persona, siempre a la vista y en el mismo sitio: menú, Apps y buscador. Dentro: `MI_ESPACIO`.
- [pulgar.css](../../../apps/web/src/components/pulgar.css) · 118 líneas · lo usa Pulgar.tsx — Lo de abajo en el móvil: botones redondos, caja del chat y pestaña de la pantalla.

## apps/web/src/components/chat

Piezas de un mensaje: editar, copiar, versiones y espera.

- [AgentTimeline.tsx](../../../apps/web/src/components/chat/AgentTimeline.tsx) · 88 líneas · lo usan 2 — Lo hablado antes con este agente, cosido en orden: cada trozo con su título, su fecha y dos líneas; al tocarlo se lee entero. Dentro: `dayOf`, `AgentTimeline`, `pieceStarts`, `PieceBreak`, `TimelineActions`.
- [CognitionTimeline.tsx](../../../apps/web/src/components/chat/CognitionTimeline.tsx) · 67 líneas · lo usan 2 — Análisis recientes de los agentes. Dentro: `CognitionTimeline`.
- [InlineResponseEditor.tsx](../../../apps/web/src/components/chat/InlineResponseEditor.tsx) · 159 líneas · lo usan 8 — Editar una respuesta en el propio chat. Dentro: `InlineResponseEditor`, `ResponseEdit`.
- [ResponseActions.tsx](../../../apps/web/src/components/chat/ResponseActions.tsx) · 79 líneas · lo usan 3 — Botones de una respuesta: copiar, compartir y escuchar. Dentro: `ResponseActions`.
- [ResponseHistory.tsx](../../../apps/web/src/components/chat/ResponseHistory.tsx) · 41 líneas · lo usan 2 — Versiones de una respuesta. Dentro: `ResponseHistory`.
- [SentMessage.tsx](../../../apps/web/src/components/chat/SentMessage.tsx) · 21 líneas · lo usan 2 — Mensaje enviado por la persona. Dentro: `SentMessage`.
- [ThinkingSpiral.tsx](../../../apps/web/src/components/chat/ThinkingSpiral.tsx) · 16 líneas · lo usan 2 — Animación de espera. Dentro: `ThinkingSpiral`.
- [agent-timeline.css](../../../apps/web/src/components/chat/agent-timeline.css) · 20 líneas · lo usa AgentTimeline.tsx — Línea del tiempo de un agente: usa las filas y los colores que ya tiene la lista de chats.
- [response-format.ts](../../../apps/web/src/components/chat/response-format.ts) · 21 líneas · lo usa InlineResponseEditor.tsx · 1 prueba — Pone formato a un trozo de respuesta. Dentro: `formatResponseRange`, `ResponseFormat`.
- [sent-attachment.css](../../../apps/web/src/components/chat/sent-attachment.css) · 17 líneas · lo usa SentMessage.tsx — Estilos del adjunto enviado.
- [sent-text.ts](../../../apps/web/src/components/chat/sent-text.ts) · 7 líneas · lo usan 3 · 1 prueba — Limpia el texto de un mensaje con archivo. Dentro: `sentText`.
- [thinking-spiral.css](../../../apps/web/src/components/chat/thinking-spiral.css) · 5 líneas · lo usa ThinkingSpiral.tsx — Estilos de la animación de espera.

## apps/web/src/components/chat-ux-v2

El chat actual.

- [ChatComposerUX.tsx](../../../apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx) · 286 líneas · lo usa ChatPanelUX.tsx — Caja de escritura del chat actual. Dentro: `ChatComposerUX`.
- [ChatOptions.tsx](../../../apps/web/src/components/chat-ux-v2/ChatOptions.tsx) · 43 líneas · lo usa ChatPanelUX.tsx — La conversación queda limpia y nada se pierde: profesionales, rol, ideas, procedimientos y análisis siguen aquí, en un menú que se abre al pedirlo. Dentro: `ChatOptions`.
- [ChatPanelUX.tsx](../../../apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx) · 161 líneas · lo usan 2 — El chat actual completo: saludo, mensajes y caja. Dentro: `ChatPanelUX`, `ChatUXState`.
- [ChatUXFrame.tsx](../../../apps/web/src/components/chat-ux-v2/ChatUXFrame.tsx) · 12 líneas · lo usan 2 — Marco del chat actual, que se adapta a su ancho. Dentro: `ChatUXFrame`.
- [LiveInk.tsx](../../../apps/web/src/components/chat-ux-v2/LiveInk.tsx) · 77 líneas · lo usan 2 — Capa de pintado: enseña las palabras que decide el planificador. Dentro: `LiveInk`.
- [Markdown.tsx](../../../apps/web/src/components/chat-ux-v2/Markdown.tsx) · 431 líneas · lo usan 4 · 3 pruebas — Render seguro de markdown basico a nodos React. No usa dangerouslySetInnerHTML ni dependencias nuevas. Dentro: `readable`, `inkBlocks`, `inkBeats`, `InkMarkdown`, `InkBlock`.
- [MessageBubbleUX.tsx](../../../apps/web/src/components/chat-ux-v2/MessageBubbleUX.tsx) · 138 líneas · lo usan 2 — Un mensaje del chat actual.
- [MessageListUX.tsx](../../../apps/web/src/components/chat-ux-v2/MessageListUX.tsx) · 216 líneas · lo usan 3 — Lista de mensajes del chat actual. Dentro: `MessageListUX`.
- [SopCatalogChip.tsx](../../../apps/web/src/components/chat-ux-v2/SopCatalogChip.tsx) · 35 líneas · lo usa ChatOptions.tsx — Botón para ver los procedimientos de la empresa desde el chat. Dentro: `SopCatalogChip`.
- [chat-ux-v2.css](../../../apps/web/src/components/chat-ux-v2/chat-ux-v2.css) · 1235 líneas · lo usan 3 — Refinamiento visual scopeado. No modifica index.css global. Tokens del design system AgntiaPro, sin segunda paleta.
- [content.ts](../../../apps/web/src/components/chat-ux-v2/content.ts) · 41 líneas · lo usa ChatOptions.tsx — Copy de los chips, alineado con ChatPanel. Los roles y la cronología se leen de sus componentes reales. Dentro: `CHIPS_DEFAULT`, `CHIPS_BY_ROLE`, `SIDE_CHAT_IDEAS`, `ChatChip`.
- [sop-catalog-model.ts](../../../apps/web/src/components/chat-ux-v2/sop-catalog-model.ts) · 9 líneas · lo usa SopCatalogChip.tsx · 1 prueba — Lee esa lista de procedimientos. Dentro: `parseSopCatalog`, `SopSummary`.

## apps/web/src/components/command-center

Piezas del Centro de mando.

- [AddMemberModal.tsx](../../../apps/web/src/components/command-center/AddMemberModal.tsx) · 119 líneas · lo usan 3 — Alta de una persona por el owner. Dentro: `AddMemberModal`.
- [BriefingCard.tsx](../../../apps/web/src/components/command-center/BriefingCard.tsx) · 73 líneas · lo usan 2 — Resumen de la jornada. Dentro: `briefingText`, `BriefingCard`.
- [CompanyChanges.tsx](../../../apps/web/src/components/command-center/CompanyChanges.tsx) · 48 líneas · lo usan 2 — Lo último que se ha guardado en proyectos, documentos y oportunidades. Dentro: `CompanyChanges`.
- [GovernedReviewInbox.tsx](../../../apps/web/src/components/command-center/GovernedReviewInbox.tsx) · 96 líneas · lo usan 2 — Bandeja de lo que espera aprobación. Dentro: `GovernedReviewInbox`.
- [SampleDashboardLegacy.tsx](../../../apps/web/src/components/command-center/SampleDashboardLegacy.tsx) · 449 líneas · lo usan 3 — Contenido de ejemplo del centro de mando. Dentro: `SampleDashboardLegacy`.
- [TeamToday.tsx](../../../apps/web/src/components/command-center/TeamToday.tsx) · 36 líneas · lo usan 2 — Qué busca hoy cada profesional y qué tiene previsto, con acceso a su ficha. Dentro: `teamLine`, `TeamToday`.
- [company-changes.ts](../../../apps/web/src/components/command-center/company-changes.ts) · 15 líneas · lo usa CompanyChanges.tsx · 1 prueba — Sin resumen. Dentro: `latestChanges`, `Change`.
- [labels.ts](../../../apps/web/src/components/command-center/labels.ts) · 65 líneas · lo usan 20 — Etiquetas y filtros del centro de mando. Dentro: `ROLE_LABEL`, `statusLabel`, `statusTone`, `humanKind`, `isWaiting`.
- [team-today.css](../../../apps/web/src/components/command-center/team-today.css) · 11 líneas · lo usa TeamToday.tsx — Estilos del equipo de hoy.

## apps/web/src/components/command-center-editorial-legacy

Centro de mando anterior.

- [CommandCenterEditorial.tsx](../../../apps/web/src/components/command-center-editorial-legacy/CommandCenterEditorial.tsx) · 307 líneas · lo usa CommandCenterEditorialView.tsx — Composición editorial del Centro de Mando. Dentro: `CommandCenterEditorial`, `CommandCenterEditorialProps`.
- [EditorialFrame.tsx](../../../apps/web/src/components/command-center-editorial-legacy/EditorialFrame.tsx) · 11 líneas · lo usa CommandCenterEditorial.tsx — Marco del Centro de mando anterior. Dentro: `EditorialFrame`.
- [command-center-editorial.css](../../../apps/web/src/components/command-center-editorial-legacy/command-center-editorial.css) · 585 líneas · lo usa EditorialFrame.tsx — CENTRO DE MANDO · EDITORIAL V2 (cce-legacy-*) Namespace aislado: todo vive bajo .cce-legacy-root.

## apps/web/src/components/command-center-editorial-legacy/components

Bloques del Centro de mando anterior.

- [EditorialAttention.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialAttention.tsx) · 113 líneas · lo usa CommandCenterEditorial.tsx — Requiere tu atención. Una decisión se revisa con el flujo existente (`onReviewTask`, ApprovalInbox): aquí no se aprueba nada directamente. Dentro: `AttentionCard`, `EditorialAttention`.
- [EditorialBriefing.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialBriefing.tsx) · 38 líneas · lo usa CommandCenterEditorial.tsx — Briefing de LAIA como pieza protagonista. Dentro: `EditorialBriefing`.
- [EditorialFeed.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialFeed.tsx) · 78 líneas · lo usa CommandCenterEditorial.tsx — "Lo que te has perdido": feed cronológico construido con las tareas recientes del tenant, ordenadas por `updatedAt` verificable. Dentro: `EditorialFeed`.
- [EditorialFilters.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialFilters.tsx) · 38 líneas · lo usa CommandCenterEditorial.tsx — Perspectivas del día. Mismos cinco filtros que la vista original, con el mismo estado y las mismas etiquetas: solo cambia la lectura visual. Dentro: `EditorialFilters`.
- [EditorialHero.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialHero.tsx) · 86 líneas · lo usa CommandCenterEditorial.tsx — Cabecera editorial: identidad de la empresa, rol, alta de personas/agentes y actualización. Dentro: `EditorialHero`.
- [EditorialKpis.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialKpis.tsx) · 67 líneas · lo usa CommandCenterEditorial.tsx — Cifras abiertas con separadores. Cada KPI escribe el mismo estado de filtro que la vista original: no hay dos verdades sobre qué se está mirando. Dentro: `EditorialKpis`.
- [EditorialOperational.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialOperational.tsx) · 187 líneas · lo usa CommandCenterEditorial.tsx — Estado operativo: seis bloques con el mismo contenido que producción (agentes, en marcha, aprobaciones, equipo, incidencias, actividad). Dentro: `EditorialOperational`.
- [EditorialPanels.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialPanels.tsx) · 107 líneas · lo usa CommandCenterEditorial.tsx — Equipo y agentes: mismos datos, mismos permisos y mismos enlaces de salida que la vista original. Dentro: `EditorialPanels`.
- [EditorialSheet.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialSheet.tsx) · 86 líneas · lo usa EditorialOperational.tsx — Hoja inferior para móvil: mismo contenido que el detalle de escritorio, con foco inicial, Escape, cierre por fondo y devolución del foco al disparador. Dentro: `EditorialSheet`.
- [EditorialStates.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialStates.tsx) · 111 líneas · lo usan 5 — Piezas compartidas del Centro de Mando editorial. Solo presentación: reciben datos y callbacks ya resueltos por la vista. Dentro: `SectionHeader`, `Notice`, `SampleBanner`, `ErrorState`, `LoadingState`.
- [EditorialWork.tsx](../../../apps/web/src/components/command-center-editorial-legacy/components/EditorialWork.tsx) · 105 líneas · lo usa CommandCenterEditorial.tsx — Trabajo en marcha y terminado, versión anterior. Dentro: `EditorialRunning`, `EditorialDone`.

## apps/web/src/components/legal

Página legal.

- [LegalV1.tsx](../../../apps/web/src/components/legal/LegalV1.tsx) · 452 líneas · lo usan 2 — Página legal con todos los documentos. Dentro: `LegalV1`.
- [legal-content.ts](../../../apps/web/src/components/legal/legal-content.ts) · 280 líneas · lo usa LegalV1.tsx — Textos publicados en agntiapro.com el 2026-11-21, recuperados literalmente de las seis páginas vigentes. Dentro: `LEGAL_DOCS`, `LegalSection`, `LegalDoc`.
- [legal-v1.css](../../../apps/web/src/components/legal/legal-v1.css) · 1378 líneas · lo usa LegalV1.tsx — Estilos de la página legal.

## apps/web/src/components/login-v3

Pantalla de acceso.

- [AgntiaAccess.tsx](../../../apps/web/src/components/login-v3/AgntiaAccess.tsx) · 46 líneas · lo usa LoginV3.tsx — «Continuar con Agntia»: dirección y contraseña propias, encima de Google y GitHub. Dentro: `AgntiaAccess`, `Estrenar`.
- [LoginV3.tsx](../../../apps/web/src/components/login-v3/LoginV3.tsx) · 659 líneas · lo usa App.tsx — Pantalla de acceso. Dentro: `LoginV3`, `LoginV3Props`.
- [agntia-tokens.css](../../../apps/web/src/components/login-v3/agntia-tokens.css) · 19 líneas · lo usan 2 — Colores y medidas de la pantalla de acceso.
- [login-v3.css](../../../apps/web/src/components/login-v3/login-v3.css) · 1209 líneas · lo usa LoginV3.tsx — Estilos del acceso.

## apps/web/src/components/team

Alta de personas del equipo.

- [AddTeamModal.tsx](../../../apps/web/src/components/team/AddTeamModal.tsx) · 214 líneas · lo usa TeamWorkspace.tsx — Alta de una persona o activacion de un agente. Dentro: `AddTeamModal`.
- [data.ts](../../../apps/web/src/components/team/data.ts) · 117 líneas · lo usan 5 — Modelo de la vista "Equipo": personas y agentes IA en la misma ficha. Dentro: `STATUS_LABEL`, `initialsOf`, `teamFromOverview`, `teamMemberFromRole`, `TeamKind`.

## apps/web/src/shared/attachments

Adjuntos del chat.

- [useAttachment.ts](../../../apps/web/src/shared/attachments/useAttachment.ts) · 33 líneas · lo usan 2 — Un adjunto de un mensaje. Dentro: `useAttachment`, `AttachState`.
- [useAttachments.ts](../../../apps/web/src/shared/attachments/useAttachments.ts) · 53 líneas · lo usa CodeComposer.tsx — Varios adjuntos, de uno en uno. Dentro: `MAX_CHAT_ATTACHMENTS`, `useAttachments`, `AttachmentItem`.

## apps/web/src/shared/drafts

Borradores del chat.

- [chat-draft.ts](../../../apps/web/src/shared/drafts/chat-draft.ts) · 45 líneas · lo usan 3 · 1 prueba — Borrador de cada conversación. Dentro: `EMPTY_DRAFT`, `addSuggestion`, `threadKey`, `setDraftText`, `clearAttachment`.
- [draft-shelf.ts](../../../apps/web/src/shared/drafts/draft-shelf.ts) · 29 líneas · lo usan 3 · 1 prueba — Lo que se está escribiendo pertenece a su conversación. Vive solo en memoria y muere al cambiar de sesión: no se guarda texto privado en el navegador. Dentro: `DraftShelf`.
- [response-drafts.ts](../../../apps/web/src/shared/drafts/response-drafts.ts) · 7 líneas · lo usa InlineResponseEditor.tsx — Ediciones a medias de una respuesta. Dentro: `responseDrafts`, `ResponseDraft`.
- [useChatDraft.ts](../../../apps/web/src/shared/drafts/useChatDraft.ts) · 32 líneas · lo usan 2 — Borrador y archivo del chat, compartidos entre panel y pantalla. Dentro: `useChatDraft`.

## apps/web/src/transversal

Cambio de interlocutor en el chat.

- [InterlocutorLine.tsx](../../../apps/web/src/transversal/InterlocutorLine.tsx) · 16 líneas · lo usan 3 — Con quién hablas ahora mismo, en cualquiera de los chats de la web. Dentro: `InterlocutorLine`, `ChatInterlocutor`.
- [InterlocutorTransition.tsx](../../../apps/web/src/transversal/InterlocutorTransition.tsx) · 22 líneas · lo usa InterlocutorLine.tsx — Aviso de que ahora atiende otra persona. Dentro: `InterlocutorTransition`.
- [TransversalInbox.tsx](../../../apps/web/src/transversal/TransversalInbox.tsx) · 41 líneas · lo usan 2 — Lo que llega aunque hables con otro: encargos terminados y mensajes del equipo. Dentro: `TransversalInbox`.
- [custom-event.ts](../../../apps/web/src/transversal/custom-event.ts) · 8 líneas · lo usan 2 · 1 prueba — Lee el aviso de cambio de interlocutor. Dentro: `parseInterlocutorEvent`.
- [interlocutor-reducer.ts](../../../apps/web/src/transversal/interlocutor-reducer.ts) · 62 líneas · lo usan 2 · 1 prueba — Estado de quién atiende la conversación. Dentro: `initialInterlocutorState`, `reduce`, `endInterlocutorRun`, `reconcileInterlocutor`, `InterlocutorState`.
- [useInterlocutor.ts](../../../apps/web/src/transversal/useInterlocutor.ts) · 19 líneas · lo usa useChat.ts — Quién atiende la conversación actual. Dentro: `useInterlocutor`.

## apps/web/src/ux

Gestos: ordenar, dividir pantalla, deslizar y dictar.

- [OrderGhost.tsx](../../../apps/web/src/ux/OrderGhost.tsx) · 27 líneas · lo usan 8 — Las dos piezas visuales que el gesto necesita y que no pueden vivir dentro de un hook: la pieza que sigue al puntero y el anuncio para lectores de pantalla. Dentro: `OrderGhost`, `OrderAnnounce`.
- [SplitPane.tsx](../../../apps/web/src/ux/SplitPane.tsx) · 99 líneas · lo usa ObservabilityApp.tsx — Dos vistas a la vez, con el mismo comportamiento que en la app: a la derecha en escritorio, arriba en móvil, separador ajustable con el puntero y con las flechas. Dentro: `SplitDropHint`, `SplitPane`.
- [meta-order.css](../../../apps/web/src/ux/meta-order.css) · 58 líneas · lo usa OrderGhost.tsx — La misma lectura que en la app: la pieza que sigue al puntero y una línea callada en la fila donde va a caer.
- [speech-recognition.ts](../../../apps/web/src/ux/speech-recognition.ts) · 44 líneas · lo usan 8 · 1 prueba — Dictado con el micrófono del navegador. Dentro: `dictating`, `onDictation`, `speechRecognitionConstructor`, `collectSpeech`, `SpeechRecognitionLike`.
- [split-pane.css](../../../apps/web/src/ux/split-pane.css) · 125 líneas · lo usa SplitPane.tsx — La misma lectura que en la app: una línea callada con un tirador corto en el centro, y el panel secundario con su propio borde.
- [useOrderedList.ts](../../../apps/web/src/ux/useOrderedList.ts) · 379 líneas · lo usan 8 — Un solo gesto de orden para toda la capa compartida. Dentro: `useOrderedList`, `OrderDrag`, `OrderDropMarker`, `OrderedList`.
- [useRailSwipe.ts](../../../apps/web/src/ux/useRailSwipe.ts) · 78 líneas · lo usan 4 — Un solo gesto para abrir y cerrar los menús laterales. Deslizar desde el borde izquierdo hacia el centro abre el menú; deslizar hacia el borde lo cierra. Dentro: `useRailSwipe`.

## apps/web/src/voces

- [Voces.tsx](../../../apps/web/src/voces/Voces.tsx) · 148 líneas · lo usa App.tsx — Ventanita flotante para hablar en directo con tres voces y cambiar de una a otra sin colgar ni dejar de usar la app. Dentro: `Voces`, `ChatVoces`.
- [charla.ts](../../../apps/web/src/voces/charla.ts) · 186 líneas · lo usan 2 · 1 prueba — Lleva una llamada con una voz en directo: conecta, cambia de voz sin colgar, mide lo que tarda y encarga a Agntia lo que haga falta. Dentro: `Charla`, `Linea`, `Donde`, `Enchufe`, `Puertos`.
- [estado.ts](../../../apps/web/src/voces/estado.ts) · 11 líneas · lo usan 4 — Guarda si la ventana de voces está abierta y si hay una llamada en marcha, para que lo sepa toda la app. Dentro: `showVoces`, `setTalking`, `useVoces`.
- [sonido.ts](../../../apps/web/src/voces/sonido.ts) · 44 líneas · lo usa Voces.tsx — Abre el micrófono y el altavoz de las voces en directo, a la velocidad de sonido que piden (24 kHz). Dentro: `RATE`, `pcm16`, `openSound`, `Sonido`.
- [voces.css](../../../apps/web/src/voces/voces.css) · 38 líneas · lo usa Voces.tsx — Ventanita flotante: no tapa la app ni atrapa el foco.
