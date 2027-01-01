<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Agntia Code

Programar desde la app: puente, Computer, terminales y vídeo. 128 archivos, 15.390 líneas. [Volver al mapa](../CODIGO.md).

## apps/server/src/code

Agntia Code: el puente entre la app y el Computer donde se programa.

- [attachment-metadata.ts](../../../apps/server/src/code/attachment-metadata.ts) · 18 líneas · lo usan 4 · 1 prueba — Nombre y tipo de un adjunto de Agntia Code, comprobados. Dentro: `codeAttachmentMetadata`, `attachmentMetadata`, `CodeAttachmentMetadata`.
- [attachment-source.ts](../../../apps/server/src/code/attachment-source.ts) · 19 líneas · lo usa attachment-transfer.ts · 1 prueba — Busca en el servidor el archivo adjunto que se manda a Agntia Code. Dentro: `resolveCodeAttachment`.
- [attachment-store.ts](../../../apps/server/src/code/attachment-store.ts) · 58 líneas · lo usan 2 · 1 prueba — Guarda los adjuntos en una carpeta privada del Computer y comprueba que están enteros. Dentro: `stageCodeAttachment`, `inspectCodeAttachment`, `inspectCodeAttachments`.
- [attachment-transfer.ts](../../../apps/server/src/code/attachment-transfer.ts) · 48 líneas · lo usa app.ts · 1 prueba — Lleva los adjuntos de la app al Computer. Dentro: `transferCodeAttachment`, `transferCodeAttachments`.
- [attachment-vision.ts](../../../apps/server/src/code/attachment-vision.ts) · 13 líneas · lo usan 3 · 1 prueba — Mira los bytes de una imagen antes de elegir cómo leerla. Dentro: `rasterImageType`.
- [bridge.ts](../../../apps/server/src/code/bridge.ts) · 589 líneas · se arranca aparte · 4 pruebas — Puente privado entre la app y el Computer del fundador: chats, ejecuciones, terminales y vídeo de Agntia Code. Dentro: `createCodeBridge`.
- [campaign.ts](../../../apps/server/src/code/campaign.ts) · 28 líneas · lo usa bridge.ts · 1 prueba — Lee las pruebas de una campaña de código, con nombres de archivo fijos. Dentro: `readCampaign`, `campaignPrompt`.
- [chat-history.ts](../../../apps/server/src/code/chat-history.ts) · 99 líneas · lo usa bridge.ts · 1 prueba — Guarda y lee los turnos del chat de Agntia Code. Dentro: `findChatReceipt`, `saveChatTurn`, `chatTurns`, `chatSessions`, `ChatTurn`.
- [chat.html](../../../apps/server/src/code/chat.html) · 241 líneas — Pantalla sencilla de Agntia Code que sirve el propio puente.
- [cli.ts](../../../apps/server/src/code/cli.ts) · 153 líneas · se arranca aparte — Entrada de Agntia Code por consola dentro del Computer.
- [codex-app-server.ts](../../../apps/server/src/code/codex-app-server.ts) · 296 líneas · lo usa cli.ts · 1 prueba — Habla con Codex mediante su protocolo oficial. Dentro: `CodexAppServerProtocol`.
- [codex-fake-server.cjs](../../../apps/server/src/code/codex-fake-server.cjs) · 152 líneas — Codex de mentira para las pruebas.
- [continuity.ts](../../../apps/server/src/code/continuity.ts) · 24 líneas · lo usa cli.ts · 1 prueba — Recuerda la sesión del fundador y su conversación entre arranques. Dentro: `bindCodeSession`.
- [control.ts](../../../apps/server/src/code/control.ts) · 37 líneas · lo usa bridge.ts · 4 pruebas — Controles del puente: permisos, parar y continuar. No es un aislamiento del sistema. Dentro: `controlsSchema`, `defaultControls`, `readControls`, `writeControls`, `sprintSchema`.
- [ethical-hacker.ts](../../../apps/server/src/code/ethical-hacker.ts) · 58 líneas · lo usan 3 · 2 pruebas — Un espacio aparte de Agntia Code para revisar la seguridad de lo propio. El experto (Firestreak) solo conversa: no admite herramientas. Dentro: `ETHICAL_MODEL`, `ETHICAL_HANDS`, `engineModel`, `ETHICAL_INSTRUCTIONS`, `Expert`.
- [gpu.ts](../../../apps/server/src/code/gpu.ts) · 131 líneas · lo usan 2 · 1 prueba — Blender en una máquina alquilada, Kaggle o Colab: la máquina llama, recoge lo que pide Agntia Code y devuelve el resultado. Dentro: `GPU_RUN_MS`, `SIRVEN`, `GpuNegada`, `Gpu`, `rutasGpu`.
- [inspect.ts](../../../apps/server/src/code/inspect.ts) · 35 líneas · se arranca aparte — Consulta por consola lo que ha guardado Agntia Code. Solo lee.
- [lease.ts](../../../apps/server/src/code/lease.ts) · 48 líneas · lo usan 2 · 1 prueba — Dice quién tiene el turno de escritura en la máquina. Dentro: `checkoutLeasePath`, `inspectLease`, `LeaseState`.
- [mcp-probe.mjs](../../../apps/server/src/code/mcp-probe.mjs) · 37 líneas — Comprueba en local el protocolo MCP, sin ejecutar herramientas.
- [modelos-abiertos.ts](../../../apps/server/src/code/modelos-abiertos.ts) · 46 líneas · lo usa bridge.ts · 2 pruebas — Trae de OpenRouter la lista de modelos que saben usar herramientas, para elegir cualquiera en Agntia Code. Dentro: `leeModelos`, `ModelosAbiertos`, `ModeloAbierto`.
- [native-session.ts](../../../apps/server/src/code/native-session.ts) · 52 líneas · lo usan 2 · 1 prueba — Recuerda la conversación propia del motor para cada sesión y carpeta. Dentro: `readNativeBinding`, `readSessionNative`, `writeNativeBinding`, `NativeEngine`, `NativeBinding`.
- [output.ts](../../../apps/server/src/code/output.ts) · 32 líneas · lo usan 2 · 1 prueba — Vuelve a leer la salida guardada de una ejecución, solo líneas completas. Dentro: `replayCodeOutput`.
- [providers.ts](../../../apps/server/src/code/providers.ts) · 108 líneas · lo usan 4 · 7 pruebas — Configura Codex como motor de código, a través de OpenRouter. Dentro: `codexArguments`, `codexFounderArguments`, `codexEthicalArguments`, `codexJuegoArguments`, `CABLE_JUEGO`.
- [runner.ts](../../../apps/server/src/code/runner.ts) · 159 líneas · lo usan 2 · 1 prueba — Lanza y vigila el proceso del motor de código en el Computer. Dentro: `CodeRunner`, `CodeEngine`, `CodeRunProtocol`, `CodeCommand`.
- [state.ts](../../../apps/server/src/code/state.ts) · 8 líneas · lo usan 2 — Carpetas donde Agntia Code guarda su estado. Dentro: `codeStateRoot`, `codeReposRoot`, `codeBridgePort`, `codeBridgeHost`.
- [terminal-client.ts](../../../apps/server/src/code/terminal-client.ts) · 69 líneas · lo usan 2 · 1 prueba — El puente habla con el proceso de los terminales por su socket. Solo recibe datos: un terminal comprometido no puede hacer que el puente ejecute nada. Dentro: `socketTerminalRequest`, `splitTerminalRequest`, `TerminalRequest`.
- [terminal-control.ts](../../../apps/server/src/code/terminal-control.ts) · 229 líneas · lo usan 7 · 1 prueba — Lo que Agentia Code (Codex) puede hacer con los terminales del fundador: verlos, leerlos, escribir y pedir que le avisen. Dentro: `redactSecrets`, `NOTICE_PREFIX`, `TERMINAL_INSTRUCTIONS`, `TerminalControl`, `TerminalRun`.
- [terminal-host.ts](../../../apps/server/src/code/terminal-host.ts) · 109 líneas · se arranca aparte · 1 prueba — El proceso que tiene los terminales. Escucha solo en un socket del contenedor: el puente entra por ahi, y los hooks de Claude avisan por ahi. Dentro: `PHOTO_JSON`, `createTerminalHost`.
- [terminals.ts](../../../apps/server/src/code/terminals.ts) · 319 líneas · lo usan 4 · 1 prueba — Varias sesiones de terminal reales sobre tmux. Siguen vivas aunque se cierre el movil. Dentro: `TERMINAL_ID`, `MAX_TERMINALS`, `TERMINAL_KEYS`, `TERMINAL_AGENTS`, `isAgent`.
- [tool-client.mjs](../../../apps/server/src/code/tool-client.mjs) · 21 líneas — Cliente con el que el motor pide herramientas, sin ver las llaves.
- [tool-gateway.ts](../../../apps/server/src/code/tool-gateway.ts) · 67 líneas · lo usa bridge.ts · 1 prueba — Puerta de herramientas de Agntia Code: operaciones concretas y con permiso, nunca órdenes libres. Dentro: `ToolGateway`, `Operation`.
- [video-control.ts](../../../apps/server/src/code/video-control.ts) · 505 líneas · lo usan 3 · 2 pruebas — El editor de video visto por dos lados: el panel del fundador y Agentia Code (Codex). Dentro: `VIDEO_ID`, `VIDEO_PIECE`, `VIDEO_INSTRUCTIONS`, `Propios`, `VideoControl`.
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

## apps/server/src/code/estudio

- [almacen.ts](../../../apps/server/src/code/estudio/almacen.ts) · 113 líneas · lo usan 5 · 1 prueba — Proyectos guardados como archivos, con versiones, y la mediateca. Todo en el disco del motor. Dentro: `ID`, `nuevoId`, `Negado`, `mimeDe`, `Almacen`.
- [cola.ts](../../../apps/server/src/code/estudio/cola.ts) · 78 líneas · lo usa estudio.ts — La cola: lo pesado va de uno en uno y de todo queda apuntado cuánto tardó y cuánta memoria usó. Dentro: `Cola`, `Carril`, `Faena`, `Encargo`.
- [comandos.ts](../../../apps/server/src/code/estudio/comandos.ts) · 244 líneas · lo usa estudio.ts — Los mandos de cada herramienta. Los botones y el chat pasan todos por aquí: no hay otra puerta. Dentro: `CAJAS`, `comandoDe`, `Contexto`, `Salida`, `Comando`.
- [control.ts](../../../apps/server/src/code/estudio/control.ts) · 38 líneas · lo usa estudio.ts — Lee de agntia-gaming el plan, la mediateca, las recetas y el equipo. Solo lee: quien cambia esos archivos es el chat, con su rama y su PR. Dentro: `Control`.
- [estudio.ts](../../../apps/server/src/code/estudio/estudio.ts) · 302 líneas · lo usan 2 · 2 pruebas — El Estudio por dentro: proyectos, mandos, talleres y las herramientas que ve el chat. Dentro: `Estudio`, `OpcionesEstudio`, `CorridaEstudio`.
- [instrucciones.ts](../../../apps/server/src/code/estudio/instrucciones.ts) · 13 líneas · lo usa cli.ts — Lo que el chat tiene que saber para manejar el Estudio. Dentro: `ESTUDIO_INSTRUCTIONS`.
- [obrero.ts](../../../apps/server/src/code/estudio/obrero.ts) · 64 líneas · lo usa estudio.ts — Programa aparte que pinta y mezcla. Si se atasca se mata sin tocar el chat ni el terminal. Dentro: `Faena`.
- [rutas.ts](../../../apps/server/src/code/estudio/rutas.ts) · 47 líneas · lo usa bridge.ts · 2 pruebas — Las direcciones del Estudio dentro del puente. Solo llega aquí quien trae la llave del puente. Dentro: `ESTUDIO_MB`, `rutasEstudio`.

## apps/server/src/code/estudio/taller

- [adapta.py](../../../apps/server/src/code/estudio/taller/adapta.py) · 204 líneas — Prepara para el juego un muñeco hecho por una IA: tamaño, mirada al frente, huesos con nuestros nombres, brazos a 45 grados, malla ligera, texturas pequeñas y boca que habla.
- [casa.py](../../../apps/server/src/code/estudio/taller/casa.py) · 153 líneas — Piezas comunes del estudio para Blender 4.5: bloques redondeados, materiales, puntos, esqueleto y exportar.
- [escena.py](../../../apps/server/src/code/estudio/taller/escena.py) · 44 líneas — Foto de una escena del Estudio con Blender, sin pantalla y sin gráfica. Uso: blender -b --disable-autoexec -P escena.py -- escena.json salida.png.
- [muneco.py](../../../apps/server/src/code/estudio/taller/muneco.py) · 208 líneas — Hace un muñeco entero desde su ficha: cuerpo, cara, 15 bocas, gestos, pelo, barba, ropa, huesos y versión lejana.

## apps/server/src/code/juego

Agntia Code de El Mundo: una caja por persona, sus juegos, su salida al modelo y su tope.

- [cajas.ts](../../../apps/server/src/code/juego/cajas.ts) · 195 líneas · se arranca aparte — Agntia Code del espacio de juegos: una caja por persona, con su propio puente, sus juegos, su terminal y su tope de gasto. Dentro: `PERSONA`, `REPO`, `Cajas`, `creaReparto`, `CajasOpciones`.
- [carpeta.ts](../../../apps/server/src/code/juego/carpeta.ts) · 110 líneas · lo usan 2 · 1 prueba — Las carpetas de los juegos de una persona: crear uno, leerlo sin seguir enlaces, guardar versiones y volver atrás. Dentro: `SESION`, `MAX_JUEGO`, `carpetaDelJuego`, `SITIOS_ROBLOX`, `scriptsRoblox`.
- [instrucciones.ts](../../../apps/server/src/code/juego/instrucciones.ts) · 51 líneas · lo usa providers.ts — Lo que se le dice a Agntia Code cuando trabaja en el espacio de juegos: qué construye, cómo y qué no hace. Dentro: `JUEGO_INSTRUCTIONS`, `JUEGO_ESTUDIO`, `JUEGO_VIDEO`.
- [modelo.ts](../../../apps/server/src/code/juego/modelo.ts) · 106 líneas · lo usa cajas.ts · 1 prueba — La única salida de la caja: lleva lo que pide Codex al modelo, con la llave puesta fuera, y cuenta lo que gasta cada persona. Dentro: `Gasto`, `costeDe`, `limpia`, `abreModelo`, `enchufe`.

## apps/server/src/code/juego/plantilla

- [index.html](../../../apps/server/src/code/juego/plantilla/index.html) · 34 líneas — Sin resumen.

## apps/web/src/components/code-work

Encargos de código desde el chat.

- [CodeWorkDock.tsx](../../../apps/web/src/components/code-work/CodeWorkDock.tsx) · 54 líneas · lo usan 2 — Trabajos de codigo encargados desde el chat: estado, ultimos eventos y, si el coder pide permiso, la pregunta con Si / No. Dentro: `CodeWorkDock`.
- [code-work.css](../../../apps/web/src/components/code-work/code-work.css) · 17 líneas · lo usan 2 — Tarjetas compactas sobre el compositor. Usa los tokens v2.
- [model.ts](../../../apps/web/src/components/code-work/model.ts) · 49 líneas · lo usan 4 · 1 prueba — Logica pura de la vista de trabajos de codigo (testeable sin DOM). Tipo estructural minimo: el modelo no depende del cliente HTTP (se testea en Node). Dentro: `statusLabel`, `isActive`, `needsDecision`, `pollInterval`, `tone`.
- [useCodeWork.ts](../../../apps/web/src/components/code-work/useCodeWork.ts) · 75 líneas · lo usan 2 — Estado compartido de los trabajos de codigo del usuario. Dentro: `useCodeWork`.

## apps/web/src/workspaces/code-v1

Agntia Code en la app.

- [CodeApp.tsx](../../../apps/web/src/workspaces/code-v1/CodeApp.tsx) · 8 líneas · lo usa visual-composition.tsx — Pantalla directa de Agntia Code, solo para el fundador. Dentro: `CodeApp`.
- [code-data.ts](../../../apps/web/src/workspaces/code-v1/code-data.ts) · 858 líneas · lo usan 5 — Repositorios inventados para la demostración. Dentro: `ORG`, `READ_DATE`, `REPOS`, `TOTAL_TESTS`, `TOTAL_ISSUES`.
- [code.css](../../../apps/web/src/workspaces/code-v1/code.css) · 3081 líneas — Estilos principales de Agntia Code.

## apps/web/src/workspaces/code-v1/adapters

Comunicación con el puente, terminales, voz y vídeo.

- [CodeTerminals.ts](../../../apps/web/src/workspaces/code-v1/adapters/CodeTerminals.ts) · 114 líneas · lo usan 5 · 1 prueba — Los terminales reales, vistos desde el navegador. Mismo origen, misma sesion y mismas comprobaciones que el resto de Agentia Code. Dentro: `listTerminals`, `createTerminal`, `closeTerminal`, `pasteInTerminal`, `photoToTerminal`.
- [CodeTransport.ts](../../../apps/web/src/workspaces/code-v1/adapters/CodeTransport.ts) · 53 líneas · lo usa useCodeLive.ts · 1 prueba — Comunicación con el puente de Agntia Code. Dentro: `createCodeTransport`, `userTurnsToMessages`, `CodeSession`, `CodeTurn`, `CodeAttachmentRef`.
- [CodeVideo.ts](../../../apps/web/src/workspaces/code-v1/adapters/CodeVideo.ts) · 222 líneas · lo usan 6 · 2 pruebas — El editor de video visto desde el navegador. Misma sesion y mismas comprobaciones que los terminales. Dentro: `listVideos`, `createVideo`, `readVideo`, `renderVideo`, `polishVideo`.
- [hands-free.ts](../../../apps/web/src/workspaces/code-v1/adapters/hands-free.ts) · 21 líneas · lo usa useHandsFree.ts · 1 prueba — Reglas del modo manos libres. Dentro: `SEND_AFTER_MS`, `joinSpeech`, `spokenCommand`.
- [modelos.ts](../../../apps/web/src/workspaces/code-v1/adapters/modelos.ts) · 36 líneas · lo usan 2 · 1 prueba — Une los modelos fijos de Agntia Code con todos los de OpenRouter, los busca y dice lo que cuestan. Dentro: `juntaModelos`, `FILTROS`, `esGratis`, `buscaModelos`, `precioModelo`.
- [terminal-touch.ts](../../../apps/web/src/workspaces/code-v1/adapters/terminal-touch.ts) · 68 líneas · lo usan 4 · 1 prueba — Reglas de los gestos y la seleccion tactil, sin navegador: asi se prueban solas. Dentro: `EDGE`, `classifyGesture`, `swipeResult`, `swipeOffset`, `ownTouches`.
- [video-edit.ts](../../../apps/web/src/workspaces/code-v1/adapters/video-edit.ts) · 157 líneas · lo usan 3 · 1 prueba — Cuentas del editor sin pantalla: aspecto de un instante, ediciones con el dedo y repeticion de pasos. Dentro: `MIN_CUT`, `clamp`, `round`, `FONT_RATIO`, `cutAt`.
- [video-timing.ts](../../../apps/web/src/workspaces/code-v1/adapters/video-timing.ts) · 121 líneas · lo usan 4 — Unico calculo del tiempo en TypeScript, igual que agntia/timing.py. Lo usan el puente y el panel; los casos compartidos viven en video-timing.cases.json. Dentro: `TIMING_EPS`, `segmentLength`, `transitionSeconds`, `segmentStarts`, `planLength`.

## apps/web/src/workspaces/code-v1/components

Pantallas y piezas de Agntia Code.

- [BuildWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/BuildWorkspace.tsx) · 21 líneas · ningún archivo lo importa — Pantallas de proyectos y sesiones, de ejemplo. Dentro: `BuildWorkspace`, `BuildView`.
- [CanonicalCodeChat.tsx](../../../apps/web/src/workspaces/code-v1/components/CanonicalCodeChat.tsx) · 31 líneas · lo usan 2 — Chat de Agntia Code dentro de la app. Dentro: `CanonicalCodeChat`, `CanonicalCodeChatProps`.
- [CanonicalCodeExecution.tsx](../../../apps/web/src/workspaces/code-v1/components/CanonicalCodeExecution.tsx) · 77 líneas · lo usa CanonicalCodeChat.tsx — Encargar trabajos de código al runtime. Dentro: `CanonicalCodeExecution`.
- [CodeBrand.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeBrand.tsx) · 38 líneas · lo usan 2 — Emblema de Agntia Code. Dentro: `CodeBrand`.
- [CodeChatShell.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeChatShell.tsx) · 247 líneas · lo usa CodeApp.tsx — Armazón del chat de Agntia Code. Dentro: `CodeChatShell`.
- [CodeComposer.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeComposer.tsx) · 110 líneas · lo usan 6 — Caja de escritura, modelo y adjuntos. Dentro: `previewModels`, `ETHICAL_HACKER`, `CodeComposer`, `CodeEngine`, `CodeModel`.
- [CodeMessage.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeMessage.tsx) · 52 líneas · lo usan 4 — Un mensaje, su actividad y sus aprobaciones. Dentro: `ApprovalCard`, `CodeMessage`, `CodeActivity`, `CodeApproval`, `CodeMessageData`.
- [CodePermissions.tsx](../../../apps/web/src/workspaces/code-v1/components/CodePermissions.tsx) · 37 líneas · lo usan 3 — Permisos y autonomía. Dentro: `permissionGroups`, `CodePermissions`, `PermissionMode`, `PermissionPolicy`, `AutonomyControls`.
- [ElegirModelo.tsx](../../../apps/web/src/workspaces/code-v1/components/ElegirModelo.tsx) · 39 líneas · lo usa CodeChatShell.tsx — La lista para elegir el modelo de Agntia Code: buscador, filtros, precio y si ve fotos. Dentro: `ElegirModelo`.
- [GovernedCampaigns.tsx](../../../apps/web/src/workspaces/code-v1/components/GovernedCampaigns.tsx) · 99 líneas · lo usa CanonicalCodeChat.tsx — Campañas de código y sus turnos. Dentro: `GovernedCampaigns`.
- [LearningWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/LearningWorkspace.tsx) · 28 líneas · ningún archivo lo importa — Pantallas de aprendizaje, de ejemplo. Dentro: `LearningWorkspace`, `LearningView`.
- [PublishWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/PublishWorkspace.tsx) · 20 líneas · ningún archivo lo importa — Pantallas de publicación, de ejemplo. Dentro: `PublishWorkspace`, `PublishView`.
- [QualityWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/QualityWorkspace.tsx) · 26 líneas · ningún archivo lo importa — Pantallas de pruebas, de ejemplo. Dentro: `QualityWorkspace`, `QualityView`.
- [TechnicalWorkspace.tsx](../../../apps/web/src/workspaces/code-v1/components/TechnicalWorkspace.tsx) · 25 líneas · ningún archivo lo importa — Pantallas técnicas, de ejemplo. Dentro: `TechnicalWorkspace`, `TechnicalView`.
- [TerminalPanel.tsx](../../../apps/web/src/workspaces/code-v1/components/TerminalPanel.tsx) · 104 líneas · lo usa CodeChatShell.tsx — El panel de abajo: tirador, terminales deslizando, boton X/+ y teclas. Dentro: `TerminalPanel`.
- [TerminalScreen.tsx](../../../apps/web/src/workspaces/code-v1/components/TerminalScreen.tsx) · 262 líneas · lo usa TerminalPanel.tsx — Un terminal: xterm.js pinta; los dedos, el teclado del movil y la seleccion son nuestros. Dentro: `TerminalScreen`, `ScreenKeys`.
- [VideoPanel.tsx](../../../apps/web/src/workspaces/code-v1/components/VideoPanel.tsx) · 264 líneas · lo usa CodeChatShell.tsx — El panel de video: reproductor instantaneo, linea de tiempo, pasos del agente y subidas. Dentro: `VideoPanel`.
- [VideoPlayer.tsx](../../../apps/web/src/workspaces/code-v1/components/VideoPlayer.tsx) · 428 líneas · lo usa VideoPanel.tsx — Reproductor instantaneo: dos `video` con las copias ligeras se alternan sobre un unico reloj, con los mismos efectos, titulos y subtitulos que pondra el motor al exportar, y una linea de tiempo que se edita con el dedo. Dentro: `Swatches`, `Slider`, `VideoPlayer`, `Selection`, `VideoPlayerProps`.
- [WorkspacePrimitives.tsx](../../../apps/web/src/workspaces/code-v1/components/WorkspacePrimitives.tsx) · 32 líneas · lo usan 6 — Piezas comunes de esas pantallas. Dentro: `WorkspacePage`, `WorkspaceSection`, `WorkspaceSearch`, `WorkspaceRow`, `WorkspaceTable`.

## apps/web/src/workspaces/code-v1/estudio

- [Control.tsx](../../../apps/web/src/workspaces/code-v1/estudio/Control.tsx) · 50 líneas · lo usa EstudioPanel.tsx — El control de la fábrica: qué toca, el plan, las piezas, lo que falta, las recetas y quién hace qué. Dentro: `comoVa`, `Control`.
- [EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx) · 82 líneas · lo usa CodeChatShell.tsx — El panel del Estudio: menú, mesa de trabajo, mediateca y cola. Mismo marco que el terminal y el vídeo. Dentro: `EstudioPanel`.
- [Ordena.tsx](../../../apps/web/src/workspaces/code-v1/estudio/Ordena.tsx) · 16 líneas · lo usan 3 — Lista que se reordena arrastrando el asa con el dedo, o con las flechas del teclado. Dentro: `Ordena`.
- [PersonajeIA.tsx](../../../apps/web/src/workspaces/code-v1/estudio/PersonajeIA.tsx) · 57 líneas · lo usan 2 — Muñecos con IA: el dibujo del que sale, quién lo hace y cuánto cuesta, y los arreglos de después. Dentro: `dolares`, `MunecoIA`.
- [api.ts](../../../apps/web/src/workspaces/code-v1/estudio/api.ts) · 43 líneas · lo usan 10 — La pantalla habla con el motor del Estudio. Los archivos se bajan con la sesión y quedan en memoria. Dentro: `vista`, `control`, `buscaControl`, `latido`, `crea`.
- [nombres.ts](../../../apps/web/src/workspaces/code-v1/estudio/nombres.ts) · 9 líneas · lo usan 5 — Las herramientas y los modelos del Estudio con su nombre en el idioma de la persona. Dentro: `HERRAMIENTAS`, `centimos`.
- [piezas.tsx](../../../apps/web/src/workspaces/code-v1/estudio/piezas.tsx) · 89 líneas · lo usan 16 — Piezas que comparten las doce mesas: campos, reglas, colores, lienzo y elegir archivo. Dentro: `Accion`, `useDibujante`, `Dibujante`, `Campo`, `Regla`.
- [useEstudio.ts](../../../apps/web/src/workspaces/code-v1/estudio/useEstudio.ts) · 77 líneas · lo usan 5 — Qué proyecto se ve, qué hace la IA y qué hay en la cola. Dentro: `dejaAbierto`, `useEstudio`, `EstudioVivo`.
- [visor.ts](../../../apps/web/src/workspaces/code-v1/estudio/visor.ts) · 87 líneas · lo usan 2 — El visor 3D del Estudio: escenas y muñecos, con la cámara en el dedo. Dentro: `Visor`.
- [voz.ts](../../../apps/web/src/workspaces/code-v1/estudio/voz.ts) · 13 líneas · lo usa Personaje.tsx — Hace sonar una voz y dice en cada momento qué forma tiene la boca. Dentro: `di`, `Voz`.

## apps/web/src/workspaces/code-v1/estudio/mesas

- [Escena.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Escena.tsx) · 25 líneas · lo usa EstudioPanel.tsx — Visor 3D: piezas, luces y cámara en pantalla, y la foto buena con Blender. Dentro: `Escena`.
- [Guion.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Guion.tsx) · 22 líneas · lo usa EstudioPanel.tsx — Guion y storyboard: del texto a los planos y de los planos al editor de vídeo. Dentro: `Guion`.
- [Imagen.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Imagen.tsx) · 25 líneas · lo usa EstudioPanel.tsx — Imagen por capas: se arrastran con el dedo y salen en PNG o JPG. Dentro: `Imagen`.
- [Marca.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Marca.tsx) · 17 líneas · lo usa EstudioPanel.tsx — Kit de marca: lo que se pone aquí sale en los colores de las demás mesas. Dentro: `Marca`.
- [Motion.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Motion.tsx) · 49 líneas · lo usa EstudioPanel.tsx — Motion graphics: textos con tiempos sobre un fondo, y salen en vídeo. Dentro: `Motion`.
- [Musica.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Musica.tsx) · 27 líneas · lo usa EstudioPanel.tsx — Música: rejilla de ritmo, rollo de notas y micro. Dentro: `Musica`.
- [Navegador.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Navegador.tsx) · 24 líneas · lo usa EstudioPanel.tsx — Navegador a medias: lo que toca la persona y lo que toca la IA pasa en la misma página. Dentro: `Navegador`.
- [Nodos.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Nodos.tsx) · 21 líneas · lo usa EstudioPanel.tsx — Nodos: una receta es una cadena de mandos de las otras mesas. Cada paso puede usar el archivo de otro. Dentro: `Nodos`.
- [Personaje.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Personaje.tsx) · 49 líneas · lo usa EstudioPanel.tsx — Personajes: se ven moverse, se cambian de forma y color, y se fabrican con nuestra plantilla. Dentro: `Personaje`.
- [Pizarra.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Pizarra.tsx) · 20 líneas · lo usa EstudioPanel.tsx — Pizarra: notas y fotos sueltas, unidas con líneas. Un dedo mueve, dos acercan. Dentro: `Pizarra`.
- [Sonido.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Sonido.tsx) · 21 líneas · lo usa EstudioPanel.tsx — Sonido y voces: trozos que se mueven, se recortan y se mezclan, y voces nuestras. Dentro: `Sonido`.
- [Web.tsx](../../../apps/web/src/workspaces/code-v1/estudio/mesas/Web.tsx) · 30 líneas · lo usa EstudioPanel.tsx — Webs por bloques: se arrastran, se ven al momento y salen en un solo archivo. Dentro: `Web`.
- [suena.ts](../../../apps/web/src/workspaces/code-v1/estudio/mesas/suena.ts) · 36 líneas · lo usan 2 — Oír en el móvil lo mismo que saldrá en el archivo, y grabar con el micro. Dentro: `ondaDe`, `useSuena`, `useGraba`.

## apps/web/src/workspaces/code-v1/hooks

Estado en vivo de Agntia Code.

- [useCodeLive.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodeLive.ts) · 360 líneas · lo usa CodeChatShell.tsx — Conexión en vivo con Agntia Code. Dentro: `connectionProblem`, `useCodeLive`.
- [useCodePreview.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodePreview.ts) · 20 líneas · lo usa CodeChatShell.tsx — Conversación de ejemplo. Dentro: `useCodePreview`, `PreviewConversation`.
- [useCodeTerminals.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodeTerminals.ts) · 94 líneas · lo usan 2 — Que terminales hay, cual se ve y cuanto ocupa el panel. Dentro: `terminalError`, `useCodeTerminals`, `CodeTerminals`.
- [useCodeVideo.ts](../../../apps/web/src/workspaces/code-v1/hooks/useCodeVideo.ts) · 252 líneas · lo usan 2 — Que montaje se ve, que esta haciendo el agente, pasos nuevos y subidas del movil. Dentro: `useCodeVideo`, `CodeVideo`.
- [useHandsFree.ts](../../../apps/web/src/workspaces/code-v1/hooks/useHandsFree.ts) · 107 líneas · lo usa CodeChatShell.tsx — Dictar y que se envie solo tras una pausa. Usa el mismo reconocimiento que el chat normal. Dentro: `useHandsFree`, `VoiceState`, `HandsFree`.
- [useVideoReplay.ts](../../../apps/web/src/workspaces/code-v1/hooks/useVideoReplay.ts) · 45 líneas · lo usa VideoPanel.tsx — Repite en el panel los pasos del agente, en orden, desde el estado anterior hasta el nuevo. Dentro: `useVideoReplay`.

## apps/web/src/workspaces/code-v1/styles

Estilos de Agntia Code.

- [code-estudio.css](../../../apps/web/src/workspaces/code-v1/styles/code-estudio.css) · 64 líneas · lo usa EstudioPanel.tsx — La mesa del Estudio. Mismo marco que el terminal y el vídeo, con su versión clara.
- [code-juego.css](../../../apps/web/src/workspaces/code-v1/styles/code-juego.css) · 14 líneas · lo usa CodeChatShell.tsx — Agntia Code dentro de El Mundo: a oscuras, como todo ese espacio. Fuera de allí no cambia nada.
- [code-relieve.css](../../../apps/web/src/workspaces/code-v1/styles/code-relieve.css) · 56 líneas · lo usa CodeChatShell.tsx — Agntia Code, su Estudio y su editor de vídeo con el blanco con volumen del resto de la app.
- [code-shell.css](../../../apps/web/src/workspaces/code-v1/styles/code-shell.css) · 92 líneas · lo usan 2 — Estilos del armazón de Agntia Code.
- [code-terminal.css](../../../apps/web/src/workspaces/code-v1/styles/code-terminal.css) · 30 líneas · lo usan 3 — Panel del terminal, dentro de Agentia Code.
- [code-video.css](../../../apps/web/src/workspaces/code-v1/styles/code-video.css) · 103 líneas · lo usan 2 — Panel de video: reproductor instantaneo, linea de tiempo y barra del agente.
- [workspace-system.css](../../../apps/web/src/workspaces/code-v1/styles/workspace-system.css) · 10 líneas · lo usa WorkspacePrimitives.tsx — Estilos comunes de sus pantallas.
