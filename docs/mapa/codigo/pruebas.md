<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Pruebas

876 archivos de pruebas. De cada uno se copia su primera comprobación y cuántas tiene. [Volver al mapa](../CODIGO.md).

## apps/computer

- [smoke.test.ts](../../../apps/computer/smoke.test.ts) · 1 — real isolated computer executes commands, persists files, bridges PDFs and stops…

## apps/server/src

- [db-ag5.test.ts](../../../apps/server/src/db-ag5.test.ts) · 3 — AG5 retention: scoped non-RLS purge cannot delete another partition or journal

## apps/server/src/code

- [attachment-metadata.test.ts](../../../apps/server/src/code/attachment-metadata.test.ts) · 2 — preserves safe descriptive metadata
- [attachment-source.test.ts](../../../apps/server/src/code/attachment-source.test.ts) · 1 — attachment resolution requires scope and delegates owner authorization
- [attachment-store.test.ts](../../../apps/server/src/code/attachment-store.test.ts) · 1 — staging verifies scope, integrity, replay and collection uniqueness
- [attachment-transfer.test.ts](../../../apps/server/src/code/attachment-transfer.test.ts) · 1 — invalid transfer requests fail before accessing storage
- [attachment-vision.test.ts](../../../apps/server/src/code/attachment-vision.test.ts) · 3 — recognizes supported raster signatures
- [chat-history-attachments.test.ts](../../../apps/server/src/code/chat-history-attachments.test.ts) · 1 — attachment history preserves legacy rows and binds metadata to receipts
- [codex.test.ts](../../../apps/server/src/code/codex.test.ts) · 8 — uses AGNTIA_CODE, externalSandbox, streaming, persistence and resume across turns
- [estudio-nano.test.ts](../../../apps/server/src/code/estudio-nano.test.ts) · 11 — en el espacio de juegos NanoGPT está cerrado aunque haya llave
- [estudio.test.ts](../../../apps/server/src/code/estudio.test.ts) · 11 — cada herramienta se crea vacía, con versiones, deshacer y rehacer
- [ethical-hacker.test.ts](../../../apps/server/src/code/ethical-hacker.test.ts) · 2 — solo aparece con su llave y trabaja con un modelo que si usa herramientas y ve fotos
- [gpu.test.ts](../../../apps/server/src/code/gpu.test.ts) · 6 — la clave vale una vez y caduca; una máquina nueva echa a la anterior
- [modelos-abiertos.test.ts](../../../apps/server/src/code/modelos-abiertos.test.ts) · 2 — deja fuera lo que Codex no puede usar
- [musica-ia.test.ts](../../../apps/server/src/code/musica-ia.test.ts) · 3 — junta los trozos aunque lleguen partidos y cada uno con su relleno
- [native-session.test.ts](../../../apps/server/src/code/native-session.test.ts) · 3 — binds one Codex thread per session and checkout
- [terminals.test.ts](../../../apps/server/src/code/terminals.test.ts) · 24 — leaves a photo where the program can open it and types its path without Enter
- [video-control.test.ts](../../../apps/server/src/code/video-control.test.ts) · 14 — el agente mira, corta con nombres cortos y genera la vista previa
- [video-media-session.test.ts](../../../apps/server/src/code/video-media-session.test.ts) · 4 — firma y verifica persona, empresa y caducidad
- [video-timing.test.ts](../../../apps/server/src/code/video-timing.test.ts) · 2 — el cálculo de tiempo da igual en TypeScript y en Python con los mismos casos
- [worktree.test.ts](../../../apps/server/src/code/worktree.test.ts) · 2 — session worktrees preserve independent files, branches and continuity

## apps/server/src/code/cognition

- [bridge.test.ts](../../../apps/server/src/code/cognition/bridge.test.ts) · 8 — denies unauthenticated API requests
- [campaign-provider.test.ts](../../../apps/server/src/code/cognition/campaign-provider.test.ts) · 2 — campaign reads fixed files only, bounded, and rejects escaping links
- [context.test.ts](../../../apps/server/src/code/cognition/context.test.ts) · 7 — renders session-local evidence with a bounded V1 context
- [continuity.test.ts](../../../apps/server/src/code/cognition/continuity.test.ts) · 3 — persists identity privately and tolerates an identical rebind
- [control.test.ts](../../../apps/server/src/code/cognition/control.test.ts) · 3 — bridge policy persists and rejects malformed policy
- [focus.test.ts](../../../apps/server/src/code/cognition/focus.test.ts) · 4 — uses V1 overlap for matching evidence
- [journal.test.ts](../../../apps/server/src/code/cognition/journal.test.ts) · 3 — persists notices and acknowledgements across instances
- [observer.test.ts](../../../apps/server/src/code/cognition/observer.test.ts) · 6 — keeps
- [output.test.ts](../../../apps/server/src/code/cognition/output.test.ts) · 2 — replays by cursor and ignores an incomplete tail
- [prompt.test.ts](../../../apps/server/src/code/cognition/prompt.test.ts) · 1 — injects historical evidence from the same session only
- [runner.test.ts](../../../apps/server/src/code/cognition/runner.test.ts) · 4 — streams a real local process and records its outcome
- [session.test.ts](../../../apps/server/src/code/cognition/session.test.ts) · 2 — recovers execution evidence as context after restart

## apps/server/src/engine/auth

- [jwt-principal.ag1.test.ts](../../../apps/server/src/engine/auth/jwt-principal.ag1.test.ts) · 6 — rejects editable metadata and conflicting trusted claims

## apps/server/src/engine/authz

- [pdp.ag1.test.ts](../../../apps/server/src/engine/authz/pdp.ag1.test.ts) · 6 — denies inactive and cross-tenant humans
- [revocation.ag1.test.ts](../../../apps/server/src/engine/authz/revocation.ag1.test.ts) · 5 — uses tenant role rather than platform admin or stale owner

## apps/server/src/engine/capabilities

- [ag4-mt03-package.test.ts](../../../apps/server/src/engine/capabilities/ag4-mt03-package.test.ts) · 4 — a late registry collision leaves all contracts and executors untouched

## apps/server/src/engine/execution

- [ag4-mt01-outcome.test.ts](../../../apps/server/src/engine/execution/ag4-mt01-outcome.test.ts) · 4 — uncertain effects dominate transient status and custom retry predicates

## apps/web/src/workspaces/apps-launcher/workspaces

- [intent.test.ts](../../../apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts) · 3 — LAIA selects the exact record in each demo workspace

## apps/web/tests

- [acciones-y-salidas.test.ts](../../../apps/web/tests/acciones-y-salidas.test.ts) · 7 — Atrás no da vueltas: volver a un sitio borra lo de después
- [agenda-model.test.ts](../../../apps/web/tests/agenda-model.test.ts) · 4 — semana de lunes a domingo, con cambio de año y de hora
- [ajedrez-y-dj-idiomas.test.ts](../../../apps/web/tests/ajedrez-y-dj-idiomas.test.ts) · 5 — el ajedrez tiene todas sus frases en inglés y francés, con los mismos huecos
- [ajustes-scroll.test.ts](../../../apps/web/tests/ajustes-scroll.test.ts) · 2 — las tres vistas de Espacio de juegos van en el contenedor que se desliza
- [analytics-read-model.test.ts](../../../apps/web/tests/analytics-read-model.test.ts) · 3 — scope and range must match
- [app-bridge.test.ts](../../../apps/web/tests/app-bridge.test.ts) · 2 — el borrador avisa, se recoge una sola vez y uno vacío no molesta
- [archivos.test.ts](../../../apps/web/tests/archivos.test.ts) · 4 — Neo une por lo que dicen las fichas y marca lo que nadie ha aprobado
- [arranque.test.ts](../../../apps/web/tests/arranque.test.ts) · 4 — la aplicación abre siempre en Inicio, también en el modo personal
- [bosque-archivo.test.ts](../../../apps/web/tests/bosque-archivo.test.ts) · 2 — las tres tallas tienen parada propia y un recorrido seco distinto del tronco
- [bosque-cartas.test.ts](../../../apps/web/tests/bosque-cartas.test.ts) · 2 — la carta usa el registro de misiones y solo se entrega tras reunir las pistas
- [bosque-dos-orillas.test.ts](../../../apps/web/tests/bosque-dos-orillas.test.ts) · 4 — los claros tienen vecinos y todos se alcanzan desde el comienzo de su capa
- [bosque-excursiones.test.ts](../../../apps/web/tests/bosque-excursiones.test.ts) · 2 — las tres puertas salen de claros de la isla y las paradas se pueden distinguir
- [bosque-laberinto.test.ts](../../../apps/web/tests/bosque-laberinto.test.ts) · 2 — los 49 claros del ramal siguen conectados y las tres vueltas cortas abren caminos nuevos
- [campana-fotos.test.ts](../../../apps/web/tests/campana-fotos.test.ts) · 3 — las tres fotos nuevas del taller de manga salen solas
- [campus-construir.test.ts](../../../apps/web/tests/campus-construir.test.ts) · 3 — el mundo guarda si tiene campus, las zonas quitadas y el piso de cada pieza; los…
- [chat-audit.test.ts](../../../apps/web/tests/chat-audit.test.ts) · 8 — DEEP-003: el cajón solo se vacía si el mensaje se ha admitido, y una edición en curso…
- [chat-draft.test.ts](../../../apps/web/tests/chat-draft.test.ts) · 5 — lo escrito en una conversación no aparece en otra y sigue al volver
- [chat-flow.test.ts](../../../apps/web/tests/chat-flow.test.ts) · 6 — no pierde, duplica ni desordena texto, sea cual sea la red o los fotogramas
- [chat-ink.test.ts](../../../apps/web/tests/chat-ink.test.ts) · 5 — lo que ya se ha leído no cambia mientras llega el resto
- [chat-sop-catalog-model.test.ts](../../../apps/web/tests/chat-sop-catalog-model.test.ts) · 2 — catalog rejects wrong tenant and duplicate IDs
- [chat-views.test.ts](../../../apps/web/tests/chat-views.test.ts) · 5 — la vista va al final del turno que la pidió, una sola vez
- [ciudad.test.ts](../../../apps/web/tests/ciudad.test.ts) · 6 — la ciudad es llana, se funde con el prado y no toca ni el campus ni el punto de partida
- [clave-a-la-vista.test.ts](../../../apps/web/tests/clave-a-la-vista.test.ts) · 1 — …: la contraseña a la vista no se corrige
- [code-modelos.test.ts](../../../apps/web/tests/code-modelos.test.ts) · 2 — los de siempre van primero, sin repetirse y con su precio
- [code-terminals.test.ts](../../../apps/web/tests/code-terminals.test.ts) · 9 — los gestos no se pisan: horizontal cambia, vertical desplaza, bordes y selección no…
- [code-video-edit.test.ts](../../../apps/web/tests/code-video-edit.test.ts) · 9 — partir conserva todo el material y no crea trozos minúsculos
- [code-video.test.ts](../../../apps/web/tests/code-video.test.ts) · 13 — la subida va por trozos y, si se corta la red, sigue donde el servidor dice
- [company-changes.test.ts](../../../apps/web/tests/company-changes.test.ts) · 2 — las novedades salen solo de lo guardado y cambian cuando cambia el origen
- [company-read-model.test.ts](../../../apps/web/tests/company-read-model.test.ts) · 2 — publication is descriptive and scope exact
- [composer-keys.test.ts](../../../apps/web/tests/composer-keys.test.ts) · 2 — enviar funciona al primer toque: ningún botón del cajón roba el foco ni la barra…
- [comunicacion.test.ts](../../../apps/web/tests/comunicacion.test.ts) · 3 — los correos se agrupan por día en la hora de aquí
- [copiar-juego.test.ts](../../../apps/web/tests/copiar-juego.test.ts) · 1 — la conversación sale entera, en orden y diciendo quién habla
- [correo.test.ts](../../../apps/web/tests/correo.test.ts) · 3 — el correo ajeno se enseña sin programas y sin imágenes que delatan la apertura
- [cortinas-juego.test.ts](../../../apps/web/tests/cortinas-juego.test.ts) · 6 — la cortina no tiene paradas: cualquier apertura de 0 a 100 se conserva
- [cultura.test.ts](../../../apps/web/tests/cultura.test.ts) · 2 — cada libro tiene su texto, con capítulos y con los acentos bien
- [descargar-aviso.test.ts](../../../apps/web/tests/descargar-aviso.test.ts) · 3 — El Mundo muestra el aviso de descarga con InstallAppNotice y una X
- [dj-limpia.test.ts](../../../apps/web/tests/dj-limpia.test.ts) · 9 — una floja y una fuerte acaban a la misma altura, y ninguna satura
- [entrada-mundo.test.ts](../../../apps/web/tests/entrada-mundo.test.ts) · 7 — un corte corto del servidor se espera y se abre el mundo de siempre
- [escritorio.test.ts](../../../apps/web/tests/escritorio.test.ts) · 6 — cada aplicación abre algo que funciona o dice qué falta, y ninguna se queda fuera
- [espacio.test.ts](../../../apps/web/tests/espacio.test.ts) · 6 — los archivos se nombran, miden y ordenan como los contaría una persona
- [espera-reinicio.test.ts](../../../apps/web/tests/espera-reinicio.test.ts) · 1 — una lectura espera a que la app vuelva; un cambio no se repite
- [fichas.test.ts](../../../apps/web/tests/fichas.test.ts) · 7 — los números se escriben como en España
- [formato-chat.test.ts](../../../apps/web/tests/formato-chat.test.ts) · 2 — pasos separados por líneas en blanco son una lista; una sublista no reinicia los números
- [galeria.test.ts](../../../apps/web/tests/galeria.test.ts) · 1 — el texto sale sin la marca y la imagen, con su id
- [gran-mundo-ia.test.ts](../../../apps/web/tests/gran-mundo-ia.test.ts) · 11 — construir en el gran mundo: el catálogo tiene formas propias y se guarda delante del…
- [gran-mundo.test.ts](../../../apps/web/tests/gran-mundo.test.ts) · 17 — la misma semilla da siempre el mismo mundo y otra semilla da otro
- [hojas.test.ts](../../../apps/web/tests/hojas.test.ts) · 3 — los números se leen y se escriben en español
- [idioma-cuenta.test.ts](../../../apps/web/tests/idioma-cuenta.test.ts) · 1 — aplica el idioma de la cuenta y pide recargar solo si cambia
- [juego-movil.test.ts](../../../apps/web/tests/juego-movil.test.ts) · 3 — las franjas de zona segura solo se reservan con la app instalada
- [juegos-tumbado.test.ts](../../../apps/web/tests/juegos-tumbado.test.ts) · 2 — NACAR_MANDO - nipplejs avisa con un solo dato: ningún mando espera un segundo
- [knowledge-read-model.test.ts](../../../apps/web/tests/knowledge-read-model.test.ts) · 2 — foreign, expired and duplicate references fail closed
- [live-document-model.test.ts](../../../apps/web/tests/live-document-model.test.ts) · 2 — foreign tenant and duplicate identifiers rejected
- [live-portfolio.test.ts](../../../apps/web/tests/live-portfolio.test.ts) · 2 — foreign tenant and duplicate IDs rejected
- [live-task-board.test.ts](../../../apps/web/tests/live-task-board.test.ts) · 2 — waiting and unknown states never become success
- [mesa-dj-casa-1.test.ts](../../../apps/web/tests/mesa-dj-casa-1.test.ts) · 1 — las canciones de la casa suenan, no saturan y se conoce su paso (tanda 1 de 3)
- [mesa-dj-casa-2.test.ts](../../../apps/web/tests/mesa-dj-casa-2.test.ts) · 1 — las canciones de la casa suenan, no saturan y se conoce su paso (tanda 2 de 3)
- [mesa-dj-casa-3.test.ts](../../../apps/web/tests/mesa-dj-casa-3.test.ts) · 1 — las canciones de la casa suenan, no saturan y se conoce su paso (tanda 3 de 3)
- [mesa-dj.test.ts](../../../apps/web/tests/mesa-dj.test.ts) · 11 — saca la velocidad exacta y dónde cae el golpe, también a contratiempo, lenta o rápida
- [micro-vivo.test.ts](../../../apps/web/tests/micro-vivo.test.ts) · 3 — lo que dice el personaje no se cuela como tuyo; lo tuyo sí pasa
- [mundo-3d.test.ts](../../../apps/web/tests/mundo-3d.test.ts) · 1 — el catálogo habla español, junta variantes y descarta lo que no se puede colocar
- [musica-llamada.test.ts](../../../apps/web/tests/musica-llamada.test.ts) · 5 — de fondo, movida y tranquila piden cosas distintas, y siempre hay una de la casa que le va
- [nombres-juego.test.ts](../../../apps/web/tests/nombres-juego.test.ts) · 1 — los nombres de pila van seguidos, sean los que sean
- [observability-read-model.test.ts](../../../apps/web/tests/observability-read-model.test.ts) · 2 — cursor must advance and match last event
- [observation-evidence.test.ts](../../../apps/web/tests/observation-evidence.test.ts) · 1 — overview: el validador web exige contrato estricto
- [orilla.test.ts](../../../apps/web/tests/orilla.test.ts) · 6 — hay casa para los cinco, siempre en el mismo sitio, llana, seca, separada y fuera del…
- [otro.test.ts](../../../apps/web/tests/otro.test.ts) · 4 — una tarjeta es un bloque; un botón, un círculo o algo sin fondo, no
- [patrimonio.test.ts](../../../apps/web/tests/patrimonio.test.ts) · 6 — cada archivo cae en su tipo y los 3D van a Otros
- [personajes-guion.test.ts](../../../apps/web/tests/personajes-guion.test.ts) · 7 — se entienden las órdenes como se dicen de verdad
- [piezas-propias.test.ts](../../../apps/web/tests/piezas-propias.test.ts) · 2 — cada figura tiene cuerpo y foto
- [pilot-navigation.test.ts](../../../apps/web/tests/pilot-navigation.test.ts) · 3 — certified read spaces are connected, Conocimiento y Estudio incluidos
- [planes.test.ts](../../../apps/web/tests/planes.test.ts) · 1 — Los planes de Elia existen en el juego
- [portada-sol.test.ts](../../../apps/web/tests/portada-sol.test.ts) · 2 — la portada sale en su dominio y, para verla antes, con ?portada=sol
- [product-activity-metrics.test.ts](../../../apps/web/tests/product-activity-metrics.test.ts) · 6 — additional activity measures preserve partial coverage and period
- [product-base.test.ts](../../../apps/web/tests/product-base.test.ts) · 6 — scope and references do not collide
- [product-code-work.test.ts](../../../apps/web/tests/product-code-work.test.ts) · 3 — read validates source response and rejects duplicate work IDs
- [product-communications.test.ts](../../../apps/web/tests/product-communications.test.ts) · 5 — grouping preserves chronological messages, deduplicates and never mutates input
- [product-company-directory.test.ts](../../../apps/web/tests/product-company-directory.test.ts) · 4 — people use identity, not name; active membership is not presence
- [product-composition.test.ts](../../../apps/web/tests/product-composition.test.ts) · 3 — view composition does not cross tenant or bypass permission
- [product-convergence.test.ts](../../../apps/web/tests/product-convergence.test.ts) · 9 — a partial sample never reads as the rate or total of the whole
- [product-decisions.test.ts](../../../apps/web/tests/product-decisions.test.ts) · 6 — approval requires exact content and source permission
- [product-document-content.test.ts](../../../apps/web/tests/product-document-content.test.ts) · 2 — exact MIME and revision are required even within same preview category
- [product-documents.test.ts](../../../apps/web/tests/product-documents.test.ts) · 5 — search ignores accents without modifying source
- [product-editor.test.ts](../../../apps/web/tests/product-editor.test.ts) · 5 — move and reorder preserve source and extra fields
- [product-effect-summary.test.ts](../../../apps/web/tests/product-effect-summary.test.ts) · 2 — adapter confirmation remains distinct from business outcome and acceptance
- [product-effects-projection.test.ts](../../../apps/web/tests/product-effects-projection.test.ts) · 2 — pending receipt metadata never supplies external evidence
- [product-knowledge.test.ts](../../../apps/web/tests/product-knowledge.test.ts) · 4 — search respects expiry and accents
- [product-learning.test.ts](../../../apps/web/tests/product-learning.test.ts) · 4 — catalog search includes non-featured lessons and normalizes accents
- [product-metrics.test.ts](../../../apps/web/tests/product-metrics.test.ts) · 6 — zero and unknown are distinct
- [product-navigation.test.ts](../../../apps/web/tests/product-navigation.test.ts) · 5 — search accepts accents
- [product-notebook-editor.test.ts](../../../apps/web/tests/product-notebook-editor.test.ts) · 3 — shared history preserves notebook content and undo/redo
- [product-observation.test.ts](../../../apps/web/tests/product-observation.test.ts) · 3 — trace must match tenant and turn, sequence is not fabricated
- [product-procedures.test.ts](../../../apps/web/tests/product-procedures.test.ts) · 3 — scope and bounded catalog
- [product-project-board.test.ts](../../../apps/web/tests/product-project-board.test.ts) · 2 — project lifecycle remains distinct from runtime execution
- [product-work-schedule.test.ts](../../../apps/web/tests/product-work-schedule.test.ts) · 2 — agenda excludes completed work, missing dates and planning records
- [product-work.test.ts](../../../apps/web/tests/product-work.test.ts) · 7 — execution states retain different business meanings
- [pueblo.test.ts](../../../apps/web/tests/pueblo.test.ts) · 4 — un mundo antiguo se lleva al prado sin cambiar cómo estaba colocado y sin tocar el…
- [pulgar.test.ts](../../../apps/web/tests/pulgar.test.ts) · 11 — un toque abre aunque el dedo tiemble
- [real-session.test.ts](../../../apps/web/tests/real-session.test.ts) · 1 — sesión real
- [reality-journey-model.test.ts](../../../apps/web/tests/reality-journey-model.test.ts) · 3 — foreign tenant and version rejected
- [rodaje.test.ts](../../../apps/web/tests/rodaje.test.ts) · 17 — la cámara mira a quien se le dice y el centro del cuadro cae en él
- [sala-acompanantes.test.ts](../../../apps/web/tests/sala-acompanantes.test.ts) · 1 — los acompañantes del otro jugador no te quitan los tuyos
- [sala-juntos.test.ts](../../../apps/web/tests/sala-juntos.test.ts) · 1 — tres en la sala: se ven todos y al irse uno los otros dos siguen
- [semana.test.ts](../../../apps/web/tests/semana.test.ts) · 6 — lee lo que escriben, con acentos, guiones y nombres del juego
- [seres.test.ts](../../../apps/web/tests/seres.test.ts) · 10 — cada habitante tiene historia, conflicto, motivos, carácter y prompt, y cabe en lo que…
- [sitio.test.ts](../../../apps/web/tests/sitio.test.ts) · 1 — en www el acceso va a la app; en la prueba, a la pantalla de entrada de al lado
- [studio-chat.test.ts](../../../apps/web/tests/studio-chat.test.ts) · 9 — entrar en Gaming abre el chat de Gonzo y salir devuelve el que había
- [study-read-model.test.ts](../../../apps/web/tests/study-read-model.test.ts) · 2 — navigate provenance without turning hypothesis into fact
- [taller.test.ts](../../../apps/web/tests/taller.test.ts) · 5 — sin nota, a medias o por debajo de la mínima no pasa
- [teletransporte.test.ts](../../../apps/web/tests/teletransporte.test.ts) · 4 — todos los sitios con nombre caen en el mapa y en suelo seco
- [textos-juego.test.ts](../../../apps/web/tests/textos-juego.test.ts) · 6 — …: todo lo que se ve de los cursos está traducido
- [traduccion.test.ts](../../../apps/web/tests/traduccion.test.ts) · 9 — sin elegir idioma sale el español del código, con sus variables y plurales
- [vistas.test.ts](../../../apps/web/tests/vistas.test.ts) · 5 — el IVA cuenta solo facturas con fecha de ese trimestre, y no borradores ni anuladas
- [viva12-session-boundary.test.ts](../../../apps/web/tests/viva12-session-boundary.test.ts) · 15 — a previous session's 401 cannot close the current session
- [voz-fx.test.ts](../../../apps/web/tests/voz-fx.test.ts) · 5 — sube y baja la nota lo que se le pide, sin quedarse sin volumen
- [whatsapp-read-model.test.ts](../../../apps/web/tests/whatsapp-read-model.test.ts) · 3 — provider acceptance is not delivery
- [world-studio.test.ts](../../../apps/web/tests/world-studio.test.ts) · 9 — tocar usa la herramienta una sola vez, aunque el dedo tiemble

## apps/worker/tests

- [docker.test.ts](../../../apps/worker/tests/docker.test.ts) · 1 — Docker Chromium opens public sites, renders, navigates and restores its saved profile
- [lifecycle.test.ts](../../../apps/worker/tests/lifecycle.test.ts) · 1 — real Chromium cleans failed profiles and restores a saved UUID after worker restart

## juego/nacar-aerea/mundo/tests

- [mundo.test.ts](../../../juego/nacar-aerea/mundo/tests/mundo.test.ts) · 11 — cada zona tiene identificador único y su centro cae en ella misma

## tests

- [acme-dataset.test.ts](../../../tests/acme-dataset.test.ts) · 9 — acme lead valido pasa el schema
- [acme-queries.test.ts](../../../tests/acme-queries.test.ts) · 8 — …/… (…) lee del tenant acme aunque el actor no sea el owner
- [acme-view-specs.test.ts](../../../tests/acme-view-specs.test.ts) · 5 — las 21 vistas producen un spec valido con runtimeViewSpecSchema
- [acme-workspaces.test.ts](../../../tests/acme-workspaces.test.ts) · 6 — el catalogo sigue teniendo los 34 modulos historicos mas los 3 de acme
- [actions-deferred-wire.test.ts](../../../tests/actions-deferred-wire.test.ts) · 2 — approve con deferred pasa a scheduled en vez de ejecutar
- [actions.test.ts](../../../tests/actions.test.ts) · 13 — proposal titles preserve readable quotes for mail and Drive
- [ag01-persona-selection-r3.test.ts](../../../tests/ag01-persona-selection-r3.test.ts) · 1 — C02: directory exposes stable selectable IDs, rejects ambiguous identities and…
- [ag12-business-summary.test.ts](../../../tests/ag12-business-summary.test.ts) · 1 — AG12 business summary preserves uncertainty and exact receipt identity
- [ag12-professional-projection.test.ts](../../../tests/ag12-professional-projection.test.ts) · 1 — AG12 projection intersects exact role and catalog, and revokes stale context
- [agency-bootstrap.test.ts](../../../tests/agency-bootstrap.test.ts) · 6 — las SOPs de la agencia son ejecutables: schema, allowlist y capacidades
- [agenda-en-el-chat.test.ts](../../../tests/agenda-en-el-chat.test.ts) · 2 — la agenda se lleva hablando
- [agenda.test.ts](../../../tests/agenda.test.ts) · 3 — rutinas: calendario del motor, sin continuas ni inactivas
- [agent-api.test.ts](../../../tests/agent-api.test.ts) · 9 — agent API requires a session and reports the actual worker state
- [agent-persona.test.ts](../../../tests/agent-persona.test.ts) · 11 — agentPersonaSchema: valida una persona minima (Laia)
- [agent-runtime.test.ts](../../../tests/agent-runtime.test.ts) · 6 — spawn devuelve runtimeId unico y activoCount lo cuenta
- [agntes-business-facts.test.ts](../../../tests/agntes-business-facts.test.ts) · 1 — G11 separates narrative, forecast and observed references
- [agntes-business-taxonomies.test.ts](../../../tests/agntes-business-taxonomies.test.ts) · 1 — G09: taxonomies classify one native vocabulary without adding kinds
- [agntes-capability-inventory.test.ts](../../../tests/agntes-capability-inventory.test.ts) · 2 — G19 reconciles exact native contracts without granting execution
- [agntes-capability-runner-contract.test.ts](../../../tests/agntes-capability-runner-contract.test.ts) · 1 — G20 rejects ambiguous bundle before dispatch
- [agntes-child-selection.test.ts](../../../tests/agntes-child-selection.test.ts) · 1 — G34 selection requires an exact observed manifest pin
- [agntes-claim-fence.test.ts](../../../tests/agntes-claim-fence.test.ts) · 1 — G30 retries require bounded fencing and attempt identity
- [agntes-communication-proposal.test.ts](../../../tests/agntes-communication-proposal.test.ts) · 1 — G35 communication draft keys isolate tasks and revisions
- [agntes-conversation-profile.test.ts](../../../tests/agntes-conversation-profile.test.ts) · 2 — G17 separates professional representation from proposal lane
- [agntes-enterprise-domain.test.ts](../../../tests/agntes-enterprise-domain.test.ts) · 1 — G13 composes native domain with descriptive enterprise metadata
- [agntes-entity-source-index.test.ts](../../../tests/agntes-entity-source-index.test.ts) · 1 — G10: one native source per entity reference within tenant
- [agntes-knowledge-references.test.ts](../../../tests/agntes-knowledge-references.test.ts) · 1 — G15 rejects ambiguous, retired and narrative document references
- [agntes-monetary-facts.test.ts](../../../tests/agntes-monetary-facts.test.ts) · 1 — G37 monetary calculation preserves precision and modality
- [agntes-organization-instances.test.ts](../../../tests/agntes-organization-instances.test.ts) · 2 — G06.02: unresolved organization references never become publication evidence
- [agntes-outcome-contradiction.test.ts](../../../tests/agntes-outcome-contradiction.test.ts) · 1 — G31 uncertainty dominates contradictory adapter declarations
- [agntes-persona-instance.test.ts](../../../tests/agntes-persona-instance.test.ts) · 1 — G06: exact instance references are tenant scoped and descriptive
- [agntes-professional-assignments.test.ts](../../../tests/agntes-professional-assignments.test.ts) · 1 — G21 rejects foreign inventory and unknown positions
- [agntes-professional-corpus.test.ts](../../../tests/agntes-professional-corpus.test.ts) · 1 — G14 shared corpus references one verified source without granting access
- [agntes-professional-domains.test.ts](../../../tests/agntes-professional-domains.test.ts) · 1 — G08: professional domains are extensible and shared across positions
- [agntes-professional-prompt.test.ts](../../../tests/agntes-professional-prompt.test.ts) · 3 — G18 rejects invalid budgets before context access
- [agntes-professional-rag.test.ts](../../../tests/agntes-professional-rag.test.ts) · 3 — G16 pins exact indexed source version
- [agntes-professional-references.test.ts](../../../tests/agntes-professional-references.test.ts) · 1 — G12 resolves explicit aliases without rewriting opaque native IDs
- [agntes-professional-skills.test.ts](../../../tests/agntes-professional-skills.test.ts) · 1 — G23 denies foreign scope before reading skills
- [agntes-professional-sops.test.ts](../../../tests/agntes-professional-sops.test.ts) · 1 — G22 pins native SOP revision without activation
- [agntes-professional-templates.test.ts](../../../tests/agntes-professional-templates.test.ts) · 1 — G24 compiles inactive native package without creating roles
- [agntes-sop-resume-binding.test.ts](../../../tests/agntes-sop-resume-binding.test.ts) · 1 — G27 human answer is bound to the exact waiting step
- [agntes-video-render-result.test.ts](../../../tests/agntes-video-render-result.test.ts) · 2 — G38 video result is bound to the requested render
- [agntes-workspace-registry.test.ts](../../../tests/agntes-workspace-registry.test.ts) · 1 — G29 distinguishes registered workspace from presentation fallback
- [alerts.test.ts](../../../tests/alerts.test.ts) · 4 — alerta que cumple condiciÃƒÂ³n dispara
- [analytics-overview.test.ts](../../../tests/analytics-overview.test.ts) · 6 — agrega el tenant activo: tareas, importes y cartera
- [anonimiza.test.ts](../../../tests/anonimiza.test.ts) · 2 — quita a la persona y deja la conversación
- [antesala.test.ts](../../../tests/antesala.test.ts) · 5 — no actúa hasta que existe antesala; después rechaza otras ramas y otros repos
- [api.test.ts](../../../tests/api.test.ts) · 8 — API protects private data and rejects unrelated web origins
- [audit-bridge-integration.test.ts](../../../tests/audit-bridge-integration.test.ts) · 1 — registered kernel bridges project audit and notifications, metrics and a bus-to-kernel…
- [audit-bridge-wiring.test.ts](../../../tests/audit-bridge-wiring.test.ts) · 1 — bridge evidence requires an exported function and real import/call syntax rather than…
- [auth-me-tenant.test.ts](../../../tests/auth-me-tenant.test.ts) · 3 — en modo sesion /api/auth/me dice el tenant resuelto, no el owner
- [auth-personal-termux.test.ts](../../../tests/auth-personal-termux.test.ts) · 2 — personal mode is rejected outside development and on a public bind
- [auth.test.ts](../../../tests/auth.test.ts) · 5 — a wrong password is a 401 and never leaks whether the user exists
- [authorized-workspace-reference.test.ts](../../../tests/authorized-workspace-reference.test.ts) · 1 — trusted reference resolver re-reads native workspace and denies mismatched or revoked…
- [autonomous-tenant.test.ts](../../../tests/autonomous-tenant.test.ts) · 2 — la empresa fija se aplica aunque el usuario pertenezca a dos
- [backup-postgres.test.ts](../../../tests/backup-postgres.test.ts) · 1 — el backup de PostgreSQL recupera chats y archivos de dos empresas
- [backup-restore.test.ts](../../../tests/backup-restore.test.ts) · 3 — backup conserva todos los archivos y su contenido íntegro
- [borrar-y-olvidar.test.ts](../../../tests/borrar-y-olvidar.test.ts) · 1 — borrar un chat: por defecto queda la memoria; con «olvidar», no queda ni rastro
- [browser.test.ts](../../../tests/browser.test.ts) · 16 — browser API reopens an owned profile at the edited address and renews console access
- [business-command-studio.test.ts](../../../tests/business-command-studio.test.ts) · 8 — all demo fixtures have valid intervals and resolvable dependencies
- [business-graph.test.ts](../../../tests/business-graph.test.ts) · 17 — createEntity guarda provenance obligatoria
- [business-os-contracts.test.ts](../../../tests/business-os-contracts.test.ts) · 4 — goalSchema parsea un Goal completo
- [business-os-orchestrator.test.ts](../../../tests/business-os-orchestrator.test.ts) · 2 — orchestrator devuelve achieved si verifier verifica
- [business-os-slice.test.ts](../../../tests/business-os-slice.test.ts) · 2 — Goal con criterio de exito se verifica correctamente
- [c04-midflight-suspension.test.ts](../../../tests/c04-midflight-suspension.test.ts) · 2 — suspender la empresa a mitad de tarea corta el trabajo y lo reanuda al levantarla
- [c05-agent-disable-worker.test.ts](../../../tests/c05-agent-disable-worker.test.ts) · 1 — deshabilitar el agente después de encolar detiene el trabajo y rehabilitarlo lo reanuda
- [c05-approval-permission.test.ts](../../../tests/c05-approval-permission.test.ts) · 5 — member prepara su propuesta pero no puede aprobarla; la propuesta no se despacha
- [c05-employees-agents.test.ts](../../../tests/c05-employees-agents.test.ts) · 9 — nueve identidades distintas: owner + dos empleados por empresa
- [c05-role-revocation.test.ts](../../../tests/c05-role-revocation.test.ts) · 2 — revocar el rol corta la aprobación y la bandeja de la empresa en la petición siguiente
- [c05-shared-actions.test.ts](../../../tests/c05-shared-actions.test.ts) · 4 — el admin de la empresa ve y aprueba la propuesta preparada por el member
- [campaign-block6.test.ts](../../../tests/campaign-block6.test.ts) · 3 — la edición parcial respeta lo seleccionado, niega otro tenant y permite restaurar
- [canonical-owner.test.ts](../../../tests/canonical-owner.test.ts) · 1 — canonical GitHub owner leaves ACME without deleting its historical data
- [capacidades-vivas.test.ts](../../../tests/capacidades-vivas.test.ts) · 2 — cada capacidad registrada tiene quien la ejecute
- [captura-conocimiento.test.ts](../../../tests/captura-conocimiento.test.ts) · 2 — el propietario la enciende, la grabación se lee una vez y el equipo puede usarla
- [centro-mando-espacial.test.ts](../../../tests/centro-mando-espacial.test.ts) · 3 — el saludo sigue la hora local
- [chat-continuidad.test.ts](../../../tests/chat-continuidad.test.ts) · 5 — si no se guarda la respuesta, el aviso pide conservarla y nunca crear otra conversación
- [chat-fotos.test.ts](../../../tests/chat-fotos.test.ts) · 4 — la foto del mensaje, o la de hace poco, se entrega con su tipo real
- [chat-por-agente.test.ts](../../../tests/chat-por-agente.test.ts) · 6 — los nombres son los mismos en el servidor y en la web
- [chat-views.test.ts](../../../tests/chat-views.test.ts) · 7 — cada vista trae datos reales, dice de cuándo son y se calla lo que no sabe
- [chats-semanales.test.ts](../../../tests/chats-semanales.test.ts) · 2 — el correo semanal: a su hora, una vez, sin copiar nada, y con baja de un toque
- [clips.test.ts](../../../tests/clips.test.ts) · 5 — clips: a El Mundo solo pasa lo compartido, se oye igual y al borrarlo desaparece
- [code-bridge-url.test.ts](../../../tests/code-bridge-url.test.ts) · 1 — CODE_BRIDGE_URL solo admite el propio servidor y sin ella conserva la direccion de Fly
- [code-campaign-store.test.ts](../../../tests/code-campaign-store.test.ts) · 1 — campaign records are scoped, versioned and do not grant task authority
- [code-proxy.test.ts](../../../tests/code-proxy.test.ts) · 1 — CODE requires the active canonical owner and isolates the bridge credential
- [code-work-ui-model.test.ts](../../../tests/code-work-ui-model.test.ts) · 3 — a pending approval is what the user sees first and polls fastest
- [cognition-cards.test.ts](../../../tests/cognition-cards.test.ts) · 6 — el slow escribe contenido real y crea una tarjeta con evidencia
- [cognition-v2-backfill.test.ts](../../../tests/cognition-v2-backfill.test.ts) · 5 — C01 preview blocks unresolved references and filters source tenant before pagination
- [cognition-v2-business-read.test.ts](../../../tests/cognition-v2-business-read.test.ts) · 3 — V2 business read requires an explicit PDP decision and a current actor
- [cognition-v2-context-cache.test.ts](../../../tests/cognition-v2-context-cache.test.ts) · 1 — C10 prepared context is bound to query, policy and watermark rather than reusing an…
- [cognition-v2-contracts.test.ts](../../../tests/cognition-v2-contracts.test.ts) · 2 — C01 rejects authority injection, incompatible schema, cross-tenant evidence and false…
- [cognition-v2-cyber-bridge.test.ts](../../../tests/cognition-v2-cyber-bridge.test.ts) · 5 — C14 SDK real uses a governed server grant and strips raw fields; prompt cannot choose…
- [cognition-v2-delivery-recovery.test.ts](../../../tests/cognition-v2-delivery-recovery.test.ts) · 5 — C09 recovery fences abandoned deliveries, preserves purpose and knowledge, never…
- [cognition-v2-durability.test.ts](../../../tests/cognition-v2-durability.test.ts) · 2 — C02 501 events replay through durable cursor; crash rolls back effects and fencing…
- [cognition-v2-event-receipts.test.ts](../../../tests/cognition-v2-event-receipts.test.ts) · 2 — C02 post-commit notification failure does not negate a committed event
- [cognition-v2-faults.test.ts](../../../tests/cognition-v2-faults.test.ts) · 3 — C15 late replay cannot recreate a revoked dependency chain; public context hides…
- [cognition-v2-http.test.ts](../../../tests/cognition-v2-http.test.ts) · 2 — V2 refuses to start in shared multi-tenant mode while RLS certification is pending
- [cognition-v2-jev-egress.test.ts](../../../tests/cognition-v2-jev-egress.test.ts) · 5 — C08 durable gateway reserves quota once, persists no private text, reconciles…
- [cognition-v2-jev.test.ts](../../../tests/cognition-v2-jev.test.ts) · 7 — C08 verified REST contract minimizes egress, pins model and preserves proposed…
- [cognition-v2-kernel-receipts.test.ts](../../../tests/cognition-v2-kernel-receipts.test.ts) · 3 — C02 audit and notification effects rollback together with inbox, then recover from…
- [cognition-v2-memory-attention.test.ts](../../../tests/cognition-v2-memory-attention.test.ts) · 1 — C04 functional five-memory pipeline, TTL and C06 attention persistence/revocation
- [cognition-v2-migration.test.ts](../../../tests/cognition-v2-migration.test.ts) · 2 — C01 migration corpus: knowledge survives prior delivery, lifecycle and privacy remain…
- [cognition-v2-ontology.test.ts](../../../tests/cognition-v2-ontology.test.ts) · 3 — C05 approved vocabulary has eight families, six independent nullable poles and ten…
- [cognition-v2-postgres.test.ts](../../../tests/cognition-v2-postgres.test.ts) · 1 — C02 real Postgres: pinned connections, concurrent rollback, atomic event ordering and…
- [cognition-v2-prompt-runtime.test.ts](../../../tests/cognition-v2-prompt-runtime.test.ts) · 2 — C16 el prompt de Fast se persiste, se publica y solo lo lee su identidad
- [cognition-v2-public-events.test.ts](../../../tests/cognition-v2-public-events.test.ts) · 1 — C12 provider reasoning/state/custom/tool events cannot cross the public text boundary
- [cognition-v2-rag.test.ts](../../../tests/cognition-v2-rag.test.ts) · 2 — C04/C10 actual RAG registry is prepared off Fast; source revision/removal invalidates…
- [cognition-v2-rls-modules.test.ts](../../../tests/cognition-v2-rls-modules.test.ts) · 1 — restricted Postgres role isolates voice and cyber module records across tenants
- [cognition-v2-rls.test.ts](../../../tests/cognition-v2-rls.test.ts) · 1 — C01 restricted Postgres role: RLS rejects cross-tenant reads and writes without…
- [cognition-v2-runtime-outcome.test.ts](../../../tests/cognition-v2-runtime-outcome.test.ts) · 3 — C05 runtime outcome proves a scoped job result; model hypothesis and delivery ACK…
- [cognition-v2-runtime.test.ts](../../../tests/cognition-v2-runtime.test.ts) · 4 — C10/C11/C12 Fast path uses authorized snapshot while Slow is busy; receipts match…
- [cognition-v2-security-context.test.ts](../../../tests/cognition-v2-security-context.test.ts) · 1 — C14→C02→C10 partial child receipt becomes private context without asserting protection
- [cognition-v2-slow-lanes.test.ts](../../../tests/cognition-v2-slow-lanes.test.ts) · 4 — C07/C08 Slow is durable, validates output/evidence and publishes a reusable private card
- [cognition-v2-transactions.test.ts](../../../tests/cognition-v2-transactions.test.ts) · 1 — C02 concurrent transaction rollback cannot commit another call chain
- [cognition-v2-voice.test.ts](../../../tests/cognition-v2-voice.test.ts) · 6 — C13 durable consent/session/final transcript survive restart; private scope and…
- [cognition-v2-workers.test.ts](../../../tests/cognition-v2-workers.test.ts) · 3 — V2 worker retries failures per tenant, reports readiness and recovers durable receipts…
- [company-brand.test.ts](../../../tests/company-brand.test.ts) · 1 — cada empresa lee su marca y solo el propietario puede cambiarla
- [company-brief.test.ts](../../../tests/company-brief.test.ts) · 3 — catálogo: 64 ejercicios y cada foco existe
- [company-folders.test.ts](../../../tests/company-folders.test.ts) · 4 — …: la carpeta valida, con su equipo profesional y SOPs solo de preparacion
- [computer-api.test.ts](../../../tests/computer-api.test.ts) · 1 — computer REST endpoints require session ownership and return persisted receipts
- [computer-runner.test.ts](../../../tests/computer-runner.test.ts) · 1 — Docker subprocess uses literal argv, strips provider credentials, caps output and…
- [computer.test.ts](../../../tests/computer.test.ts) · 16 — disabled computer reports setup without invoking Docker
- [concurrency.test.ts](../../../tests/concurrency.test.ts) · 7 — dos usuarios concurrentes en el mismo thread: uno guarda, el otro recibe 409
- [connections-adapters.test.ts](../../../tests/connections-adapters.test.ts) · 11 — Resend sin credencial responde 503 y no simula el envio
- [consulta-que-filtra.test.ts](../../../tests/consulta-que-filtra.test.ts) · 1 — csv y sheets filtran por campo y por condiciones
- [context-engine.test.ts](../../../tests/context-engine.test.ts) · 6 — assemble sin entidad devuelve rol con sus memorias
- [context-secret-exposure.test.ts](../../../tests/context-secret-exposure.test.ts) · 1 — el payload de un evento no llega al prompt, a la telemetría de ensamblado ni a la consola
- [contracts-wiring.test.ts](../../../tests/contracts-wiring.test.ts) · 5 — matchesTrigger respeta eventType y filter
- [convergence-workspace-projection.test.ts](../../../tests/convergence-workspace-projection.test.ts) · 6 — shared reader delegates record and field authority to the existing PDP
- [convergence-workspace-shared-read.test.ts](../../../tests/convergence-workspace-shared-read.test.ts) · 4 — shared read is denied without a trusted projection
- [conversation-browser.test.ts](../../../tests/conversation-browser.test.ts) · 5 — chat browse_web emits real SDK tool events and returns observed source content immediately
- [correo.test.ts](../../../tests/correo.test.ts) · 6 — correo entrante: texto, partes peligrosas y citas
- [corte-al-publicar.test.ts](../../../tests/corte-al-publicar.test.ts) · 1 — al parar se cortan los avisos en directo y se deja acabar la respuesta del chat
- [crash-recovery.test.ts](../../../tests/crash-recovery.test.ts) · 1 — el proceso worker muere a mitad de tarea y la tarea queda running con lease
- [crear-en-el-chat.test.ts](../../../tests/crear-en-el-chat.test.ts) · 2 — Crear en el chat: la imagen sale en su tarjeta, se guarda y se apunta lo que cuesta
- [damask-drive.test.ts](../../../tests/damask-drive.test.ts) · 8 — cada cambio es una versión, se vuelve a cualquiera y en el disco solo queda la de ahora
- [database-pool-config.test.ts](../../../tests/database-pool-config.test.ts) · 1 — PostgreSQL pool has bounded acquisition and accepts per-process limits
- [dead-letter.test.ts](../../../tests/dead-letter.test.ts) · 6 — enqueue mueve 10 tareas al dead-letter
- [deferred-actions.test.ts](../../../tests/deferred-actions.test.ts) · 6 — importe pequeno: 1 firma programa y ejecuta tras la ventana
- [demo-model.test.ts](../../../tests/demo-model.test.ts) · 6 — aquarium research distinguishes exhibit entries from navigation and only quotes…
- [descargar-mundo.test.ts](../../../tests/descargar-mundo.test.ts) · 8 — reconoce el aparato por lo que dice el navegador
- [despertador.test.ts](../../../tests/despertador.test.ts) · 8 — suena a la hora del reloj de quien la puso, y solo si tiene alarma
- [directorio-vivo.test.ts](../../../tests/directorio-vivo.test.ts) · 2 — dice de qué sabe cada uno, lo previsto hoy y lo terminado, sin dar por hecho lo previsto
- [edit-lock.test.ts](../../../tests/edit-lock.test.ts) · 6 — acquire: primer usuario obtiene el lock
- [elia-mente.test.ts](../../../tests/elia-mente.test.ts) · 10 — Mente de Elia: nota qué está pasando y no analiza un saludo
- [elia-obedece.test.ts](../../../tests/elia-obedece.test.ts) · 3 — sígueme, quédate y llévame; hablar de otra cosa no la mueve
- [elia.test.ts](../../../tests/elia.test.ts) · 5 — Elia: contesta siempre ella, y lo que sabe lo lee antes
- [engine.test.ts](../../../tests/engine.test.ts) · 6 — two workers claim one task only once
- [entity-resolver.test.ts](../../../tests/entity-resolver.test.ts) · 1 — entity resolver encuentra por CIF
- [espacio-miniaturas.test.ts](../../../tests/espacio-miniaturas.test.ts) · 1 — miniaturas: las guarda el dueño, las ve quien ve el archivo y se van con él
- [espacio.test.ts](../../../tests/espacio.test.ts) · 11 — cuenta: el enlace se usa una vez, la contraseña es de la persona y entrar no revela…
- [event-bus-dedupe.test.ts](../../../tests/event-bus-dedupe.test.ts) · 1 — emit con dedupeKey no duplica; sin dedupeKey, siempre escribe
- [event-bus-stress.test.ts](../../../tests/event-bus-stress.test.ts) · 1 — 500 emisiones rápidas sin pérdida
- [event-bus.test.ts](../../../tests/event-bus.test.ts) · 3 — todo SystemEventType tiene schema y un payload minimo valido
- [events-sse.test.ts](../../../tests/events-sse.test.ts) · 5 — subscriber recibe los eventos emitidos del owner
- [fast-response.test.ts](../../../tests/fast-response.test.ts) · 2 — el chat configura primer byte y total por separado
- [fast-slow-llm.test.ts](../../../tests/fast-slow-llm.test.ts) · 6 — modelChain sin tenant usa solo la cadena global
- [fast-stream-latency.test.ts](../../../tests/fast-stream-latency.test.ts) · 1 — FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona…
- [fichas.test.ts](../../../tests/fichas.test.ts) · 13 — la descripción de cada módulo es coherente
- [fixed-card-renderer.test.ts](../../../tests/fixed-card-renderer.test.ts) · 4 — HTML text escapes slot markup and never evaluates an injected placeholder
- [format.test.ts](../../../tests/format.test.ts) · 5 — fmtDur segundos
- [fractal-identity-reconciliation.test.ts](../../../tests/fractal-identity-reconciliation.test.ts) · 2 — G04.01: FRACTAL identities retain provenance, homonyms and quarantine
- [fractal-reconciled-organization.test.ts](../../../tests/fractal-reconciled-organization.test.ts) · 1 — G05: complete FRACTAL organization preserves identity boundaries
- [gestoria-fichas.test.ts](../../../tests/gestoria-fichas.test.ts) · 3 — solo usa capacidades que existen y que no cambian nada
- [goal-principal.test.ts](../../../tests/goal-principal.test.ts) · 1 — crear una meta conserva el objetivo aunque la ejecución quede bloqueada sin rol
- [google.test.ts](../../../tests/google.test.ts) · 25 — mail reads nested plain text and attachment references over authenticated Gmail paths
- [guardrails.test.ts](../../../tests/guardrails.test.ts) · 2 — checkTaskCreation bloquea al superar cuota
- [herramientas-comunes.test.ts](../../../tests/herramientas-comunes.test.ts) · 3 — un profesional ve lo pendiente y el día, y deja un evento y un WhatsApp por aprobar
- [hojas-en-el-chat.test.ts](../../../tests/hojas-en-el-chat.test.ts) · 1 — las hojas se hacen y se cambian hablando
- [hojas.test.ts](../../../tests/hojas.test.ts) · 1 — hojas: privadas hasta compartirlas, con control de versión
- [hora-de-aqui.test.ts](../../../tests/hora-de-aqui.test.ts) · 1 — lo que ha pasado se cuenta con la hora de aquí
- [installable-app.test.ts](../../../tests/installable-app.test.ts) · 5 — manifiesto usa solo la marca pública de la instalación y asset links valida la huella
- [juego-academia.test.ts](../../../tests/juego-academia.test.ts) · 9 — el currículo está entero, sin respuestas filtradas y con todos los nodos que se enseñan
- [juego-ajedrez.test.ts](../../../tests/juego-ajedrez.test.ts) · 10 — las jugadas que valen son exactamente las que tienen que ser
- [juego-ciencias.test.ts](../../../tests/juego-ciencias.test.ts) · 4 — cada pregunta trae su tarjeta de ciencias
- [juego-code.test.ts](../../../tests/juego-code.test.ts) · 13 — el portero deja pasar juegos y para lo demás antes de gastar
- [juego-conocete.test.ts](../../../tests/juego-conocete.test.ts) · 8 — los cuestionarios están enteros, con su foto, y ningún texto salta el cuidado
- [juego-consejos.test.ts](../../../tests/juego-consejos.test.ts) · 2 — los consejos hablan de los tres temas, con fotos de cursos que existen y sin repetir
- [juego-cuidado.test.ts](../../../tests/juego-cuidado.test.ts) · 8 — el peligro dicho en francés tiene la respuesta fija
- [juego-cursos.test.ts](../../../tests/juego-cursos.test.ts) · 3 — los 27 cursos están enteros, con su portada y sin nombres de nadie
- [juego-dj.test.ts](../../../tests/juego-dj.test.ts) · 5 — el curso está entero: ocho partes con sus fotos, y cada clase con quien la mide y sus…
- [juego-frances.test.ts](../../../tests/juego-frances.test.ts) · 7 — ninguna escuela pisa los identificadores de otra
- [juego-galeria.test.ts](../../../tests/juego-galeria.test.ts) · 3 — lo de cada uno es suyo hasta que su dueño lo pone para todos
- [juego-grupo.test.ts](../../../tests/juego-grupo.test.ts) · 6 — cada uno pone su cara; un regalo no se ve hasta que se conecta
- [juego-idioma-cuenta.test.ts](../../../tests/juego-idioma-cuenta.test.ts) · 2 — con idioma en la cuenta, Maya y Gonzo contestan siempre en ese idioma
- [juego-imagen.test.ts](../../../tests/juego-imagen.test.ts) · 2 — qué se puede dibujar
- [juego-manga.test.ts](../../../tests/juego-manga.test.ts) · 7 — ocho prompts enteros: cada duelo tiene un ganador, cada lámina sus cuatro pasos y nada…
- [juego-muro.test.ts](../../../tests/juego-muro.test.ts) · 2 — el muro reparte las materias por turnos y no enseña lo guardado
- [juego-valores.test.ts](../../../tests/juego-valores.test.ts) · 3 — la pregunta de cada meme le da a Maya sus apuntes
- [juego.test.ts](../../../tests/juego.test.ts) · 3 — el puente del juego nunca es el del fundador
- [juntos.test.ts](../../../tests/juntos.test.ts) · 3 — una ficha y su aviso quedan juntos, o ninguno
- [jwt-authz.test.ts](../../../tests/jwt-authz.test.ts) · 10 — un JWT valido sin membresia no entra; con la membresia dada de alta, entra en ese tenant
- [kernel-coherence.test.ts](../../../tests/kernel-coherence.test.ts) · 12 — el tenant del contexto manda aunque el resolver cambie entre operaciones
- [kernel-consolidate.test.ts](../../../tests/kernel-consolidate.test.ts) · 4 — consolidate detecta duplicados por contenido
- [kernel-meta-context.test.ts](../../../tests/kernel-meta-context.test.ts) · 4 — Meta evaluateWithProgress devuelve slow_ready_fast_idle con ready + idle
- [kernel-persona-isolation.test.ts](../../../tests/kernel-persona-isolation.test.ts) · 3 — listTurns aísla por personaId con el mismo owner
- [kernel-presenter.test.ts](../../../tests/kernel-presenter.test.ts) · 3 — presentTurn devuelve la response cuando hay una
- [kernel-rules-attention.test.ts](../../../tests/kernel-rules-attention.test.ts) · 4 — existe la regla survive_high_attention_focus
- [kernel-turn-index.test.ts](../../../tests/kernel-turn-index.test.ts) · 1 — thought indexes never masquerade as turns and legacy indexes stay inert
- [kernel.test.ts](../../../tests/kernel.test.ts) · 6 — openTurn + appendThought + closeTurn deja el turno cerrado con thoughts
- [knowledge-recording-runtime.test.ts](../../../tests/knowledge-recording-runtime.test.ts) · 2 — external recording capability requires durable claim and authorized operation
- [knowledge-recording.test.ts](../../../tests/knowledge-recording.test.ts) · 5 — Gemini extraction preserves source and separates speech from observations
- [la-ultima-vez.test.ts](../../../tests/la-ultima-vez.test.ts) · 1 — un trabajo repetido trae el fallo anterior y cómo salió después; uno distinto, nada
- [laia-automation-chat.test.ts](../../../tests/laia-automation-chat.test.ts) · 5 — Laia automation launch requires a session and denies foreign automations
- [laia-hierarchy.test.ts](../../../tests/laia-hierarchy.test.ts) · 1 — LAIA_HIERARCHY_TEST_V1 - Laia ve turnos, atencion y notificaciones de los 12
- [laia-vertical-acceptance.test.ts](../../../tests/laia-vertical-acceptance.test.ts)
- [libro.test.ts](../../../tests/libro.test.ts) · 7 — cada aplicación y cada archivo de código tienen su página
- [live.test.ts](../../../tests/live.test.ts) · 9 — pickPrimary devuelve null si no hay actividad
- [llamada-rapida-hora.test.ts](../../../tests/llamada-rapida-hora.test.ts) · 3 — solo en una llamada se pide pensar lo justo, y el resto del encargo no cambia
- [log.test.ts](../../../tests/log.test.ts) · 4 — redact elimina authorization, apiKey, password, token
- [mediateca.test.ts](../../../tests/mediateca.test.ts) · 3 — mediateca: sube vídeo y foto, clasifica, edita y aísla por dueño
- [memoria-una.test.ts](../../../tests/memoria-una.test.ts) · 4 — Elia encuentra después lo que le contaron
- [memory.test.ts](../../../tests/memory.test.ts) · 5 — crear memoria con category y tags
- [mixed-organization.test.ts](../../../tests/mixed-organization.test.ts) · 2 — G05.02: mixed organization binds descriptive positions, not grants
- [model-chain-resilience.test.ts](../../../tests/model-chain-resilience.test.ts) · 7 — normaliza openrouter al proveedor OpenAI-compatible
- [model-worker.test.ts](../../../tests/model-worker.test.ts) · 1 — CopilotKit model worker executes server tools and persists the confirmed outcome
- [modelos-chat.test.ts](../../../tests/modelos-chat.test.ts) · 5 — Modelos: cada app tiene modelos con llave y ninguno repetido
- [modelos.test.ts](../../../tests/modelos.test.ts) · 7 — the committed table is valid and everyone defaults to Muse Contributor
- [motores.test.ts](../../../tests/motores.test.ts) · 3 — Modelos: cada motor usa su llave y ninguna prestada
- [mundos-vida.test.ts](../../../tests/mundos-vida.test.ts) · 11 — los datos cuadran: todo lo que se nombra existe y todo sueño se puede cumplir
- [mundos.test.ts](../../../tests/mundos.test.ts) · 9 — cada uno guarda los suyos; compartido lo edita el equipo y solo su dueño lo borra
- [node-ref.test.ts](../../../tests/node-ref.test.ts) · 6 — canonicalNode normaliza acentos, mayusculas y espacios
- [oauth-account-aliases.test.ts](../../../tests/oauth-account-aliases.test.ts) · 2 — los alias mal escritos no se aceptan
- [oauth.test.ts](../../../tests/oauth.test.ts) · 6 — old refresh cannot overwrite a newly connected Google account
- [observatorio-tests-salud.test.ts](../../../tests/observatorio-tests-salud.test.ts) · 5 — observatorio: un log ausente no equivale a cero tests ni cero fallos
- [observer-status.test.ts](../../../tests/observer-status.test.ts) · 1 — solo el fundador activo consulta el estado de Observer y sus límites efectivos
- [openbot.test.ts](../../../tests/openbot.test.ts) · 13 — OpenBot is disabled by default and cannot call a supplied transport
- [operational-facts.test.ts](../../../tests/operational-facts.test.ts) · 1 — operational facts group persisted events in an explicit tenant and half-open period
- [oyentes-recuperan.test.ts](../../../tests/oyentes-recuperan.test.ts) · 2 — una reacción perdida se propone al volver, una sola vez y sin avisar dos veces
- [papelera-archivos.test.ts](../../../tests/papelera-archivos.test.ts) · 1 — la papelera quita, devuelve y borra de verdad, también de la memoria de los agentes
- [patrimonio-ramas-documento.test.ts](../../../tests/patrimonio-ramas-documento.test.ts) · 3 — un documento con subrayado, fotos y celdas unidas va y vuelve igual; uno sencillo se…
- [patrimonio-sala.test.ts](../../../tests/patrimonio-sala.test.ts) · 5 — quién ve cada cosa: lo personal no sale, el departamento llega a quien está y la…
- [pdf.test.ts](../../../tests/pdf.test.ts) · 7 — sample is an actual two-page PDF with blank fillable fields
- [permisos-archivos.test.ts](../../../tests/permisos-archivos.test.ts) · 11 — reglas: manda lo más cercano, y en el mismo sitio, lo dicho para ese agente
- [permissions.test.ts](../../../tests/permissions.test.ts) · 3 — agentRoleSchema acepta rol con permissions
- [persistence.test.ts](../../../tests/persistence.test.ts) · 2 — fresh nested data directory starts and survives a database restart
- [persona-chat-web-hybrid-academias.test.ts](../../../tests/persona-chat-web-hybrid-academias.test.ts) · 1 — academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto…
- [persona-chat-web-hybrid.test.ts](../../../tests/persona-chat-web-hybrid.test.ts) · 1 — web chat: governed founder personas via V2, everything else stays on V1
- [persona-registry-identity-cost.test.ts](../../../tests/persona-registry-identity-cost.test.ts) · 1 — identity lookup preserves isolation, ambiguity and defensive copies
- [plan-vacio.test.ts](../../../tests/plan-vacio.test.ts) · 1 — un plan sin pasos se para y lo dice
- [pmv-enrollment-roster.test.ts](../../../tests/pmv-enrollment-roster.test.ts) · 3 — selects only the two missing employees in roster order
- [policy-engine.test.ts](../../../tests/policy-engine.test.ts) · 5 — rol sin permissions declarados: allowlist no activa
- [portada-sol.test.ts](../../../tests/portada-sol.test.ts) · 3 — la página lleva su nombre y no pierde nada de la app
- [professional-brief.test.ts](../../../tests/professional-brief.test.ts) · 4 — lectura: Word y PDF dan texto; lo ilegible no inventa nada ni destruye el original
- [professional-days.test.ts](../../../tests/professional-days.test.ts) · 2 — jornadas: se leen limpias y el calendario cuenta días seguidos
- [prompt-tone.test.ts](../../../tests/prompt-tone.test.ts) · 2 — el prompt tiene las reglas 1-9 de tono
- [proyectos.test.ts](../../../tests/proyectos.test.ts) · 12 — un texto pegado se convierte en tarjetas, con su columna, su detalle y quién lo lleva
- [publicar-servidor.test.ts](../../../tests/publicar-servidor.test.ts) · 1 — publica, vuelve a la anterior si falla y no la reintenta sola
- [published-card.test.ts](../../../tests/published-card.test.ts) · 1 — PublishedCard records approval and hashes a stable snapshot of its content
- [r02-a03-worker-identity.test.ts](../../../tests/r02-a03-worker-identity.test.ts) · 3 — un worker nuevo restaura tenant y actor persistidos al reclamar o recuperar
- [r03-a01-laia-bootstrap.test.ts](../../../tests/r03-a01-laia-bootstrap.test.ts) · 1 — bootstrap provisions Laia once and only for the Agntia tenant
- [r04-a01-communication-card.test.ts](../../../tests/r04-a01-communication-card.test.ts) · 2 — accepts a valid card and rejects unknown fields
- [r04-a03-card-selection.test.ts](../../../tests/r04-a03-card-selection.test.ts) · 4 — selecciona la prioridad mayor dentro del contexto autorizado
- [r3-ag12-composition.test.ts](../../../tests/r3-ag12-composition.test.ts) · 1 — R3 C14: actual parent composition binds only a supplied professional source and keeps…
- [r3-notification-projection.test.ts](../../../tests/r3-notification-projection.test.ts) · 3 — notification projection retains tenant, recipient and causal event identity
- [r3-notification-stream.test.ts](../../../tests/r3-notification-stream.test.ts) · 2 — SSE delivers stable IDs from tenant-scoped pages and stops on cancel
- [rag.test.ts](../../../tests/rag.test.ts) · 5 — embedTexts embeds in parallel under a bounded number of in-flight calls
- [reacciones-sencillas.test.ts](../../../tests/reacciones-sencillas.test.ts) · 1 — cliente nuevo: una propuesta con su nombre, sin repetirse, sin crear trabajos y sin…
- [reality-reader.test.ts](../../../tests/reality-reader.test.ts) · 4 — scope and independent content decision, same human in two companies
- [recuerdo-en-frases.test.ts](../../../tests/recuerdo-en-frases.test.ts) · 3 — cada hecho se cuenta con su autor y su resultado, sin vender lo que no se hizo
- [regalo.test.ts](../../../tests/regalo.test.ts) · 1 — el hijo y el fundador entran por el mismo enlace y hablan con LAIA y Gonzo de verdad
- [registry.test.ts](../../../tests/registry.test.ts) · 3 — registry: dashboard pasa el schema
- [reingest.test.ts](../../../tests/reingest.test.ts) · 2 — reingest endpoint existe y responde a POST
- [reloj-puntual.test.ts](../../../tests/reloj-puntual.test.ts) · 3 — las 9 son las 9 de quien lo pide, en invierno y en verano
- [render.test.ts](../../../tests/render.test.ts) · 11 — los cambios de una escena: todos o ninguno, con topes
- [rescate-fast-turn-composition.test.ts](../../../tests/rescate-fast-turn-composition.test.ts) · 3 — Fast usa la referencia autorizada sin filas y despacha los mensajes del sobre
- [response-edit-patch.test.ts](../../../tests/response-edit-patch.test.ts) · 5 — selective patch preserves surrounding text
- [response-format.test.ts](../../../tests/response-format.test.ts) · 4 — inline formatting preserves the surrounding response
- [retry.test.ts](../../../tests/retry.test.ts) · 7 — retryWithBackoff reintenta y termina con éxito
- [search-engine.test.ts](../../../tests/search-engine.test.ts) · 12 — las tildes y la ñ son letras, no separadores
- [segundo-intento.test.ts](../../../tests/segundo-intento.test.ts) · 6 — si empieza a tiempo no se pide dos veces
- [sin-adivinar-empresa.test.ts](../../../tests/sin-adivinar-empresa.test.ts) · 3 — quien no tiene empresa no cae en el cajón común
- [slow-nota-mal-escrita.test.ts](../../../tests/slow-nota-mal-escrita.test.ts) · 3 — una respuesta cortada se vuelve a pedir y la nota no se pierde
- [slow-optional-dimensions.test.ts](../../../tests/slow-optional-dimensions.test.ts) · 4 — una estimación opcional mal escrita queda vacía y la nota se conserva
- [slow-turn-context.test.ts](../../../tests/slow-turn-context.test.ts) · 5 — Slow receives both sides of the conversation, JEV classifies the note and Fast gets it…
- [sop-contract.test.ts](../../../tests/sop-contract.test.ts) · 1 — SOP contract accepts a first-class sop task and rejects duplicate step ids
- [sop-triggers.test.ts](../../../tests/sop-triggers.test.ts) · 7 — every:Nm matches any second of the matching minute
- [sprints-archivados.test.ts](../../../tests/sprints-archivados.test.ts) · 1 — los sprints sin ejecución se archivan; las tareas escritas a mano y lo ya hecho se quedan
- [state-machine.test.ts](../../../tests/state-machine.test.ts) · 5 — stateMachineSchema rechaza estados inexistentes en transiciones
- [store-list-cursor.test.ts](../../../tests/store-list-cursor.test.ts) · 2 — list and listPaged do not skip tied timestamps or cross owner boundaries
- [stripe-webhook.test.ts](../../../tests/stripe-webhook.test.ts) · 2 — a signed Stripe event enters without a session, once; anything else is refused
- [task-board-field-mask.test.ts](../../../tests/task-board-field-mask.test.ts) · 2 — task page reuses its field mask for 50 rows and preserves redaction and cursor
- [task-plans.test.ts](../../../tests/task-plans.test.ts) · 7 — document tiene 5 pasos
- [tasks-reassign.test.ts](../../../tests/tasks-reassign.test.ts) · 2 — reassign cambia assignedTo y state.roleId
- [tenant-acme-isolation.test.ts](../../../tests/tenant-acme-isolation.test.ts) · 6 — caso 1: un claim a acme sin membership se corta con 403 y no crea la membership
- [tenant-cache.test.ts](../../../tests/tenant-cache.test.ts) · 3 — cache devuelve el mismo resultado en menos de TTL
- [tenant-http-e2e.test.ts](../../../tests/tenant-http-e2e.test.ts) · 7 — tenant A no ve tareas de tenant B
- [tenant-isolation-extended.test.ts](../../../tests/tenant-isolation-extended.test.ts) · 3 — … tenants con lectura cruzada imposible
- [tenant-isolation.test.ts](../../../tests/tenant-isolation.test.ts) · 4 — records de un tenant no son visibles desde otro
- [tenant-migration.test.ts](../../../tests/tenant-migration.test.ts) · 7 — cada kind tiene scope y la plataforma no se confunde con la empresa
- [tenant-permissions.test.ts](../../../tests/tenant-permissions.test.ts) · 8 — matriz: owner administra, admin aprueba, member no aprueba
- [tenant-principal.test.ts](../../../tests/tenant-principal.test.ts) · 11 — la membership resuelve el tenant y sintetiza el actor
- [tenant-suspension-worker.test.ts](../../../tests/tenant-suspension-worker.test.ts) · 1 — el worker no reclama tareas de una empresa suspendida y las reanuda al levantarla
- [tenant-worker-claim.test.ts](../../../tests/tenant-worker-claim.test.ts) · 3 — el worker reclama tambien la tarea de la segunda empresa del usuario
- [tools-reducer.test.ts](../../../tests/tools-reducer.test.ts) · 6 — RUN_STARTED resetea la lista
- [tope-de-gasto.test.ts](../../../tests/tope-de-gasto.test.ts) · 1 — cuenta más de mil llamadas en un día y deja fuera las de ayer
- [tope-del-dia.test.ts](../../../tests/tope-del-dia.test.ts) · 1 — el tope del día corta antes de gastar
- [trans-provider-readiness.test.mjs](../../../tests/trans-provider-readiness.test.mjs) · 12 — every contract name is registered or explicitly campaign-only
- [trans01-approval-binding.test.ts](../../../tests/trans01-approval-binding.test.ts) · 21 — una aprobacion completa autoriza exactamente ese contenido
- [trans01-approval-hash-race.test.ts](../../../tests/trans01-approval-hash-race.test.ts) · 4 — una edicion entre la lectura y el claim no aprueba la revision nueva
- [trans01-audit-atomicity.test.ts](../../../tests/trans01-audit-atomicity.test.ts) · 3 — an entry write failure rolls back its audit anchor
- [trans01-breaker-admission.test.ts](../../../tests/trans01-breaker-admission.test.ts) · 4 — half-open reserves one probe and rejects concurrent calls
- [trans01-causal-envelope.test.ts](../../../tests/trans01-causal-envelope.test.ts) · 13 — una raiz toma el actor del contexto autorizado
- [trans01-claim-cas.test.ts](../../../tests/trans01-claim-cas.test.ts) · 7 — dos workers concurrentes producen un solo efecto y un solo claim
- [trans01-claim-scope.test.ts](../../../tests/trans01-claim-scope.test.ts) · 6 — claims isolate owners, request actors and distinct task operations
- [trans01-dispatch-outbox.test.ts](../../../tests/trans01-dispatch-outbox.test.ts) · 9 — aprobar escribe auditoria, actividad e intencion en la misma transaccion
- [trans01-effect-boundary.test.ts](../../../tests/trans01-effect-boundary.test.ts) · 2 — una conexion rotada tras el claim no llega al proveedor
- [trans01-effect-receipt.test.ts](../../../tests/trans01-effect-receipt.test.ts) · 2 — governed ActionService retains provider acceptance evidence without inventing delivery
- [trans01-emit-commit.test.ts](../../../tests/trans01-emit-commit.test.ts) · 2 — emit dentro de una transaccion queda pendiente hasta el commit
- [trans01-event-page.test.ts](../../../tests/trans01-event-page.test.ts) · 4 — el cursor recupera todos los eventos aunque la primera ventana se agote
- [trans01-governed-runner.test.ts](../../../tests/trans01-governed-runner.test.ts) · 7 — gobernado sin actor resuelto niega antes de ejecutar
- [trans01-human-turn-envelope.test.ts](../../../tests/trans01-human-turn-envelope.test.ts) · 1 — human turn event requires an authenticated matching causal root envelope
- [trans01-kernel-route-scope.test.ts](../../../tests/trans01-kernel-route-scope.test.ts) · 4 — kernel route binds authenticated actor and selected tenant instead of resolving a…
- [trans01-llm-profiles.test.ts](../../../tests/trans01-llm-profiles.test.ts) · 5 — Slow selects DeepSeek on the old OpenRouter account and never takes JEV's key
- [trans01-meta-muse.test.ts](../../../tests/trans01-meta-muse.test.ts) · 1 — Meta Muse Contributor Fast uses its own direct endpoint and the real SDK's public…
- [trans01-openrouter-app-wiring.test.ts](../../../tests/trans01-openrouter-app-wiring.test.ts) · 1 — createApp mounts supplied JEV tenant policy into the existing Slow pipeline
- [trans01-outcome-semantics.test.ts](../../../tests/trans01-outcome-semantics.test.ts) · 7 — un error generico posterior al despacho queda como resultado desconocido
- [trans01-promotion-composition.test.ts](../../../tests/trans01-promotion-composition.test.ts) · 3 — promotion memory receipt and curated memory commit together and replay once
- [trans01-replay-concurrency.test.ts](../../../tests/trans01-replay-concurrency.test.ts) · 2 — una transaccion que empieza antes y commitea despues no se pierde
- [trans01-replay-durable.test.ts](../../../tests/trans01-replay-durable.test.ts) · 8 — una insercion tardia con emittedAt anterior al cursor se recupera
- [trans01-runtime-login-preflight.test.ts](../../../tests/trans01-runtime-login-preflight.test.ts) · 1 — normal Store bootstrap rejects a restricted runtime login without schema privileges
- [trans01-service-principal.test.ts](../../../tests/trans01-service-principal.test.ts) · 8 — declararse servicio sin scope autenticado se deniega
- [trans01-slow-generate-routing.test.ts](../../../tests/trans01-slow-generate-routing.test.ts) · 1 — Slow text generation uses the lane endpoint before an unrelated global model
- [trans01-sop-authz.test.ts](../../../tests/trans01-sop-authz.test.ts) · 7 — sin rol activo el comando no se ejecuta
- [trans01-telemetry-hooks.test.ts](../../../tests/trans01-telemetry-hooks.test.ts) · 4 — un commit de evento publica la etapa sin identidad ni payload
- [trans01-truth-integrity.test.ts](../../../tests/trans01-truth-integrity.test.ts) · 4 — future observation cannot amplify reliability above the same current-date scale
- [trans01-turn-identity.test.ts](../../../tests/trans01-turn-identity.test.ts) · 2 — … preserves thought identity across retries and conflicting content
- [trans02-attention-integrity.test.ts](../../../tests/trans02-attention-integrity.test.ts) · 3 — an attention view cannot replace source epistemic state, scores or references
- [trans02-attention.test.ts](../../../tests/trans02-attention.test.ts) · 1 — attention orders the same authorized records as prepared context for the same query
- [trans02-bound-context.test.ts](../../../tests/trans02-bound-context.test.ts) · 1 — internal context binding serves the selected snapshot and returns its durable receipt
- [trans02-candidate-routing.test.ts](../../../tests/trans02-candidate-routing.test.ts) · 1 — CopilotKit preserves …
- [trans02-chat-agent.test.ts](../../../tests/trans02-chat-agent.test.ts) · 4 — C06 opted-in AG-UI adapter delegates only to Cognition V2 with the scoped owner
- [trans02-fast-revocation.test.ts](../../../tests/trans02-fast-revocation.test.ts) · 1 — Fast drops provider output after revocation aborts the run and records no successful…
- [trans02-fast-text-only.test.ts](../../../tests/trans02-fast-text-only.test.ts) · 2 — the fast lane never forwards caller tools to the provider
- [trans02-human-journal.test.ts](../../../tests/trans02-human-journal.test.ts) · 10 — Fast admission captures a scoped human root before inference without operational authority
- [trans02-human-turn-contract.test.ts](../../../tests/trans02-human-turn-contract.test.ts) · 1 — human turn provenance is strict information without operational authority
- [trans02-ontology-registry-integrity.test.ts](../../../tests/trans02-ontology-registry-integrity.test.ts) · 2 — approved ontology cannot be substituted under another requested identity or version
- [trans02-openrouter-jev.test.ts](../../../tests/trans02-openrouter-jev.test.ts) · 7 — OpenRouter Decisions keeps the JEV contract, minimized source, canonical model and…
- [trans02-provider-chunks.test.ts](../../../tests/trans02-provider-chunks.test.ts) · 2 — compact provider chunks become minimal public text events without private metadata
- [trans02-serving-regressions.test.ts](../../../tests/trans02-serving-regressions.test.ts) · 6 — direct projection writes invalidate prepared context and larger budgets receive a…
- [trans02-slow-dependencies.test.ts](../../../tests/trans02-slow-dependencies.test.ts) · 3 — an invalid Slow output becomes terminal without saving an invalid reusable output
- [trans02-slow-observation.test.ts](../../../tests/trans02-slow-observation.test.ts) · 6 — C06 observation enqueues durable slow work with an exact authorized revision and…
- [trans03-google-binding.test.ts](../../../tests/trans03-google-binding.test.ts) · 3 — a fresh attributed token revalidates both authorizer and caller
- [trans03-meta-failures.test.ts](../../../tests/trans03-meta-failures.test.ts) · 6 — 408, 429 and 5xx stay outcome-unknown: never a silent success and never a definite…
- [trans03-provider-validation.test.ts](../../../tests/trans03-provider-validation.test.ts) · 3 — Places rejects malformed responses and invalid limits while deduplicating valid results
- [trans03-voice-binding.test.ts](../../../tests/trans03-voice-binding.test.ts) · 1 — voice serves its bound snapshot and returns the actual Fast receipt
- [trans03-workspace-cache.test.ts](../../../tests/trans03-workspace-cache.test.ts) · 1 — a failed Calendar cache deletion preserves the accepted provider response and never…
- [trans04-alert-concurrency.test.ts](../../../tests/trans04-alert-concurrency.test.ts) · 3 — overlapping evaluations send one notification
- [trans04-alert-sources.test.ts](../../../tests/trans04-alert-sources.test.ts) · 3 — alert snapshots read durable failures, unresolved DLQ and unknown actions
- [trans04-bundle-bounds.test.ts](../../../tests/trans04-bundle-bounds.test.ts) · 2 — unscannable deep and cyclic bundles fail closed
- [trans04-gate-evidence.test.ts](../../../tests/trans04-gate-evidence.test.ts) · 5 — full synthetic execution evidence validates; a test-only report cannot certify
- [trans04-kernel-sink.test.ts](../../../tests/trans04-kernel-sink.test.ts) · 1 — kernel metrics enqueue a bounded allowlisted observation and deregister
- [trans04-observability-contract.test.ts](../../../tests/trans04-observability-contract.test.ts) · 3 — HTTP metrics use the registered template and a bounded unmatched label
- [trans04-provider-secret-mapping.test.ts](../../../tests/trans04-provider-secret-mapping.test.ts) · 8 — named GitHub settings override only nonempty application bindings and keep the two…
- [trans04-provision-read-safety.test.ts](../../../tests/trans04-provision-read-safety.test.ts) · 2 — installation read distinguishes a missing record from a storage failure
- [trans04-registry-safety.test.ts](../../../tests/trans04-registry-safety.test.ts) · 4 — series identities cannot collide through label text and rendering escapes reserved…
- [trans04-secrets-preflight.test.ts](../../../tests/trans04-secrets-preflight.test.ts) · 6 — preflight rejects misspelled modes, groups, profiles and options
- [trans04-shared-metrics.test.ts](../../../tests/trans04-shared-metrics.test.ts) · 3 — external metrics aggregate counters and histogram buckets without private labels or…
- [trans04-tenant-backup.test.ts](../../../tests/trans04-tenant-backup.test.ts) · 3 — verified tenant restore replaces roots, including roots absent from the snapshot
- [trans05-longitudinal-mounted.test.ts](../../../tests/trans05-longitudinal-mounted.test.ts) · 2 — recorrido montado: evento, segmentos, persistencia idempotente, seleccion y contexto…
- [trans05-longitudinal-retention.test.ts](../../../tests/trans05-longitudinal-retention.test.ts) · 2 — retencion y borrado por tenant: acotado a la identidad, con criterio obligatorio
- [trans05-narrative-extraction.test.ts](../../../tests/trans05-narrative-extraction.test.ts) · 5 — authorized synthetic transcript produces only a draft with exact immutable source…
- [trans05-pure-longitudinal.test.ts](../../../tests/trans05-pure-longitudinal.test.ts) · 6 — catalog has twelve information skills and one bounded composite; correction precedes…
- [trans06-composition.test.ts](../../../tests/trans06-composition.test.ts) · 3 — authorized diamond and cycle are traversed once with explicit bounds
- [trans06-kernel-regressions.test.ts](../../../tests/trans06-kernel-regressions.test.ts) · 6 — attention overlap aggregates duplicate aliases and is invariant under permutations
- [trans06-primitives.test.ts](../../../tests/trans06-primitives.test.ts) · 5 — independent poles preserve high balance, zero balance and unknown
- [trans06-truth-cases.test.ts](../../../tests/trans06-truth-cases.test.ts) · 11 — two disagreeing sources keep the loser visible instead of resolving in silence
- [truth-resolver.test.ts](../../../tests/truth-resolver.test.ts) · 1 — resolver elige la fuente más fiable y detecta conflictos
- [user-presence.test.ts](../../../tests/user-presence.test.ts) · 6 — cuenta pedir trabajo; abrir la app, leer o tener una pestaña no
- [vault.test.ts](../../../tests/vault.test.ts) · 2 — vault encrypts with a fresh nonce and authenticates the entire envelope
- [vertical-slice-approval.test.ts](../../../tests/vertical-slice-approval.test.ts) · 4 — una doble aprobacion produce una sola llamada al proveedor
- [vertical-slice-bundle.test.ts](../../../tests/vertical-slice-bundle.test.ts) · 18 — el bundle de ejemplo del repo es válido
- [vertical-slice-calendar.test.ts](../../../tests/vertical-slice-calendar.test.ts) · 5 — la disponibilidad respeta ventana, duracion, zona y el cambio de hora
- [vertical-slice-dogfood.test.ts](../../../tests/vertical-slice-dogfood.test.ts) · 4 — una tarjeta solo se usa con la empresa, version, hash y permisos aprobados
- [vertical-slice-drive.test.ts](../../../tests/vertical-slice-drive.test.ts) · 4 — leer no indexa; seleccionar indexa el documento corto y sobrevive al reinicio
- [vertical-slice-follow-up.test.ts](../../../tests/vertical-slice-follow-up.test.ts) · 5 — el seguimiento durable deduplica, limita pasos y respeta la oposicion
- [vertical-slice-gmail.test.ts](../../../tests/vertical-slice-gmail.test.ts) · 4 — el chat prepara una respuesta atada al hilo, al mensaje origen y a la cuenta
- [vertical-slice-google-connection.test.ts](../../../tests/vertical-slice-google-connection.test.ts) · 5 — dos empresas registran conexiones distintas con tenant, cuenta, scopes y autorizante
- [vertical-slice-leads.test.ts](../../../tests/vertical-slice-leads.test.ts) · 6 — buscar devuelve candidatos y no escribe el pipeline
- [vertical-slice-marcos.test.ts](../../../tests/vertical-slice-marcos.test.ts) · 4 — un rol deshabilitado, desconocido o sin el trabajo no encola
- [vertical-slice-memory.test.ts](../../../tests/vertical-slice-memory.test.ts) · 6 — dos humanos de A recuperan el hecho sembrado y B no
- [vertical-slice-personas.test.ts](../../../tests/vertical-slice-personas.test.ts) · 6 — la plantilla trae Laia encendida y Marcos apagado, y ambas validan
- [vertical-slice-postgres.test.ts](../../../tests/vertical-slice-postgres.test.ts) · 5 — sin BUSINESS_DATABASE_URL, query_business no toca la base de la app
- [vertical-slice-provision.test.ts](../../../tests/vertical-slice-provision.test.ts) · 13 — plan no escribe nada y detecta la instalacion nueva
- [vertical-slice-worker.test.ts](../../../tests/vertical-slice-worker.test.ts) · 5 — un callback vacío no produce recibo de éxito
- [view-envelope.test.ts](../../../tests/view-envelope.test.ts) · 3 — view envelope accepts a valid runtime spec and defaults
- [view-resolver.test.ts](../../../tests/view-resolver.test.ts) · 5 — resolveView devuelve null si no hay intencion
- [views-route.test.ts](../../../tests/views-route.test.ts) · 7 — POST /api/views/resolve returns a workspace envelope
- [visible-polling.test.ts](../../../tests/visible-polling.test.ts) · 1 — visible polling waits while hidden, shares a pending read and aborts on stop
- [viva-actor-compiler.test.ts](../../../tests/viva-actor-compiler.test.ts) · 7 — actor import is deterministic and has no activation or authority
- [viva-actor-knowledge.test.ts](../../../tests/viva-actor-knowledge.test.ts) · 9 — professional metadata is untrusted, budgeted and never resolves a document or grants…
- [viva-adapter-boundary.test.ts](../../../tests/viva-adapter-boundary.test.ts) · 3 — computer receipt does not confirm failed or unknown command
- [viva-batch-telemetry-accounting.test.ts](../../../tests/viva-batch-telemetry-accounting.test.ts) · 7 — bounded queue counts rejected input and exports only allowed metadata
- [viva-c10-negative-slice.test.ts](../../../tests/viva-c10-negative-slice.test.ts) · 7 — negative slice: tenant, human membership and inactive account deny
- [viva-c10-positive-slice.test.ts](../../../tests/viva-c10-positive-slice.test.ts) · 2 — VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect)
- [viva-c10-reconciliation.test.ts](../../../tests/viva-c10-reconciliation.test.ts) · 4 — C10 reconciliation covers all named identities, declaration pairs, SOP designs, visual…
- [viva-capability-inventory.test.ts](../../../tests/viva-capability-inventory.test.ts) · 3 — FRACTAL inventory covers every source declaration exactly once by candidate or residual
- [viva-capability-result.test.ts](../../../tests/viva-capability-result.test.ts) · 3 — governed result replay returns the same durable receipt, never dispatches again
- [viva-composition-boundary.test.ts](../../../tests/viva-composition-boundary.test.ts) · 4 — published or required tenant bundles cannot select legacy dispatch profile
- [viva-domain-publication.test.ts](../../../tests/viva-domain-publication.test.ts) · 7 — compilation binds full contract content; tenant and duplicate registry fail closed
- [viva-event-integrity.test.ts](../../../tests/viva-event-integrity.test.ts) · 4 — closed envelope rejects malformed source or causal kind and legacy antecedent
- [viva-evidence-retention.test.ts](../../../tests/viva-evidence-retention.test.ts) · 4 — automatic TTL cannot delete primary event evidence; unrelated retention stays available
- [viva-fractal-catalog.test.ts](../../../tests/viva-fractal-catalog.test.ts) · 4 — FRACTAL catalog compiles twelve pinned drafts, preserves all identities and…
- [viva-graph-provenance.test.ts](../../../tests/viva-graph-provenance.test.ts) · 2 — dependency cycles and wrong endpoint kind cannot become available context
- [viva-observability-exporters.test.ts](../../../tests/viva-observability-exporters.test.ts) · 6 — OTLP groups observations, bounds cardinality and does not expose business identifiers
- [viva-observer-corpus-consent.test.ts](../../../tests/viva-observer-corpus-consent.test.ts) · 5 — consent is exact per turn, actor, company, purpose and policy revision
- [viva-observer-dossier.test.ts](../../../tests/viva-observer-dossier.test.ts) · 6 — event survives envelope expiry without claiming a verified prompt or browser delivery
- [viva-pattern-integrity.test.ts](../../../tests/viva-pattern-integrity.test.ts) · 3 — same-version contract change and domain revision change invalidate draft digest
- [viva-persona-reconciliation.test.ts](../../../tests/viva-persona-reconciliation.test.ts) · 4 — two independent registries discover disabled publication, activation and deletion…
- [viva-projection-cursor.test.ts](../../../tests/viva-projection-cursor.test.ts) · 4 — projection gap and corrupt cursor cannot skip durable events
- [viva-representation-inventory.test.ts](../../../tests/viva-representation-inventory.test.ts) · 3 — canonical inventory is pinned to three distinct revisions without inventing six…
- [viva-representation-ontology.test.ts](../../../tests/viva-representation-ontology.test.ts) · 5 — exact native bindings distinguish source, case, family and revision
- [viva-representation-publication.test.ts](../../../tests/viva-representation-publication.test.ts) · 8 — publication, immutable history and event are one exact replay; graph shares proof
- [viva-representation-selection.test.ts](../../../tests/viva-representation-selection.test.ts) · 6 — selection orders requested mode then semantic key; denial of preferred never falls back
- [viva-runtime-disposition.test.ts](../../../tests/viva-runtime-disposition.test.ts) · 3 — unknown effect stops without retries, dependent work or compensation
- [viva-sop-fence.test.ts](../../../tests/viva-sop-fence.test.ts) · 2 — SOP fence detects withdrawal and revision change before another step
- [viva-tenant-boundary.test.ts](../../../tests/viva-tenant-boundary.test.ts) · 4 — request scans remain scoped even after another tenant populated the process cache
- [viva-turn-evidence.test.ts](../../../tests/viva-turn-evidence.test.ts) · 5 — provider acceptance, missing evidence and timeout are never confirmed effects
- [viva02-batch-sink.test.ts](../../../tests/viva02-batch-sink.test.ts) · 5 — bounded export strips identifiers and accounts for overflow
- [viva02-telemetry-boundary.test.ts](../../../tests/viva02-telemetry-boundary.test.ts) · 2 — runtime extras never cross the telemetry sink boundary
- [viva04-admission.test.ts](../../../tests/viva04-admission.test.ts) · 1 — Observer accounts for successful, cancelled and revoked dispatches without storing content
- [viva04-diagnostic-session.test.ts](../../../tests/viva04-diagnostic-session.test.ts) · 6 — observer accepts server receipt without operational authority
- [viva09-pattern-route.test.ts](../../../tests/viva09-pattern-route.test.ts) · 1 — SOP compilation serves an inactive draft only within the owner's active tenant
- [voice-v2-media-lifecycle.test.ts](../../../tests/voice-v2-media-lifecycle.test.ts) · 7 — C05 lifecycle checks tenant authorization before opening media
- [voz-no-marca-dos-veces.test.ts](../../../tests/voz-no-marca-dos-veces.test.ts) · 1 — un corte no libera la llamada; un «no» claro sí
- [waiting-cards.test.ts](../../../tests/waiting-cards.test.ts) · 6 — las candidatas salen de registros reales, sin modelo, y dicen cuál las justifica
- [web-api-body.test.ts](../../../tests/web-api-body.test.ts) · 1 — ninguna llamada de la web manda el cuerpo ya convertido
- [web-comercial.test.ts](../../../tests/web-comercial.test.ts) · 5 — www entrega la portada, lo legal y sus fotos
- [whatsapp-adapter.test.ts](../../../tests/whatsapp-adapter.test.ts) · 4 — WhatsApp adapter accepts E.164 digits and sends the exact approved payload once
- [whatsapp-inbound.test.ts](../../../tests/whatsapp-inbound.test.ts) · 19 — Meta requires a real raw-body signature and fails closed without its secret
- [whatsapp-outbound.test.ts](../../../tests/whatsapp-outbound.test.ts) · 40 — operator provisioning encrypts credentials, restricts URLs and never returns a secret
- [whatsapp-pilot-provision.test.ts](../../../tests/whatsapp-pilot-provision.test.ts) · 1 — WhatsApp pilot requires canonical owner, plans without writes, installs review-only SOP
- [whatsapp-webhook.test.ts](../../../tests/whatsapp-webhook.test.ts) · 9 — sin WHATSAPP_APP_SECRET el webhook falla cerrado
- [worker-concurrency.test.ts](../../../tests/worker-concurrency.test.ts) · 2 — MAX_ACTIVE=10 con 100 tareas: no arranca más de 10 a la vez
- [worker-heartbeat-tenant.test.ts](../../../tests/worker-heartbeat-tenant.test.ts) · 1 — el latido se lee desde cualquier empresa y lo demás sigue separado
- [worker-metrics.test.ts](../../../tests/worker-metrics.test.ts) · 1 — ejecutar una tarea incrementa task_duration_seconds_count
- [worker-real.test.ts](../../../tests/worker-real.test.ts) · 2 — con latido reciente está vivo aunque corra en otro proceso; sin él o con uno viejo, no
- [workflows.test.ts](../../../tests/workflows.test.ts) · 5 — document job runs without a client, waits for review, and resumes from its receipt
- [workspace-default-views.test.ts](../../../tests/workspace-default-views.test.ts) · 1 — every workspace exposes at least one view
- [workspace-view-adapter.test.ts](../../../tests/workspace-view-adapter.test.ts) · 3 — adapter builds a table from query rows
- [workspaces-tenant.test.ts](../../../tests/workspaces-tenant.test.ts) · 5 — la vista usa el tenant del contexto, no el owner

## tests/actions

- [approval-integrity.test.ts](../../../tests/actions/approval-integrity.test.ts) · 5 — editing validates the new content and moves the reviewed revision with it
- [deferred-approval-evidence.test.ts](../../../tests/actions/deferred-approval-evidence.test.ts) · 1 — B01 R02/R03: deferred dispatch verifies the original approval before any effect
- [effect-authority-composition.test.ts](../../../tests/actions/effect-authority-composition.test.ts) · 1 — B01 R01: a durable membership cannot substitute for a verified approving user
- [proposal-idempotency.test.ts](../../../tests/actions/proposal-idempotency.test.ts) · 2 — …: proposal replay binds the original request, not the current edited revision
- [resend-workspace.test.ts](../../../tests/actions/resend-workspace.test.ts) · 5 — Resend executes once after review and records acceptance separately from delivery

## tests/actors

- [compiler.test.ts](../../../tests/actors/compiler.test.ts) · 3 — deterministic disabled candidate with unresolved references
- [fractal.test.ts](../../../tests/actors/fractal.test.ts) · 4 — actual editorial organization compiles to disabled plan
- [manifest.test.ts](../../../tests/actors/manifest.test.ts) · 5 — manifest is declarative and rejects authority fields
- [projections.test.ts](../../../tests/actors/projections.test.ts) · 3 — projection never asserts authority, presence or provider connection
- [ui-projection.test.ts](../../../tests/actors/ui-projection.test.ts) · 3 — homonyms are selected by persistent identity, not display name

## tests/arquitectura

- [ciclos.test.ts](../../../tests/arquitectura/ciclos.test.ts) · 1 — no hay dependencias en círculo al ejecutar
- [reglas.test.ts](../../../tests/arquitectura/reglas.test.ts) · 8 — regla 1: ningun fichero nuevo define herramientas ejecutables para un LLM
- [sello.test.ts](../../../tests/arquitectura/sello.test.ts) · 3 — vale el sello del mismo contenido y de nadie más

## tests/authz

- [pdp-conditional-table.test.ts](../../../tests/authz/pdp-conditional-table.test.ts) · 6 — a deny whose condition is false does not grant access
- [pep-order.test.ts](../../../tests/authz/pep-order.test.ts) · 4 — the PEP exposes the resolved principal to protected routes

## tests/campaign-2

- [f3-adapters-roundtrip.test.ts](../../../tests/campaign-2/f3-adapters-roundtrip.test.ts) · 5 — task adapter toAssignment no pierde id ni kind
- [f3-assignment-registry.test.ts](../../../tests/campaign-2/f3-assignment-registry.test.ts) · 1 — resuelve los 5 kinds
- [f3-assignment-routes-authz.test.ts](../../../tests/campaign-2/f3-assignment-routes-authz.test.ts) · 2 — acepta kind valido y llama al service
- [f3-assignment-service-approve.test.ts](../../../tests/campaign-2/f3-assignment-service-approve.test.ts) · 1 — deniega con PDP deny
- [f3-assignment-service-assign.test.ts](../../../tests/campaign-2/f3-assignment-service-assign.test.ts) · 2 — rechaza assignedBy distinto de ctx.actor.id
- [f3-flow-resolution.test.ts](../../../tests/campaign-2/f3-flow-resolution.test.ts) · 3 — flowRelationSchema acepta un actor del mismo tenant
- [f3-t13-no-escalation.test.ts](../../../tests/campaign-2/f3-t13-no-escalation.test.ts) · 2 — agente no puede asignar con assignedBy distinto de su actor.id
- [f4-cas-conflict.test.ts](../../../tests/campaign-2/f4-cas-conflict.test.ts) · 2 — conflictDiffSchema valida diff por campo
- [f4-conflict-version.test.ts](../../../tests/campaign-2/f4-conflict-version.test.ts) · 2 — acepta actorId y at opcionales
- [f4-reconcile.test.ts](../../../tests/campaign-2/f4-reconcile.test.ts) · 2 — acepta kind client-retry
- [f6-action-audit-actor-id.test.ts](../../../tests/campaign-2/f6-action-audit-actor-id.test.ts) · 1 — actorId se propaga en el payload
- [f6-audit-trail-denied.test.ts](../../../tests/campaign-2/f6-audit-trail-denied.test.ts) · 1 — registra denegacion de campo restricted
- [f6-retention-audit.test.ts](../../../tests/campaign-2/f6-retention-audit.test.ts) · 2 — audit-entries no se purga a 90 dias

## tests/campaign-3

- [e2e-01-conversacion.test.ts](../../../tests/campaign-3/e2e-01-conversacion.test.ts) · 1 — e2e-01: conversacion basica (SSE = persistido)
- [e2e-02-fallo-kernel.test.ts](../../../tests/campaign-3/e2e-02-fallo-kernel.test.ts) · 1 — E2E-02: orquestador sin deps devuelve blocked, no achieved
- [e2e-02..12-skip.test.ts](../../../tests/campaign-3/e2e-02..12-skip.test.ts)
- [e2e-03-tenant-isolation.test.ts](../../../tests/campaign-3/e2e-03-tenant-isolation.test.ts) · 1 — E2E-03: TenantScopedStore aisla por tenant
- [e2e-04-cuota.test.ts](../../../tests/campaign-3/e2e-04-cuota.test.ts) · 1 — e2e-04: cuota agotada no llama al proveedor
- [e2e-05-authz.test.ts](../../../tests/campaign-3/e2e-05-authz.test.ts) · 1 — E2E-05: governance deniega -  exec no se llama
- [e2e-06-all-skipped.test.ts](../../../tests/campaign-3/e2e-06-all-skipped.test.ts) · 1 — e2e-06: plan con todos skipped devuelve blocked

## tests/capacidades

- [ag11-installation-projection.test.ts](../../../tests/capacidades/ag11-installation-projection.test.ts) · 1 — AG11 C05: measured installation is descriptive until exact role, bundle and catalog…
- [ag11-parent-installation-projection.test.ts](../../../tests/capacidades/ag11-parent-installation-projection.test.ts) · 1 — AG11 C05/C14: createApp projects measured installation, not host pin or execution…
- [ag8-marketing-governed.test.ts](../../../tests/capacidades/ag8-marketing-governed.test.ts) · 1 — AG8 C8 governed runner receipt: …
- [ag9-redes-vertical.test.ts](../../../tests/capacidades/ag9-redes-vertical.test.ts) · 1 — AG9 offline SDK -  C8 -  kernel -  worker -  durable receipt
- [branding-package.test.ts](../../../tests/capacidades/branding-package.test.ts) · 3 — branding uses parent snapshot and rejects input identity overrides
- [branding-vertical.test.ts](../../../tests/capacidades/branding-vertical.test.ts) · 4 — vertical passes verified outputs to the native receipt boundary
- [capability-installations.test.ts](../../../tests/capacidades/capability-installations.test.ts) · 8 — startup selects only pinned installers and passes their runtime target and pin
- [chat-v2.test.ts](../../../tests/capacidades/chat-v2.test.ts) · 1 — chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas
- [circuitos.test.ts](../../../tests/capacidades/circuitos.test.ts) · 3 — acciones.aprobar-y-ejecutar: revisión exacta, aislamiento y resultado local persistido
- [clientes-package.test.ts](../../../tests/capacidades/clientes-package.test.ts) · 6 — clientes package contract and scoped case read
- [conexiones-parte3.test.ts](../../../tests/capacidades/conexiones-parte3.test.ts) · 3 — Webstudio real: paquete de vendor/ instalado y receta auditar-web-lead ejecuta su paso
- [cyber-package.test.ts](../../../tests/capacidades/cyber-package.test.ts) · 3 — C8 cyber retains closed input, tenant binding and delegation evidence
- [damask-package.test.ts](../../../tests/capacidades/damask-package.test.ts) · 14 — manifiesto de 9 capacidades: 6 leen y 3 escriben
- [dogfooding-final-packages.test.ts](../../../tests/capacidades/dogfooding-final-packages.test.ts) · 3 — resolved tarballs install the full C8 candidate set atomically through the common…
- [espacios.test.ts](../../../tests/capacidades/espacios.test.ts) · 5 — documentos.subir + documentos.listar: multipart real, metadatos acotados, bytes y…
- [formacion-package.test.ts](../../../tests/capacidades/formacion-package.test.ts) · 5 — manifiesto de 11 capacidades coherente con agntia-formacion
- [formacion-vertical.test.ts](../../../tests/capacidades/formacion-vertical.test.ts) · 2 — formacion: 11 capacidades instaladas por C8 y ejecutadas por el worker con recibo
- [gestoria-package.test.ts](../../../tests/capacidades/gestoria-package.test.ts) · 10 — manifiesto de 167 capacidades coherente con gestoria
- [gestoria-vertical.test.ts](../../../tests/capacidades/gestoria-vertical.test.ts) · 3 — gestoria: 167 capacidades instaladas por C8 y ejecutadas por el worker con recibo
- [google-read-authorization.test.ts](../../../tests/capacidades/google-read-authorization.test.ts) · 4 — Google read binding denies missing scope, foreign tenant, revoked consent and…
- [google-read-cancellation.test.ts](../../../tests/capacidades/google-read-cancellation.test.ts) · 2 — Google Drive HTTP cancellation propagates from the execution signal
- [google-read-package.test.ts](../../../tests/capacidades/google-read-package.test.ts) · 7 — C8 Drive connector rejects foreign identity, forged connection and revocation
- [google-read-pin-cli.test.ts](../../../tests/capacidades/google-read-pin-cli.test.ts) · 1 — native Drive pin generation does not read unrelated child artifacts
- [google-read-vertical.test.ts](../../../tests/capacidades/google-read-vertical.test.ts) · 5 — installed Drive read passes the existing governed operation circuit, with denial and…
- [hablar-y-hacer.test.ts](../../../tests/capacidades/hablar-y-hacer.test.ts) · 1 — Antonio hace el presupuesto que le pides, a su nombre y una sola vez; Carla dice quién…
- [iamotion-package.test.ts](../../../tests/capacidades/iamotion-package.test.ts) · 4 — C8 package stages exactly one pinned capability, without invoking compiler
- [iamotion-real.test.ts](../../../tests/capacidades/iamotion-real.test.ts) · 2 — installed IAMotion compiles real bounded motion timeline
- [marketing-package.test.ts](../../../tests/capacidades/marketing-package.test.ts) · 4 — marketing C8 stages only pinned reference-only capacity
- [package-loader.test.ts](../../../tests/capacidades/package-loader.test.ts) · 2 — C8 loads explicitly pinned contracts into the existing registry without granting…
- [proyectos.test.ts](../../../tests/capacidades/proyectos.test.ts) · 1 — proyectos.crear-y-listar: se crea en la empresa activa y se lista en su Cartera, nunca…
- [reacciones.test.ts](../../../tests/capacidades/reacciones.test.ts) · 1 — reacciones.evento-a-sop: el modo gobernado deniega la admisión sin principal
- [redes-package.test.ts](../../../tests/capacidades/redes-package.test.ts) · 2 — AG9 registers only local health through pinned package loader
- [registry-integrity.test.ts](../../../tests/capacidades/registry-integrity.test.ts) · 2 — C1: discovery cannot mutate registered contract or subsequent collision check
- [sales-package.test.ts](../../../tests/capacidades/sales-package.test.ts) · 3 — sales package stages only with matching pin and invokes bound SDK
- [sop-nuevos-pasos.test.ts](../../../tests/capacidades/sop-nuevos-pasos.test.ts) · 10 — calculate: suma en céntimos con moneda y datos vacíos
- [sops-agntia-iadev.test.ts](../../../tests/capacidades/sops-agntia-iadev.test.ts) · 2 — sop.ejecutar.agntia-iadev.plan-dia-challenge
- [sops-agntia-sevende.test.ts](../../../tests/capacidades/sops-agntia-sevende.test.ts) · 2 — sop.ejecutar.agntia-sevende.revisar-entrega-encargo
- [sops-agntia.test.ts](../../../tests/capacidades/sops-agntia.test.ts) · 2 — sop.ejecutar.agntia.revisar-pipeline
- [sops-cadena.test.ts](../../../tests/capacidades/sops-cadena.test.ts) · 2 — N4: la cadena principal se ejecuta con modelos simulados y cifras del motor
- [sops-calidad.test.ts](../../../tests/capacidades/sops-calidad.test.ts) · 3 — N3: las 12 recetas históricas cumplen la estructura de receta buena
- [sops-captar.test.ts](../../../tests/capacidades/sops-captar.test.ts) · 1 — N5: las 13 recetas de captar corren enteras con datos de ejemplo
- [sops-carga-plan.test.ts](../../../tests/capacidades/sops-carga-plan.test.ts) · 1 — N9: la carga en una empresa existente solo crea lo que falta y no pisa nada
- [sops-catalogo-mitad-1.test.ts](../../../tests/capacidades/sops-catalogo-mitad-1.test.ts) · 1 — N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado (1 de 2)
- [sops-catalogo-mitad-2.test.ts](../../../tests/capacidades/sops-catalogo-mitad-2.test.ts) · 1 — N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado (2 de 2)
- [sops-catalogo.test.ts](../../../tests/capacidades/sops-catalogo.test.ts) · 3 — N10: catálogo de 109 recetas con estructura, relevo, referencias y herramientas válidas
- [sops-dirigir.test.ts](../../../tests/capacidades/sops-dirigir.test.ts) · 1 — N8: cuidar y dirigir corre entero con datos de ejemplo
- [sops-entregar-dinero.test.ts](../../../tests/capacidades/sops-entregar-dinero.test.ts) · 1 — N7: entregar y dinero corren enteras con datos de ejemplo
- [sops-runtime.test.ts](../../../tests/capacidades/sops-runtime.test.ts) · 3 — sop.ejecutar.api + runtime: admisión idempotente, worker, evidencia y artefacto persistido
- [sops-vender-legal.test.ts](../../../tests/capacidades/sops-vender-legal.test.ts) · 1 — N6: vender y legal corren enteras con datos de ejemplo
- [sprint-de-punta-a-punta.test.ts](../../../tests/capacidades/sprint-de-punta-a-punta.test.ts) · 2 — un SOP antiguo de sprints se rechaza antes de preparar otros pasos
- [tareas.test.ts](../../../tests/capacidades/tareas.test.ts) · 1 — tareas.tablero: el dueño lee el tablero de su empresa, paginado y sin cache
- [vm-skill-package.test.ts](../../../tests/capacidades/vm-skill-package.test.ts) · 8 — el paquete es un C8 válido y las escrituras exigen aprobación
- [webstudio-package.test.ts](../../../tests/capacidades/webstudio-package.test.ts) · 3 — WebStudio C8 installation requires trusted evidence and does not grant tenant access
- [webstudio-vertical.test.ts](../../../tests/capacidades/webstudio-vertical.test.ts) · 2 — WebStudio company audit travels through the existing operation worker and persists…
- [whatsapp.test.ts](../../../tests/capacidades/whatsapp.test.ts) · 1 — whatsapp.borrador-aprobacion-envio + whatsapp.reconciliar: revisión, efecto único y…

## tests/circuito

- [baja-y-parada.test.ts](../../../tests/circuito/baja-y-parada.test.ts) · 3 — alta, trabajo, cambio de papel y baja: ni sesión, ni enlace, ni aprobación
- [doce-situaciones.test.ts](../../../tests/circuito/doce-situaciones.test.ts) · 12 — 1. dos empresas a la vez, con los mismos identificadores

## tests/code-run

- [deadline-busy.test.ts](../../../tests/code-run/deadline-busy.test.ts) · 2 — CODE_RUN_GOVERNED_V1: a run past its deadline is cancelled on the bridge and fails
- [decide.test.ts](../../../tests/code-run/decide.test.ts) · 2 — CODE_RUN_DECIDE_V1: a coder tool approval becomes a human question on the task and the…
- [delegate-list.test.ts](../../../tests/code-run/delegate-list.test.ts) · 2 — CODE_WORK_DELEGATE_V1: delegating from the chat resolves the tenant's coding SOP and…
- [fast.test.ts](../../../tests/code-run/fast.test.ts) · 1 — CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding…
- [launch.test.ts](../../../tests/code-run/launch.test.ts) · 4 — CODE_RUN_GOVERNED_V1: a governed SOP launches a coding run once, waits without holding…

## tests/conexion

- [companies-and-switch.test.ts](../../../tests/conexion/companies-and-switch.test.ts) · 3 — /me lists only the active companies of the user, by display name
- [conversation-storage.test.ts](../../../tests/conexion/conversation-storage.test.ts) · 3 — cada sesión guarda los hilos y mensajes en el espacio de su empresa
- [read-spaces-isolation.test.ts](../../../tests/conexion/read-spaces-isolation.test.ts) · 4 — projects belong to the company: created in A, listed in A (legacy and Cartera), never in B
- [team-space-isolation.test.ts](../../../tests/conexion/team-space-isolation.test.ts) · 5 — people: each company lists only its own members, for owner and for member

## tests/contratos

- [build-applier-gate.test.ts](../../../tests/contratos/build-applier-gate.test.ts) · 1 — review-only and cross-tenant artifacts cannot write
- [chat-navigation-snapshot.test.ts](../../../tests/contratos/chat-navigation-snapshot.test.ts) · 3 — keeps the sent exercise and revision after navigation and source mutation
- [company-definition.test.ts](../../../tests/contratos/company-definition.test.ts) · 4 — C9 resolves exact revisions within two independent companies
- [company-notebook.test.ts](../../../tests/contratos/company-notebook.test.ts) · 10 — 64 stable exercise guides
- [company-preview.test.ts](../../../tests/contratos/company-preview.test.ts) · 2 — C9 preview is reproducible and never executable
- [company-schema-scope.test.ts](../../../tests/contratos/company-schema-scope.test.ts) · 1 — company schema is shared by actors but isolated by tenant and physical scope
- [contratos-compartidos.test.ts](../../../tests/contratos/contratos-compartidos.test.ts) · 6 — C4: una propuesta de Slow valida apunta a una capacidad o a un SOP publicado
- [document-content-integrity.test.ts](../../../tests/contratos/document-content-integrity.test.ts) · 2 — document bytes require exact size and durable digest
- [transversal-prompt.test.ts](../../../tests/contratos/transversal-prompt.test.ts) · 4 — navigation rejects authority, free text and unrelated selection

## tests/core-02

- [records-rls.test.ts](../../../tests/core-02/records-rls.test.ts) · 1 — B01 CORE02: real PostgreSQL records isolation, restricted role
- [revocation-streams.test.ts](../../../tests/core-02/revocation-streams.test.ts) · 2 — T07: revoking the human mid-stream stops a chat without persona and leaves no…
- [signed-links.test.ts](../../../tests/core-02/signed-links.test.ts) · 3 — T04: a link issued in a secondary company downloads from that company
- [tenant-lifecycle.test.ts](../../../tests/core-02/tenant-lifecycle.test.ts) · 3 — T18: an id the other admin routes cannot address is rejected at creation
- [tenant-switch.test.ts](../../../tests/core-02/tenant-switch.test.ts) · 4 — T05: a member of two companies without a legacy primary pointer can switch

## tests/core-03

- [action-settlement.test.ts](../../../tests/core-03/action-settlement.test.ts) · 3 — R06: a late provider result does not overwrite a human resolution
- [admission-dedupe.test.ts](../../../tests/core-03/admission-dedupe.test.ts) · 1 — R08: same key + same request is idempotent; same key + different request is 409
- [maintenance-cursor.test.ts](../../../tests/core-03/maintenance-cursor.test.ts) · 2 — R21: a failed outcome publication is retried instead of skipped by the cursor
- [maintenance-scope-unit.test.ts](../../../tests/core-03/maintenance-scope-unit.test.ts) · 3 — physical discovery includes unseen tenants after restart, and scopes request scans
- [recovery-scope-unit.test.ts](../../../tests/core-03/recovery-scope-unit.test.ts) · 1 — R16: reconcile uses physical tenant, not primary membership
- [recovery-tenant-scope.test.ts](../../../tests/core-03/recovery-tenant-scope.test.ts) · 1 — B01 CORE03 R16: recover secondary company without touching same-ID primary dispatch
- [runtime-residual-unit.test.ts](../../../tests/core-03/runtime-residual-unit.test.ts) · 3 — CORE03 R12: failure before handler dispatch releases its active slot and fenced lease
- [worker-runtime.test.ts](../../../tests/core-03/worker-runtime.test.ts) · 5 — R05: WORKER_LEASE_MS sets the lease when no explicit option is given

## tests/core-04

- [bundle-published-mode.test.ts](../../../tests/core-04/bundle-published-mode.test.ts) · 1 — C06: PUT capability-bundle is refused before writing when the deployment is published
- [registry-collisions.test.ts](../../../tests/core-04/registry-collisions.test.ts) · 3 — C02: a different contract under an existing id is a collision; the same contract is…
- [sop-governed-path.test.ts](../../../tests/core-04/sop-governed-path.test.ts) · 2 — C14: every catalog entry's governed path matches what the SOP executor allows
- [sop-query-source.test.ts](../../../tests/core-04/sop-query-source.test.ts) · 2 — C16: an unknown source is rejected instead of silently querying postgres

## tests/core-05

- [answer-professional-task.test.ts](../../../tests/core-05/answer-professional-task.test.ts) · 1 — S19: the owner answers a professional task without stealing it from the executor role
- [sop-crud-lifecycle.test.ts](../../../tests/core-05/sop-crud-lifecycle.test.ts) · 4 — S11: POST does not overwrite an existing SOP
- [sop-llm-generate.test.ts](../../../tests/core-05/sop-llm-generate.test.ts) · 1 — llm_generate conserva todos los fragmentos de texto del SDK en orden
- [sop-outcome-honest.test.ts](../../../tests/core-05/sop-outcome-honest.test.ts) · 2 — S17/S35: a SOP whose steps were all skipped is a no-op, not a learned success
- [sop-run-envelope.test.ts](../../../tests/core-05/sop-run-envelope.test.ts) · 2 — S33: /run rejects invalid JSON and malformed envelopes instead of running with {}
- [sop-trigger-scheduler.test.ts](../../../tests/core-05/sop-trigger-scheduler.test.ts) · 1 — S28/S29: SOPs past the first 200 fire, each under its own tenant and owner
- [sop-trigger-validation.test.ts](../../../tests/core-05/sop-trigger-validation.test.ts) · 3 — S27: cron triggers are validated when saved

## tests/core-06

- [ag2-slow-worker.test.ts](../../../tests/core-06/ag2-slow-worker.test.ts) · 3 — observation error preserves existing work and withholds the failing tenant heartbeat
- [fabricated-evidence.test.ts](../../../tests/core-06/fabricated-evidence.test.ts) · 1 — Slow no conserva como reutilizable una salida con evidencia inventada
- [slow-admission.test.ts](../../../tests/core-06/slow-admission.test.ts) · 1 — Slow rechaza evidencia fuera de límites:
- [slow-completed-turn.test.ts](../../../tests/core-06/slow-completed-turn.test.ts) · 2 — A02: completed chat is durable Slow evidence, isolated and idempotent
- [slow-retries.test.ts](../../../tests/core-06/slow-retries.test.ts) · 1 — Slow distingue espera y salida inválida:

## tests/core-07

- [chat-sse.test.ts](../../../tests/core-07/chat-sse.test.ts) · 8 — SSE exige terminal y conserva UTF-8 fragmentado
- [fast-envelope.test.ts](../../../tests/core-07/fast-envelope.test.ts) · 1 — Fast rechaza historial estructurado antes de admitir o despachar

## tests/core-08

- [event-filters.test.ts](../../../tests/core-08/event-filters.test.ts) · 2 — replay aplica fuente y proyecto antes del límite
- [event-scope.test.ts](../../../tests/core-08/event-scope.test.ts) · 1 — recent y aggregate usan clave física del tenant, no owner legacy
- [event-stream.test.ts](../../../tests/core-08/event-stream.test.ts) · 1 — SSE filtra tenant y libera suscripción al cancelar lector

## tests/core-09

- [attention-longitudinal.test.ts](../../../tests/core-09/attention-longitudinal.test.ts) · 1 — attention retains authorized longitudinal references and fails closed on revocation
- [biopsia-33-skill-guidance.test.ts](../../../tests/core-09/biopsia-33-skill-guidance.test.ts) · 1 — B33 thirteen cognitive skills have distinct informational methods and frozen stopping…
- [context-selection-integrity.test.ts](../../../tests/core-09/context-selection-integrity.test.ts) · 2 — C03 duplicate candidates consume the context budget only once
- [failure-lesson.test.ts](../../../tests/core-09/failure-lesson.test.ts) · 1 — reported failure produces one private evidence-bound lesson, not a proven cause
- [feedback-attention.test.ts](../../../tests/core-09/feedback-attention.test.ts) · 1 — V2 feedback is owner-scoped and changes relevance only
- [five-memory-fast.test.ts](../../../tests/core-09/five-memory-fast.test.ts) · 1 — C03: five existing memory producers reach the exact Fast envelope, with revocation and…
- [five-memory.test.ts](../../../tests/core-09/five-memory.test.ts) · 1 — autobiography deduplicates episodes and rejects revoked source
- [legacy-memory.test.ts](../../../tests/core-09/legacy-memory.test.ts) · 2 — forgotten and invalid-expiry memories never enter recall
- [longitudinal-candidate.test.ts](../../../tests/core-09/longitudinal-candidate.test.ts) · 1 — longitudinal candidate is add-only, scoped and evidence bound
- [longitudinal-completed-provenance.test.ts](../../../tests/core-09/longitudinal-completed-provenance.test.ts) · 1 — C03/C15: mounted longitudinal evidence requires a current completed receipt even…
- [meta-receipt.test.ts](../../../tests/core-09/meta-receipt.test.ts) · 1 — terminal receipt meta rules reuse historic policy without claiming progress
- [professional-query.test.ts](../../../tests/core-09/professional-query.test.ts) · 1 — professional topics supplement retrieval without replacing user intent or expanding budget
- [receipt-memory.test.ts](../../../tests/core-09/receipt-memory.test.ts) · 1 — C3 durable receipts produce private reported memories once and respect revocation
- [reported-pattern.test.ts](../../../tests/core-09/reported-pattern.test.ts) · 1 — reported SOP patterns reuse ordered signatures without claiming verified success
- [representation-port.test.ts](../../../tests/core-09/representation-port.test.ts) · 1 — representation admission requires a trusted composition port and uses session identity

## tests/core-10

- [learning-replay.test.ts](../../../tests/core-10/learning-replay.test.ts) · 2 — replay of one observation cannot manufacture five successes
- [learning.test.ts](../../../tests/core-10/learning.test.ts) · 1 — unverified achievements do not become facts or SOP proposals
- [verifier.test.ts](../../../tests/core-10/verifier.test.ts) · 2 — invalid numeric inputs fail closed

## tests/core-11

- [prompt-authority.test.ts](../../../tests/core-11/prompt-authority.test.ts) · 2 — direct prompt lookup rejects revoked rows
- [rag-boundaries.test.ts](../../../tests/core-11/rag-boundaries.test.ts) · 3 — chunking rejects invalid overlap before processing even short text
- [rag-routes.test.ts](../../../tests/core-11/rag-routes.test.ts) · 2 — search rejects invalid limits without calling retrieval

## tests/core-12

- [bootstrap-preservation.test.ts](../../../tests/core-12/bootstrap-preservation.test.ts) · 1 — rebootstrap preserves live pipeline, registry metadata and governed instances
- [owner-preflight.test.ts](../../../tests/core-12/owner-preflight.test.ts) · 1 — owner preflight queries exact normalized email without a global list

## tests/core-13

- [persona-scope.test.ts](../../../tests/core-13/persona-scope.test.ts) · 2 — untagged tasks are not persona activity

## tests/examen

- [certeza.test.ts](../../../tests/examen/certeza.test.ts) · 1 — cada nota llega con lo segura que es, en claro
- [decisiones.test.ts](../../../tests/examen/decisiones.test.ts) · 1 — una decisión y un riesgo pasan a la memoria de la persona y salen en otro chat
- [documentos.test.ts](../../../tests/examen/documentos.test.ts) · 6 — cada trozo lleva el título de su apartado y las tablas repiten su cabecera
- [drive.test.ts](../../../tests/examen/drive.test.ts) · 1 — Drive: entra, cambia, se retira y no se mezcla entre personas
- [empresa.test.ts](../../../tests/examen/empresa.test.ts) · 5 — la ficha da el dato de hoy y de dónde viene, con lo que cuelga de ella
- [estado.test.ts](../../../tests/examen/estado.test.ts) · 2 — lo encendido a medias se dice al arrancar, sin enseñar claves
- [examen-1.test.ts](../../../tests/examen/examen-1.test.ts) · 1 — a cada pregunta le llega lo que necesita y nada de otra persona, primera parte
- [examen-2.test.ts](../../../tests/examen/examen-2.test.ts) · 1 — a cada pregunta le llega lo que necesita y nada de otra persona, segunda parte
- [examen-3.test.ts](../../../tests/examen/examen-3.test.ts) · 1 — a cada pregunta le llega lo que necesita y nada de otra persona, tercera parte
- [examen-4.test.ts](../../../tests/examen/examen-4.test.ts) · 1 — a cada pregunta le llega lo que necesita y nada de otra persona, cuarta parte
- [madura-limites.test.ts](../../../tests/examen/madura-limites.test.ts) · 5 — un agente no decide por la persona: primero pregunta y espera
- [madura-tarde.test.ts](../../../tests/examen/madura-tarde.test.ts) · 3 — si 1.480 se lee cuando ya se había anotado 1.650, no pasa por lo nuevo: hay una duda y…
- [madura.test.ts](../../../tests/examen/madura.test.ts) · 2 — de 1.480 a 1.650 en dos chats: se pregunta una vez y el sí deja una sola nota con su…
- [memoria.test.ts](../../../tests/examen/memoria.test.ts) · 9 — lo hablado se encuentra preguntando con otras palabras, sin tildes y en plural
- [notas.test.ts](../../../tests/examen/notas.test.ts) · 2 — lo que se corrige lo saben los agentes, y lo que se olvida no vuelve por ningún lado
- [pulgares.test.ts](../../../tests/examen/pulgares.test.ts) · 1 — lo que falló, dicho por la persona, llega a cualquier agente; cambiar de opinión…
- [resumen.test.ts](../../../tests/examen/resumen.test.ts) · 2 — sin nadie conectado Slow solo trabaja si hay cupo del día y algo que hacer
- [sin-paja.test.ts](../../../tests/examen/sin-paja.test.ts) · 1 — una nota vacía se archiva con su origen y no la lee nadie; una útil, aunque dudosa, sí

## tests/gate

- [gate-report.test.ts](../../../tests/gate/gate-report.test.ts) · 9 — el resumen cabe en 30 lineas y nombra cada step
- [idempotency-cli.test.ts](../../../tests/gate/idempotency-cli.test.ts) · 1 — el CLI indexa marcas únicas y falla por una huérfana sin justificar
- [idempotency-execution.test.ts](../../../tests/gate/idempotency-execution.test.ts) · 6 — ruta 1: la misma clave produce una sola propuesta y un solo registro
- [idempotency-marks.test.ts](../../../tests/gate/idempotency-marks.test.ts) · 12 — una marca con codigo detras no es huerfana

## tests/github

- [alarma.test.ts](../../../tests/github/alarma.test.ts) · 1 — la alarma despierta al agente, que guarda en su rama y en ninguna otra
- [chat.test.ts](../../../tests/github/chat.test.ts) · 1 — un profesional y LAIA usan el GitHub de quien habla; otra empresa no lo ve
- [github.test.ts](../../../tests/github/github.test.ts) · 4 — sin llave o sin terminar la autorización no hay herramientas
- [personal.test.ts](../../../tests/github/personal.test.ts) · 5 — la cuenta que ya está en Composio queda conectada sin autorizar otra vez
- [provider-tools.test.ts](../../../tests/github/provider-tools.test.ts) · 6 — usa la herramienta, recibe el resultado y contesta; suma el gasto

## tests/kernel

- [aprobacion-y-repaso.test.ts](../../../tests/kernel/aprobacion-y-repaso.test.ts) · 5 — lo aprobado se hace una vez aunque el repaso pase antes de empezar
- [bandeja-y-apartados.test.ts](../../../tests/kernel/bandeja-y-apartados.test.ts) · 7 — un aviso que nadie sabe de quién es se guarda en la bandeja, no se reparte y solo lo…
- [circuit.test.ts](../../../tests/kernel/circuit.test.ts) · 7 — circuito: un humano propone, la puerta acepta, el worker ejecuta con el runner y deja…
- [circuito.test.ts](../../../tests/kernel/circuito.test.ts) · 4 — pedir algo de una empresa con el ámbito de otra se para siempre
- [decision-con-empresa.test.ts](../../../tests/kernel/decision-con-empresa.test.ts) · 1 — la decisión del kernel lleva su empresa
- [estados-del-efecto.test.ts](../../../tests/kernel/estados-del-efecto.test.ts) · 4 — tabla completa: decisión, tarea y pruebas dan un único estado
- [evidence-atomicity.test.ts](../../../tests/kernel/evidence-atomicity.test.ts) · 5 — a failed audit append rolls back the turn it was recording
- [gate.test.ts](../../../tests/kernel/gate.test.ts) · 14 — politica: sin reglas deniega; deny gana a review y review a allow
- [inventario-avisos.test.ts](../../../tests/kernel/inventario-avisos.test.ts) · 2 — cada aviso del código está apuntado, con la forma en que sabe de qué empresa es
- [lifecycle-audit.test.ts](../../../tests/kernel/lifecycle-audit.test.ts) · 5 — healthy tenants keep the kernel healthy and write ready
- [procedimientos.test.ts](../../../tests/kernel/procedimientos.test.ts) · 5 — primero se enseña, luego se publica; la versión no se pisa y queda quién hizo cada cosa
- [procedure-runtime-fence.test.ts](../../../tests/kernel/procedure-runtime-fence.test.ts) · 5 — stops without checkpoint on
- [slow-llega-al-kernel.test.ts](../../../tests/kernel/slow-llega-al-kernel.test.ts) · 3 — solo va lo terminado y con borradores, una vez y de su empresa
- [slow.test.ts](../../../tests/kernel/slow.test.ts) · 2 — Slow: el servidor completa la autoridad y la clave es estable para el mismo job
- [snapshot-roundtrip.test.ts](../../../tests/kernel/snapshot-roundtrip.test.ts) · 3 — export covers every owner of the tenant and is verifiable

## tests/lecturas

- [chat.test.ts](../../../tests/lecturas/chat.test.ts) · 1 — los profesionales consultan lo de su empresa y se ve qué hacen
- [herramientas.test.ts](../../../tests/lecturas/herramientas.test.ts) · 4 — Google solo se ofrece conectado, y nadie lee con la cuenta de otro

## tests/llamadas

- [adelanto-equipo.test.ts](../../../tests/llamadas/adelanto-equipo.test.ts) · 1 — con LAIA y la conversación compartida: LAIA contesta adelantada; al cambiar de…
- [adelanto.test.ts](../../../tests/llamadas/adelanto.test.ts) · 4 — una llamada con la respuesta adelantada
- [asistente-servidor.test.ts](../../../tests/llamadas/asistente-servidor.test.ts) · 2 — Claude y Codex hablan con voces distintas y su resumen no lleva claves
- [asistente.test.ts](../../../tests/llamadas/asistente.test.ts) · 13 — solo se llama con «hey» delante y al principio
- [escucha.test.ts](../../../tests/llamadas/escucha.test.ts) · 5 — guarda el principio mientras conecta, enseña las palabras y cierra cada frase en orden
- [juego.test.ts](../../../tests/llamadas/juego.test.ts) · 5 — solo están Maya y Gonzo, cada uno con su voz de casa y su retrato
- [preparacion.test.ts](../../../tests/llamadas/preparacion.test.ts) · 1 — preparar una respuesta: pocas lecturas, el mismo contexto y los permisos al día
- [reparto.test.ts](../../../tests/llamadas/reparto.test.ts) · 2 — todos menos LAIA tienen voz de partida, y no se repite ninguna
- [servidor.test.ts](../../../tests/llamadas/servidor.test.ts) · 1 — cada profesional llama con su voz y su cara, y las llaves no salen
- [simli.test.ts](../../../tests/llamadas/simli.test.ts) · 3 — pasa de 24 a 16 kHz sin cambiar el tono, sin cortes entre trozos y sin colar lo que no…
- [tiempos.test.ts](../../../tests/llamadas/tiempos.test.ts) · 3 — los tramos suman el total, desde que se calla hasta que se oye
- [voces-modelo-y-turnos.test.ts](../../../tests/llamadas/voces-modelo-y-turnos.test.ts) · 8 — solo se usa la voz de pago si se elige; se pide en PCM y la llave no sale
- [voz-directa-contexto.test.ts](../../../tests/llamadas/voz-directa-contexto.test.ts) · 1 — los apuntes salen de la empresa y de la conversación de verdad
- [voz-directa.test.ts](../../../tests/llamadas/voz-directa.test.ts) · 11 — solo entra el fundador, la llave nunca sale y se apaga con VOZ_DIRECTA=0
- [voz-propia.test.ts](../../../tests/llamadas/voz-propia.test.ts) · 10 — solo hay voces propias: ni la lista ni quien no ha elegido usan ElevenLabs
- [voz.test.ts](../../../tests/llamadas/voz.test.ts) · 23 — cambia de uno a otro varias veces: cada uno con su voz y su cara

## tests/load

- [fifty-tenants.test.ts](../../../tests/load/fifty-tenants.test.ts) · 1 — … tenants concurrentes con aislamiento verificado

## tests/observacion

- [census.test.ts](../../../tests/observacion/census.test.ts) · 7 — censo: circuito, tarjetas, memoria, grafo y atencion de la empresa activa, y nada de otra
- [circuito.test.ts](../../../tests/observacion/circuito.test.ts) · 1 — circuito determinista: bus, cadena, slow, JEV, thoughts y grafo
- [evolucion.test.ts](../../../tests/observacion/evolucion.test.ts) · 3 — efectos: recibos por capacidad con la clasificacion del runtime y lista para reconciliar
- [fast-timing.test.ts](../../../tests/observacion/fast-timing.test.ts) · 1 — tiempo de turno de Fast: histograma por empresa, persona y etapa; ignora valores no…
- [informes-diarios.test.ts](../../../tests/observacion/informes-diarios.test.ts) · 4 — observatorio: sin auditoría no se certifican cero vulnerabilidades
- [observatorio.test.ts](../../../tests/observacion/observatorio.test.ts) · 2 — observatorio: biopsia, arquitectura, api, configuracion, superficies y resumen
- [overview.test.ts](../../../tests/observacion/overview.test.ts) · 5 — overview: sin actividad, estado no-data, 30 espacios y markdown
- [profundidad.test.ts](../../../tests/observacion/profundidad.test.ts) · 3 — cuaderno: avance por area, versiones y metodos confirmados o retirados, sin texto
- [provider-usage.test.ts](../../../tests/observacion/provider-usage.test.ts) · 1 — consumo del proveedor: no bloquea dentro de una transaccion y se registra tras el commit
- [taller.test.ts](../../../tests/observacion/taller.test.ts) · 3 — inspector de SOPs: pasos, efectos, ensayo, ejecuciones y decisiones del kernel

## tests/roadmap

- [b04-identity-separation.test.ts](../../../tests/roadmap/b04-identity-separation.test.ts) · 2 — B-04: HumanActor != AgentActor
- [b07-meta-hint.test.ts](../../../tests/roadmap/b07-meta-hint.test.ts) · 2 — B-07: Meta produce hint slow_failed_urgent
- [b19-compensation.test.ts](../../../tests/roadmap/b19-compensation.test.ts) · 1 — B-19: fallo parcial dispara compensacion en orden inverso
- [b20-sop-triggers.test.ts](../../../tests/roadmap/b20-sop-triggers.test.ts) · 4 — B-20: parseCron every:Nm
- [b21-worker-recovery.test.ts](../../../tests/roadmap/b21-worker-recovery.test.ts) · 1 — B-21: worker ejecuta tarea queued
- [b22-delegation.test.ts](../../../tests/roadmap/b22-delegation.test.ts) · 2 — B-22: taskActorId = assignedTo, no owner
- [b24-kanban.test.ts](../../../tests/roadmap/b24-kanban.test.ts) · 1 — B-24: AgentTask tiene los campos que el Kanban necesita
- [b27-attention-context.test.ts](../../../tests/roadmap/b27-attention-context.test.ts) · 1 — B-27: scoreItem combina semantic, recency, authority, roleMatch
- [b30-computer-governance.test.ts](../../../tests/roadmap/b30-computer-governance.test.ts)
- [kernel-port-contract.test.ts](../../../tests/roadmap/kernel-port-contract.test.ts) · 1 — B-31: Kernel implementa KernelPort

## tests/transversal

- [chat-surface-regression.test.ts](../../../tests/transversal/chat-surface-regression.test.ts) · 6 — full chat excludes alternate floating presentation
- [contract.test.ts](../../../tests/transversal/contract.test.ts) · 6 — una propuesta de transferencia nunca lleva autoridad
- [conversacion-real-agente.test.ts](../../../tests/transversal/conversacion-real-agente.test.ts)
- [conversacion-real-encargo.test.ts](../../../tests/transversal/conversacion-real-encargo.test.ts)
- [conversacion-real-herramientas.test.ts](../../../tests/transversal/conversacion-real-herramientas.test.ts)
- [conversacion-real-postgres.test.ts](../../../tests/transversal/conversacion-real-postgres.test.ts)
- [conversacion-real.test.ts](../../../tests/transversal/conversacion-real.test.ts)
- [gonzo.test.ts](../../../tests/transversal/gonzo.test.ts) · 2 — lo publicado como Lucas se llama Gonzo y responde a los dos nombres
- [rls.test.ts](../../../tests/transversal/rls.test.ts) · 2 — Postgres: otra empresa no lee, no escribe y no borra en ninguna tabla transversal

## tests/transversal/ag01

- [directory.test.ts](../../../tests/transversal/ag01/directory.test.ts) · 8 — resolves name, alias, role and accents

## tests/transversal/ag02

- [intent.test.ts](../../../tests/transversal/ag02/intent.test.ts) · 7 — lexicon: …: …
- [jev.test.ts](../../../tests/transversal/ag02/jev.test.ts) · 7 — normal y explícito no consultan JEV

## tests/transversal/ag03

- [authority.test.ts](../../../tests/transversal/ag03/authority.test.ts) · 6 — profile digest uses the runtime canonical primitive

## tests/transversal/ag04

- [thread.test.ts](../../../tests/transversal/ag04/thread.test.ts) · 13 — default state

## tests/transversal/ag05

- [bridge.test.ts](../../../tests/transversal/ag05/bridge.test.ts) · 7 — LAIA → Ana → Marcos → LAIA conserva contexto
- [journal-source.test.ts](../../../tests/transversal/ag05/journal-source.test.ts) · 3 — adaptador: parámetros de aislamiento y exclusión de revocados e incompletos (dobles)
- [verify-transfer.test.ts](../../../tests/transversal/ag05/verify-transfer.test.ts) · 3 — recibo durable vigente y duplicado legítimo

## tests/transversal/ag06

- [presenter.test.ts](../../../tests/transversal/ag06/presenter.test.ts) · 13 — resolving solo con JEV

## tests/transversal/ag07

- [interlocutor.test.ts](../../../tests/transversal/ag07/interlocutor.test.ts) · 21 — valid CUSTOM

## tests/transversal/ag08

- [errands.test.ts](../../../tests/transversal/ag08/errands.test.ts) · 13 — un encargo a Ana nace registrado, no hecho, y conserva quién lo pidió

## tests/transversal/ag09

- [delivery-store.test.ts](../../../tests/transversal/ag09/delivery-store.test.ts) · 2 — durable inbox: restart, deduplication, scope, order and explicit read
- [delivery.test.ts](../../../tests/transversal/ag09/delivery.test.ts) · 3 — uncertain remains uncertain in Fast data

## tests/transversal/ag10

- [human-channel.test.ts](../../../tests/transversal/ag10/human-channel.test.ts) · 10 — offline member accepts messages

## tests/transversal/ag11

- [orchestrator.test.ts](../../../tests/transversal/ag11/orchestrator.test.ts) · 22 — exports an orchestrator conforming to the frozen port

## tests/transversal/ag12

- [acceptance.test.ts](../../../tests/transversal/ag12/acceptance.test.ts) · 6 — E01 reference: manual and natural identity, disabled target and revoked actor
- [censo.test.ts](../../../tests/transversal/ag12/censo.test.ts) · 6 — baseline: manual persona selection is consumed by Cognition
- [negative.test.ts](../../../tests/transversal/ag12/negative.test.ts) · 4 — reference: duplicate receipt and stale revision cannot apply twice
- [scenarios.test.ts](../../../tests/transversal/ag12/scenarios.test.ts) · 1 — AG12: event name remains frozen

## tests/transversal/briefing

- [round-plan.test.ts](../../../tests/transversal/briefing/round-plan.test.ts) · 6 — preserves the proposed order without mutating input

## tests/workspaces

- [governed-command.test.ts](../../../tests/workspaces/governed-command.test.ts) · 4 — with the shipped empty map every command is rejected and audited, nothing runs
