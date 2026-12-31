<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Servidor y rutas

Por dónde entra cada petición: montaje, sesión, base de datos y rutas. 206 archivos, 35.275 líneas. [Volver al mapa](../CODIGO.md).

## apps/server/src

Entrada del servidor: montaje, configuración, base de datos, usuarios y las rutas que usa la app.

- [acme-owner.ts](../../../apps/server/src/acme-owner.ts) · 69 líneas · lo usa viva-owner-preflight.ts — El owner del tenant demo `acme` entra con su cuenta de GitHub. Dentro: `ACME_TENANT_ID`, `ACME_DISPLAY_NAME`, `acmeOwnerGithub`, `isAcmeOwnerLogin`, `bindAcmeOwner`.
- [actions-deferred.ts](../../../apps/server/src/actions-deferred.ts) · 219 líneas · lo usan 2 · 5 pruebas — Deshacer: una acción aprobada espera un momento y se puede cancelar. Dentro: `DeferredActions`, `StoreDeferredStore`, `MemoryDeferredStore`, `DeferredStatus`, `DeferredRecord`.
- [actions.ts](../../../apps/server/src/actions.ts) · 1383 líneas · lo usan 3 · 19 pruebas — Acciones que esperan aprobación: proponer, decidir y ejecutar. Dentro: `ACTION_REVISION_VERSION`, `actionRevisionDigest`, `ActionService`, `ActionsStore`, `ActionDispatchIntent`.
- [admin-clients.ts](../../../apps/server/src/admin-clients.ts) · 153 líneas · lo usa app.ts — Panel maestro de clientes. Solo admin. Lista los clientes del repo (clientes/`nombre`/) y su estado real en la DB del tenant correspondiente. Dentro: `adminClientsRoutes`.
- [admin-routes.ts](../../../apps/server/src/admin-routes.ts) · 282 líneas · lo usa app.ts — Rutas de administración: empresas, usuarios y mantenimiento. Solo para administradores. Dentro: `adminRoutes`.
- [admin-tenants.ts](../../../apps/server/src/admin-tenants.ts) · 345 líneas · lo usa app.ts — Panel admin de tenants: health, uso, kill switch. Dentro: `adminTenantsRoutes`.
- [agenda-routes.ts](../../../apps/server/src/agenda-routes.ts) · 220 líneas · lo usan 3 · 1 prueba — Agenda del equipo: lo que cada profesional digital tiene previsto. Dentro: `MAX_ITEMS`, `DAY`, `ME`, `createSchema`, `founderBoard`.
- [agenda-tools.ts](../../../apps/server/src/agenda-tools.ts) · 72 líneas · lo usa app.ts · 1 prueba — Pedirle a cualquier agente que mire, apunte, mueva o dé por hecha una tarea de tu agenda. Dentro: `agendaToolset`.
- [agent-chats.ts](../../../apps/server/src/agent-chats.ts) · 72 líneas · lo usa threads-routes.ts · 1 prueba — Un chat por agente: rutas para abrir el de cada uno y leer su línea del tiempo. Dentro: `agentChatRoutes`.
- [agent.ts](../../../apps/server/src/agent.ts) · 54 líneas · lo usan 2 · 1 prueba — Prepara la conexión de los agentes con la app y dice si hay modelo configurado. Dentro: `agentConfigured`, `chatAgent`, `makeRuntime`.
- [agntia-notebook-seed.ts](../../../apps/server/src/agntia-notebook-seed.ts) · 842 líneas · lo usan 2 · 1 prueba — Contenido inicial del cuaderno de Mi Empresa, generado desde `clientes/agntia`. Dentro: `agntiaNotebookSeed`, `agntiaInitialBlocks`.
- [antesala.ts](../../../apps/server/src/antesala.ts) · 37 líneas · lo usa app.ts · 1 prueba — Encender o apagar la antesala desde Ajustes. Solo quien fundó la empresa. Dentro: `interruptor`, `antesalaRoutes`.
- [app.ts](../../../apps/server/src/app.ts) · 2440 líneas · lo usan 5 · 76 pruebas — Monta el servidor: crea los servicios y conecta todas las rutas, la sesión y los permisos. Es el centro del cableado. Dentro: `codeBridgeBase`, `createApp`.
- [asistente-modelos.ts](../../../apps/server/src/asistente-modelos.ts) · 95 líneas · lo usa app.ts · 1 prueba — Los dos modelos que usa el móvil para oír «hey Laia» y reconocer una voz. Dentro: `VOICE_MODELS`, `tarFromZip`, `voiceModelRoutes`.
- [auth-routes.ts](../../../apps/server/src/auth-routes.ts) · 480 líneas · lo usa app.ts — Rutas de entrar, salir y consultar la sesión. Dentro: `authRoutes`, `AuthRouteOptions`.
- [auth-signup.ts](../../../apps/server/src/auth-signup.ts) · 196 líneas · lo usa app.ts — Endpoints POST /api/auth/signup y /api/auth/verify. El signup guarda un VerificationToken y manda email. Dentro: `signupRoutes`, `SignupRoutesDeps`.
- [auth.ts](../../../apps/server/src/auth.ts) · 158 líneas · lo usan 5 · 14 pruebas — Sesiones con contraseña: crear, comprobar y cerrar el acceso. Dentro: `Auth`, `createAuth`.
- [backup-postgres.ts](../../../apps/server/src/backup-postgres.ts) · 105 líneas · lo usan 2 — Ejecuta las herramientas de PostgreSQL con un archivo privado de credenciales. Dentro: `tool`, `connection`, `writePostgresDump`, `withPostgresRestoreTools`.
- [backup-restore.ts](../../../apps/server/src/backup-restore.ts) · 96 líneas · lo usa restore.ts · 2 pruebas — Recupera una copia global en una carpeta nueva y una base de ensayo vacía. Dentro: `restoreBackup`.
- [backup-tenant.ts](../../../apps/server/src/backup-tenant.ts) · 174 líneas · lo usan 2 · 1 prueba — Copia y restauración de una sola empresa. Dentro: `runTenantBackup`, `runTenantRestore`, `TenantBackupOptions`, `TenantBackupResult`, `TenantRestoreOptions`.
- [backup.ts](../../../apps/server/src/backup.ts) · 133 líneas · lo usan 3 · 3 pruebas — Copia de seguridad de los datos y de la base embebida. Con Postgres en la misma máquina se equivoca: ver el tema 1 del mapa. Dentro: `databaseMode`, `assertBackupEntry`, `runBackup`, `BackupOptions`, `BackupResult`.
- [billing-routes.ts](../../../apps/server/src/billing-routes.ts) · 97 líneas · lo usa app.ts — Avisos de cobro de Stripe, con la firma comprobada. Dentro: `stripeCustomerBindingSchema`, `assertStripeCustomerBinding`, `billingWebhookRoutes`, `billingRoutes`.
- [browser-console.ts](../../../apps/server/src/browser-console.ts) · 41 líneas · lo usa browser.ts — Página para ver y manejar el navegador remoto mediante capturas; la web visitada no se ejecuta aquí. Dentro: `browserConsole`.
- [browser-push.ts](../../../apps/server/src/browser-push.ts) · 105 líneas · lo usan 5 · 1 prueba — Entrega avisos genéricos a navegadores que se suscribieron con una sesión vigente. Dentro: `isBrowserPushEndpoint`, `pushSubscriptionSchema`, `BrowserPush`, `configuredBrowserPush`, `BrowserNotice`.
- [browser.ts](../../../apps/server/src/browser.ts) · 297 líneas · lo usan 2 · 2 pruebas — Habla con el navegador aislado (`apps/worker`) y guarda sus sesiones. Dentro: `BrowserService`.
- [business-routes.ts](../../../apps/server/src/business-routes.ts) · 161 líneas · lo usa app.ts — Rutas del grafo de la empresa: entidades, relaciones y exportación. Dentro: `businessRoutes`.
- [call-history.ts](../../../apps/server/src/call-history.ts) · 43 líneas · lo usa calls.ts · 1 prueba — Guarda cuánto tardó cada respuesta de las llamadas y lo resume: lo normal, lo peor y cuánto acierta la respuesta adelantada. Dentro: `callTimesInput`, `addTimes`, `historyText`, `CallTimes`, `CallHistory`.
- [call-voices.ts](../../../apps/server/src/call-voices.ts) · 26 líneas · lo usa calls.ts · 1 prueba — Voz de partida de cada profesional de AgntiaPro. Dentro: `HOME_VOICE`, `STARTING_VOICES`, `TOOL_SPEAKERS`, `SIMLI_RUBY`, `STARTING_FACES`.
- [calls.ts](../../../apps/server/src/calls.ts) · 336 líneas · lo usa app.ts · 4 pruebas — Voz (la de este servidor) y cara (Anam o Simli) de cada profesional en las llamadas del chat. Dentro: `VIVA`, `JUEGO_SPEAKERS`, `callsRoutes`, `CallAgent`, `CallsDeps`.
- [canonical-owner.ts](../../../apps/server/src/canonical-owner.ts) · 62 líneas · lo usan 5 · 12 pruebas — Une la cuenta verificada del fundador con la empresa real, `agntia`. Dentro: `CANONICAL_TENANT_ID`, `CANONICAL_TENANT_NAME`, `CANONICAL_OWNER_EMAIL`, `isCanonicalOwnerEmail`, `bindCanonicalOwner`.
- [capability-installations.ts](../../../apps/server/src/capability-installations.ts) · 255 líneas · lo usan 5 · 14 pruebas — Decide qué paquetes de capacidades se instalan al arrancar, con su versión fijada. Dentro: `readCapabilityPackagePins`, `buildCapabilityInstallations`, `installCapabilityBatch`, `CapabilityInstallationContext`, `ChildCapabilityPorts`.
- [chat-sop-catalog-routes.ts](../../../apps/server/src/chat-sop-catalog-routes.ts) · 28 líneas · lo usa app.ts — Lista de procedimientos visibles desde el chat. Dentro: `chatSopCatalogRoutes`.
- [cognition-routes.ts](../../../apps/server/src/cognition-routes.ts) · 57 líneas · lo usa app.ts · 1 prueba — API de tarjetas cognitivas del owner autenticado. Dentro: `cognitionRoutes`.
- [cognition-v2-routes.ts](../../../apps/server/src/cognition-v2-routes.ts) · 297 líneas · lo usa app.ts · 4 pruebas — Rutas de la memoria: notas, opiniones, fuentes de cada respuesta, dudas y recorrido cognitivo. Dentro: `cognitionV2Routes`.
- [cognition-worker-entry.ts](../../../apps/server/src/cognition-worker-entry.ts) · 30 líneas · se arranca aparte — Arranque del proceso que ejecuta Slow y las proyecciones de memoria.
- [company-brand.ts](../../../apps/server/src/company-brand.ts) · 62 líneas · lo usan 3 · 1 prueba — Guarda la identidad visual de una empresa y admite solo imágenes PNG pequeñas. Dentro: `companyBrandInput`, `readCompanyBrand`, `saveCompanyBrand`, `removeCompanyBrand`, `CompanyBrand`.
- [company-routes.ts](../../../apps/server/src/company-routes.ts) · 426 líneas · lo usa app.ts — Datos del espacio «Hoy» de la empresa. Dentro: `companyRoutes`.
- [computer-routes.ts](../../../apps/server/src/computer-routes.ts) · 77 líneas · lo usa app.ts — Rutas para usar el Computer de la empresa. Dentro: `computerRoutes`.
- [computer-tools.ts](../../../apps/server/src/computer-tools.ts) · 138 líneas · lo usan 2 — Herramientas del Computer que puede usar un agente en el chat. Dentro: `computerInstructions`, `computerTools`.
- [computer.ts](../../../apps/server/src/computer.ts) · 958 líneas · lo usan 5 · 4 pruebas — Computer aislado con Docker: órdenes, archivos y límites. Dentro: `computerLimits`, `computerCommandSchema`, `computerPathSchema`, `computerWriteSchema`, `dockerExecutionBackend`.
- [config.ts](../../../apps/server/src/config.ts) · 340 líneas · lo usan 41 · 23 pruebas — Lee y comprueba todas las variables de configuración del servidor. Dentro: `required`, `readConfig`, `Config`.
- [crear-tools.ts](../../../apps/server/src/crear-tools.ts) · 111 líneas · lo usan 5 · 2 pruebas — Pedir una imagen o un vídeo en el chat, y llevar un archivo del chat al Drive o a la mediateca. Dentro: `CREACIONES`, `lleva`, `crearToolset`, `creacionesDe`, `CreacionServida`.
- [db-rls.ts](../../../apps/server/src/db-rls.ts) · 148 líneas · lo usan 14 · 2 pruebas — Reglas de la base de datos que impiden leer filas de otra empresa. Dentro: `enableRls`, `assertRecordsRls`, `withTenantRls`.
- [db-tenant.ts](../../../apps/server/src/db-tenant.ts) · 415 líneas · lo usan 108 · 68 pruebas — Envuelve la base de datos para que cada empresa solo vea lo suyo. Dentro: `TenantScopedStore`.
- [db.ts](../../../apps/server/src/db.ts) · 875 líneas · lo usan 216 · 310 pruebas — Base de datos: guarda y lee los registros por tipo, con control de versiones. Todo lo demás pasa por aquí. Dentro: `transactionOutcome`, `Store`, `createPool`, `createStore`, `createProvisioningStore`.
- [despertador.ts](../../../apps/server/src/despertador.ts) · 175 líneas · lo usan 3 · 2 pruebas — Alarmas de la agenda: a su hora despiertan a un agente, hace su tarea con un tiempo máximo y se vuelve a apagar. Dentro: `DESPERTAR_KIND`, `enAlarma`, `despiertoAhora`, `enSuReloj`, `zonaValida`.
- [document-content-integrity.ts](../../../apps/server/src/document-content-integrity.ts) · 11 líneas · lo usa document-read-routes.ts · 1 prueba — Comprueba que un documento no ha cambiado desde que se guardó. Dentro: `verifyDocumentBytes`.
- [document-read-routes.ts](../../../apps/server/src/document-read-routes.ts) · 70 líneas · lo usa app.ts — Rutas para listar y abrir documentos con permiso. Dentro: `documentReadRoutes`.
- [elia-cuidado.ts](../../../apps/server/src/elia-cuidado.ts) · 36 líneas · lo usan 2 · 3 pruebas — Límites de Elia que no dependen del modelo: peligro, sexo o ligue (tiene quince años) y claves. Dentro: `revisa`, `seSale`, `esCruel`, `esSecreto`, `RESPUESTAS`.
- [elia-ficha.ts](../../../apps/server/src/elia-ficha.ts) · 104 líneas · lo usan 2 · 3 pruebas — Quién es Elia, cómo habla y lo que sabe del programa y de su isla. Se edita aquí; el modelo no lo cambia. Dentro: `IDENTIDAD`, `MUESTRAS`, `SOBRE_ELLA`, `VIVENCIAS`, `FICHAS_ELIA`.
- [elia-frases.ts](../../../apps/server/src/elia-frases.ts) · 237 líneas · lo usa elia-mente.ts · 1 prueba — La voz de Elia: ver algo, darle la vuelta y quedarse con lo que importa. Agrupada por de qué se habla. Dentro: `TEMAS`, `Tema`.
- [elia-mente.ts](../../../apps/server/src/elia-mente.ts) · 241 líneas · lo usa elia.ts · 2 pruebas — La mente de Elia: lo que pasa alrededor del modelo antes y después de que hable. Dentro: `queHace`, `POLOS`, `croma`, `contrapeso`, `marco`.
- [elia-motor.ts](../../../apps/server/src/elia-motor.ts) · 52 líneas · lo usan 2 · 1 prueba — Con qué piensa Elia: un modelo de esta máquina (Ollama) o uno de fuera. Cambia el motor, no ella. Dentro: `DE_FUERA`, `createMotor`, `MotorOptions`.
- [elia-voz.ts](../../../apps/server/src/elia-voz.ts) · 45 líneas · lo usan 2 · 1 prueba — Cómo suena Elia en cada momento: ejemplos cortos, elegidos según lo que está pasando en la charla. Dentro: `CON_RECUERDO`, `PRESENTA`, `EJEMPLOS`, `VOZ`, `SIEMPRE`.
- [elia.ts](../../../apps/server/src/elia.ts) · 248 líneas · lo usan 3 · 2 pruebas — La charla con Elia, un personaje de Agntia World. El motor con el que piensa se elige en elia-motor.ts. Dentro: `busca`, `loQueCuenta`, `eligeRecuerdos`, `seLee`, `FIJO`.
- [errors.ts](../../../apps/server/src/errors.ts) · 1 línea · lo usan 154 · 20 pruebas — Reexporta los errores comunes de `packages/domain`.
- [estudio-app.ts](../../../apps/server/src/estudio-app.ts) · 125 líneas · lo usan 4 · 4 pruebas — El lado de la app: deja pasar solo al dueño y pone la voz y el dibujo por IA, que son los que tienen llave. Dentro: `wavDe`, `montaEstudio`, `PideImagen`, `PideVideo`, `CreaConIa`.
- [estudio-nano.ts](../../../apps/server/src/estudio-nano.ts) · 76 líneas · lo usa estudio-app.ts · 1 prueba — Habla con NanoGPT desde la app: pide muñecos, arreglos, dibujos y vídeos, espera y trae el archivo. Dentro: `NoSale`, `pedidoNano`, `salidaNano`, `nano`, `EncargoNano`.
- [events-routes.ts](../../../apps/server/src/events-routes.ts) · 169 líneas · lo usa app.ts · 1 prueba — Rutas del bus: consultar avisos, sus formatos y seguirlos en directo. Dentro: `eventsRoutes`.
- [fichas-capacidades.ts](../../../apps/server/src/fichas-capacidades.ts) · 73 líneas · lo usa app.ts · 1 prueba — Las capacidades de los espacios que tienen detrás una pieza real: las fichas de la empresa. Dentro: `EN_FICHAS`, `contratoEnFichas`, `ejecutoresDeFichas`.
- [fichas-contexto.ts](../../../apps/server/src/fichas-contexto.ts) · 107 líneas · lo usa app.ts · 3 pruebas — Lo que dicen hoy las fichas de aquello que se pregunta, para que el agente ya lo tenga delante. Dentro: `fichasDe`, `pintaFichas`, `todoDeToolset`, `mencionadas`, `Encontrado`.
- [fichas.ts](../../../apps/server/src/fichas.ts) · 244 líneas · lo usan 7 · 5 pruebas — Las fichas de la empresa: clientes, dinero, producción, personas y lo demás de `MODULOS`. Dentro: `Fichas`, `fichasRoutes`, `portalRoutes`, `fichasToolset`, `Quien`.
- [file-text.ts](../../../apps/server/src/file-text.ts) · 56 líneas · lo usan 3 · 1 prueba — Texto de los documentos subidos (texto, Word y PDF) para que la empresa pueda consultarlos. Dentro: `MAX_TEXT`, `wordText`, `readableText`.
- [files.ts](../../../apps/server/src/files.ts) · 367 líneas · lo usan 16 · 10 pruebas — Archivos de la empresa: subir, clasificar, leer y borrar, con su límite de tamaño. Dentro: `MEDIA_MAX_BYTES`, `categoryFromMime`, `isDocument`, `Files`.
- [form-routes.ts](../../../apps/server/src/form-routes.ts) · 56 líneas · lo usa app.ts — Endpoints para construir y confirmar formularios. Dentro: `formRoutes`.
- [game-room.ts](../../../apps/server/src/game-room.ts) · 57 líneas · lo usa worlds.ts · 2 pruebas — Salas para jugar juntos, de dos a ocho: solo pasan recados pequeños (voz por WebRTC, estado del muñeco, lo que dice un personaje con IA). Dentro: `GameRooms`, `RoomMessage`, `RoomView`, `Oyente`.
- [gestoria-fichas.ts](../../../apps/server/src/gestoria-fichas.ts) · 84 líneas · lo usa app.ts · 1 prueba — El repaso de la gestoría dentro de cada aplicación. Dentro: `REPASOS`, `repasa`, `conectaGestoria`, `gestoriaDelEntorno`, `gestoriaRoutes`.
- [gift.ts](../../../apps/server/src/gift.ts) · 221 líneas · lo usan 2 — La llegada de un hijo del fundador a la aplicación de siempre. Dentro: `missionsFor`, `guestMission`, `giftRoutes`, `giftEntryRoutes`, `Guest`.
- [github.ts](../../../apps/server/src/github.ts) · 264 líneas · lo usan 2 · 2 pruebas — GitHub en el chat para todos los agentes, a traves de Composio. Dentro: `GitHubService`, `GitHubStatus`.
- [gmb-routes.ts](../../../apps/server/src/gmb-routes.ts) · 36 líneas · lo usa app.ts — OAuth y publicacion en Google Business Profile. Dentro: `gmbRoutes`.
- [google-auth.ts](../../../apps/server/src/google-auth.ts) · 453 líneas · lo usan 4 · 8 pruebas — Conexión con Google: permiso, renovación y cuenta de cada persona. Dentro: `GoogleAuth`, `GoogleConnection`, `GoogleAuthChecks`.
- [hojas-routes.ts](../../../apps/server/src/hojas-routes.ts) · 59 líneas · lo usan 2 · 1 prueba — Hojas de cálculo de la empresa. Guarda lo escrito; las fórmulas se calculan al enseñarlas. Dentro: `SHARED`, `title`, `tabs`, `createSchema`, `sheetRoutes`.
- [hojas-tools.ts](../../../apps/server/src/hojas-tools.ts) · 68 líneas · lo usa app.ts · 1 prueba — Pedirle a un agente que mire, haga o cambie una hoja de cálculo. Los números los saca el cálculo de siempre, no el modelo. Dentro: `hojasToolset`.
- [index.ts](../../../apps/server/src/index.ts) · 321 líneas · se arranca aparte — Arranque del servidor: base de datos, app y tareas de fondo.
- [installation-web.ts](../../../apps/server/src/installation-web.ts) · 57 líneas · lo usa app.ts · 1 prueba — Sirve el manifiesto instalable y los iconos públicos de la instalación. Dentro: `installationWebRoutes`, `androidAssetLinks`.
- [juego-academia-datos.ts](../../../apps/server/src/juego-academia-datos.ts) · 141 líneas · lo usa juego-academia.ts · 2 pruebas — Luau Academy: el currículo de Luau desde cero, sus ejercicios, la corrección y las insignias. Dentro: `COMPETENCIAS`, `MUNDOS`, `EJERCICIOS`, `LECCIONES`, `MUNDO_DE`.
- [juego-academia-m0.ts](../../../apps/server/src/juego-academia-m0.ts) · 102 líneas · lo usa juego-academia-datos.ts — Mundo 0 de Luau Academy: el código no es magia. Cuatro microlecciones y su reto. Dentro: `MUNDO_0`.
- [juego-academia-m1.ts](../../../apps/server/src/juego-academia-m1.ts) · 138 líneas · lo usa juego-academia-datos.ts — Mundo 1 de Luau Academy: tus primeras palabras Luau. print, texto, números, comentarios y paréntesis. Dentro: `MUNDO_1`.
- [juego-academia-m10.ts](../../../apps/server/src/juego-academia-m10.ts) · 124 líneas · lo usa juego-academia-datos.ts — Mundo 10 de Luau Academy: jugadores y experiencia. Players, PlayerAdded, Humanoid y una interfaz sencilla. Dentro: `MUNDO_10`.
- [juego-academia-m11.ts](../../../apps/server/src/juego-academia-m11.ts) · 124 líneas · lo usa juego-academia-datos.ts — Mundo 11 de Luau Academy: código organizado. ModuleScript, require, nombres claros y comentarios. Dentro: `MUNDO_11`.
- [juego-academia-m12.ts](../../../apps/server/src/juego-academia-m12.ts) · 124 líneas · lo usa juego-academia-datos.ts — Mundo 12 de Luau Academy: multijugador y seguridad. Cliente, servidor, RemoteEvent y comprobar datos. Dentro: `MUNDO_12`.
- [juego-academia-m13.ts](../../../apps/server/src/juego-academia-m13.ts) · 126 líneas · lo usa juego-academia-datos.ts — Mundo 13 de Luau Academy: proyecto final. Planear, construir por partes, probar y publicar con permiso. Dentro: `MUNDO_13`.
- [juego-academia-m2.ts](../../../apps/server/src/juego-academia-m2.ts) · 161 líneas · lo usa juego-academia-datos.ts — Mundo 2 de Luau Academy: variables, cajas para guardar cosas. local, el signo igual, tipos y booleanos. Dentro: `MUNDO_2`.
- [juego-academia-m3.ts](../../../apps/server/src/juego-academia-m3.ts) · 123 líneas · lo usa juego-academia-datos.ts — Mundo 3 de Luau Academy: operaciones y comparaciones. Sumar, restar, multiplicar, juntar texto y comparar. Dentro: `MUNDO_3`.
- [juego-academia-m4.ts](../../../apps/server/src/juego-academia-m4.ts) · 124 líneas · lo usa juego-academia-datos.ts — Mundo 4 de Luau Academy: decisiones. if, else, elseif, condiciones y puertas con llave. Dentro: `MUNDO_4`.
- [juego-academia-m5.ts](../../../apps/server/src/juego-academia-m5.ts) · 124 líneas · lo usa juego-academia-datos.ts — Mundo 5 de Luau Academy: repetir tareas. Bucles while, for y cuenta atrás. Dentro: `MUNDO_5`.
- [juego-academia-m6.ts](../../../apps/server/src/juego-academia-m6.ts) · 125 líneas · lo usa juego-academia-datos.ts — Mundo 6 de Luau Academy: funciones. Recetas con nombre, parámetros y return. Dentro: `MUNDO_6`.
- [juego-academia-m7.ts](../../../apps/server/src/juego-academia-m7.ts) · 124 líneas · lo usa juego-academia-datos.ts — Mundo 7 de Luau Academy: tablas. Listas, diccionarios y recorrer con bucles. Dentro: `MUNDO_7`.
- [juego-academia-m8.ts](../../../apps/server/src/juego-academia-m8.ts) · 124 líneas · lo usa juego-academia-datos.ts — Mundo 8 de Luau Academy: objetos y eventos de Roblox. Instance.new, propiedades, .Touched y Connect. Dentro: `MUNDO_8`.
- [juego-academia-m9.ts](../../../apps/server/src/juego-academia-m9.ts) · 125 líneas · lo usa juego-academia-datos.ts — Mundo 9 de Luau Academy: construir mecánicas. Plataformas, monedas que se recogen y checkpoints. Dentro: `MUNDO_9`.
- [juego-academia-tipos.ts](../../../apps/server/src/juego-academia-tipos.ts) · 47 líneas · lo usan 15 · 1 prueba — Tipos del currículo de Luau Academy: ejercicios, lecciones y mundos. Dentro: `Formato`, `Ejercicio`, `Leccion`, `Mundo`.
- [juego-academia.ts](../../../apps/server/src/juego-academia.ts) · 235 líneas · lo usan 2 · 1 prueba — Luau Academy: el mapa, las lecciones, la corrección, el XP, la racha, las insignias y el dominio por competencia. Dentro: `estadoDe`, `mundoAbierto`, `nodosDe`, `cierraAcademia`, `academiaAbierta`.
- [juego-casa.ts](../../../apps/server/src/juego-casa.ts) · 113 líneas · lo usan 2 · 5 pruebas — La casa del espacio de juegos: el chat de la familia, quién está conectado y cómo son Maya y Gonzo. Dentro: `leeAgente`, `agenteDelChat`, `casaRoutes`, `AvisoCasa`, `Persona`.
- [juego-code.ts](../../../apps/server/src/juego-code.ts) · 167 líneas · lo usa app.ts · 1 prueba — Agntia Code del espacio de juegos: cada persona con su caja, un portero que solo deja pasar juegos, y sus juegos. Dentro: `DICE`, `personaDe`, `esJuegoLoQuePide`, `montaCodeJuego`, `MARCO_CSP`.
- [juego-cuidado.ts](../../../apps/server/src/juego-cuidado.ts) · 37 líneas · lo usan 6 · 3 pruebas — Cuida a quien escribe en el juego: ante un peligro o algo sexual contesta con un texto fijo, sin preguntar al modelo. Dentro: `cuida`, `Cuidado`.
- [juego-cursos-datos.ts](../../../apps/server/src/juego-cursos-datos.ts) · 1812 líneas · lo usa juego-cursos.ts · 2 pruebas — Los 27 cursos juego que enseña Gonzo: reglas, rack, módulos y pasitos. Es contenido: se corrige aquí a mano. Dentro: `CURSOS`, `Pasito`, `Modulo`, `CursoJuego`.
- [juego-cursos.ts](../../../apps/server/src/juego-cursos.ts) · 102 líneas · lo usa juego-casa.ts · 1 prueba — Los cursos juego de Gonzo: qué hay, por qué pasito va cada persona y lo que Gonzo recibe para darle el curso. Dentro: `tarjeta`, `cursoAbierto`, `cursosRoutes`.
- [juego-dj.ts](../../../apps/server/src/juego-dj.ts) · 74 líneas · lo usa juego-casa.ts — El profe de DJ en el espacio de juegos: por qué clase va cada persona, y Gonzo o Maya contestando con la mesa delante. Dentro: `mesaDicha`, `djRoutes`.
- [juego-gonzo.ts](../../../apps/server/src/juego-gonzo.ts) · 73 líneas · lo usan 3 — Quiénes son Maya y Gonzo en el espacio de juegos, cómo se escribe un juego de Roblox en Luau y los límites con un menor. Dentro: `DE_SERIE`, `promptDe`, `Quien`, `Agente`.
- [juego-grupo.ts](../../../apps/server/src/juego-grupo.ts) · 90 líneas · lo usan 4 — La llamada de la familia en el espacio de juegos: quién está dentro, el retrato de cada uno y Maya y Gonzo cuando se les invita. Dentro: `grupo`, `Retrato`, `Completa`, `GrupoDeps`.
- [juego-imagen.ts](../../../apps/server/src/juego-imagen.ts) · 37 líneas · lo usa app.ts · 1 prueba — Las imágenes que hacen Maya y Gonzo en el espacio de juegos: un filtro para menores, un tope por persona y día y nada más que dibujos. Dentro: `IMAGENES_AL_DIA`, `dibujable`, `imagenesDeMaya`.
- [juego.ts](../../../apps/server/src/juego.ts) · 133 líneas · lo usan 3 · 3 pruebas — El espacio de juegos: una empresa aparte, de una familia, que solo abre Maya, Gonzo, el juego, Agntia Code y Mi espacio. Dentro: `JUEGO_TENANT`, `esJuego`, `abiertoEnJuego`, `puertaDelJuego`, `juegoRoutes`.
- [kernel-routes.ts](../../../apps/server/src/kernel-routes.ts) · 460 líneas · lo usa app.ts · 1 prueba — Rutas de diagnóstico del kernel. Dentro: `kernelRoutes`.
- [leads-routes.ts](../../../apps/server/src/leads-routes.ts) · 85 líneas · lo usa app.ts · 1 prueba — Places devuelve candidatos; una ficha entra en el pipeline solo cuando un comercial la acepta. Dentro: `leadsRoutes`.
- [libro-epub.ts](../../../apps/server/src/libro-epub.ts) · 52 líneas · lo usa libro-routes.ts — Convierte una parte del libro en un ebook EPUB, para leerlo en cualquier lector. Sin dependencias: un EPUB es un zip con páginas web. Dentro: `enWeb`, `epub`.
- [libro-routes.ts](../../../apps/server/src/libro-routes.ts) · 28 líneas · lo usa app.ts · 1 prueba — Las ventanillas del libro: índice, buscador, página, código y ebook. Solo se lee, y no se llama a ningún modelo. Dentro: `libroRoutes`.
- [libro-tools.ts](../../../apps/server/src/libro-tools.ts) · 36 líneas · lo usa app.ts · 1 prueba — Lo que un agente usa para contestar cualquier duda sobre el programa: busca en el libro, abre páginas y, con quien fundó Agntia, lee el código de verdad. Dentro: `libroToolset`.
- [libro.ts](../../../apps/server/src/libro.ts) · 34 líneas · lo usan 3 · 1 prueba — Abre el libro que se hizo al publicar, decide qué páginas ve cada persona y lee el código que el libro nombra. Dentro: `LibroDeAgntia`, `visible`, `Abierto`.
- [llm-config.ts](../../../apps/server/src/llm-config.ts) · 55 líneas · lo usan 13 · 1 prueba — Lee qué modelo y qué llave usa cada carril (rápido, lento, código…). Dentro: `OPENROUTER_BASE_URL`, `META_BASE_URL`, `DEFAULT_FAST_MODEL`, `DEFAULT_SLOW_MODEL`, `laneEnvironment`.
- [lo-hizo.ts](../../../apps/server/src/lo-hizo.ts) · 14 líneas · lo usan 7 · 2 pruebas — Lo que un agente hace en cualquier app queda en el diario, con su nombre, y de ahí pasa a su memoria. Dentro: `loHizo`, `LoHizo`.
- [log.ts](../../../apps/server/src/log.ts) · 202 líneas · lo usan 67 · 1 prueba — Registro técnico con su hilo de seguimiento y los secretos tapados. Dentro: `logContext`, `withLogContext`, `redact`, `logInfo`, `logWarn`.
- [media-routes.ts](../../../apps/server/src/media-routes.ts) · 206 líneas · lo usan 4 · 2 pruebas — Biblioteca de medios de Conocimiento: vídeos, reels, fotos, marca (brand guide, logos), audio y documentos. Dentro: `MEDIA_COLLECTIONS`, `defaultCollection`, `fichaDeMedio`, `MEDIA_KIND`, `mediaRoutes`.
- [metrics-exporter.ts](../../../apps/server/src/metrics-exporter.ts) · 56 líneas · lo usa app.ts · 2 pruebas — Publica las métricas en formato Prometheus. Dentro: `metricsRoutes`.
- [modelos-chat.ts](../../../apps/server/src/modelos-chat.ts) · 194 líneas · lo usa app.ts · 1 prueba — Hablar directamente con cada modelo, tal como sale de fábrica: sin herramientas, sin conectores y sin datos de la empresa. Dentro: `deFabrica`, `loQueCabe`, `peticion`, `lee`, `modelosChatRoutes`.
- [modelos.ts](../../../apps/server/src/modelos.ts) · 101 líneas · lo usan 6 · 1 prueba — El único sitio donde se decide qué modelo usa cada agente. Dentro: `MODELOS`, `modelosSchema`, `PRINCIPAL`, `openRouterLaneKey`, `modelosDeAgente`.
- [motores-gasto.ts](../../../apps/server/src/motores-gasto.ts) · 64 líneas · lo usan 2 · 1 prueba — Lo gastado hoy, esta semana y este mes, por agente y por modelo, para Ajustes › Modelos. Dentro: `desde`, `costeDe`, `creaGasto`, `Periodo`, `LineaGasto`.
- [motores.ts](../../../apps/server/src/motores.ts) · 126 líneas · lo usan 7 · 4 pruebas — Con qué modelo piensa cada agente y si está encendido, elegido desde Ajustes › Modelos por quien dirige. Dentro: `MOTOR_ID`, `esDeCasa`, `MOTORES`, `perfilDe`, `esGratis`.
- [musica-ia.ts](../../../apps/server/src/musica-ia.ts) · 35 líneas · lo usa app.ts · 1 prueba — Encargar canciones a la IA y recogerlas. Tardan casi un minuto, así que se encargan y se pregunta después. Dentro: `montaMusica`, `MusicaDeps`.
- [notification-preferences-store.ts](../../../apps/server/src/notification-preferences-store.ts) · 22 líneas · lo usan 4 — Lee las preferencias canónicas por actor y conserva la lectura de registros antiguos. Dentro: `NOTIFICATION_PREFS`, `readNotificationPrefs`.
- [notification-prefs.ts](../../../apps/server/src/notification-prefs.ts) · 63 líneas · lo usa app.ts · 1 prueba — Qué avisos quiere recibir cada usuario. Dentro: `notificationPrefsRoutes`.
- [notifications-stream.ts](../../../apps/server/src/notifications-stream.ts) · 144 líneas · lo usa app.ts · 2 pruebas — Avisos en directo a la pantalla. Dentro: `notificationVisible`, `notificationsStreamRoutes`, `NotificationRow`, `NotificationViewer`.
- [oauth-login.ts](../../../apps/server/src/oauth-login.ts) · 472 líneas · lo usa app.ts · 1 prueba — Entrar con Google o GitHub. Dentro: `accountAliases`, `oauthLoginRoutes`.
- [olvido.ts](../../../apps/server/src/olvido.ts) · 110 líneas · lo usan 2 — Si la persona lo activa, borrar un chat borra también lo que los agentes recordaban de él. Dentro: `privacidadDe`, `olvidaLoDicho`, `Olvido`, `privacidadRoutes`, `Privacidad`.
- [own-speech.ts](../../../apps/server/src/own-speech.ts) · 129 líneas · lo usan 7 · 3 pruebas — Voz y dictado hechos en este servidor (infra/servidor/voz). Dentro: `ownService`, `own`, `ownVoices`, `withVoiceTurn`, `ownSpeech`.
- [papelera-archivos.ts](../../../apps/server/src/papelera-archivos.ts) · 79 líneas · lo usa app.ts · 1 prueba — La papelera de la mediateca y de los archivos de la empresa: tirar, recuperar y borrar para siempre. Dentro: `PapeleraArchivos`, `papeleraRoutes`, `PapeleraDeps`.
- [portfolio-routes.ts](../../../apps/server/src/portfolio-routes.ts) · 31 líneas · lo usa app.ts — Rutas de proyectos para la Cartera. Dentro: `portfolioRoutes`.
- [professional-routes.ts](../../../apps/server/src/professional-routes.ts) · 108 líneas · lo usa app.ts — Ficha de cada profesional: su historia y su trabajo real. La historia se escribe como borrador y solo llega a la conversación cuando la persona la valida. Dentro: `professionalRoutes`.
- [projects-routes.ts](../../../apps/server/src/projects-routes.ts) · 310 líneas · lo usa app.ts — Rutas de proyectos: crear, editar, bloques y memorias enlazadas. Dentro: `projectRoutes`.
- [rag-routes.ts](../../../apps/server/src/rag-routes.ts) · 132 líneas · lo usa app.ts · 1 prueba — Rutas del buscador por significado: subir, buscar, reindexar y borrar fuentes. Dentro: `ragRoutes`.
- [rate-limit.ts](../../../apps/server/src/rate-limit.ts) · 84 líneas · lo usan 15 — Limita cuántas peticiones puede hacer cada uno. Dentro: `RateLimiter`, `RateLimitResult`.
- [resend-delivery.ts](../../../apps/server/src/resend-delivery.ts) · 85 líneas · lo usan 2 · 1 prueba — Recibe de Resend si un correo se entregó, rebotó o falló. Dentro: `bindResendDelivery`, `resendDeliveryRoutes`.
- [resend-workspace.ts](../../../apps/server/src/resend-workspace.ts) · 88 líneas · lo usa app.ts · 1 prueba — Envía el correo por Resend con los remitentes autorizados de cada empresa. Dentro: `createResendWorkspace`.
- [rollback.ts](../../../apps/server/src/rollback.ts) · 97 líneas · lo usan 2 — Rollback automatico cuando release:verify falla. Guarda el ultimo deploy bueno en .agente/releases/`stamp`/ y permite volver a el con un comando. Dentro: `recordGoodRelease`, `listGoodReleases`, `rollbackToRelease`, `hasRollbackRequested`, `ReleaseRecord`.
- [search-routes.ts](../../../apps/server/src/search-routes.ts) · 26 líneas · lo usa app.ts · 1 prueba — Búsqueda en el patrimonio de información (repos y chats). Dentro: `searchRoutes`.
- [semanal.ts](../../../apps/server/src/semanal.ts) · 81 líneas · lo usa app.ts · 1 prueba — Cada lunes, a cada persona, un correo con el enlace privado a sus chats de la semana. Dentro: `Semanal`, `Persona`, `SemanalPuertos`.
- [social-routes.ts](../../../apps/server/src/social-routes.ts) · 41 líneas · lo usa app.ts — Conexión con redes sociales. Es una maqueta: ver el tema 14 del mapa. Dentro: `socialRoutes`.
- [tenant-principal.ts](../../../apps/server/src/tenant-principal.ts) · 201 líneas · lo usan 2 · 5 pruebas — Averigua en qué empresa trabaja la persona de esta petición. Dentro: `syntheticHumanActor`, `resolveTenantPrincipal`, `PrincipalFailureCode`, `TenantPrincipal`, `PrincipalFailure`.
- [tenant-scope.ts](../../../apps/server/src/tenant-scope.ts) · 31 líneas · lo usan 115 · 130 pruebas — Recuerda en qué empresa está la petición en curso. Dentro: `runInTenantScope`, `currentTenantScope`, `TenantScope`.
- [threads-routes.ts](../../../apps/server/src/threads-routes.ts) · 423 líneas · lo usa app.ts — Rutas de las conversaciones: lista, mensajes, nombre, proyecto y borrado. Dentro: `threadRoutes`.
- [transversal-routes.ts](../../../apps/server/src/transversal-routes.ts) · 44 líneas · lo usa app.ts — Lo que le llega a una persona aunque haya cambiado de interlocutor: resultados de encargos y mensajes de su equipo. Dentro: `transversalRoutes`.
- [users.ts](../../../apps/server/src/users.ts) · 204 líneas · lo usan 37 · 52 pruebas — Usuarios: alta, contraseña, rol y datos de cada persona. Dentro: `userRoleSchema`, `userSetupSchema`, `userSchema`, `hashPassword`, `verifyPassword`.
- [vida.ts](../../../apps/server/src/vida.ts) · 66 líneas · lo usa worlds.ts — Guarda la vida de cada jugador en Gaming: necesidades, dinero del juego, sueños y a quién ayuda, y el bolsillo de los habitantes. Dentro: `vidaRoutes`, `ApunteGuardado`.
- [voice-routes.ts](../../../apps/server/src/voice-routes.ts) · 217 líneas · lo usa app.ts · 1 prueba — Agente de telefono: estado del canal, marcar y consultar. Dentro: `voiceRoutes`.
- [voz-directa-modelos.ts](../../../apps/server/src/voz-directa-modelos.ts) · 138 líneas · lo usa voz-directa.ts · 1 prueba — Traduce el idioma de cada voz en directo (GPT-Live, Muse y Gemini) a unos pocos avisos iguales para todas. Dentro: `NOTE_CHARS`, `parts`, `TOOL`, `VOCES`, `Aviso`.
- [voz-directa.ts](../../../apps/server/src/voz-directa.ts) · 238 líneas · lo usan 2 · 1 prueba — Prueba en vivo de voces que conversan solas: abre la llamada, le pasa apuntes de Agntia y une el navegador con OpenRouter. Dentro: `DIRECT_PATH`, `vozDirectaKey`, `directCap`, `Sesiones`, `sesiones`.
- [voz-modelos.ts](../../../apps/server/src/voz-modelos.ts) · 94 líneas · lo usan 2 · 1 prueba — Voces de modelos de pago (Microsoft, Gemini, Deepgram y ElevenLabs) por OpenRouter: la lista, la frase y su tope diario. Dentro: `isModelVoice`, `MODEL_VOICES`, `modelVoice`, `Gasto`, `priceOf`.
- [voz-turnos.ts](../../../apps/server/src/voz-turnos.ts) · 50 líneas · lo usa own-speech.ts · 1 prueba — Reparte los motores de la voz propia: quien está en una llamada pasa delante del juego, las muestras y el Estudio. Dentro: `Turnos`.
- [web-comercial.ts](../../../apps/server/src/web-comercial.ts) · 61 líneas · lo usa app.ts · 1 prueba — Sirve la web comercial en `www` y la aplicación en `app` desde el mismo servidor. Dentro: `WEB_ORIGIN`, `APP_ORIGIN`, `webComercial`.
- [whatsapp-routes.ts](../../../apps/server/src/whatsapp-routes.ts) · 179 líneas · lo usa app.ts · 3 pruebas — Aprobacion y envio de WhatsApp. Dentro: `extractIncomingMessage`, `whatsappWebhookRoutes`, `whatsappRoutes`, `IncomingWhatsApp`.
- [worker-entry.ts](../../../apps/server/src/worker-entry.ts) · 50 líneas · se arranca aparte — Arranque del proceso que ejecuta las tareas en segundo plano.
- [workspace.ts](../../../apps/server/src/workspace.ts) · 993 líneas · lo usan 2 · 4 pruebas — Correo, calendario y archivos de Google como espacio de trabajo del agente. Dentro: `WorkspaceService`, `WorkspaceEffect`.
- [worlds.ts](../../../apps/server/src/worlds.ts) · 209 líneas · lo usa app.ts · 2 pruebas — Guarda los mundos de Gaming y trae las piezas del World Computer. Dentro: `CHARACTER_CAPABILITIES`, `MASTERMIND_GUIDE`, `worldRoutes`, `WorldVoiceDeps`.
- [zona.ts](../../../apps/server/src/zona.ts) · 39 líneas · lo usan 9 · 2 pruebas — La hora de cada persona: recuerda la zona de su navegador para que lo programado «a las 9» sea a sus 9. Dentro: `ZONA_CASA`, `enSuHora`, `zonaOk`, `zonaDe`, `recuerdaZona`.

## apps/server/src/demo

Demostración sin llaves reales.

- [entry.ts](../../../apps/server/src/demo/entry.ts) · 135 líneas · se arranca aparte — Arranca la demostración con un entorno separado y sin llaves reales.
- [model.ts](../../../apps/server/src/demo/model.ts) · 242 líneas · lo usa entry.ts · 1 prueba — Modelo con guion para la demostración. Dentro: `demoModel`, `demoResponse`, `createDemoModel`.

## apps/server/src/espacio

Mi espacio: Drive, documentos, PDF, perfil y cuenta.

- [archivos.ts](../../../apps/server/src/espacio/archivos.ts) · 74 líneas · lo usan 12 — Junta lo de Drive, lo que comparten con la persona y lo de Conocimiento, para abrirlo todo por el mismo sitio. Dentro: `Archivos`, `contiene`, `Archivo`, `Conocimiento`.
- [cuenta.ts](../../../apps/server/src/espacio/cuenta.ts) · 209 líneas · lo usan 2 · 1 prueba — La cuenta propia de cada persona: su dirección de la empresa y una contraseña. Dentro: `FRESH_MS`, `personal`, `password`, `accountDomain`, `Accounts`.
- [damask-cliente.ts](../../../apps/server/src/espacio/damask-cliente.ts) · 66 líneas · lo usa damask-drive.ts — Cómo habla Drive con Damask: dar de alta, guardar una versión, bajarla, su miniatura y borrar. Dentro: `DAMASK_MAX_BYTES`, `DamaskCliente`, `SesionDamask`.
- [damask-drive.ts](../../../apps/server/src/espacio/damask-drive.ts) · 283 líneas · lo usan 2 · 1 prueba — Une Drive con Damask: solo los archivos elegidos guardan versiones en Damask. Drive manda: permisos y bytes siguen en Drive; Damask va detrás. Dentro: `DAMASK_DRIVE_LINKS`, `DAMASK_DRIVE_MAX_BYTES`, `DamaskDrive`, `Pendiente`, `Huella`.
- [documento.ts](../../../apps/server/src/espacio/documento.ts) · 186 líneas · lo usan 8 · 5 pruebas — El contenido de un documento: qué se admite, cómo lo lee y lo escribe la IA y cómo sale en PDF. Dentro: `docSchema`, `inline`, `blocksOf`, `plainText`, `toMarkdown`.
- [drive.ts](../../../apps/server/src/espacio/drive.ts) · 410 líneas · lo usan 15 · 8 pruebas — Los archivos de cada persona: carpetas, documentos, papelera y compartir, con 5 GB por cuenta. Dentro: `QUOTA`, `nodeName`, `shareSchema`, `typeOf`, `INLINE`.
- [ficha-archivo.ts](../../../apps/server/src/espacio/ficha-archivo.ts) · 70 líneas · lo usan 6 — La ficha de cada archivo: la escribe la persona o la propone la IA, y al guardarla pasa a la memoria en tarjetas. Dentro: `FICHAS`, `fichaSchema`, `deModelo`, `FichasArchivo`, `Propuesta`.
- [herramientas.ts](../../../apps/server/src/espacio/herramientas.ts) · 110 líneas · lo usan 2 · 2 pruebas — Lo que un agente puede hacer con los archivos desde el chat, siempre dentro de los permisos que le da la persona. Dentro: `driveToolset`.
- [ia.ts](../../../apps/server/src/espacio/ia.ts) · 129 líneas · lo usan 8 — Lo que la IA puede hacer con archivos, documentos, PDF y perfil. Dentro: `fence`, `writeDoc`, `stepSchema`, `stepsSchema`, `runSteps`.
- [pdf.ts](../../../apps/server/src/espacio/pdf.ts) · 30 líneas · lo usa rutas.ts · 1 prueba — Juntar, separar y rellenar. Leer y firmar se hace en la pantalla. Dentro: `pagesOf`, `joinPdfs`, `takePages`, `lookPdf`, `fillForm`.
- [perfil.ts](../../../apps/server/src/espacio/perfil.ts) · 58 líneas · lo usan 2 — La página de cada persona y lo que publica para su equipo. Solo se ve dentro de la empresa. Dentro: `profileEdit`, `postInput`, `Profiles`, `Profile`, `Post`.
- [permisos.ts](../../../apps/server/src/espacio/permisos.ts) · 119 líneas · lo usan 11 — Guarda y hace cumplir lo que la persona deja hacer a cada agente con sus archivos. Dentro: `partition`, `NODES`, `TIRADOS`, `cadenaEn`, `cadenaEmpresa`.
- [rutas-archivos.ts](../../../apps/server/src/espacio/rutas-archivos.ts) · 79 líneas · lo usa app.ts — Rutas de los permisos de los agentes, las fichas de los archivos y las preguntas a Neo. Dentro: `archivosRoutes`, `ArchivosDeps`.
- [rutas.ts](../../../apps/server/src/espacio/rutas.ts) · 163 líneas · lo usan 4 — Rutas de Drive, documentos, PDF y perfil. Siempre hay una persona con sesión detrás. Dentro: `SIGNED_SPACE_PATHS`, `read`, `human`, `driveRoutes`, `profileRoutes`.

## apps/server/src/mail

Correo propio: buzones, conversaciones, borradores y envío.

- [agent.ts](../../../apps/server/src/mail/agent.ts) · 106 líneas · lo usan 10 · 1 prueba — La parte de los agentes: leer, resumir y dejar borradores. No existe ninguna función de envío aquí, a propósito. Dentro: `askSchema`, `completeWithModel`, `helperFor`, `ask`, `mailToolset`.
- [parse.ts](../../../apps/server/src/mail/parse.ts) · 50 líneas · lo usan 2 · 1 prueba — De correo en bruto a mensaje. El contenido es siempre texto ajeno: aquí no se ejecuta ni se obedece nada. Dentro: `plain`, `fresh`, `parseMail`, `splitOf`, `Incoming`.
- [routes.ts](../../../apps/server/src/mail/routes.ts) · 84 líneas · lo usa app.ts — Rutas del correo. La entrada la llama Cloudflare; el resto, personas con sesión. Dentro: `MAIL_ENTRY`, `mailEntryRoutes`, `mailRoutes`.
- [service.ts](../../../apps/server/src/mail/service.ts) · 427 líneas · lo usan 4 — Buzones, conversaciones, borradores y envío. Todo pasa por aquí: rutas, agentes y entrada. Dentro: `UNDO_MS`, `MailService`, `MailOptions`, `MailNews`, `ThreadItem`.
- [types.ts](../../../apps/server/src/mail/types.ts) · 74 líneas · lo usan 16 — Buzones de la empresa con dominio propio. Formas guardadas y reglas de acceso. Regla central: un agente solo puede dejar borradores «por aprobar». Dentro: `KINDS`, `COMPANY`, `partition`, `address`, `localPart`.

## apps/server/src/middleware

Lo que pasa antes de cada petición.

- [request-logger.ts](../../../apps/server/src/middleware/request-logger.ts) · 137 líneas · lo usa app.ts · 1 prueba — Apunta cada petición con su número de seguimiento. Dentro: `requestLogger`, `RequestLoggerOptions`.

## apps/server/src/patrimonio

Patrimonio: ideas, uniones, pruebas, ramas, búsqueda, notas, equipos, lectura de carpetas y repasos.

- [busca.ts](../../../apps/server/src/patrimonio/busca.ts) · 45 líneas · lo usan 4 — Busca en todo a la vez por palabras y por significado, entiende «qué decidimos», «quién trabajó» o «qué lo contradice», y contesta diciendo de dónde sale. Dentro: `intencion`, `Busca`, `Hallado`, `Intencion`.
- [conocimiento.ts](../../../apps/server/src/patrimonio/conocimiento.ts) · 58 líneas · lo usan 3 — Saca ideas, decisiones, conceptos y tareas de una conversación o de un archivo, cada una con la frase exacta de la que sale. Dentro: `Conocimiento`.
- [documentos.ts](../../../apps/server/src/patrimonio/documentos.ts) · 31 líneas · lo usa ramas.ts · 1 prueba — Un documento dentro de una rama: conserva su formato y sus fotos, y se une por bloques. Dentro: `fijo`, `deDoc`, `docDe`, `reponer`, `aBloques`.
- [equipo.ts](../../../apps/server/src/patrimonio/equipo.ts) · 120 líneas · lo usan 3 — Una frase lanza el encargo: varios agentes investigan, escriben, revisan y juntan, cada uno en su rama; JEV puntúa y la persona elige. Dentro: `ENFOQUES`, `Equipo`, `Papeles`, `Encargo`, `Version`.
- [evidencia.ts](../../../apps/server/src/patrimonio/evidencia.ts) · 98 líneas · lo usan 8 — Parte cada archivo en trozos con su sitio (página, minuto o apartado) y abre el punto exacto del que sale una afirmación. Dentro: `sha`, `Evidencia`, `apartados`, `PerfilLector`, `EvidenciaDeps`.
- [expedientes.ts](../../../apps/server/src/patrimonio/expedientes.ts) · 47 líneas · lo usan 2 — Junta lo que tiene que ver con algo en apartados que se guardan: por temas, por personas, por tiempo o como mesa de trabajo. Dentro: `FORMAS`, `Expedientes`, `esquemaMapa`, `Forma`.
- [index.ts](../../../apps/server/src/patrimonio/index.ts) · 116 líneas · lo usa app.ts — Monta el patrimonio y lo conecta por sus cuatro entradas: la pantalla, el chat de los agentes, los procedimientos y las alarmas. Dentro: `hazPatrimonio`, `patrimonioRoutes`, `patrimonioToolset`, `capacidadesDePatrimonio`, `listaDeOperaciones`.
- [ingesta.ts](../../../apps/server/src/patrimonio/ingesta.ts) · 61 líneas · lo usan 2 — Mete cientos de archivos poco a poco: los lee, busca repetidos y conflictos, y propone su ficha y su conocimiento. Dentro: `Ingesta`.
- [juez.ts](../../../apps/server/src/patrimonio/juez.ts) · 53 líneas · lo usan 5 — JEV pone nota del 0 al 10 en doce criterios; otro modelo explica por qué. Sin JEV no hay nota: se dice, no se inventa. Dentro: `JEV`, `resume`, `Juez`, `Evaluacion`.
- [neo4j.ts](../../../apps/server/src/patrimonio/neo4j.ts) · 39 líneas · lo usan 4 — Copia del grafo del patrimonio en un Neo4j propio, para buscar caminos largos. PostgreSQL manda: esta copia se puede borrar y rehacer cuando se quiera. Dentro: `neo4jDelEntorno`, `Neo4j`, `Neo4jConfig`, `NudoNeo4j`.
- [nucleo.ts](../../../apps/server/src/patrimonio/nucleo.ts) · 165 líneas · lo usan 15 · 1 prueba — Guarda las piezas del patrimonio y sus uniones, con su ámbito, sus versiones y quién las ve. Dentro: `autorDe`, `soloPersona`, `CASA`, `TOPE`, `TODO`.
- [operaciones.ts](../../../apps/server/src/patrimonio/operaciones.ts) · 145 líneas · lo usa index.ts · 1 prueba — La lista única de lo que se puede hacer con el patrimonio. Dentro: `operaciones`, `sinCitasAjenas`, `firma`, `Piezas`, `Operacion`.
- [pensar.ts](../../../apps/server/src/patrimonio/pensar.ts) · 50 líneas · lo usan 8 · 1 prueba — La única forma en que el patrimonio pregunta a un modelo, y cómo se lleva un trabajo largo sin perderlo si se corta. Dentro: `Pensar`, `conAgente`, `Faenas`, `porTandas`, `porQue`.
- [preparados.ts](../../../apps/server/src/patrimonio/preparados.ts) · 13 líneas · lo usa app.ts · 1 prueba — Lee los proyectos ya escritos para una empresa, en clientes/`empresa`/proyectos. Solo los lee: ponerlos lo decide quien dirige, con un toque. Dentro: `proyectosPreparados`.
- [proyectos.ts](../../../apps/server/src/patrimonio/proyectos.ts) · 157 líneas · lo usan 2 — Lleva los proyectos: crearlos vacíos o desde un texto, apuntar tareas, moverlas por el tablero y enseñar cómo van. Dentro: `Proyectos`, `TarjetaProyecto`, `ResumenProyecto`, `ProyectosDeps`.
- [ramas.ts](../../../apps/server/src/patrimonio/ramas.ts) · 229 líneas · lo usan 7 · 1 prueba — Ramas, cambios, propuestas, uniones y fotos con nombre para cualquier conjunto de documentos, ideas, uniones, procedimientos y permisos. Dentro: `huellaContenido`, `lineas`, `idPropuesta`, `parteId`, `Ramas`.
- [red.ts](../../../apps/server/src/patrimonio/red.ts) · 132 líneas · lo usan 8 · 1 prueba — Une todo lo que hay (archivos, chats, procedimientos, tareas, fichas, personas, ideas y decisiones) en una sola red, y lo enseña como árbol, grafo o línea del tiempo. Dentro: `APPS`, `esApp`, `Red`, `Mensaje`, `Conversacion`.
- [repasos.ts](../../../apps/server/src/patrimonio/repasos.ts) · 86 líneas · lo usan 3 — Mira el patrimonio y dice qué falta, qué se repite, qué se contradice y qué se ha quedado viejo. Dentro: `PROCESOS`, `Repasos`, `ClaseHallazgo`, `Hallazgo`, `Proceso`.
- [tandas.ts](../../../apps/server/src/patrimonio/tandas.ts) · 64 líneas · lo usan 2 — Varias versiones de un mismo documento, una por agente y cada una en su rama, para quedarse con lo mejor de cada una. Dentro: `Tandas`.

## apps/server/src/render

Render 3D: proyectos, permisos, herramientas de los agentes y piezas que hace Blender, guardadas en Drive.

- [estudio.ts](../../../apps/server/src/render/estudio.ts) · 183 líneas · lo usa index.ts · 1 prueba — Agntia Render: los proyectos 3D, quién puede tocarlos y las piezas que hace Blender, guardadas en el Drive de su dueño. Dentro: `Render`, `Quien`, `RenderDeps`.
- [index.ts](../../../apps/server/src/render/index.ts) · 96 líneas · lo usa app.ts · 1 prueba — Las tres entradas de Agntia Render: la pantalla, el chat de los agentes y los procedimientos. Dentro: `renderRoutes`, `renderToolset`, `capacidadesDeRender`.
- [motor.ts](../../../apps/server/src/render/motor.ts) · 36 líneas · lo usan 2 · 1 prueba — Habla con el motor de Agntia Render, que corre en esta misma máquina. Ni la llave ni la dirección salen de aquí. Dentro: `Motor`, `Trabajo`, `Pedido`.

## apps/server/src/routes

Rutas de analítica, vistas, espacios y Observer.

- [analytics.ts](../../../apps/server/src/routes/analytics.ts) · 166 líneas · lo usa app.ts · 1 prueba — Datos de la analítica de la empresa activa. Dentro: `analyticsRoutes`.
- [chat-views.ts](../../../apps/server/src/routes/chat-views.ts) · 35 líneas · lo usa app.ts · 1 prueba — Lo que los profesionales han enseñado en una conversación, con datos de ahora. Dentro: `chatViewsRoutes`.
- [observer.ts](../../../apps/server/src/routes/observer.ts) · 58 líneas · lo usa app.ts — Rutas del Observer de diagnóstico. Dentro: `observerRoutes`.
- [views.ts](../../../apps/server/src/routes/views.ts) · 110 líneas · lo usa app.ts · 1 prueba — Devuelve la vista pedida, lista para pintar. Dentro: `viewsRoutes`.
- [workspaces.ts](../../../apps/server/src/routes/workspaces.ts) · 202 líneas · lo usan 2 · 2 pruebas — Lista de espacios y sus vistas. Dentro: `findWorkspaceView`, `workspacePrincipal`, `workspacesRoutes`, `WorkspaceRouteVariables`.

## apps/server/src/skills

Rutas de skills y procedimientos.

- [learning-review-routes.ts](../../../apps/server/src/skills/learning-review-routes.ts) · 105 líneas · lo usa app.ts · 1 prueba — Revisa propuestas de receta en la empresa y guarda únicamente borradores inactivos. Dentro: `learningReviewRoutes`.
- [professional-skills.ts](../../../apps/server/src/skills/professional-skills.ts) · 37 líneas · solo lo usan pruebas · 1 prueba — Lee qué skills tiene instaladas un profesional. Dentro: `readProfessionalSkills`.
- [routes.ts](../../../apps/server/src/skills/routes.ts) · 73 líneas · lo usan 2 — Rutas del catálogo de skills de la empresa. Dentro: `skillSchema`, `skillsRoutes`, `SkillsStore`.
- [sop-routes.ts](../../../apps/server/src/skills/sop-routes.ts) · 185 líneas · lo usa app.ts · 4 pruebas — Rutas de los procedimientos: guardar, activar, ejecutar y consultar. Dentro: `sopRoutes`, `SopStore`.
