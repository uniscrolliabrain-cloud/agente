<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Agntia Code

Programar desde la app: puente, Computer, terminales y vídeo. 80 archivos, 11.745 líneas. [Volver al mapa](../../CODIGO.md).

## apps/server/src/code

Agntia Code: el puente entre la app y el Computer donde se programa.

- [attachment-metadata.ts](../../../apps/server/src/code/attachment-metadata.ts) · 18 líneas · lo usan 4 · 1 prueba — Nombre y tipo de un adjunto de Agntia Code, comprobados. Dentro: `codeAttachmentMetadata`, `attachmentMetadata`, `CodeAttachmentMetadata`.
- [attachment-source.ts](../../../apps/server/src/code/attachment-source.ts) · 19 líneas · lo usa attachment-transfer.ts · 1 prueba — Busca en el servidor el archivo adjunto que se manda a Agntia Code. Dentro: `resolveCodeAttachment`.
- [attachment-store.ts](../../../apps/server/src/code/attachment-store.ts) · 58 líneas · lo usan 2 · 1 prueba — Guarda los adjuntos en una carpeta privada del Computer y comprueba que están enteros. Dentro: `stageCodeAttachment`, `inspectCodeAttachment`, `inspectCodeAttachments`.
- [attachment-transfer.ts](../../../apps/server/src/code/attachment-transfer.ts) · 48 líneas · lo usa app.ts · 1 prueba — Lleva los adjuntos de la app al Computer. Dentro: `transferCodeAttachment`, `transferCodeAttachments`.
- [attachment-vision.ts](../../../apps/server/src/code/attachment-vision.ts) · 13 líneas · lo usa attachment-source.ts · 1 prueba — Mira los bytes de una imagen antes de elegir cómo leerla. Dentro: `rasterImageType`.
- [bridge.ts](../../../apps/server/src/code/bridge.ts) · 525 líneas · se arranca aparte · 4 pruebas — Puente privado entre la app y el Computer del fundador: chats, ejecuciones, terminales y vídeo de Agntia Code. Dentro: `createCodeBridge`.
- [campaign.ts](../../../apps/server/src/code/campaign.ts) · 28 líneas · lo usa bridge.ts · 1 prueba — Lee las pruebas de una campaña de código, con nombres de archivo fijos. Dentro: `readCampaign`, `campaignPrompt`.
- [chat-history.ts](../../../apps/server/src/code/chat-history.ts) · 99 líneas · lo usa bridge.ts · 1 prueba — Guarda y lee los turnos del chat de Agntia Code. Dentro: `findChatReceipt`, `saveChatTurn`, `chatTurns`, `chatSessions`, `ChatTurn`.
- [chat.html](../../../apps/server/src/code/chat.html) · 241 líneas — Pantalla sencilla de Agntia Code que sirve el propio puente.
- [cli.ts](../../../apps/server/src/code/cli.ts) · 144 líneas · se arranca aparte — Entrada de Agntia Code por consola dentro del Computer.
- [codex-app-server.ts](../../../apps/server/src/code/codex-app-server.ts) · 287 líneas · lo usa cli.ts — Habla con Codex mediante su protocolo oficial. Dentro: `CodexAppServerProtocol`.
- [codex-fake-server.cjs](../../../apps/server/src/code/codex-fake-server.cjs) · 152 líneas — Codex de mentira para las pruebas.
- [continuity.ts](../../../apps/server/src/code/continuity.ts) · 24 líneas · lo usa cli.ts · 1 prueba — Recuerda la sesión del fundador y su conversación entre arranques. Dentro: `bindCodeSession`.
- [control.ts](../../../apps/server/src/code/control.ts) · 37 líneas · lo usa bridge.ts · 4 pruebas — Controles del puente: permisos, parar y continuar. No es un aislamiento del sistema. Dentro: `controlsSchema`, `defaultControls`, `readControls`, `writeControls`, `sprintSchema`.
- [inspect.ts](../../../apps/server/src/code/inspect.ts) · 35 líneas · se arranca aparte — Consulta por consola lo que ha guardado Agntia Code. Solo lee.
- [lease.ts](../../../apps/server/src/code/lease.ts) · 48 líneas · lo usan 2 · 1 prueba — Dice quién tiene el turno de escritura en la máquina. Dentro: `checkoutLeasePath`, `inspectLease`, `LeaseState`.
- [mcp-probe.mjs](../../../apps/server/src/code/mcp-probe.mjs) · 37 líneas — Comprueba en local el protocolo MCP, sin ejecutar herramientas.
- [native-session.ts](../../../apps/server/src/code/native-session.ts) · 52 líneas · lo usan 2 · 1 prueba — Recuerda la conversación propia del motor para cada sesión y carpeta. Dentro: `readNativeBinding`, `readSessionNative`, `writeNativeBinding`, `NativeEngine`, `NativeBinding`.
- [output.ts](../../../apps/server/src/code/output.ts) · 32 líneas · lo usan 2 · 1 prueba — Vuelve a leer la salida guardada de una ejecución, solo líneas completas. Dentro: `replayCodeOutput`.
- [providers.ts](../../../apps/server/src/code/providers.ts) · 74 líneas · lo usan 4 · 3 pruebas — Configura Codex como motor de código, a través de OpenRouter. Dentro: `codexArguments`, `codexFounderArguments`, `codexAppServerArguments`, `codingEnvironment`, `codexEnvironment`.
- [runner.ts](../../../apps/server/src/code/runner.ts) · 159 líneas · lo usan 2 · 1 prueba — Lanza y vigila el proceso del motor de código en el Computer. Dentro: `CodeRunner`, `CodeEngine`, `CodeRunProtocol`, `CodeCommand`.
- [state.ts](../../../apps/server/src/code/state.ts) · 8 líneas · lo usan 2 — Carpetas donde Agntia Code guarda su estado. Dentro: `codeStateRoot`, `codeReposRoot`, `codeBridgePort`, `codeBridgeHost`.
- [terminal-client.ts](../../../apps/server/src/code/terminal-client.ts) · 24 líneas · lo usan 2 · 1 prueba — El puente habla con el proceso de los terminales por su socket. Solo recibe datos: un terminal comprometido no puede hacer que el puente ejecute nada. Dentro: `socketTerminalRequest`, `TerminalRequest`.
- [terminal-control.ts](../../../apps/server/src/code/terminal-control.ts) · 226 líneas · lo usan 4 · 1 prueba — Lo que Agentia Code (Codex) puede hacer con los terminales del fundador: verlos, leerlos, escribir y pedir que le avisen. Dentro: `redactSecrets`, `NOTICE_PREFIX`, `TERMINAL_INSTRUCTIONS`, `TerminalControl`, `TerminalRun`.
- [terminal-host.ts](../../../apps/server/src/code/terminal-host.ts) · 102 líneas · se arranca aparte · 1 prueba — El proceso que tiene los terminales. Escucha solo en un socket del contenedor: el puente entra por ahi, y los hooks de Claude avisan por ahi. Dentro: `createTerminalHost`.
- [terminals.ts](../../../apps/server/src/code/terminals.ts) · 304 líneas · lo usan 3 · 1 prueba — Varias sesiones de terminal reales sobre tmux. Siguen vivas aunque se cierre el movil. Dentro: `TERMINAL_ID`, `MAX_TERMINALS`, `TERMINAL_KEYS`, `TERMINAL_AGENTS`, `isAgent`.
- [tool-client.mjs](../../../apps/server/src/code/tool-client.mjs) · 21 líneas — Cliente con el que el motor pide herramientas, sin ver las llaves.
- [tool-gateway.ts](../../../apps/server/src/code/tool-gateway.ts) · 67 líneas · lo usa bridge.ts · 1 prueba — Puerta de herramientas de Agntia Code: operaciones concretas y con permiso, nunca órdenes libres. Dentro: `ToolGateway`, `Operation`.
- [video-control.ts](../../../apps/server/src/code/video-control.ts) · 479 líneas · lo usan 2 · 1 prueba — El editor de video visto por dos lados: el panel del fundador y Agentia Code (Codex). Dentro: `VIDEO_ID`, `VIDEO_PIECE`, `VIDEO_INSTRUCTIONS`, `VideoControl`, `VideoAsset`.
- [video-media-session.ts](../../../apps/server/src/code/video-media-session.ts) · 96 líneas · lo usa app.ts · 1 prueba — Permiso corto para que el reproductor pida el vídeo ligero. Dentro: `MEDIA_COOKIE`, `MEDIA_COOKIE_PATH`, `MEDIA_TTL_MS`, `MEDIA_KINDS`, `mediaPathParts`.
- [video-timing.ts](../../../apps/server/src/code/video-timing.ts) · 121 líneas · lo usa video-control.ts · 1 prueba — Cálculo del tiempo de un montaje, igual en el puente y en el panel. Dentro: `TIMING_EPS`, `segmentLength`, `transitionSeconds`, `segmentStarts`, `planLength`.
- [worktree.ts](../../../apps/server/src/code/worktree.ts) · 35 líneas · lo usa bridge.ts · 1 prueba — Crea la copia de trabajo de git de cada sesión. Dentro: `sessionWorktree`.

## apps/server/src/code/cognition

Contexto y diario propios de Agntia Code.

- [context.ts](../../../apps/server/src/code/cognition/context.ts) · 51 líneas · lo usa session.ts · 1 prueba — Elige qué contexto recibe Agntia Code. Dentro: `prepareCodeContext`.
- [focus.ts](../../../apps/server/src/code/cognition/focus.ts) · 44 líneas · solo lo usan pruebas · 1 prueba — Puntúa en qué recursos está el trabajo de código. Dentro: `assessCodeFocus`, `CodeFocus`.
- [journal.ts](../../../apps/server/src/code/cognition/journal.ts) · 92 líneas · lo usan 4 · 4 pruebas — Diario de lo que pasa en Agntia Code, separado de los datos de la empresa. Dentro: `CodeJournal`.
- [observer.ts](../../../apps/server/src/code/cognition/observer.ts) · 45 líneas · lo usan 2 · 1 prueba — Decide qué avances de una ejecución merece la pena contar. Dentro: `codeProgressSchema`, `observeCodeProgress`, `CodeProgress`, `CodeNotice`.
- [prompt.ts](../../../apps/server/src/code/cognition/prompt.ts) · 29 líneas · lo usa cli.ts · 1 prueba — Añade el contexto recuperado a la petición, como antecedente y no como orden. Dentro: `buildCodePrompt`.
- [session.ts](../../../apps/server/src/code/cognition/session.ts) · 55 líneas · lo usan 5 · 3 pruebas — Junta lo ejecutado en una sesión con su contexto. Dentro: `CodeCognitiveSession`.

## apps/web/src/components/code-work

Encargos de código desde el chat.

- [CodeWorkDock.tsx](../../../apps/web/src/components/code-work/CodeWorkDock.tsx) · 53 líneas · lo usan 2 — Trabajos de codigo encargados desde el chat: estado, ultimos eventos y, si el coder pide permiso, la pregunta con Si / No. Dentro: `CodeWorkDock`.
- [code-work.css](../../../apps/web/src/components/code-work/code-work.css) · 17 líneas · lo usan 2 — Tarjetas compactas sobre el compositor. Usa los tokens v2.
- [model.ts](../../../apps/web/src/components/code-work/model.ts) · 48 líneas · lo usan 4 · 1 prueba — Logica pura de la vista de trabajos de codigo (testeable sin DOM). Tipo estructural minimo: el modelo no depende del cliente HTTP (se testea en Node). Dentro: `statusLabel`, `isActive`, `needsDecision`, `pollInterval`, `tone`.
- [useCodeWork.ts](../../../apps/web/src/components/code-work/useCodeWork.ts) · 74 líneas · lo usan 2 — Estado compartido de los trabajos de codigo del usuario. Dentro: `useCodeWork`.

## apps/web/src/workspaces/code-v1

Agntia Code en la app.

- [CodeApp.tsx](../../../apps/web/src/workspaces/code-v1/CodeApp.tsx) · 8 líneas · lo usa visual-composition.tsx — Pantalla directa de Agntia Code, solo para el fundador. Dentro: `CodeApp`.
- [code-data.ts](../../../apps/web/src/workspaces/code-v1/code-data.ts) · 855 líneas · lo usan 5 — Repositorios inventados para la demostración. Dentro: `ORG`, `READ_DATE`, `REPOS`, `TOTAL_TESTS`, `TOTAL_ISSUES`.
- [code.css](../../../apps/web/src/workspaces/code-v1/code.css) · 3081 líneas — Estilos principales de Agntia Code.

## apps/web/src/workspaces/code-v1/adapters

Comunicación con el puente, terminales, voz y vídeo.

- [CodeTerminals.ts](../../../apps/web/src/workspaces/code-v1/adapters/CodeTerminals.ts) · 111 líneas · lo usan 5 · 1 prueba — Los terminales reales, vistos desde el navegador. Mismo origen, misma sesion y mismas comprobaciones que el resto de Agentia Code. Dentro: `listTerminals`, `createTerminal`, `closeTerminal`, `pasteInTerminal`, `resizeTerminal`.
- [CodeTransport.ts](../../../apps/web/src/workspaces/code-v1/adapters/CodeTransport.ts) · 52 líneas · lo usa useCodeLive.ts · 1 prueba — Comunicación con el puente de Agntia Code. Dentro: `createCodeTransport`, `userTurnsToMessages`, `CodeSession`, `CodeTurn`, `CodeAttachmentRef`.
- [CodeVideo.ts](../../../apps/web/src/workspaces/code-v1/adapters/CodeVideo.ts) · 221 líneas · lo usan 5 · 2 pruebas — El editor de video visto desde el navegador. Misma sesion y mismas comprobaciones que los terminales. Dentro: `listVideos`, `createVideo`, `readVideo`, `renderVideo`, `polishVideo`.
- [hands-free.ts](../../../apps/web/src/workspaces/code-v1/adapters/hands-free.ts) · 21 líneas · lo usa useHandsFree.ts · 1 prueba — Reglas del modo manos libres. Dentro: `SEND_AFTER_MS`, `joinSpeech`, `spokenCommand`.
- [terminal-touch.ts](../../../apps/web/src/workspaces/code-v1/adapters/terminal-touch.ts) · 68 líneas · lo usan 3 · 1 prueba — Reglas de los gestos y la seleccion tactil, sin navegador: asi se prueban solas. Dentro: `EDGE`, `classifyGesture`, `swipeResult`, `swipeOffset`, `ownTouches`.
- [video-edit.ts](../../../apps/web/src/workspaces/code-v1/adapters/video-edit.ts) · 156 líneas · lo usan 3 · 1 prueba — Cuentas del editor sin pantalla: aspecto de un instante, ediciones con el dedo y repeticion de pasos. Dentro: `MIN_CUT`, `clamp`, `round`, `FONT_RATIO`, `cutAt`.
- [video-timing.ts](../../../apps/web/src/workspaces/code-v1/adapters/video-timing.ts) · 121 líneas · lo usan 4 — Unico calculo del tiempo en TypeScript, igual que agntia/timing.py. Lo usan el puente y el panel; los casos compartidos viven en video-timing.cases.json. Dentro: `TIMING_EPS`, `segmentLength`, `transitionSeconds`, `segmentStarts`, `planLength`.

## apps/web/src/workspaces/code-v1/components

Pantallas y piezas de Agntia Code.

- [BuildWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/BuildWorkspace.tsx) · 20 líneas · ningún archivo lo importa — Pantallas de proyectos y sesiones, de ejemplo. Dentro: `BuildWorkspace`, `BuildView`.
- [CanonicalCodeChat.tsx](../../../apps/web/src/workspaces/code-v1/components/CanonicalCodeChat.tsx) · 30 líneas · lo usan 2 — Chat de Agntia Code dentro de la app. Dentro: `CanonicalCodeChat`, `CanonicalCodeChatProps`.
- [CanonicalCodeExecution.tsx](../../../apps/web/src/workspaces/code-v1/components/CanonicalCodeExecution.tsx) · 76 líneas · lo usa CanonicalCodeChat.tsx — Encargar trabajos de código al runtime. Dentro: `CanonicalCodeExecution`.
- [CodeBrand.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeBrand.tsx) · 38 líneas · lo usan 2 — Emblema de Agntia Code. Dentro: `CodeBrand`.
- [CodeChatShell.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeChatShell.tsx) · 212 líneas · lo usa CodeApp.tsx — Armazón del chat de Agntia Code. Dentro: `CodeChatShell`.
- [CodeComposer.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeComposer.tsx) · 112 líneas · lo usan 4 — Caja de escritura, modelo y adjuntos. Dentro: `previewModels`, `CodeModelSelect`, `CodeComposer`, `CodeEngine`, `CodeModel`.
- [CodeMessage.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeMessage.tsx) · 50 líneas · lo usan 4 — Un mensaje, su actividad y sus aprobaciones. Dentro: `ApprovalCard`, `CodeMessage`, `CodeActivity`, `CodeApproval`, `CodeMessageData`.
- [CodePermissions.tsx](../../../apps/web/src/workspaces/code-v1/components/CodePermissions.tsx) · 37 líneas · lo usan 3 — Permisos y autonomía. Dentro: `permissionGroups`, `CodePermissions`, `PermissionMode`, `PermissionPolicy`, `AutonomyControls`.
- [GovernedCampaigns.tsx](../../../apps/web/src/workspaces/code-v1/components/GovernedCampaigns.tsx) · 98 líneas · lo usa CanonicalCodeChat.tsx — Campañas de código y sus turnos. Dentro: `GovernedCampaigns`.
- [LearningWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/LearningWorkspace.tsx) · 27 líneas · ningún archivo lo importa — Pantallas de aprendizaje, de ejemplo. Dentro: `LearningWorkspace`, `LearningView`.
- [PublishWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/PublishWorkspace.tsx) · 19 líneas · ningún archivo lo importa — Pantallas de publicación, de ejemplo. Dentro: `PublishWorkspace`, `PublishView`.
- [QualityWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/QualityWorkspace.tsx) · 25 líneas · ningún archivo lo importa — Pantallas de pruebas, de ejemplo. Dentro: `QualityWorkspace`, `QualityView`.
- [TechnicalWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/TechnicalWorkspace.tsx) · 24 líneas · ningún archivo lo importa — Pantallas técnicas, de ejemplo. Dentro: `TechnicalWorkspace`, `TechnicalView`.
- [TerminalPanel.tsx](../../../apps/web/src/workspaces/code-v1/components/TerminalPanel.tsx) · 91 líneas · lo usa CodeChatShell.tsx — El panel de abajo: tirador, terminales deslizando, boton X/+ y teclas. Dentro: `TerminalPanel`.
- [TerminalScreen.tsx](../../../apps/web/src/workspaces/code-v1/components/TerminalScreen.tsx) · 261 líneas · lo usa TerminalPanel.tsx — Un terminal: xterm.js pinta; los dedos, el teclado del movil y la seleccion son nuestros. Dentro: `TerminalScreen`, `ScreenKeys`.
- [VideoPanel.tsx](../../../apps/web/src/workspaces/code-v1/components/VideoPanel.tsx) · 263 líneas · lo usa CodeChatShell.tsx — El panel de video: reproductor instantaneo, linea de tiempo, pasos del agente y subidas. Dentro: `VideoPanel`.
- [VideoPlayer.tsx](../../../apps/web/src/workspaces/code-v1/components/VideoPlayer.tsx) · 427 líneas · lo usa VideoPanel.tsx — Reproductor instantaneo: dos `video` con las copias ligeras se alternan sobre un unico reloj, con los mismos efectos, titulos y subtitulos que pondra el motor al exportar, y una linea de tiempo que se edita con el dedo. Dentro: `Swatches`, `Slider`, `VideoPlayer`, `Selection`, `VideoPlayerProps`.
- [WorkspacePrimitives.tsx](../../../apps/web/src/workspaces/code-v1/components/WorkspacePrimitives.tsx) · 31 líneas · lo usan 6 — Piezas comunes de esas pantallas. Dentro: `WorkspacePage`, `WorkspaceSection`, `WorkspaceSearch`, `WorkspaceRow`, `WorkspaceTable`.

## apps/web/src/workspaces/code-v1/hooks

Estado en vivo de Agntia Code.

- [useCodeLive.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodeLive.ts) · 344 líneas · lo usa CodeChatShell.tsx — Conexión en vivo con Agntia Code. Dentro: `connectionProblem`, `useCodeLive`.
- [useCodePreview.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodePreview.ts) · 20 líneas · lo usa CodeChatShell.tsx — Conversación de ejemplo. Dentro: `useCodePreview`, `PreviewConversation`.
- [useCodeTerminals.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodeTerminals.ts) · 93 líneas · lo usan 2 — Que terminales hay, cual se ve y cuanto ocupa el panel. Dentro: `terminalError`, `useCodeTerminals`, `CodeTerminals`.
- [useCodeVideo.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodeVideo.ts) · 251 líneas · lo usan 2 — Que montaje se ve, que esta haciendo el agente, pasos nuevos y subidas del movil. Dentro: `useCodeVideo`, `CodeVideo`.
- [useHandsFree.ts](../../../apps/web/src/workspaces/code-v1/hooks/useHandsFree.ts) · 106 líneas · lo usa CodeChatShell.tsx — Dictar y que se envie solo tras una pausa. Usa el mismo reconocimiento que el chat normal. Dentro: `useHandsFree`, `VoiceState`, `HandsFree`.
- [useVideoReplay.ts](../../../apps/web/src/workspaces/code-v1/hooks/useVideoReplay.ts) · 45 líneas · lo usa VideoPanel.tsx — Repite en el panel los pasos del agente, en orden, desde el estado anterior hasta el nuevo. Dentro: `useVideoReplay`.

## apps/web/src/workspaces/code-v1/styles

Estilos de Agntia Code.

- [code-shell.css](../../../apps/web/src/workspaces/code-v1/styles/code-shell.css) · 87 líneas · lo usan 2 — Estilos del armazón de Agntia Code.
- [code-terminal.css](../../../apps/web/src/workspaces/code-v1/styles/code-terminal.css) · 30 líneas · lo usan 2 — Panel del terminal, dentro de Agentia Code.
- [code-video.css](../../../apps/web/src/workspaces/code-v1/styles/code-video.css) · 103 líneas · lo usa VideoPanel.tsx — Panel de video: reproductor instantaneo, linea de tiempo y barra del agente.
- [workspace-system.css](../../../apps/web/src/workspaces/code-v1/styles/workspace-system.css) · 10 líneas · lo usa WorkspacePrimitives.tsx — Estilos comunes de sus pantallas.
