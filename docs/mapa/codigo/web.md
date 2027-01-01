<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Aplicación: base

Armazón, peticiones al servidor, estado, colores, demostración, portal y piezas de producto. 325 archivos, 29.220 líneas. [Volver al mapa](../CODIGO.md).

## apps/web

Configuración y páginas de entrada de la web.

- [chat-flow-demo.html](../../../apps/web/chat-flow-demo.html) · 15 líneas — Página de prueba del texto del chat.
- [index.html](../../../apps/web/index.html) · 81 líneas — Página de entrada de la aplicación.
- [landing-preview.html](../../../apps/web/landing-preview.html) · 6 líneas — Página de vista previa de la portada.
- [postcss.config.js](../../../apps/web/postcss.config.js) · 6 líneas — Configuración de estilos.
- [studio-demo.html](../../../apps/web/studio-demo.html) · 16 líneas — Página de prueba del Estudio de operaciones.
- [tailwind.config.js](../../../apps/web/tailwind.config.js) · 41 líneas — Colores y medidas para las clases de estilo.
- [vite.config.ts](../../../apps/web/vite.config.ts) · 99 líneas — Construcción de la web: rutas legales, atajos de paquetes y servidor de desarrollo.
- [vite.nacar.config.ts](../../../apps/web/vite.nacar.config.ts) · 15 líneas — El mundo Nácar / Aérea se construye aparte de la aplicación y queda en dist/nacar.
- [vite.sitio.config.ts](../../../apps/web/vite.sitio.config.ts) · 18 líneas — La web de www.agntiapro.com se construye aparte de la aplicación y queda en dist/sitio.

## apps/web/public

- [offline.html](../../../apps/web/public/offline.html) · 21 líneas — Sin resumen.
- [sw.js](../../../apps/web/public/sw.js) · 48 líneas — Guarda solo las páginas genéricas de sin conexión y de app reiniciándose, y muestra avisos sin contenido empresarial.
- [volviendo.html](../../../apps/web/public/volviendo.html) · 27 líneas — Sin resumen.

## apps/web/public/gpu

- [maquina.py](../../../apps/web/public/gpu/maquina.py) · 242 líneas — Prepara Blender en una máquina con GPU (alquilada, Kaggle o Colab) y la conecta con Agntia Code.

## apps/web/scripts

- [qa-canonical-web.mjs](../../../apps/web/scripts/qa-canonical-web.mjs) · 362 líneas — Comprueba el navegador contra la web compilada de AgntiaPro.
- [qa-company-brand.mjs](../../../apps/web/scripts/qa-company-brand.mjs) · 67 líneas — Toma capturas de la marca de dos empresas sintéticas sin acceder a servicios reales.

## apps/web/sitio

Entrada de la web comercial.

- [index.html](../../../apps/web/sitio/index.html) · 28 líneas — Página de entrada de la web comercial.

## apps/web/src

Armazón de la aplicación y arranque.

- [App.tsx](../../../apps/web/src/App.tsx) · 941 líneas · lo usa main.tsx — Armazón de la aplicación: menú, pantallas, chat lateral y qué se abre en cada momento. Es el centro de la web. Dentro: `WORKSPACE_VIEW_BY_ROLE`, `App`.
- [index.css](../../../apps/web/src/index.css) · 4432 líneas · lo usan 2 · 1 prueba — Hoja de estilos principal de la app.
- [main.tsx](../../../apps/web/src/main.tsx) · 51 líneas · se arranca aparte — Arranque: decide si se abre la app, el portal, el Observer o una página pública.

## apps/web/src/api

Peticiones al servidor, una por tema.

- [actions.ts](../../../apps/web/src/api/actions.ts) · 45 líneas · lo usa ApprovalModal.tsx — Pide aprobar, conciliar o cancelar acciones. Dentro: `getWorkspace`, `decideAction`, `reconcileAction`, `cancelAction`.
- [agenda.ts](../../../apps/web/src/api/agenda.ts) · 26 líneas · lo usan 10 · 1 prueba — Cliente de la agenda del equipo. Dentro: `readAgenda`, `createAgendaItem`, `addPreparedIdeas`, `updateAgendaItem`, `markAgendaItem`.
- [agents.ts](../../../apps/web/src/api/agents.ts) · 50 líneas · lo usan 6 — Pide y crea roles de agente. Dentro: `listAgents`, `createAgent`, `AgentTone`, `AgentAvatar`, `AgentMemoryKind`.
- [analytics.ts](../../../apps/web/src/api/analytics.ts) · 96 líneas · lo usan 4 · 2 pruebas — Panel del tenant activo desde el backend. Dentro: `fetchAnalyticsOverview`, `AnalyticsRange`, `AnalyticsTask`, `AnalyticsProject`, `AnalyticsBusiness`.
- [archivos.ts](../../../apps/web/src/api/archivos.ts) · 25 líneas · lo usan 9 · 1 prueba — Permisos de los agentes sobre los archivos, fichas y preguntas a Neo. Guía: docs/manual/PATRIMONIO.md. Dentro: `leePermisos`, `ponPermiso`, `contestaPedido`, `leeFichas`, `leeFicha`.
- [auth.ts](../../../apps/web/src/api/auth.ts) · 222 líneas · lo usan 7 — Entrar, invitaciones y sesión personal. Dentro: `loginWithCredentials`, `loginWithAgntia`, `rememberFirstTime`, `takeFirstTime`, `inviteToken`.
- [calls.ts](../../../apps/web/src/api/calls.ts) · 85 líneas · lo usan 10 — Llamadas con los profesionales. Las llaves viven en el servidor. Dentro: `callsStatus`, `callOptions`, `saveCallAgent`, `openFaceToken`, `openEar`.
- [chat-navigation.ts](../../../apps/web/src/api/chat-navigation.ts) · 24 líneas · lo usa chat.ts · 1 prueba — Dice al servidor en qué pantalla está el usuario, como referencia sin autoridad. Dentro: `snapshotChatNavigation`, `ChatNavigationContext`.
- [chat-stream.ts](../../../apps/web/src/api/chat-stream.ts) · 73 líneas · lo usan 3 · 2 pruebas — Sin resumen. Dentro: `readChatEventStream`, `AgUiEvent`.
- [chat-views.ts](../../../apps/web/src/api/chat-views.ts) · 17 líneas · lo usan 8 — Cliente de lo que los profesionales han enseñado en una conversación. Dentro: `readChatViews`, `checkWaiting`, `openWaiting`, `ChatView`, `WaitingItem`.
- [chat.ts](../../../apps/web/src/api/chat.ts) · 135 líneas · lo usan 3 · 1 prueba — Envía mensajes al agente y recibe su respuesta en directo. Dentro: `streamChat`, `WorkspaceReferenceHint`, `RunInput`.
- [client.ts](../../../apps/web/src/api/client.ts) · 274 líneas · lo usan 151 · 5 pruebas — Base de todas las peticiones: sesión, empresa activa y errores. Dentro: `demoEnabled`, `isPersonalBrowser`, `subscribeToSessionChanges`, `getSessionRevision`, `captureSession`.
- [clips.ts](../../../apps/web/src/api/clips.ts) · 23 líneas · lo usan 2 — Pide al servidor los clips de sonido: la lista, subir, cambiar, borrar y traer el sonido. Dentro: `leeClips`, `cambiaClip`, `borraClip`, `subeClip`, `duraDe`.
- [codeWork.ts](../../../apps/web/src/api/codeWork.ts) · 37 líneas · lo usan 4 — Trabajos de codigo encargados desde el chat. Dentro: `listCodeWork`, `delegateCodeWork`, `decideCodeWork`, `CodeWorkItem`, `CodeWorkView`.
- [cognitive-knowledge.ts](../../../apps/web/src/api/cognitive-knowledge.ts) · 7 líneas · lo usan 2 — Pide recuerdos, fuentes y su grafo. Dentro: `recallKnowledge`, `readKnowledge`, `readStudyGraph`.
- [company-notebook.ts](../../../apps/web/src/api/company-notebook.ts) · 44 líneas · lo usan 2 · 1 prueba — Lee y guarda el cuaderno de Mi Empresa. Dentro: `canUseCompanyNotebook`, `loadNotebookPage`, `saveNotebookPage`, `readTeamKnowledge`, `initializeAgntiaNotebook`.
- [company.ts](../../../apps/web/src/api/company.ts) · 72 líneas · lo usan 25 · 1 prueba — Pide los datos del espacio «Hoy». Dentro: `getCompanyOverview`, `addCompanyMember`, `CompanyRole`, `CompanyMember`, `CompanyAgent`.
- [correo.ts](../../../apps/web/src/api/correo.ts) · 101 líneas · lo usan 7 · 1 prueba — Cliente del correo. La guía con ejemplos está en docs/manual/CORREO.md. Dentro: `mailHome`, `prepareBoxes`, `createBox`, `editBox`, `chooseAssistant`.
- [elia.ts](../../../apps/web/src/api/elia.ts) · 21 líneas · lo usan 3 — Hablar con Elia y ver o borrar lo que recuerda. Dentro: `readElia`, `wakeElia`, `tellElia`, `clearElia`, `readEliaMemories`.
- [espacio.ts](../../../apps/web/src/api/espacio.ts) · 128 líneas · lo usan 27 · 2 pruebas — Cliente de Drive, documentos, PDF, perfil y cuenta. La guía está en docs/manual/ESPACIO.md. Dentro: `listDrive`, `openItem`, `createFolder`, `changeItem`, `shareItem`.
- [fichas.ts](../../../apps/web/src/api/fichas.ts) · 18 líneas · lo usan 7 · 1 prueba — Cliente de las fichas de la empresa. Dentro: `listFichas`, `listAvisos`, `linkPortal`, `createFicha`, `changeFicha`.
- [files.ts](../../../apps/web/src/api/files.ts) · 107 líneas · lo usan 3 — Sube archivos, con progreso. Dentro: `uploadFile`, `uploadFileWithProgress`, `UploadedFile`.
- [gift.ts](../../../apps/web/src/api/gift.ts) · 20 líneas · lo usan 4 — El enlace con el que el hijo del fundador entra en la aplicación. Dentro: `giftToken`, `openGift`, `choosePassword`, `readGift`, `createGift`.
- [github.ts](../../../apps/web/src/api/github.ts) · 18 líneas · lo usa SettingsMenu.tsx — Conecta y desconecta GitHub. Dentro: `githubStatus`, `connectGitHub`, `disconnectGitHub`, `GitHubStatus`.
- [google.ts](../../../apps/web/src/api/google.ts) · 38 líneas · lo usa SettingsMenu.tsx — Conecta y desconecta Google. Dentro: `googleStatus`, `connectGoogle`, `disconnectGoogle`, `GoogleStatus`, `GoogleConnectResult`.
- [gpu.ts](../../../apps/web/src/api/gpu.ts) · 8 líneas · lo usa Gpu.tsx — Habla con el servidor de la máquina con GPU: cómo está, sacar la orden para conectarla y desconectarla. Dentro: `miraGpu`, `ordenGpu`, `sueltaGpu`, `EstadoGpu`.
- [hojas.ts](../../../apps/web/src/api/hojas.ts) · 15 líneas · lo usan 2 — Cliente de las hojas de cálculo. Dentro: `listSheets`, `readSheet`, `createSheet`, `saveSheet`, `removeSheet`.
- [juego.ts](../../../apps/web/src/api/juego.ts) · 126 líneas · lo usan 22 · 1 prueba — Pide al servidor lo del espacio de juegos: quién está, el chat de la familia, cómo son Maya y Gonzo y los chats de cada uno. Dentro: `nombres`, `leeCasa`, `leeRetratos`, `guardaRetrato`, `conectaRetrato`.
- [leads.ts](../../../apps/web/src/api/leads.ts) · 19 líneas · lo usan 3 · 1 prueba — Oportunidades aceptadas por la empresa. Solo lectura: buscar en Google cuesta dinero y se pide aparte. Dentro: `listLeads`, `webLink`, `findLeads`, `Lead`.
- [libro.ts](../../../apps/web/src/api/libro.ts) · 19 líneas · lo usan 2 — Cliente del libro de Agntia. Leer y buscar no llama a ningún modelo. Dentro: `abreIndice`, `abreParte`, `buscaLibro`, `abrePagina`, `abreCodigo`.
- [mediateca.ts](../../../apps/web/src/api/mediateca.ts) · 98 líneas · lo usan 10 — Cliente de la mediateca y del buscador del patrimonio. Dentro: `COLLECTIONS`, `listMedia`, `readMedia`, `readCapture`, `setCapture`.
- [memory-doubts.ts](../../../apps/web/src/api/memory-doubts.ts) · 9 líneas · lo usa MemoryDoubts.tsx — Cliente de las dudas de memoria: dos notas que no dicen lo mismo. Dentro: `readMemoryDoubts`, `settleMemoryDoubt`, `MemoryDoubt`.
- [modelos.ts](../../../apps/web/src/api/modelos.ts) · 40 líneas · lo usan 3 — Hablar con cada modelo en su aplicación: chats, proyectos, ajustes y la respuesta según llega. Dentro: `readModelo`, `setAjustes`, `readChat`, `setChat`, `dropChat`.
- [motores.ts](../../../apps/web/src/api/motores.ts) · 13 líneas · lo usan 3 — El modelo de cada agente y si está encendido. Dentro: `readGasto`, `readMotores`, `setMotor`, `Motor`, `Quien`.
- [notes.ts](../../../apps/web/src/api/notes.ts) · 9 líneas · lo usa Memoria.tsx — Lo que los agentes recuerdan de quien ha entrado. Dentro: `readNotes`, `changeNote`, `forgetNote`, `Note`.
- [notifications.ts](../../../apps/web/src/api/notifications.ts) · 23 líneas · lo usa useNotifications.ts — Avisos del usuario. Dentro: `fetchNotifications`, `NotificationsEnvelope`.
- [observation.ts](../../../apps/web/src/api/observation.ts) · 115 líneas · lo usan 10 · 1 prueba — Pide el censo, los informes y el resumen de observabilidad. Dentro: `validateCensus`, `readCensus`, `listReports`, `runReport`, `listRuns`.
- [observer.ts](../../../apps/web/src/api/observer.ts) · 99 líneas · lo usan 4 · 1 prueba — Pide diagnósticos y el estado de cada pieza. Dentro: `validateDossierResult`, `readDossier`, `askObserver`, `setObserverConsent`, `readObserverHistory`.
- [operations.ts](../../../apps/web/src/api/operations.ts) · 79 líneas · lo usa GovernedReviewInbox.tsx — Pide el estado de las operaciones de la empresa. Dentro: `validateOperationDecision`, `decisionLabel`, `submitOperation`, `validateReview`, `listOperationReviews`.
- [papelera.ts](../../../apps/web/src/api/papelera.ts) · 13 líneas · lo usan 4 — Cliente de la papelera de la mediateca y de los archivos de la empresa. Dentro: `listaPapelera`, `tiraArchivo`, `recuperaArchivo`, `borraArchivo`, `AVISO_PAPELERA`.
- [patrimonio.ts](../../../apps/web/src/api/patrimonio.ts) · 50 líneas · lo usan 3 · 2 pruebas — Contrato de ramas y propuestas de cambio del patrimonio. Lo sirve el servidor; aquí solo se lee y se comprueba. Dentro: `esEstado`, `esPropuesta`, `leerPatrimonio`, `leerPropuesta`, `elegirEnChoque`.
- [privacidad.ts](../../../apps/web/src/api/privacidad.ts) · 7 líneas · lo usan 2 — Qué pasa con lo hablado al borrar un chat, y si se quiere el correo de cada semana. Dentro: `readPrivacidad`, `setPrivacidad`, `olvidarTodo`, `Privacidad`.
- [professionals.ts](../../../apps/web/src/api/professionals.ts) · 33 líneas · lo usan 5 — Cliente de la ficha de cada profesional. Dentro: `STORY_MAX`, `readTeamToday`, `readProfessional`, `readReport`, `saveStory`.
- [projects.ts](../../../apps/web/src/api/projects.ts) · 130 líneas · lo usan 4 — Pide y edita proyectos. Dentro: `listProjects`, `createProject`, `getProject`, `updateProject`, `saveProjectBlocks`.
- [proyectos.ts](../../../apps/web/src/api/proyectos.ts) · 24 líneas · lo usan 3 — Lo que la pantalla de proyectos pide al servidor. Son las mismas operaciones que usan los agentes. Dentro: `listaProyectos`, `abreProyecto`, `nuevoProyecto`, `ponPreparado`, `mueve`.
- [rag.ts](../../../apps/web/src/api/rag.ts) · 63 líneas · lo usa fixtures.ts — Busca por significado y maneja sus fuentes. Dentro: `ragStatus`, `ragSearch`, `ragIngest`, `ragReingest`, `ragDeleteSource`.
- [render.ts](../../../apps/web/src/api/render.ts) · 26 líneas · lo usan 2 — Habla con el servidor de Agntia Render: proyectos 3D, cambios, piezas y permisos. Dentro: `portada3d`, `abre3d`, `nuevo3d`, `cambia3d`, `deshaz3d`.
- [sala.ts](../../../apps/web/src/api/sala.ts) · 26 líneas · lo usan 10 — Lo que la pantalla del patrimonio pide al servidor. Son las mismas operaciones que usan los agentes y los procedimientos. Dentro: `hacer`, `Union`, `Explorado`, `Rama`, `Suceso`.
- [search.ts](../../../apps/web/src/api/search.ts) · 16 líneas · lo usa CommandPalette.tsx — Búsqueda general. Dentro: `globalSearch`, `SearchHit`.
- [tandas.ts](../../../apps/web/src/api/tandas.ts) · 44 líneas · lo usan 5 · 1 prueba — Contrato de las siete versiones de un archivo: una por agente, con su nota. El servidor manda; aquí se lee y se comprueba. Dentro: `esTanda`, `leerTanda`, `pedirTanda`, `guardarFlujo`, `llevarAPropuesta`.
- [tasks.ts](../../../apps/web/src/api/tasks.ts) · 41 líneas · lo usan 4 — Pide tareas, su detalle y su control. Dentro: `listTasks`, `getTaskDetail`, `controlTask`, `answerTask`, `TaskOverview`.
- [threads.ts](../../../apps/web/src/api/threads.ts) · 138 líneas · lo usan 18 — Pide y edita conversaciones. Dentro: `listThreads`, `createThread`, `listAgentLines`, `readAgentLine`, `openAgentChat`.
- [turn-sources.ts](../../../apps/web/src/api/turn-sources.ts) · 11 líneas · lo usa ChatViews.tsx — En qué documentos y notas se apoya cada respuesta de una conversación. Dentro: `readTurnSources`, `giveOpinion`, `TurnSource`, `Opinion`, `TurnSources`.
- [voces.ts](../../../apps/web/src/api/voces.ts) · 20 líneas · lo usa Voces.tsx — Pide al servidor las voces en directo: cuáles hay, abrir una y pasarle apuntes mientras se habla. Dentro: `voces`, `abrirVoz`, `soplar`, `direccion`, `Voz`.
- [whatsapp.ts](../../../apps/web/src/api/whatsapp.ts) · 44 líneas · lo usan 5 · 1 prueba — Borradores, envíos y entrada de WhatsApp. Dentro: `listWhatsAppDrafts`, `getWhatsAppConnection`, `getWhatsAppDraft`, `prepareWhatsApp`, `decideWhatsApp`.
- [workspaces.ts](../../../apps/web/src/api/workspaces.ts) · 91 líneas · lo usan 2 · 1 prueba — Catalogo, detalle y ejecucion de vistas de workspace. Dentro: `listWorkspaces`, `getWorkspaceDetail`, `getWorkspace`, `requireSessionView`, `getWorkspaceView`.

## apps/web/src/config

Direcciones públicas y versión visual.

- [publicSite.ts](../../../apps/web/src/config/publicSite.ts) · 32 líneas · lo usa vite.config.ts — Direcciones y páginas públicas. Dentro: `legalPages`, `publicSiteOrigin`, `legalUrl`.
- [visual-composition.tsx](../../../apps/web/src/config/visual-composition.tsx) · 121 líneas · lo usa App.tsx — Qué versión visual se usa en cada pantalla. Dentro: `visualComposition`.

## apps/web/src/cultura

- [Cultura.tsx](../../../apps/web/src/cultura/Cultura.tsx) · 36 líneas · lo usa GranMundo.tsx — La Biblioteca y la Filmoteca del juego: eliges, lees por donde ibas o ves una película. Dentro: `Cultura`, `Sala`.
- [catalogo.ts](../../../apps/web/src/cultura/catalogo.ts) · 25 líneas · lo usa Cultura.tsx · 1 prueba — Los libros y las películas de la Biblioteca y la Filmoteca. Solo dominio público, con de dónde sale cada uno. Dentro: `LIBROS`, `PELICULAS`, `fichaCommons`, `reproductor`, `capitulos`.
- [cultura.css](../../../apps/web/src/cultura/cultura.css) · 10 líneas · lo usa Cultura.tsx — Biblioteca y filmoteca del juego: papel cálido para leer, sala oscura para el cine.

## apps/web/src/demo

Datos inventados de la demostración.

- [agenda.ts](../../../apps/web/src/demo/agenda.ts) · 38 líneas · lo usa router.ts — Agenda de ejemplo, solo en memoria y siempre en la semana actual. Dentro: `demoAgenda`.
- [archivos.ts](../../../apps/web/src/demo/archivos.ts) · 61 líneas · lo usa router.ts · 1 prueba — Permisos, fichas y Neo de ejemplo, solo en memoria. En una empresa real no aparecen. Dentro: `demoArchivos`.
- [chat.ts](../../../apps/web/src/demo/chat.ts) · 100 líneas · lo usa chat.ts — Respuesta guionizada para el chat del demo. Dentro: `streamDemoChat`, `DemoChatInput`.
- [correo.ts](../../../apps/web/src/demo/correo.ts) · 72 líneas · lo usa router.ts · 1 prueba — Correo de ejemplo, solo en memoria. No envía nada. Dentro: `demoMail`.
- [demoChats.ts](../../../apps/web/src/demo/demoChats.ts) · 58 líneas · lo usa App.tsx — Conversaciones de ejemplo para probar el joystick de LAIA. Se crean con la sesión del usuario y la API normal de hilos (sin acceso directo a la base). Dentro: `runDemoChatsFromUrl`.
- [elia.ts](../../../apps/web/src/demo/elia.ts) · 25 líneas · lo usa router.ts — Elia en la demostración: respuestas de ejemplo, sin modelo y sin guardar nada fuera de la página. Dentro: `demoElia`.
- [espacio.ts](../../../apps/web/src/demo/espacio.ts) · 58 líneas · lo usan 2 · 1 prueba — Drive, muro y cuenta de ejemplo, solo en memoria. En una empresa real no aparecen. Dentro: `demoSpace`.
- [fichas.ts](../../../apps/web/src/demo/fichas.ts) · 40 líneas · lo usa router.ts · 1 prueba — Ejemplos solo en memoria. En una empresa real no aparecen. Dentro: `demoFichas`.
- [fixtures.ts](../../../apps/web/src/demo/fixtures.ts) · 1380 líneas · lo usan 4 — Datos sinteticos del tenant "Agntia-demo". Dentro: `demoUser`, `whatsappConnection`, `viewSpecs`, `viewOrder`, `workspaceDetail`.
- [hojas.ts](../../../apps/web/src/demo/hojas.ts) · 25 líneas · lo usa router.ts — Hoja de ejemplo, solo en memoria. En una empresa real no aparece. Dentro: `demoSheets`.
- [interlocutor.ts](../../../apps/web/src/demo/interlocutor.ts) · 47 líneas · lo usan 2 — En la demo también se puede pedir «pásame con…». Imita los avisos del servidor, sin red. Dentro: `demoOwner`, `demoPersonOf`, `demoInterlocutor`, `askedFor`, `demoHandoff`.
- [libro.ts](../../../apps/web/src/demo/libro.ts) · 29 líneas · lo usa router.ts — El libro del espacio de ejemplo: solo lo escrito a mano y las fichas, sin servidor. Dentro: `demoLibro`.
- [modelos.ts](../../../apps/web/src/demo/modelos.ts) · 33 líneas · lo usan 2 — Las apps de modelos en la demostración: guardan en memoria y dicen que son de ejemplo. Dentro: `demoModelos`, `demoDecir`.
- [motores.ts](../../../apps/web/src/demo/motores.ts) · 21 líneas · lo usa router.ts — Los modelos de la demostración: se eligen, pero no se llama a ninguno. Dentro: `demoGasto`, `demoMotores`.
- [patrimonio.ts](../../../apps/web/src/demo/patrimonio.ts) · 57 líneas · lo usan 3 · 2 pruebas — Patrimonio de ejemplo, solo en memoria. En una empresa real no aparece. Dentro: `demoMedios`, `demoMediosVivos`, `demoPapelera`, `demoMontaje`, `demoPatrimonio`.
- [professionals.ts](../../../apps/web/src/demo/professionals.ts) · 32 líneas · lo usa router.ts — Fichas de ejemplo, solo en memoria. Dentro: `demoProfessional`.
- [router.ts](../../../apps/web/src/demo/router.ts) · 679 líneas · lo usan 2 — Adaptador de API del tenant demo. Dentro: `demoRequest`, `DemoRequestOptions`.
- [sala.ts](../../../apps/web/src/demo/sala.ts) · 80 líneas · lo usa router.ts — La sala de ejemplo, solo en memoria. En una empresa real no aparece. Dentro: `demoSala`.
- [tandas.ts](../../../apps/web/src/demo/tandas.ts) · 30 líneas · lo usa router.ts · 1 prueba — Siete versiones de ejemplo de un mismo texto, solo en memoria. En una empresa real no aparecen. Dentro: `demoTandas`.
- [team.ts](../../../apps/web/src/demo/team.ts) · 165 líneas · lo usa TeamWorkspace.tsx — Equipo sintetico del tenant "Interfaz". Dentro: `demoTeam`, `DEMO_AGENT_CATALOG`, `activateDemoAgent`.
- [tenant.ts](../../../apps/web/src/demo/tenant.ts) · 25 líneas · lo usan 6 · 1 prueba — Tenant de ejemplo "Agntia-demo". Dentro: `DEMO_TENANT_ID`, `DEMO_TENANT_NAME`, `DEMO_TOKEN`, `DEMO_OWNER_ID`, `DEMO_AUTH_KEY`.

## apps/web/src/design-system

Colores, letras y movimiento de la marca.

- [agntia-tokens.css](../../../apps/web/src/design-system/agntia-tokens.css) · 21 líneas · lo usa BusinessCommandStudio.tsx — Colores y medidas de la marca.
- [brand-v4.css](../../../apps/web/src/design-system/brand-v4.css) · 243 líneas · lo usa App.tsx — Nuevo branding (Guía Maestra V4, docs/manual/ux-estilo/). Capa final: se carga la última y solo reasigna tokens y superficies compartidas; no cambia estructura ni datos.
- [branding-v1.css](../../../apps/web/src/design-system/branding-v1.css) · 142 líneas · lo usa App.tsx — Pasada general ligera hacia el patron de Agntia Code: blanco con lavanda, marca de cinta en degradado, subtitulo morado y menos elementos repetidos.
- [claro-v3.css](../../../apps/web/src/design-system/claro-v3.css) · 445 líneas · lo usan 2 · 1 prueba — Estética aprobada por el responsable (dic 2026) para el modo claro.
- [editorial-tokens.css](../../../apps/web/src/design-system/editorial-tokens.css) · 21 líneas · lo usan 3 — Colores y medidas del estilo editorial.
- [motion-boot.ts](../../../apps/web/src/design-system/motion-boot.ts) · 58 líneas · lo usan 3 — Apertura de marca. El emblema vive en index.html (se ve antes de que cargue la aplicación). Dentro: `bootRemaining`, `dismissBoot`.
- [motion-director.ts](../../../apps/web/src/design-system/motion-director.ts) · 376 líneas · lo usan 5 — Dirección de escena en dominó. Dentro: `OUT`, `IN`, `withSceneTransition`, `sceneLeaving`, `leaveLayer`.
- [motion-light.ts](../../../apps/web/src/design-system/motion-light.ts) · 83 líneas · lo usa App.tsx — Efectos de luz y cambio de tema. Dentro: `installPointerLight`, `withThemeTransition`, `installExitGhosts`.
- [motion-v1.css](../../../apps/web/src/design-system/motion-v1.css) · 153 líneas · lo usan 2 — Capa de movimiento de AgntiaPro (canon agntia-iamotion).
- [relieve-v1.css](../../../apps/web/src/design-system/relieve-v1.css) · 74 líneas · lo usa App.tsx — Todo blanco y flotando como los botones redondos de abajo; el morado queda solo en iconos y detalles.
- [spatial-shell.css](../../../apps/web/src/design-system/spatial-shell.css) · 92 líneas · lo usa App.tsx — Ajustes del marco que acompañan al Centro de Mando espacial.
- [visual-composition.css](../../../apps/web/src/design-system/visual-composition.css) · 355 líneas · lo usa App.tsx — Unifica los fondos de todas las pantallas.

## apps/web/src/dj

- [Biblioteca.tsx](../../../apps/web/src/dj/Biblioteca.tsx) · 32 líneas · lo usa MesaDJ.tsx — Tu música: subirla, ver su ficha, corregirla y ponerla en un plato. Dentro: `Biblioteca`.
- [Clips.tsx](../../../apps/web/src/dj/Clips.tsx) · 56 líneas · lo usan 2 — Tus clips de sonido, guardados en el servidor: subirlos, oírlos, compartirlos con El Mundo y, en la mesa, lanzarlos o ponerlos en un plato. Dentro: `Clips`.
- [Crear.tsx](../../../apps/web/src/dj/Crear.tsx) · 31 líneas · lo usa MesaDJ.tsx — La hoja para crear una canción con IA. Dice lo que cuesta antes de pedirla. Dentro: `Crear`.
- [Curso.tsx](../../../apps/web/src/dj/Curso.tsx) · 84 líneas · lo usa MesaDJ.tsx — El curso en la mesa: Gonzo o Maya en pequeñito, la hoja con las ocho partes y la línea de la clase, que cuenta, enseña y mide. Dentro: `NOMBRE`, `useCurso`, `useProfe`, `Pequeno`, `Curso`.
- [MesaDJ.tsx](../../../apps/web/src/dj/MesaDJ.tsx) · 61 líneas · lo usan 2 — La mesa sencilla: dos platos, mezclador, ondas, biblioteca, Coach y el DJ de la casa. Dentro: `MesaDJ`.
- [banda.ts](../../../apps/web/src/dj/banda.ts) · 62 líneas · lo usan 4 · 2 pruebas — La música del juego: mira dónde estás y qué pasa, decide qué pega y se lo pide al DJ, que lo mezcla. Dentro: `SE_OYE`, `animo`, `gustoDe`, `conMarcha`, `cuantoPega`.
- [canciones.ts](../../../apps/web/src/dj/canciones.ts) · 59 líneas · lo usan 5 — La biblioteca de la mesa. Es la misma música que ya guarda el juego en este móvil, con su ficha al lado. Dentro: `SITIOS`, `etiquetas`, `Canciones`, `Ficha`, `Tema`.
- [clases.ts](../../../apps/web/src/dj/clases.ts) · 36 líneas · lo usa Curso.tsx · 1 prueba — Mide las clases del curso que no estaban en el Coach. Igual que él: solo da por bueno lo que se ha hecho de verdad. Dentro: `mideReto`, `hayReto`.
- [clips.css](../../../apps/web/src/dj/clips.css) · 11 líneas · lo usa Clips.tsx — La lista de clips de sonido, igual en la mesa de DJ y en el Estudio.
- [coach.ts](../../../apps/web/src/dj/coach.ts) · 21 líneas · lo usan 2 · 1 prueba — Los retos del Coach. Mide lo que haces de verdad y te lo dice con números: nada de «muy bien» por decir algo. Dentro: `diferencia`, `RETOS`, `Vista`, `Nota`, `Reto`.
- [crea.ts](../../../apps/web/src/dj/crea.ts) · 18 líneas · lo usa Crear.tsx — Pedir canciones a la IA desde la mesa: se encargan al servidor, se espera y se guardan en este aparato con su ficha. Dentro: `miraIa`, `encarga`, `recoge`, `olvida`, `ESTILOS`.
- [curso-textos.ts](../../../apps/web/src/dj/curso-textos.ts) · 9 líneas · lo usan 2 — El curso de DJ en el idioma de la persona. Las clases, sus id y las órdenes de la mesa son las mismas; cambia lo que se lee y se oye. Dentro: `CURSO_DJ`, `CLASES`, `sigueClase`.
- [estilos.ts](../../../apps/web/src/dj/estilos.ts) · 26 líneas · lo usan 4 · 1 prueba — Qué canciones puede poner el DJ: las del estilo elegido, y las tuyas en vez de las de la casa en cuanto hay unas pocas. Dentro: `BASTAN`, `BASTAN_NUBE`, `estilosDe`, `estilosQueHay`, `candidatas`.
- [manos.ts](../../../apps/web/src/dj/manos.ts) · 69 líneas · lo usa Curso.tsx — Las manos del profe: mueve los mandos de la mesa como una persona, a compás, y señala el que toca. Dentro: `duerme`, `senala`, `mueve`, `pareja`, `monta`.
- [mesa.css](../../../apps/web/src/dj/mesa.css) · 48 líneas · lo usa MesaDJ.tsx — La mesa sencilla. Ámbar el plato A, turquesa el B, morado lo de los dos. Primero el móvil tumbado; de pie, los platos arriba y el mezclador abajo.
- [motor.ts](../../../apps/web/src/dj/motor.ts) · 140 líneas · lo usan 10 · 1 prueba — La mesa por dentro: dos platos, mezclador, efectos, sync, bucles, auriculares y grabación. Dentro: `OTRO`, `db`, `cruceDe`, `Mesa`, `Lado`.
- [piezas.tsx](../../../apps/web/src/dj/piezas.tsx) · 71 líneas · lo usa MesaDJ.tsx — Los mandos de la mesa: ruedecilla, deslizador, disco, vúmetro y ondas. Valen para la sencilla y para la pro. Dentro: `COLOR`, `Rueda`, `Fader`, `Vumetro`, `Disco`.
- [pincha.ts](../../../apps/web/src/dj/pincha.ts) · 79 líneas · lo usa sesion.ts · 3 pruebas — El DJ de la casa. Mueve los mismos mandos que tú, y se ven moverse. Si tocas algo, te deja la mesa. Dentro: `manos`, `relevo`, `cuando`, `entradaDe`, `Pinchadiscos`.
- [plato.js](../../../apps/web/src/dj/plato.js) · 68 líneas · lo usa motor.ts · 1 prueba — Un plato: lee la canción a la velocidad que toque, adelante, atrás o con el dedo encima. Dentro: `Plato`.
- [prepara.worker.ts](../../../apps/web/src/dj/prepara.worker.ts) · 18 líneas · lo usa canciones.ts — Prepara las canciones en segundo plano, para que la pantalla no se pare. Dentro: `Encargo`.
- [profe.ts](../../../apps/web/src/dj/profe.ts) · 45 líneas · lo usa Curso.tsx — La voz y el oído del profe en la mesa: habla con su voz de siempre, baja la música mientras tanto y escucha cuando se lo pides. Dentro: `Profe`.
- [sesion.ts](../../../apps/web/src/dj/sesion.ts) · 38 líneas · lo usan 11 — Junta la mesa, las canciones y el DJ. Vive aunque cierres la pantalla: la música sigue sonando en el juego. Dentro: `SesionDJ`.

## apps/web/src/gift

Espacio de regalo y familia.

- [GiftCurtain.tsx](../../../apps/web/src/gift/GiftCurtain.tsx) · 35 líneas · lo usan 2 — Tres segundos: el regalo se abre y pasa el trineo. Después, LAIA llama. Dentro: `preload`, `GiftCurtain`.
- [GiftEntry.tsx](../../../apps/web/src/gift/GiftEntry.tsx) · 48 líneas · lo usa App.tsx — La puerta del enlace: correo y contraseña dos veces. Sirve para su cuenta nueva y para una que ya existe. Dentro: `GiftEntry`.
- [GiftSettings.tsx](../../../apps/web/src/gift/GiftSettings.tsx) · 39 líneas · lo usa SettingsMenu.tsx — Ajustes › Regalo para mi hijo: su nombre, su correo y el enlace. Dentro: `GiftSettings`.
- [Snow.tsx](../../../apps/web/src/gift/Snow.tsx) · 22 líneas · lo usan 2 — Nieve del espacio de regalo. Dentro: `Snow`.
- [gift.css](../../../apps/web/src/gift/gift.css) · 50 líneas · lo usan 2 — Todo cuelga de .gift: no toca el resto de la aplicación.
- [stage.ts](../../../apps/web/src/gift/stage.ts) · 10 líneas · lo usan 2 — En qué momento está el regalo: animación en marcha, lista para abrir la llamada, o nada. Dentro: `GIFT_WORDS`, `setGiftStage`, `useGiftStage`, `GiftStage`.

## apps/web/src/hooks

Datos y estado que comparten las pantallas.

- [sharedPolling.ts](../../../apps/web/src/hooks/sharedPolling.ts) · 69 líneas · lo usan 3 — Consulta periódica compartida entre pantallas. Dentro: `createSharedPolling`.
- [useAgentChats.ts](../../../apps/web/src/hooks/useAgentChats.ts) · 51 líneas · lo usa App.tsx — Un chat por agente en la web: quién aparece en «Chats», cuál está abierto y cómo se pasa de uno a otro. Dentro: `agentOf`, `useAgentChats`.
- [useAgenteJuego.ts](../../../apps/web/src/hooks/useAgenteJuego.ts) · 58 líneas · lo usa App.tsx · 1 prueba — Hablar con un agente desde el juego usando su chat de siempre: abre su conversación, manda lo dicho y devuelve lo que contesta. Dentro: `pasoDe`, `useAgenteJuego`, `Turno`, `Paso`.
- [useAtras.ts](../../../apps/web/src/hooks/useAtras.ts) · 34 líneas · lo usa App.tsx — Conecta el botón Atrás del móvil y del navegador con la app, en vez de salirse de ella. Dentro: `PASOS`, `useAtras`.
- [useAuth.ts](../../../apps/web/src/hooks/useAuth.ts) · 66 líneas · lo usan 2 — Estado de la sesión. Dentro: `useAuth`, `AuthState`.
- [useChat.ts](../../../apps/web/src/hooks/useChat.ts) · 521 líneas · lo usan 4 — Estado del chat: enviar, recibir y mostrar. Dentro: `useChat`, `SpokenEvent`.
- [useLiveRefresh.ts](../../../apps/web/src/hooks/useLiveRefresh.ts) · 18 líneas · lo usan 6 — Vuelve a leer mientras la pantalla está a la vista y al regresar a ella. Reutiliza el sondeo existente; la primera lectura la hace cada pantalla al abrirse. Dentro: `useLiveRefresh`.
- [useMediaQuery.ts](../../../apps/web/src/hooks/useMediaQuery.ts) · 22 líneas · lo usan 6 — Estado reactivo de una media query. Dentro: `useMediaQuery`.
- [useNotifications.ts](../../../apps/web/src/hooks/useNotifications.ts) · 42 líneas · lo usan 3 — Avisos del usuario. Dentro: `useNotifications`, `AgentNotification`.
- [useNow.ts](../../../apps/web/src/hooks/useNow.ts) · 36 líneas · lo usa ToolCallsGroup.tsx · 1 prueba — Reloj compartido con un solo setInterval. Dentro: `useNow`, `fmtDur`.
- [usePanel.ts](../../../apps/web/src/hooks/usePanel.ts) · 29 líneas · lo usa App.tsx — Estado de panel con persistencia en localStorage. Dentro: `usePanel`.
- [useReducedMotion.ts](../../../apps/web/src/hooks/useReducedMotion.ts) · 20 líneas · lo usan 4 — Respeta la preferencia de menos movimiento. Dentro: `useReducedMotion`.
- [useTalkTo.ts](../../../apps/web/src/hooks/useTalkTo.ts) · 18 líneas · lo usan 15 — El equipo de hoy, leído una sola vez para todas las pantallas, y cómo hablar con cada uno. Dentro: `useTeamToday`, `useTeam`, `refreshTeam`, `useTalkTo`.
- [useTasks.ts](../../../apps/web/src/hooks/useTasks.ts) · 20 líneas · lo usa App.tsx — Tareas del usuario. Dentro: `useTasks`.
- [useThreads.ts](../../../apps/web/src/hooks/useThreads.ts) · 239 líneas · lo usan 2 — Lista de conversaciones y sus cambios. Dentro: `useThreads`.
- [useTypewriter.ts](../../../apps/web/src/hooks/useTypewriter.ts) · 46 líneas · lo usan 2 — Velocidad adaptativa (40-600 chars/s) con rAF. Dentro: `useTypewriter`.
- [useViewResolver.ts](../../../apps/web/src/hooks/useViewResolver.ts) · 48 líneas · lo usa App.tsx — Qué vista enseñar según el contexto actual. Dentro: `useViewResolver`, `ResolveViewOptions`.
- [useWorkspaceData.ts](../../../apps/web/src/hooks/useWorkspaceData.ts) · 18 líneas · lo usa fixtures.ts — Memorias y archivos del espacio. Dentro: `MemoryEntry`, `FileEntry`.
- [visiblePolling.ts](../../../apps/web/src/hooks/visiblePolling.ts) · 50 líneas · lo usan 3 · 1 prueba — Consulta periódica que se para si la pestaña no se ve. Dentro: `startVisiblePolling`.

## apps/web/src/i18n

- [index.ts](../../../apps/web/src/i18n/index.ts) · 88 líneas · lo usan 521 · 2 pruebas — Los textos de la app en el idioma de la persona. El español del código es la clave: si falta la traducción, se ve el español. Dentro: `IDIOMAS`, `idiomaDeLlegada`, `idiomaElegido`, `cargaIdioma`, `aplicaIdiomaDeCuenta`.

## apps/web/src/juego

- [Academia.tsx](../../../apps/web/src/juego/Academia.tsx) · 199 líneas · lo usa Casa.tsx — La Academia: las escuelas (Luau con Gonzo, las materias con Maya), el mapa de mundos, la clase con ejercicios y el resumen de fin. Dentro: `TarjetaMundo`, `Academia`.
- [Ajedrez.tsx](../../../apps/web/src/juego/Ajedrez.tsx) · 145 líneas · lo usa Casa.tsx — La ventanita de ajedrez: el tablero y, al lado, la charla con quien enseña. El otro juega en contra. Dentro: `Ajedrez`, `TarjetaAjedrez`.
- [CaraViva.tsx](../../../apps/web/src/juego/CaraViva.tsx) · 15 líneas · lo usan 3 — Un retrato que habla: mueve la boca con el sonido que le den. Lo usan la llamada de la familia, «Mi cara» y el profe de la mesa de DJ. Dentro: `CaraViva`.
- [Casa.tsx](../../../apps/web/src/juego/Casa.tsx) · 267 líneas · lo usa App.tsx — La casa del espacio de juegos: su portada, su barra lateral y su barra de abajo. Diseño del responsable, siempre en oscuro. Dentro: `Casa`.
- [CodeGaming.tsx](../../../apps/web/src/juego/CodeGaming.tsx) · 33 líneas · lo usa CodeChatShell.tsx — Lo que distingue al Agntia Code de El Mundo: los botones de Estudio, Vídeo y Terminal y el inicio de gaming y Roblox. Dentro: `MandosGaming`, `InicioGaming`, `Paneles`.
- [Conocete.tsx](../../../apps/web/src/juego/Conocete.tsx) · 44 líneas · lo usa Casa.tsx — «Conócete»: seis cuestionarios para reírse y pensar un rato. Una pregunta cada vez y, al final, qué ha salido. Dentro: `foto`, `Conocete`.
- [Consejos.tsx](../../../apps/web/src/juego/Consejos.tsx) · 37 líneas · lo usan 2 — Un carrusel de consejos del muro: los personajes de las portadas hablan encima de su foto. Dentro: `Consejos`.
- [Copiar.tsx](../../../apps/web/src/juego/Copiar.tsx) · 47 líneas · lo usan 7 · 1 prueba — Copiar un mensaje, una conversación entera o un dibujo del espacio de juegos, y guardar el dibujo en Drive. Dentro: `CARPETA`, `conversacion`, `copiaFoto`, `Copiar`, `DibujoAcciones`.
- [Cursos.tsx](../../../apps/web/src/juego/Cursos.tsx) · 99 líneas · lo usan 2 — Los cursos de Gonzo: la portada de cada juego, su camino de módulos y pasitos, y la tira del curso abierto encima del chat. Dentro: `portada`, `TarjetaCurso`, `Cursos`, `TiraCurso`.
- [Diario.tsx](../../../apps/web/src/juego/Diario.tsx) · 53 líneas · lo usa Casa.tsx — «Mi diario»: contar el día hablando o escribiendo, y leer lo de otros días. Contesta Maya o Gonzo. Dentro: `Diario`.
- [Galeria.tsx](../../../apps/web/src/juego/Galeria.tsx) · 130 líneas · lo usa Casa.tsx — La galería: las imágenes de todos y las de cada uno, en una ventanita. Se tocan y, sin salir, se descargan, se comparten o se crea algo con ellas. Dentro: `Galeria`.
- [InformeSemana.tsx](../../../apps/web/src/juego/InformeSemana.tsx) · 29 líneas · lo usa Pantallas.tsx — Solo quien dirige: el correo de la semana. Poner el correo, el código que llega, y cambiar cómo se escribe. Dentro: `InformeSemana`.
- [Juegos.tsx](../../../apps/web/src/juego/Juegos.tsx) · 44 líneas · lo usa Casa.tsx — El carrusel de juegos de la portada: se pasa con el dedo o con las flechas y, al pulsar uno, se entra. Dentro: `Juegos`.
- [Jugar.tsx](../../../apps/web/src/juego/Jugar.tsx) · 70 líneas · lo usan 2 — Los juegos hechos con Agntia Code: la ventana cerrada donde se juegan, y sus botones. Dentro: `Jugar`, `BarraJuego`.
- [Llamada.tsx](../../../apps/web/src/juego/Llamada.tsx) · 52 líneas · lo usa Casa.tsx — La pantalla de la llamada del chat. En pequeño se queda arriba mientras se juega. Dentro: `Llamada`.
- [Muro.tsx](../../../apps/web/src/juego/Muro.tsx) · 52 líneas · lo usa Casa.tsx — Las piezas de cada materia en el muro: carruseles de consejos y entradas cortas que se abren en una ventanita. Dentro: `PiezaMuro`.
- [Musica.tsx](../../../apps/web/src/juego/Musica.tsx) · 40 líneas · lo usan 5 — El botón de música y su reproductor pequeño, que se abre encima. Es el mismo en el chat, en las llamadas y en el juego. Dentro: `Mandos`, `Musica`.
- [Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) · 180 líneas · lo usa Casa.tsx — Las pantallas propias del espacio de juegos: el chat, charla con Maya y Gonzo, crear juego y lo que solo ve quien dirige. Dentro: `Familia`, `conDibujos`, `Hablar`, `CrearJuego`, `SinCode`.
- [Piezas.tsx](../../../apps/web/src/juego/Piezas.tsx) · 22 líneas · lo usan 9 — Piezas que comparten la portada y las pantallas del espacio de juegos: la cara de cada persona, las de los agentes, la hora y un mensaje. Dentro: `CARAS`, `hora`, `Cara`, `Globo`, `Dibujo`.
- [Retratos.tsx](../../../apps/web/src/juego/Retratos.tsx) · 56 líneas · lo usa Casa.tsx — Poner la cara que habla: se sube un dibujo y se tocan seis sitios. Quien dirige puede dejar una de regalo. Dentro: `deMuestra`, `Retratos`.
- [Tablero.tsx](../../../apps/web/src/juego/Tablero.tsx) · 29 líneas · lo usa Ajedrez.tsx — El tablero de ajedrez y sus piezas, dibujadas aquí. Se toca una pieza, salen sus casillas y se toca dónde va. Dentro: `Pieza`, `Tablero`, `Marcas`.
- [Ventana.tsx](../../../apps/web/src/juego/Ventana.tsx) · 14 líneas · lo usan 3 — Una ventanita del espacio de juegos: se abre encima de lo que haya, se cierra con la equis, con Escape o tocando fuera. Dentro: `Ventana`.
- [ajedrez-calculo.ts](../../../apps/web/src/juego/ajedrez-calculo.ts) · 22 líneas · lo usa Ajedrez.tsx — Encarga las cuentas del ajedrez al hilo de atrás y espera la respuesta. Si el hilo no arranca, las hace aquí mismo. Dentro: `Calculo`.
- [ajedrez-habla.ts](../../../apps/web/src/juego/ajedrez-habla.ts) · 38 líneas · lo usa Ajedrez.tsx · 1 prueba — El ajedrez en el idioma de la persona: les da las frases a los tutores y entiende una jugada dicha en inglés o en francés. Dentro: `alEspanol`, `esSi`, `apuntada`.
- [ajedrez-textos.ts](../../../apps/web/src/juego/ajedrez-textos.ts) · 349 líneas · lo usa ajedrez-habla.ts · 1 prueba — Lo que dicen Maya y Gonzo al ajedrez, en inglés y en francés. La clave es la frase en español, con sus huecos. Dentro: `FRASES`.
- [ajedrez.css](../../../apps/web/src/juego/ajedrez.css) · 20 líneas · lo usa Tablero.tsx — La ventanita de ajedrez: tablero y charla. De pie, uno encima de otro; tumbado y en grande, al lado.
- [ajedrez.worker.ts](../../../apps/web/src/juego/ajedrez.worker.ts) · 11 líneas · lo usa ajedrez-calculo.ts — Calcula el ajedrez en segundo plano, para que la pantalla no se pare mientras se piensa. Dentro: `calcula`, `Encargo`, `Cuenta`.
- [caras.ts](../../../apps/web/src/juego/caras.ts) · 11 líneas · lo usan 3 — Los retratos que hablan en el espacio de juegos y dónde tienen la boca y los ojos. Dentro: `RETRATOS`.
- [code-gaming.css](../../../apps/web/src/juego/code-gaming.css) · 19 líneas · lo usa CodeGaming.tsx — Agntia Code dentro de El Mundo: ocupa el hueco entre la cabecera y los botones de abajo, sin taparlos.
- [consejos-datos.ts](../../../apps/web/src/juego/consejos-datos.ts) · 50 líneas · lo usan 2 · 1 prueba — Los carruseles de consejos del muro: qué dice cada personaje de las portadas de los juegos. Dentro: `CARRUSELES`, `Consejo`, `Carrusel`.
- [diario-voz.ts](../../../apps/web/src/juego/diario-voz.ts) · 33 líneas · lo usa Diario.tsx — El oído y la voz del diario: pasa a texto lo que se cuenta, frase a frase, y lee la respuesta con la voz de siempre de Maya o Gonzo. Dentro: `VozDiario`.
- [foto-chat.tsx](../../../apps/web/src/juego/foto-chat.tsx) · 28 líneas · lo usan 2 · 1 prueba — La imagen que acompaña a un mensaje a Maya o a Gonzo: prepararla para enviarla y enseñarla en la charla. Dentro: `ADMITE`, `paraChat`, `parteAdjunto`, `FotoDicha`.
- [fotos-app.ts](../../../apps/web/src/juego/fotos-app.ts) · 18 líneas · lo usa Galeria.tsx — Las imágenes que ya trae la app, ordenadas por grupos, para enseñarlas en la galería. Dentro: `fotoApp`, `FOTOS_APP`, `FotoApp`.
- [fotos-muro.ts](../../../apps/web/src/juego/fotos-muro.ts) · 4 líneas · lo usan 4 — Las fotos de las materias del muro, por «materia/nombre». Dentro: `fotoMuro`.
- [galeria.css](../../../apps/web/src/juego/galeria.css) · 9 líneas · lo usa Galeria.tsx — La ventanita de la galería y la imagen puesta en un chat.
- [grupo-reglas.ts](../../../apps/web/src/juego/grupo-reglas.ts) · 17 líneas · lo usa grupo.ts · 1 prueba — Las reglas de la llamada de la familia: a qué agente le hablan y quién de ellos está dentro. Dentro: `paraQuien`, `juntaAgentes`.
- [grupo.ts](../../../apps/web/src/juego/grupo.ts) · 116 líneas · lo usa Llamada.tsx — La llamada de la familia: todos se oyen y cada uno mueve su retrato con su voz. Maya y Gonzo entran si se les invita. Dentro: `AGENTES`, `AGENTE_VOZ`, `Grupo`, `Dentro`, `Vista`.
- [juego.css](../../../apps/web/src/juego/juego.css) · 202 líneas · lo usa Casa.tsx — La piel oscura del espacio de juegos. Todo cuelga de .jg: no toca ninguna pantalla de Agntia.
- [jugar.css](../../../apps/web/src/juego/jugar.css) · 14 líneas · lo usa Jugar.tsx — Los juegos hechos con Agntia Code: la ventana donde se juegan y sus botones.
- [muro.css](../../../apps/web/src/juego/muro.css) · 15 líneas · lo usa Muro.tsx — La ventanita de las entradas cortas del muro y los memes.
- [musica-fondo.ts](../../../apps/web/src/juego/musica-fondo.ts) · 78 líneas · lo usan 3 · 1 prueba — La música de fondo de El Mundo, en el chat y en las llamadas: una sola para todo, y la mezcla el DJ de la casa con la misma mesa del juego. Dentro: `leeGustos`, `guardaGustos`, `volumen`, `gustoDeFondo`, `musica`.
- [musica.css](../../../apps/web/src/juego/musica.css) · 28 líneas · lo usa Musica.tsx — El reproductor flota encima de los botones de la llamada.
- [textos.ts](../../../apps/web/src/juego/textos.ts) · 45 líneas · lo usan 4 · 1 prueba — Los textos largos de la app del hijo en otros idiomas: cursos, Luau Academy, muro, «Conócete» y taller de manga. Dentro: `trae`, `prepara`, `dicho`, `enIdioma`, `puesto`.

## apps/web/src/juego/manga

- [Cuaderno.tsx](../../../apps/web/src/juego/manga/Cuaderno.tsx) · 72 líneas · lo usa Taller.tsx — El cuaderno del taller de manga: se dibuja con el dedo o el lápiz, con la lámina debajo para calcar si se quiere. Dentro: `Cuaderno`.
- [Pagina.tsx](../../../apps/web/src/juego/manga/Pagina.tsx) · 97 líneas · lo usa Taller.tsx — «Tu página»: se parte en viñetas, se le ponen los dibujos de Maya, los del cuaderno o los del aparato, y encima los bocadillos y los sonidos. Dentro: `TuPagina`.
- [Taller.tsx](../../../apps/web/src/juego/manga/Taller.tsx) · 123 líneas · lo usa Cursos.tsx — El taller de manga de Maya: ocho prompts seguidos en los que se elige, se juega un duelo de prompts, se dibuja a mano y crece el prompt entero. Dentro: `Taller`.
- [fotos.tsx](../../../apps/web/src/juego/manga/fotos.tsx) · 13 líneas · lo usan 2 — Las fotos del taller de manga: los sitios, las hojas de personajes y las láminas para dibujar. Dentro: `foto`, `Recorte`.
- [guarda.ts](../../../apps/web/src/juego/manga/guarda.ts) · 27 líneas · lo usan 2 — Guarda en este aparato los dibujos a mano y la página de manga de cada persona. No salen de aquí si no los lleva a su Drive. Dentro: `leeMisDibujos`, `guardaMisDibujos`, `leePagina`, `guardaPagina`, `encoge`.
- [manga.css](../../../apps/web/src/juego/manga/manga.css) · 34 líneas · lo usa Taller.tsx — El taller de manga. Todo cuelga de .mg, dentro de la piel del espacio de juegos.
- [pinta.ts](../../../apps/web/src/juego/manga/pinta.ts) · 61 líneas · lo usa Pagina.tsx · 1 prueba — Dibuja la página de manga entera: viñetas, dibujos, bocadillos y onomatopeyas. Vale para la pantalla y para la imagen que se guarda. Dentro: `VACIA`, `ANCHO`, `cajaDe`, `enQue`, `renglones`.

## apps/web/src/landing

Portada comercial.

- [landing.css](../../../apps/web/src/landing/landing.css) · 3169 líneas — Estilos de la portada comercial.
- [preview.css](../../../apps/web/src/landing/preview.css) · 5 líneas · lo usa sitio.tsx — Estilos de la vista previa de la portada.
- [sitio-enlaces.ts](../../../apps/web/src/landing/sitio-enlaces.ts) · 14 líneas · lo usa sitio.tsx · 1 prueba — La misma web se ve en www.agntiapro.com (en la raíz) y, para probarla, en /sitio/ de la app o de la antesala. Dentro: `siteLinks`.
- [sitio.tsx](../../../apps/web/src/landing/sitio.tsx) · 13 líneas · se arranca aparte — Arranque de la web comercial.

## apps/web/src/lib

Utilidades: llamadas, voz, fotos, nombres y formato.

- [accent.ts](../../../apps/web/src/lib/accent.ts) · 52 líneas · lo usan 2 — Color de la aplicación elegido en «Mi perfil». Dentro: `ACCENTS`, `readAccent`, `applyAccent`, `initAccent`, `AccentId`.
- [app-bridge.ts](../../../apps/web/src/lib/app-bridge.ts) · 44 líneas · lo usan 39 · 1 prueba — Cómo una pantalla lleva a otra: abrir un trabajo, hablar con quien toca o contar algo en Mi Empresa. Dentro: `AppBridgeContext`, `useAppBridge`, `leaveDraft`, `takeDraft`, `onDraft`.
- [asked-turn.ts](../../../apps/web/src/lib/asked-turn.ts) · 19 líneas · lo usa useChat.ts · 1 prueba — Recuerda lo que se pidió de verdad en un envío. Dentro: `requestOf`, `AskedTurn`.
- [atras.ts](../../../apps/web/src/lib/atras.ts) · 41 líneas · lo usa useAtras.ts · 1 prueba — El botón Atrás del móvil: cierra lo que esté delante, vuelve dentro de la pantalla o va a la anterior. Dentro: `salida`, `sal`, `anda`, `Paso`.
- [attachment-mark.ts](../../../apps/web/src/lib/attachment-mark.ts) · 7 líneas · lo usa useChat.ts · 2 pruebas — Dice al agente qué archivo acompaña a un mensaje; el servidor busca esta misma marca para enseñarle la foto. Dentro: `toldToAgent`.
- [call-ahead.ts](../../../apps/web/src/lib/call-ahead.ts) · 52 líneas · lo usa LiveCall.tsx · 1 prueba — La respuesta empieza a pensarse en la primera pausa, sin que suene nada. Dentro: `PAUSE_MS`, `CallAhead`, `AheadVerdict`, `AheadPorts`.
- [call-audio.ts](../../../apps/web/src/lib/call-audio.ts) · 135 líneas · lo usan 9 · 3 pruebas — Altavoz y micrófono de una llamada. Dentro: `loudspeaker`, `SpeechGate`, `wav`, `TAP`, `openMic`.
- [call-face-rate.ts](../../../apps/web/src/lib/call-face-rate.ts) · 3 líneas · lo usan 2 — Muestras por segundo de la voz que reciben el altavoz y las caras. Dentro: `FACE_RATE`.
- [call-face-simli.ts](../../../apps/web/src/lib/call-face-simli.ts) · 96 líneas · lo usa LiveCall.tsx · 1 prueba — La cara de quien habla, con Simli. Igual que la de Anam: recibe la voz ya hecha y mueve los labios. Dentro: `slower`, `openSimliFace`, `SimliConnection`.
- [call-face-viva.ts](../../../apps/web/src/lib/call-face-viva.ts) · 27 líneas · lo usa LiveCall.tsx — Una llamada con un retrato que habla, dibujado en este aparato. La voz suena por el altavoz de siempre. Dentro: `openLivingFace`.
- [call-face.ts](../../../apps/web/src/lib/call-face.ts) · 50 líneas · lo usa LiveCall.tsx — La cara de quien habla, con Anam. Recibe la voz ya hecha y mueve los labios con ella. Dentro: `openFace`.
- [call-listen.ts](../../../apps/web/src/lib/call-listen.ts) · 134 líneas · lo usan 3 · 3 pruebas — Pasa la voz a texto mientras la persona habla, con el dictado propio o con ElevenLabs Scribe en tiempo real, que hablan el mismo protocolo. Dentro: `base64`, `LiveEar`, `patience`, `ahead`.
- [call-timing.ts](../../../apps/web/src/lib/call-timing.ts) · 146 líneas · lo usan 4 · 2 pruebas — Cuánto pasa desde que la persona se calla hasta que oye la respuesta. Dentro: `CallClock`, `seconds`, `stages`, `middle`, `reportText`.
- [call-voice.ts](../../../apps/web/src/lib/call-voice.ts) · 383 líneas · lo usan 8 · 2 pruebas — Quién habla en una llamada, con qué voz y con qué cara, en orden. Dentro: `FILLERS`, `speakable`, `phrases`, `isEcho`, `isNod`.
- [call.ts](../../../apps/web/src/lib/call.ts) · 15 líneas · lo usan 9 — Una sola llamada en toda la app: la abre cualquier tecla del chat, la pinta App. Dentro: `startCall`, `openedAlone`, `takeOpening`, `endCall`, `useCall`.
- [cara-viva.ts](../../../apps/web/src/lib/cara-viva.ts) · 150 líneas · lo usan 6 · 2 pruebas — Hace hablar a un retrato en el propio aparato: abre la boca con la voz, parpadea y mueve la cabeza. Dentro: `QUIETO`, `formaDe`, `Vida`, `lienzo`, `anima`.
- [chat-errors.ts](../../../apps/web/src/lib/chat-errors.ts) · 22 líneas · lo usan 2 · 1 prueba — Avisos del chat en lenguaje claro, sin perder el motivo. Dentro: `HISTORY_NOT_SAVED`, `CANCELLED_BY_USER`, `describeChatError`, `ChatErrorView`.
- [chat-photo.ts](../../../apps/web/src/lib/chat-photo.ts) · 31 líneas · lo usan 5 — Prepara el archivo que se adjunta en el chat: una foto grande se reduce para que los agentes puedan verla. Dentro: `photoForChat`, `uploadForChat`.
- [company-brand.css](../../../apps/web/src/lib/company-brand.css) · 63 líneas · lo usa company-brand.tsx — Aplica la marca a los tokens existentes solo cuando hay una ficha activa.
- [company-brand.tsx](../../../apps/web/src/lib/company-brand.tsx) · 107 líneas · lo usan 6 — Lee y aplica la identidad visual de la empresa activa. Dentro: `CompanyBrandContext`, `useBrand`, `brandImage`, `accentFor`, `useCompanyBrand`.
- [connected-spaces.ts](../../../apps/web/src/lib/connected-spaces.ts) · 95 líneas · lo usan 4 · 5 pruebas — Que espacios tienen ya capa de datos real. Dentro: `isMetaappConnected`, `isSpaceConnected`, `SPACE_LABELS`, `isPilotSpace`.
- [consent.ts](../../../apps/web/src/lib/consent.ts) · 74 líneas · lo usan 3 — Una sola fuente para la elección de cookies del navegador. Guarda la decisión y avisa a quien la necesite. Dentro: `CONSENT_KEY`, `CONSENT_EVENT`, `OPEN_COOKIE_PREFERENCES_EVENT`, `readConsent`, `applyConsent`.
- [en-grupo.ts](../../../apps/web/src/lib/en-grupo.ts) · 3 líneas · lo usan 2 — Si la llamada de la familia está abierta en este aparato. Lo mira la partida para no mandar la voz dos veces. Dentro: `enGrupo`.
- [format.ts](../../../apps/web/src/lib/format.ts) · 17 líneas · lo usan 10 — Formato compartido por el panel lateral, la vista de tareas, documentos y usuarios. Dentro: `formatBytes`, `relativeTime`.
- [foto-ligera.ts](../../../apps/web/src/lib/foto-ligera.ts) · 14 líneas · lo usan 2 — Una foto del móvil, encogida en el propio navegador. Siempre JPEG: es lo que admite el PDF. Dentro: `lightPhoto`.
- [fresh-version.ts](../../../apps/web/src/lib/fresh-version.ts) · 26 líneas · lo usa main.tsx · 1 prueba — Una pestaña abierta desde antes de publicar sigue con la app antigua: el servidor ya enseña cosas que ella no sabe pintar. Dentro: `entryOf`, `keepFresh`.
- [hoja-calculo.ts](../../../apps/web/src/lib/hoja-calculo.ts) · 3 líneas · lo usa SheetWorkspace.tsx · 1 prueba — El cálculo vive en el dominio: la pantalla y los agentes ven los mismos números.
- [install-app.ts](../../../apps/web/src/lib/install-app.ts) · 52 líneas · lo usan 3 · 1 prueba — Registra la web instalable y ofrece el diálogo del navegador cuando está disponible. Dentro: `installOffer`, `onInstallOfferChange`, `clearInstallOffer`, `isInstalled`, `isPhone`.
- [mazo.ts](../../../apps/web/src/lib/mazo.ts) · 15 líneas · lo usan 2 · 1 prueba — El orden de un mazo de bloques: lo que se aparta a la izquierda importa menos y se va al final. Dentro: `baraja`, `sigue`, `aparta`, `Menos`.
- [nav-groups.ts](../../../apps/web/src/lib/nav-groups.ts) · 14 líneas · lo usa NavGroup.tsx · 1 prueba — Recuerda en este dispositivo qué grupos del menú están plegados. Dentro: `foldedGroups`, `foldGroup`.
- [otro.ts](../../../apps/web/src/lib/otro.ts) · 115 líneas · lo usa App.tsx · 1 prueba — Cualquier bloque de la app se aparta con el dedo y sale otro en su sitio. Reconoce los bloques por su forma, así que vale también para las pantallas nuevas. Dentro: `alFinal`, `esBloque`, `enciendeOtro`.
- [pcm.ts](../../../apps/web/src/lib/pcm.ts) · 10 líneas · lo usan 4 · 1 prueba — Junta el audio que llega por la red. Un trozo puede partir una muestra de dos bytes por la mitad. Dentro: `muestras`.
- [pulgar-escena.ts](../../../apps/web/src/lib/pulgar-escena.ts) · 20 líneas · lo usa App.tsx — Cambio de pantalla en el móvil: la que estaba se cierra hacia abajo y la nueva sube por delante. Dentro: `cambiaHoja`.
- [pulgar-sitio.ts](../../../apps/web/src/lib/pulgar-sitio.ts) · 28 líneas · lo usan 7 — Lo que cada pantalla deja abajo, al alcance del pulgar: su «Volver», sus pestañas, sus botones y su caja de pedir. Dentro: `ponHueco`, `useHueco`, `useVuelve`, `useVolver`, `useSePide`.
- [pulgar.ts](../../../apps/web/src/lib/pulgar.ts) · 77 líneas · lo usa Pulgar.tsx · 1 prueba — Los botones de abajo: qué enseña cada uno y qué hace cada gesto del dedo. Sin React. Dentro: `QUIETO_MS`, `MAS_MS`, `PASO_PX`, `OTRO_PX`, `ALTO_PX`.
- [recibos.ts](../../../apps/web/src/lib/recibos.ts) · 16 líneas · lo usa ChatViews.tsx · 1 prueba — Dónde va cada recibo y cuándo se avisa de que falta. Sin efectos. Dentro: `recibosTras`, `diceHecho`.
- [return-home.ts](../../../apps/web/src/lib/return-home.ts) · 26 líneas · lo usa App.tsx · 1 prueba — Android no cierra la aplicación al salir: al volver seguía el chat de antes. Pasado un rato fuera se vuelve a Inicio, salvo que haya algo a medias. Dentro: `AWAY_MS`, `comesHome`, `useReturnHome`.
- [thread-list.ts](../../../apps/web/src/lib/thread-list.ts) · 13 líneas · lo usa useThreads.ts · 1 prueba — Concilia la lista del servidor con lo creado mientras llegaba. Dentro: `reconcileThreads`, `retryDelay`.
- [tira.ts](../../../apps/web/src/lib/tira.ts) · 34 líneas · lo usan 3 — Deslizar una pieza con el dedo hacia los lados: la sigue, y al soltar vuela o vuelve a su sitio. Dentro: `useTira`.
- [tool-names.ts](../../../apps/web/src/lib/tool-names.ts) · 39 líneas · lo usa ToolCallsGroup.tsx · 1 prueba — Lo que hace un agente mientras trabaja, dicho para la persona. Dentro: `toolName`.
- [toolsReducer.ts](../../../apps/web/src/lib/toolsReducer.ts) · 44 líneas · lo usan 9 · 2 pruebas — Sigue cada herramienta usada en un turno. Dentro: `toolsReducer`, `toolFailed`, `ToolCall`, `ToolsAction`.
- [view-presentation.ts](../../../apps/web/src/lib/view-presentation.ts) · 12 líneas · lo usa model.ts — Decide si una vista se puede enseñar. Dentro: `presentationSpec`.
- [voz-navegador.ts](../../../apps/web/src/lib/voz-navegador.ts) · 27 líneas · lo usan 3 · 1 prueba — La voz del propio móvil u ordenador: la usan los personajes cuando la app no está en español, porque la voz del servidor solo habla español. Dentro: `vozDelAparato`, `eligeVoz`, `diConNavegador`.

## apps/web/src/observer

Pantalla del Observer.

- [ObserverApp.tsx](../../../apps/web/src/observer/ObserverApp.tsx) · 68 líneas · lo usa main.tsx — Pantalla del Observer: preguntas de diagnóstico. Dentro: `ObserverApp`.
- [observer.css](../../../apps/web/src/observer/observer.css) · 3 líneas · lo usa ObserverApp.tsx — Estilos del Observer.

## apps/web/src/portada-sol

- [PortadaSol.tsx](../../../apps/web/src/portada-sol/PortadaSol.tsx) · 80 líneas · lo usa App.tsx — La portada de elmundodesol.agntiapro.com: una página de manga de noche con la entrada a El Mundo. Dentro: `PortadaSol`.
- [portada-sol.css](../../../apps/web/src/portada-sol/portada-sol.css) · 45 líneas · lo usa PortadaSol.tsx — La portada de elmundodesol.agntiapro.com. Todo cuelga de .sol. El disco de la foto es el sol de la página.
- [puerta.ts](../../../apps/web/src/portada-sol/puerta.ts) · 83 líneas · lo usan 2 · 1 prueba — Cuándo se enseña la portada de elmundodesol.agntiapro.com y cómo se entra desde ella a El Mundo. Dentro: `SOL_HOST`, `MARCA_MUNDO`, `esPuertaSol`, `entraEnElMundo`.

## apps/web/src/portal

Portal para personas de fuera.

- [Portal.tsx](../../../apps/web/src/portal/Portal.tsx) · 34 líneas · lo usa main.tsx — Lo que ve un cliente con su enlace. Sin sesión, sin cookies y sin nada más de la aplicación. Dentro: `Portal`.
- [portal.css](../../../apps/web/src/portal/portal.css) · 8 líneas · lo usa Portal.tsx — Estilos del portal.

## apps/web/src/product/base

Bases comunes de las pantallas de producto.

- [contracts.ts](../../../apps/web/src/product/base/contracts.ts) · 30 líneas · lo usan 18 · 4 pruebas — Formas comunes de lectura para las pantallas. Dentro: `unavailableRead`, `unavailableIntent`, `sameScope`, `refKey`, `scopedKey`.
- [language.ts](../../../apps/web/src/product/base/language.ts) · 29 líneas · solo lo usan pruebas · 2 pruebas — Textos comunes de estado y cantidades. Dentro: `readMessage`, `outcomeMessage`, `countLabel`, `metricLabel`.
- [read-controller.ts](../../../apps/web/src/product/base/read-controller.ts) · 25 líneas · solo lo usan pruebas · 1 prueba — Se queda con la última lectura y descarta las viejas. Dentro: `createReadController`.

## apps/web/src/product/code

Trabajos de código.

- [work.ts](../../../apps/web/src/product/code/work.ts) · 32 líneas · lo usa CanonicalCodeExecution.tsx · 1 prueba — Prepara la lista de trabajos de código. Dentro: `readCodeWork`, `workLabel`, `workEvidence`, `filterCodeWork`.

## apps/web/src/product/communications

Conversaciones y borradores.

- [inbox.ts](../../../apps/web/src/product/communications/inbox.ts) · 32 líneas · lo usan 2 · 1 prueba — Agrupa mensajes en conversaciones y borradores. Dentro: `groupKey`, `groupMessages`, `searchConversations`, `selectedConversation`, `partitionDrafts`.

## apps/web/src/product/company

Directorio de la empresa.

- [TeamDirectory.tsx](../../../apps/web/src/product/company/TeamDirectory.tsx) · 59 líneas · lo usa TeamWorkspace.tsx — Lista de personas y profesionales de la empresa. Dentro: `TeamDirectory`.
- [directory.ts](../../../apps/web/src/product/company/directory.ts) · 52 líneas · lo usa TeamDirectory.tsx · 2 pruebas — Busca personas y sus proyectos. Dentro: `searchDirectory`, `peopleFromCompany`, `projectDepartment`, `projectPortfolio`, `matchingProjects`.

## apps/web/src/product/composition

Vistas enviadas por el servidor.

- [ChatViews.tsx](../../../apps/web/src/product/composition/ChatViews.tsx) · 146 líneas · lo usan 3 — Lo que enseña un profesional, dentro de la conversación y en grande. Dentro: `ViewSheet`, `ViewCard`, `talkingTo`, `useChatViews`.
- [Recibos.tsx](../../../apps/web/src/product/composition/Recibos.tsx) · 31 líneas · lo usa ChatViews.tsx — El recibo de lo que un agente ha hecho en esta respuesta. Lo escribe el servidor; aquí solo se enseña. Dentro: `ReciboCard`, `SinRecibo`.
- [ServedView.tsx](../../../apps/web/src/product/composition/ServedView.tsx) · 17 líneas · lo usan 2 — Pinta una vista enviada por el servidor. Dentro: `ServedView`.
- [WaitingCard.tsx](../../../apps/web/src/product/composition/WaitingCard.tsx) · 66 líneas · lo usa MessageListUX.tsx — Una cosa útil, ya preparada, si la espera se nota. No pide nada al modelo. Dentro: `SHOW_AT`, `WaitingCard`, `WaitingInput`.
- [chat-views-model.ts](../../../apps/web/src/product/composition/chat-views-model.ts) · 33 líneas · lo usan 2 · 1 prueba — Dónde va cada vista y cuánto se enseña de un vistazo. Sin efectos. Dentro: `viewsAfter`, `glance`, `pickWaiting`, `Waiting`.
- [model.ts](../../../apps/web/src/product/composition/model.ts) · 16 líneas · lo usa ServedView.tsx · 1 prueba — Prepara esa vista y dice si se puede usar. Dentro: `composeView`, `canDispatch`.

## apps/web/src/product/decisions

Aprobar, rechazar y ver el justificante.

- [DecisionCard.tsx](../../../apps/web/src/product/decisions/DecisionCard.tsx) · 15 líneas · lo usa GovernedReviewInbox.tsx — Tarjeta para aprobar o rechazar. Dentro: `DecisionCard`.
- [ReceiptCard.tsx](../../../apps/web/src/product/decisions/ReceiptCard.tsx) · 10 líneas · lo usa CensusPanel.tsx — Tarjeta con el justificante de una decisión. Dentro: `ReceiptCard`.
- [controller.ts](../../../apps/web/src/product/decisions/controller.ts) · 26 líneas · solo lo usan pruebas · 1 prueba — Controla una decisión hasta saber cómo acabó. Dentro: `createDecisionController`, `DecisionResult`.
- [effect-summary.ts](../../../apps/web/src/product/decisions/effect-summary.ts) · 23 líneas · lo usa CensusPanel.tsx · 1 prueba — Resume qué efectos tuvo una operación. Dentro: `claimStates`, `claimLabels`, `summarizeClaims`, `ClaimState`.
- [effects-projection.ts](../../../apps/web/src/product/decisions/effects-projection.ts) · 15 líneas · lo usa CensusPanel.tsx · 1 prueba — Efectos que esperan decisión. Dentro: `projectPendingEffects`.
- [model.ts](../../../apps/web/src/product/decisions/model.ts) · 38 líneas · lo usan 4 · 3 pruebas — Opciones, textos y resultado de una decisión. Dentro: `availableChoices`, `prepareDecision`, `effectLabel`, `decisionResultLabel`, `DecisionChoice`.

## apps/web/src/product/documents

Documentos.

- [DocumentReader.tsx](../../../apps/web/src/product/documents/DocumentReader.tsx) · 24 líneas · lo usa LiveDocumentsExplorer.tsx — Lector de documentos, sin ejecutar su contenido. Dentro: `DocumentReader`.
- [model.ts](../../../apps/web/src/product/documents/model.ts) · 64 líneas · lo usan 3 · 3 pruebas — Filtra documentos y da su formato y tamaño. Dentro: `filterDocuments`, `formatSize`, `previewKind`, `formatName`, `previewable`.
- [projection.ts](../../../apps/web/src/product/documents/projection.ts) · 6 líneas · lo usa LiveDocumentsExplorer.tsx · 1 prueba — Adapta un documento del servidor a la pantalla. Dentro: `projectDocument`.

## apps/web/src/product/editor

Editor de bloques y borradores.

- [blocks.ts](../../../apps/web/src/product/editor/blocks.ts) · 36 líneas · lo usan 3 · 1 prueba — Operaciones con bloques de texto. Dentro: `moveBlock`, `insertBlock`, `duplicateBlock`, `removeBlock`, `patchBlock`.
- [draft.ts](../../../apps/web/src/product/editor/draft.ts) · 18 líneas · solo lo usan pruebas · 1 prueba — Estado de un borrador: editado, guardando o guardado. Dentro: `createDraft`, `editDraft`, `beginSave`, `saveUncertain`, `acknowledgeSave`.
- [history.ts](../../../apps/web/src/product/editor/history.ts) · 16 líneas · lo usa notebook-model.ts · 1 prueba — Deshacer y rehacer un borrador. Dentro: `createHistory`, `commit`, `undo`, `redo`, `History`.

## apps/web/src/product/knowledge

Biblioteca de conocimiento.

- [library.ts](../../../apps/web/src/product/knowledge/library.ts) · 38 líneas · lo usan 2 · 2 pruebas — Busca en el conocimiento y enseña sus fuentes. Dentro: `isAvailable`, `searchLibrary`, `sourceSummary`, `sourceLabel`, `relatedTo`.
- [projection.ts](../../../apps/web/src/product/knowledge/projection.ts) · 12 líneas · lo usa RealKnowledge.tsx · 1 prueba — Adapta el conocimiento del servidor a la pantalla. Dentro: `projectKnowledge`, `projectSources`.

## apps/web/src/product/learning

Cursos.

- [catalog.ts](../../../apps/web/src/product/learning/catalog.ts) · 19 líneas · lo usa FormationV4Workspace.tsx · 1 prueba — Busca y guarda cursos. Dentro: `searchCourses`, `savedCourses`, `toggleSaved`, `nextCourses`.
- [progress.ts](../../../apps/web/src/product/learning/progress.ts) · 17 líneas · solo lo usan pruebas · 1 prueba — Progreso de cada lección. Dentro: `recordPlayback`, `resumePosition`, `playbackLabel`, `PublishedLesson`, `PlaybackRecord`.

## apps/web/src/product/metrics

Cifras.

- [activity.ts](../../../apps/web/src/product/metrics/activity.ts) · 23 líneas · solo lo usan pruebas · 1 prueba — Cifras de actividad de las tareas. Dentro: `activityMetrics`.
- [calculation.ts](../../../apps/web/src/product/metrics/calculation.ts) · 55 líneas · lo usa operational.ts · 2 pruebas — Sumas, proporciones y comparaciones sin dar por completo lo que no lo es. Dentro: `count`, `ratio`, `compare`, `inPeriod`, `sumMoney`.
- [operational.ts](../../../apps/web/src/product/metrics/operational.ts) · 16 líneas · lo usan 2 · 1 prueba — Cifras de funcionamiento. Dentro: `operationalMetrics`, `OperationalMetric`.

## apps/web/src/product/navigation

Búsqueda de pantallas y accesos rápidos.

- [QuickAccess.tsx](../../../apps/web/src/product/navigation/QuickAccess.tsx) · 44 líneas · lo usa SidebarV2.tsx — Favoritos y recientes. Dentro: `QuickAccess`.
- [preferences.ts](../../../apps/web/src/product/navigation/preferences.ts) · 27 líneas · lo usan 2 · 1 prueba — Preferencias personales de navegación. Dentro: `preferenceKey`, `cleanPreferences`, `visit`, `toggleFavorite`, `readPreferences`.
- [quick-access.css](../../../apps/web/src/product/navigation/quick-access.css) · 8 líneas · lo usa QuickAccess.tsx — Estilos de los accesos rápidos.
- [search.ts](../../../apps/web/src/product/navigation/search.ts) · 20 líneas · lo usa CommandPalette.tsx · 1 prueba — Busca pantallas por nombre. Dentro: `normalizeSearch`, `searchEntries`, `searchDestinations`, `destinationFor`, `validateHits`.

## apps/web/src/product/observation

Comprobación de los datos de observabilidad.

- [evidence.ts](../../../apps/web/src/product/observation/evidence.ts) · 67 líneas · lo usan 5 · 2 pruebas — Comprueba los datos de observabilidad antes de pintarlos. Dentro: `inspectTrace`, `alertLabel`, `inspectAlerts`, `inspectReportMeta`, `inspectOverview`.

## apps/web/src/product/procedures

Procedimientos.

- [ProcedureLibrary.tsx](../../../apps/web/src/product/procedures/ProcedureLibrary.tsx) · 45 líneas · lo usa TasksAutomationsWorkspace.tsx — Lista de procedimientos. Dentro: `ProcedureLibrary`.
- [catalog.ts](../../../apps/web/src/product/procedures/catalog.ts) · 26 líneas · lo usa ProcedureLibrary.tsx · 1 prueba — Filtra y nombra procedimientos. Dentro: `projectCatalog`, `filterProcedures`, `configurationLabel`, `Procedure`, `ProcedureCatalog`.

## apps/web/src/product/work

Tareas, proyectos y horario.

- [model.ts](../../../apps/web/src/product/work/model.ts) · 57 líneas · lo usan 4 · 3 pruebas — Estados, orden y filtros del trabajo. Dentro: `stages`, `stageLabels`, `classifyRuntimeStatus`, `stageOf`, `workStatusLabel`.
- [move-controller.ts](../../../apps/web/src/product/work/move-controller.ts) · 31 líneas · solo lo usan pruebas · 1 prueba — Controla mover un trabajo hasta que se confirma. Dentro: `createMoveController`, `MoveResult`.
- [project-board.ts](../../../apps/web/src/product/work/project-board.ts) · 16 líneas · solo lo usan pruebas · 1 prueba — Agrupa proyectos por fase. Dentro: `projectStages`, `projectStageLabels`, `projectStage`, `groupProjects`, `ProjectStage`.
- [schedule.ts](../../../apps/web/src/product/work/schedule.ts) · 25 líneas · lo usa LiveTaskBoard.tsx · 1 prueba — Agrupa trabajos por día. Dentro: `scheduledWork`, `localDayKey`, `groupSchedule`, `ScheduledWork`.
- [task-projection.ts](../../../apps/web/src/product/work/task-projection.ts) · 10 líneas · lo usa LiveTaskBoard.tsx · 2 pruebas — Adapta una tarea del runtime a la pantalla. Dentro: `projectRuntimeTask`, `RuntimeTaskRow`.

## apps/web/src/templates

Plantillas de pantalla para las vistas que sirve un agente.

- [Frame.tsx](../../../apps/web/src/templates/Frame.tsx) · 16 líneas · lo usan 6 — Lo común de las plantillas: título, nota y vacío, con el mismo aspecto en toda la app. Dentro: `Frame`, `Empty`, `TemplateProps`.
- [format.ts](../../../apps/web/src/templates/format.ts) · 22 líneas · lo usan 4 · 1 prueba — Valores tal como se dicen. Nunca se enseña un identificador ni un objeto. Dentro: `ago`, `cellText`.
- [templates.css](../../../apps/web/src/templates/templates.css) · 116 líneas · lo usan 2 — Las plantillas con el aspecto del centro de control y las hojas: mismos tokens, radios y pesos.

## apps/web/src/templates/board

Tablero.

- [BoardTemplate.tsx](../../../apps/web/src/templates/board/BoardTemplate.tsx) · 34 líneas · lo usa ViewRenderer.tsx — Plantilla de tablero. Dentro: `BoardTemplate`.

## apps/web/src/templates/dashboard

Panel de cifras.

- [DashboardTemplate.tsx](../../../apps/web/src/templates/dashboard/DashboardTemplate.tsx) · 17 líneas · lo usa ViewRenderer.tsx — Plantilla de panel de cifras. Dentro: `DashboardTemplate`.

## apps/web/src/templates/detail

Ficha.

- [DetailTemplate.tsx](../../../apps/web/src/templates/detail/DetailTemplate.tsx) · 28 líneas · lo usa ViewRenderer.tsx — Plantilla de ficha. Dentro: `DetailTemplate`.

## apps/web/src/templates/form

Formulario.

- [FormTemplate.tsx](../../../apps/web/src/templates/form/FormTemplate.tsx) · 53 líneas · lo usa ViewRenderer.tsx — Plantilla de formulario. Dentro: `FormTemplate`.

## apps/web/src/templates/inbox

Bandeja.

- [InboxTemplate.tsx](../../../apps/web/src/templates/inbox/InboxTemplate.tsx) · 22 líneas · lo usa ViewRenderer.tsx — Plantilla de bandeja. Dentro: `InboxTemplate`.

## apps/web/src/templates/queue

Cola.

- [QueueTemplate.tsx](../../../apps/web/src/templates/queue/QueueTemplate.tsx) · 24 líneas · lo usa ViewRenderer.tsx — Plantilla de cola. Dentro: `QueueTemplate`.

## apps/web/src/templates/table

Tabla.

- [TableTemplate.tsx](../../../apps/web/src/templates/table/TableTemplate.tsx) · 28 líneas · lo usa ViewRenderer.tsx — Plantilla de tabla. Dentro: `TableTemplate`.

## apps/web/src/types

Formas de los datos del servidor.

- [api.ts](../../../apps/web/src/types/api.ts) · 178 líneas · lo usan 36 — Formas de los datos que envía el servidor. Dentro: `TaskStatus`, `TaskKind`, `TaskStep`, `Evidence`, `AgentTask`.

## apps/web/src/view

Pinta una vista servida por un agente.

- [ViewRenderer.tsx](../../../apps/web/src/view/ViewRenderer.tsx) · 57 líneas · lo usan 2 — Pinta una vista con la plantilla que toca. Dentro: `ViewRenderer`.

## apps/web/src/voz-fx

Cambiar una voz en directo: tono, autotune y efectos.

- [MandosVoz.tsx](../../../apps/web/src/voz-fx/MandosVoz.tsx) · 87 líneas · lo usa FichaPersonaje.tsx — Los mandos de una voz: recetas de partida, sliders por grupos y cómo oírlo mientras se mueven. Dentro: `MandosVoz`, `Receta`.
- [afinador.ts](../../../apps/web/src/voz-fx/afinador.ts) · 84 líneas · lo usa cadena.ts · 1 prueba — Cambia el tono, el tamaño y la afinación de una voz mientras suena, trocito a trocito y con un retraso fijo muy corto. Dentro: `crearAfinador`, `Afinado`, `Afinador`.
- [cadena.ts](../../../apps/web/src/voz-fx/cadena.ts) · 108 líneas · lo usan 7 — La caja de efectos: se pone entre una voz y el altavoz y la cambia mientras suena. Dentro: `prepara`, `monta`, `miniEco`, `porEfectos`, `microConEfectos`.
- [escucha.ts](../../../apps/web/src/voz-fx/escucha.ts) · 55 líneas · lo usa MandosVoz.tsx — Lo que suena en la pantalla de diseño: una frase del personaje, tu micrófono en directo o lo que te grabas, siempre con los efectos puestos. Dentro: `SEGUNDOS`, `Escucha`, `entero`, `Fuente`.
