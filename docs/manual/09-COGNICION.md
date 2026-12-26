# Arquitectura cognitiva

La cognición organiza información, construye contexto y propone interpretaciones o acciones. No ejecuta efectos por autoridad propia.

| Mecanismo | Responsabilidad |
|---|---|
| Fast | Interacción y comunicación de conocimiento disponible |
| Slow | Inferencia deliberada, contextualización y propuestas |
| Atención | Selección de información pertinente y presupuesto |
| Memorias | Conservación y recuperación de experiencias y conocimiento |
| RAG | Recuperación de fuentes con procedencia y vigencia |
| Grafo | Relaciones y causalidad del conocimiento |
| Meta, aprendizaje y Observer | Evaluación, reflexión y observación funcional |
| JEV | Evaluación/clasificación semántica dentro de sus límites |

En `apps/server/src/engine/cognition/v2` existen módulos para estos ámbitos, incluyendo `runtime.ts`, `slow.ts`, `attention.ts`, `memory.ts`, `rag.ts`, `graph.ts`, `longitudinal/` y `professional-prompt.ts`. La composición y las políticas determinan qué está habilitado.

## Componentes y fronteras de implementación

El [runtime cognitivo V2](../../apps/server/src/engine/cognition/v2/runtime.ts) compone un sumidero durable de eventos, proyecciones, servicio de contexto, ledger de entrega, inferencia Fast, cola Slow, memorias y atención. RAG preparado y memoria longitudinal tienen condiciones de montaje propias. No debe inferirse su activación universal de la mera presencia de una clase.

| Componente | Comportamiento del código |
|---|---|
| [SlowCognitionQueue](../../apps/server/src/engine/cognition/v2/slow.ts) | Jobs durables; inferencia fuera de las transacciones de proyección; identidad y evidencia tipadas; comprobación del origen cuando se declara; propuestas operativas como borradores. |
| [GlobalAttentionWorkspace](../../apps/server/src/engine/cognition/v2/attention.ts) | Selección sobre snapshot autorizado, referencias revisadas y presupuesto. Global significa competencia dentro del ámbito del actor autorizado, no entre tenants. |
| [FiveMemories](../../apps/server/src/engine/cognition/v2/memory.ts) | Memorias sobre proyecciones versionadas y eventos; evidencia, revocación y conflicto de contenido comprobados. Los informes del runtime no equivalen a efectos externos verificados ni a SOPs ejecutables. |
| [PreparedRagContext](../../apps/server/src/engine/cognition/v2/rag.ts) | Recuperación preparada fuera de Fast, por consulta o por documento completo, referencias vinculadas a la versión de la fuente y comprobación de vigencia. |
| [KnowledgePreparation](../../apps/server/src/engine/cognition/v2/knowledge.ts) | Paso del worker que publica los documentos vigentes como memorias atribuidas y deja resuelta la ficha de cada profesional. Sin él, Fast no ve documentos ni fichas nuevas. |
| [CognitiveGraphQuery](../../apps/server/src/engine/cognition/v2/graph.ts) | Proyección de lectura acotada; verifica procedencia de relaciones derivadas y ámbito de las referencias. No dispara operaciones empresariales. |
| [Selector longitudinal](../../apps/server/src/engine/cognition/v2/longitudinal/selector.ts) | Catálogo de skills versionadas, señales, coste y condiciones de parada; selección bajo presupuesto. |

La evidencia cognitiva y su interpretación no son intercambiables: una puntuación de confianza no cambia por sí sola la categoría epistemológica. La selección de contexto, la elaboración de una hipótesis y la admisión de una operación son decisiones distintas. El catálogo de habilidades define contratos informativos; su presencia no demuestra eficacia cognitiva general ni ejecución autónoma.

**Preparar una respuesta.** El turno comprueba cada hecho (identidad, publicación, turnos anteriores, revocaciones) una sola vez mientras se prepara, con `singlePass` de [ContextServingFacade](../../apps/server/src/engine/cognition/v2/context.ts). Ese recuerdo termina antes de llamar al modelo: el envío, la primera palabra y el recibo vuelven a leerlo todo.

## Conversación transversal

Con `TRANSVERSAL_V3` activa en una empresa, la persona pide con sus palabras hablar con otro («pásame con Marcos», «vuelve», «dile a Ana que…», «avisa a Lorena de que…») y el [runtime](../../apps/server/src/engine/transversal/compose.ts) cambia de interlocutor antes de componer el prompt de Fast.

- **Quién decide.** Un léxico determinista reconoce la petición; el directorio la resuelve entre los profesionales publicados y activados para esa persona y los miembros activos de la empresa. La autoridad comprueba el acceso vivo a la empresa y el perfil; el cambio se aplica con revisión y recibo en el estado durable del hilo. Ningún modelo participa. Las herramientas de Fast no dan autoridad para cambiar de interlocutor.
- **Nada se apaga.** Cuando atiende LAIA responde el [chat existente](../../apps/server/src/engine/conversation.ts) completo: herramientas, roles, RAG, turno de kernel y cuotas. Cognition V2 registra ese turno y le añade su perfil, las tarjetas, los hechos y lo hablado con otros. Los demás profesionales hablan por Fast, igual que al elegirlos en el selector, con las [consultas compartidas](12-INTEGRACIONES.md#consultas-en-el-chat).
- **Qué recibe el nuevo interlocutor.** Su propio perfil, su publicación profesional, sus memorias y tarjetas, su historial con recibo y un puente: hasta 16 fragmentos de lo hablado con otros en ese hilo, marcados como datos. El filtro de historial por persona no se relaja.
- **Hechos, no promesas.** El servidor entrega a Fast la lista de lo ocurrido en el turno (encargo registrado, mensaje enviado, petición denegada). Un destino ambiguo se pregunta con una respuesta fija del sistema.
- **Encargos.** Se guardan en el turno y avanzan en el worker de Slow existente, con el perfil del profesional y la conversación como evidencia. El resultado es un texto redactado: no equivale a una acción ejecutada, y las operaciones que proponga siguen el camino normal de revisión.
- **Personas.** El mensaje queda guardado aunque la destinataria no esté; solo ella puede marcarlo como leído.

Un interlocutor revocado o apagado deja de hablar en el turno siguiente y la persona vuelve con LAIA. El clasificador externo (JEV) no está conectado a esta función.

## Fotos en el chat

`chat-images.ts` (`CHAT_FOTOS_V1`) entrega al modelo la foto que adjunta quien habla, tanto en el chat de LAIA como en el de los profesionales. El mensaje guardado sigue siendo texto con la marca `[Adjunto: nombre, id: …]`; la foto se lee en cada turno con los permisos de esa persona y su empresa, y no entra en el historial, la memoria ni los recibos.

- **Qué se entrega:** JPG, PNG, WebP o GIF de hasta 3,7 MB, según su contenido real. Vale la del mensaje o, si no trae, la última de los dos mensajes anteriores; en una llamada, solo la del momento. La web reduce antes las fotos grandes y pasa HEIC a JPG si el dispositivo sabe abrirlo.
- **Si el modelo no la admite:** se prueban los demás modelos del agente y, si ninguno puede, el primero contesta sin la foto y avisado de que no la ha visto. El modelo de casa (Ollama) solo recibe texto. Un proveedor que descarte la foto sin dar error no se detecta.
- **Límites:** no cubre vídeo, documentos escaneados ni las tareas de fondo. Al pasar a otro profesional hay que volver a adjuntarla. La foto se envía al proveedor del modelo elegido y su texto se trata como dato, no como orden.

## Conocimiento preparado: documentos y ficha profesional

La conversación no abre archivos ni recorre fuentes. El worker lo hace antes, en pasos acotados y repetibles, y necesita `COGNITION_V2_EMBEDDED_WORKER=true` o un worker propio.

- **Documentos.** Cada fragmento de una fuente vigente se publica en el diario como memoria de tipo `reported_fact`, con su documento y versión como evidencia. El proyector, el grafo y Atención lo tratan como a cualquier otra. Al cambiar o retirar la fuente, la lectura lo deniega en el momento y el worker lo revoca después.
- **Selección.** Los documentos compiten entre sí por las palabras de la pregunta y por su significado, y ocupan como mucho la mitad del contexto. No desplazan tarjetas, recibos ni memorias.
- **Una sola búsqueda.** [`rag.ts`](../../apps/server/src/engine/rag.ts) busca en la columna `records.embedding` (índice HNSW) y por palabras y raíces, y junta las dos notas con `hybridScore`: 0,7 el significado y 0,3 las palabras. Cognition V2 usa la misma regla; el buscador solo le da una pista para ordenar y lo servido sale de sus propias memorias, con su permiso. La pista tiene 700 ms; si no llega, se busca por palabras.
- **Reparación.** El worker completa por tandas lo que quedó a medias: vectores que faltan en la columna, trozos sin vector y trozos hechos con otro modelo o medida. Dos vectores de modelos distintos no se comparan.
- **Trozos.** Cada trozo lleva el título de su apartado, y los de una tabla repiten su cabecera. El mismo párrafo en dos documentos gasta un sitio.
- **Drive y editor.** Lo guardado por cada persona pasa a la memoria de sus agentes, se actualiza al cambiar y deja de servirse al ir a la papelera. Lo que otra persona comparte no se indexa.
- **Preguntas que siguen el hilo.** «¿Y cuánto cuesta?» se busca junto con el mensaje anterior (`askedWith`).
- **De dónde sale.** `GET /api/cognition-v2/sources` dice en qué documentos y notas se apoya cada respuesta: solo los que estaban en su contexto y ella repite. El chat lo enseña plegado.
- **Ficha.** Una fila por profesional con historia validada, agenda del día, procedimientos y trabajo registrado. Reúne su identidad operativa y la publicada sin unir sus autorizaciones. La historia es identidad narrativa: no prueba hechos empresariales. Solo ocupa el espacio que sobra en Fast; no se corta un turno porque cambie.
- **Mi Empresa.** El worker resume las páginas del cuaderno en una fila (`company-briefs`) y cada agente lee de ella lo que toca. Solo la recibe quien es propietario; se comprueba en cada lectura. Una pregunta sin contestar viaja como pendiente, nunca como dato.
- **Cartera.** La ficha lleva cuántos proyectos y oportunidades hay registrados; los nombres solo entran si se pregunta por ellos. Una oportunidad guardada no es un cliente ni una conversación.
- **Contexto justo.** Por defecto la ficha lleva lo mínimo: una frase de la empresa, la jornada de hoy resumida y los nombres de los procedimientos. El detalle (hasta dos temas de Mi Empresa, el capítulo entero, el recorrido, los compañeros) solo entra si la pregunta lo toca.
- **Historia por jornadas.** El fundador puede cargar con `pnpm historias:cargar` lo que cada profesional quiere conseguir cada día. La ficha trae la jornada que toca (días seguidos desde la fecha elegida, fines de semana incluidos) y, si se pregunta, el recorrido, lo que buscan hoy sus compañeros u otra jornada. Es deseo, no recuerdo: no entra en memoria ni en el grafo, no prueba hechos y no concede permisos. Los textos viven en la base de datos, nunca en este repositorio.
- **Plan en grafo.** `pnpm grafo:cargar` lee las fichas de sprints y guarda, por profesional, qué necesita cada sprint, qué sprint anterior lo produce, a quién se entrega, qué procedimientos cita y qué falta. La ficha lo trae cuando se pregunta por el trabajo, un día o una revisión. Es plan, no hecho: no ejecuta, no concede permisos y los cambios que proponga el profesional los decide el fundador. Las citas las pone aparte `pnpm sprints:cargar`.
- **Agenda propia.** Quien dirige la empresa es `yo` en `agenda-items`: no es un profesional y nada ejecuta sus tareas. Es el único que admite tareas sin día (`date: ""`), que se ven en su tablero por prioridad y no cuentan como previstas. `clientes/<empresa>/fundador.json` trae sus ideas preparadas; solo se ofrecen al propietario y se guardan cuando las pide. Las que se añadan después llevan un `batch` mayor: así se ofrecen aunque el tablero ya tenga las anteriores, sin devolver las que borró. La descripción de un sprint se lee del plan guardado (`about`) y no se copia en la agenda.
- **Cambios del plan desde el chat.** Cada profesional puede leer su plan y proponer cambios (LAIA, los de cualquiera). La propuesta (`sprint-proposals`) no toca nada: la persona la ve en una tarjeta con las piezas de la agenda y solo su botón Guardar actualiza, a la vez, plan y agenda; se puede deshacer. Si el plan ya no es el que se propuso cambiar, no se guarda. Volver a ejecutar `pnpm grafo:cargar` o `pnpm sprints:cargar` respeta los planes con cambios guardados. Rutas: `GET /api/profesionales/propuestas?conversacion=` y `POST /api/profesionales/propuestas/:id/{guardar,descartar,deshacer}`.
- **Vistas en el chat.** El profesional elige una vista de un [catálogo cerrado](../../apps/server/src/engine/views/catalog.ts) (`clientes`, `cliente`, `trabajos`, `agenda`, `dia_en_cifras`) y sus filtros con `show_view`; nunca escribe las cifras. Se guarda la petición (`chat-views`), no los datos: al abrir la conversación se vuelven a leer con los permisos de ese momento. Una por respuesta. Una vista vacía no se enseña: se le devuelve la frase para decirlo.
- **Lo que se enseña mientras piensa.** El mismo worker deja en `waiting-cards` [candidatas](../../apps/server/src/engine/views/waiting-cards.ts) sacadas por código de la agenda, el plan, los trabajos y los clientes, cada una con el registro que la justifica y su versión. Se rehacen cuando cambia algo o cada cuarto de hora, sin modelo. Slow puede ordenarlas dentro del trabajo que ya hace tras cada turno: recibe identificadores y solo se le aceptan identificadores de esa lista. Durante la espera no se llama a ningún modelo: a los 1,5 segundos la app enseña una, si el servidor confirma en ese momento que sigue siendo exacta.
- **Presenter en vivo.** Slow sigue la conversación con [LivePresenter](../../apps/server/src/engine/cognition/v2/live-presenter.ts) mientras la persona habla, dicta o escribe (`POST /api/calls/hearing`) y, en las llamadas, también al terminar cada respuesta. Escribe lo urgente primero: cuando la persona termina, se entregan las líneas ya completas aunque falte el resto. Entra en Fast como «Entrega del Presenter», dato sin verificar, y Fast nunca lo espera. Solo llega al mismo interlocutor y si los turnos y el contexto de los que sale siguen vigentes. El borrador va al modelo de Slow, pero no se guarda: no pasa a notas ni recuerdos. Cupo propio: 600 al día por empresa.
- **Respuesta adelantada.** Solo en llamadas ([anticipation.ts](../../apps/server/src/engine/cognition/v2/anticipation.ts), `POST /api/calls/ahead`). Al descolgar y al empezar cada frase se lee lo que hará falta; en la primera pausa corta, Fast empieza a contestar con lo entendido hasta ahí, y el navegador pide la voz de la primera frase sin que suene. Anticipar no es autorizar: va sin herramientas, vive en memoria y no crea turno, recibo ni recuerdo (sí una fotografía de contexto y el registro de consumo). El turno de verdad se admite y comprueba como siempre, y solo usa lo adelantado si coinciden palabras, profesional, perfil, conversación y pantalla, y si sus fuentes siguen permitidas. Si hay que consultar o hacer algo, el modelo escribe solo una marca y contesta el camino de siempre. Si la persona sigue hablando, se para el modelo y se tira. La misma marca dice si la idea estaba terminada, y ajusta el silencio que se espera. Cupo aparte: 2.000 al día por empresa. Se apaga con `CALLS_AHEAD=0`.
- **Slow.** En cada turno terminado recibe el mensaje de la persona y hasta cuatro anteriores de la misma conversación (evidencia, cada uno con su recibo), hasta tres fragmentos de documentos que tuvo delante la conversación y, como dato citado, quién contestó, qué contestó y los títulos de lo ya anotado. Lo que dijo el profesional nunca es evidencia. Los turnos se observan en el orden en que ocurrieron; un saludo o un «gracias» no gasta una llamada. Si se revoca uno de los mensajes, la nota derivada deja de servirse. En un encargo recibe además la ficha del profesional.
- **Recuerdos de sprints.** El runtime guarda un recuerdo por profesional, sprint y día (`professional-memories`, ámbito actor) cuando termina el paso `guardar`. `origin` distingue `sprint` (ocurrió sin el fundador) de `vivido` (hubo conversación con ese profesional sobre ese sprint mientras corría; lo decide el código y no crea otra tarea). La ficha lleva los títulos y resúmenes de hoy o, si hoy aún no hay, los de la última jornada, y de otros días los que mejor respondan a la pregunta; el informe completo solo entra si la pregunta va de ese sprint o de su tema. Cada profesional lee sus recuerdos; LAIA recuerda además los resúmenes del equipo. No se indexan en la RAG común de la empresa. El agente cuenta lo que hizo el runtime como suyo, en primera persona, y nunca inventa lo que no está en el recuerdo.
- **Orden de las notas.** Fast recibe primero las que hablan de lo preguntado: sin tildes, por la raíz de la palabra y con sinónimos de negocio (valen algo menos). Una decisión pesa más que una observación; Slow puede estimar relevancia y novedad, que solo ordenan. A igualdad, la más reciente. Las frases literales de la persona se buscan igual, y la pregunta que se está contestando no cuenta como recuerdo.
- **Una frase, un sitio.** La copia semántica y la propuesta longitudinal de una tarjeta no ocupan sitio si ya está la tarjeta. Los avisos internos de Slow («Análisis guardado») quedan en el diario y en Mentes, no en Fast.
- **Qué corta y qué no.** Republicar un perfil, cambiar el nombre visible de un agente o el rol de una persona no borra la conversación ni lo aprendido: las notas privadas son suyas y lo que las sostiene se comprueba con los permisos de hoy. Apagar al profesional, retirar el acceso, salir de la empresa o revocar un mensaje corta al momento. Una propuesta de acción hecha con un rol anterior no se puede usar.
- **Recordar y buscar.** Todos los agentes tienen [las mismas dos herramientas](../../apps/server/src/engine/cognition/v2/recall-tools.ts): `remember_fact` guarda en la memoria común de esa persona, apoyado en el mensaje donde lo pidió, y `buscar_en_chats` lee todas sus conversaciones, también las antiguas.
- **Una corrección no pisa nada.** Slow ve las notas vigentes más cercanas de todos los chats y señala si lo nuevo las precisa, las discute o las sustituye. Las dos últimas abren una [duda](../../apps/server/src/engine/cognition/v2/doubts.ts): cuando la persona pregunta por ello, el agente lo pregunta una vez, con botones. Con su respuesta se publica la versión siguiente de la nota, con lo anterior como historia, y solo una queda vigente. Un agente no puede resolverla sin haberla preguntado en un turno anterior.
- **Examen.** `tests/examen` monta una empresa inventada sobre el runtime real con modelo simulado y mira qué le llega a Fast. Va en la batería normal: un cambio que pierda un recuerdo no entra.

## Conocimiento y aprendizaje

La información declarada por una persona, un modelo o un proveedor debe mantener su clase epistemológica y referencias. Una afirmación no se promueve a hecho comprobado sin evidencia suficiente. La recuperación debe respetar identidad, permisos, revocación y versión de las fuentes.

La evolución prevista contempla patrones cognitivos componibles y evaluables, ejemplos, contraejemplos y selección contextual. Las habilidades informativas no equivalen a algoritmos certificados ni a capacidades de efecto. Los futuros datasets de entrenamiento deberán distinguir datos autorizados, intervención humana, resultados sintéticos y operativos, con minimización y evaluación independiente.

Slow recibe un catálogo filtrado por Kernel cuando existe un vínculo explícito entre empresa, actor y rol ejecutor. Un humano puede remitir a revisión los borradores de un trabajo completado cuyo recibo y evidencia siguen vigentes. La misma puerta valida la revisión y el runtime vuelve a comprobarla antes del efecto.

JEV necesita política explícita por empresa. La da el operador con `JEV_TENANTS`; una clave sola no lo enciende. Al evaluar evidencia del journal exige el recibo exacto de cada turno, que debe ser el de origen o uno anterior de la misma conversación. Solo sale la nota escrita por Slow, sin correos ni teléfonos. Si falla o tarda más de seis segundos, clasifican las reglas locales. El worker reconcilia las reservas expiradas como inciertas sin repetir la llamada al proveedor.

## Captura de conocimiento empresarial

La cámara junto a Ajustes en la barra superior abre un visor de cámara frontal con micrófono, grabación local, revisión y confirmación; si el navegador no permite grabar, ofrece captura nativa del dispositivo. El navegador puede ofrecer un selector de archivos en lugar de la cámara si no admite captura nativa. Al confirmar el guardado, se sube a `POST /api/mediateca` como vídeo con las etiquetas `sop-empresarial` y `captura-conocimiento`. La interfaz solo confirma el guardado al recibir una ficha con identificador de archivo.

No hay un almacén adicional: el registro `media-items` referencia `files` mediante `fileId`; el original se guarda bajo `DATA_DIR/tenants/<empresa>/files/<fileId>.bin` con su huella SHA-256. Un procedimiento autorizado puede recuperar sus bytes con `Files.bytes` en el ámbito de la empresa y propietario. Las etiquetas son clasificación, no autoridad ni estado de procesamiento. Guardar un vídeo no lo envía a ningún sitio.

**Leer la grabación (`CAPTURA_CONOCIMIENTO_V1`).** Solo el propietario puede pedirlo, con «Enviar a Juan». La primera vez, `PUT /api/mediateca/captura` escribe con su firma lo que la puerta de autoridad exige: el puesto `captura-conocimiento` (solo puede usar `extract_knowledge_recording`), la regla y el disparador `knowledge-recording-saved`, fijado al contrato vigente: si la capacidad cambia, hay que volver a encenderla. «Que Juan deje de leerlas» desactiva las tres cosas. Después: puerta → tarea del runtime → Gemini, una sola vez por grabación → texto con su minuto en el RAG de siempre (`rag.ingestSource`, con el archivo como fuente). Lo que no se entiende se marca como dudoso. Un fallo de Google no se reintenta solo.

El estado que se ve (`accepted`, `ready`, `silent`, `failed`, `too_long`) se deduce de la tarea y de la fuente; no hay otro registro. Límite de lectura: 15 MB; la cámara se para sola antes, a los tres minutos aproximadamente. «Hablarlo con Juan» abre su chat con un borrador: ningún agente habla ni propone un SOP por su cuenta, y una propuesta no activa nada sin aprobación.

Se enciende en el servidor con `KNOWLEDGE_RECORDING_LLM_MODEL` (Gemini con vídeo) y, si se quiere una clave aparte, `KNOWLEDGE_RECORDING_LLM_API_KEY`; sin ella usa la de embeddings de Google. Sin modelo, la cámara solo guarda.

## Organización del conocimiento

El contexto de una interacción no es una copia ilimitada de la memoria. Es una selección acotada de referencias, identidad, propósito y evidencia. El diseño separa información de trabajo, experiencias, conocimiento semántico y procedimientos reutilizables; su persistencia y recuperación deben respetar los contratos de cada memoria.

## Ingeniería cognitiva

Un patrón cognitivo describe una manera de organizar o transformar información. Puede combinar atención, abstracción, analogía, contraste, causalidad y otros operadores, bajo un presupuesto y condiciones de aplicación. Una topografía semántica representa relaciones, perspectivas y niveles de abstracción; un mismo objeto puede interpretarse mediante distintas estructuras conceptuales.

Como dirección de investigación, un patrón puede conservar definición, composición, ejemplos, contraejemplos, criterios de selección y resultados evaluados. Los patrones validados pueden reutilizarse como componentes de otros patrones. Esta composibilidad no implica que todos estén implementados ni que su eficacia esté demostrada. El fine-tuning futuro es una vía de interiorización de estrategias, no un sustituto de la autoridad ni de la arquitectura externa.

La evaluación debe comparar resultados con y sin patrones bajo condiciones equivalentes, medir generalización, coste y errores, y separar datos de entrenamiento de evaluación. No atribuir a la conciencia funcional experiencia subjetiva demostrada.

Véase [Visión](01-VISION.md), [Arquitectura](03-ARQUITECTURA.md) y [Operaciones](14-OPERACIONES.md).

## Aprendizaje compositivo

Aprender puede consistir en descubrir nuevas composiciones de primitivas existentes, no necesariamente en ampliar el conjunto fundamental de mecanismos. La metacognición explora perspectivas, niveles de abstracción y ecosistemas de conceptos relacionados; los patrones reutilizables representan transformaciones y condiciones de aplicación. El patrimonio de conocimiento debe persistir independientemente del modelo lingüístico elegido. Observer observa y JEV evalúa: ninguno concede autoridad. La evaluación de un patrón puede proponer su modificación o retirada sin alterar automáticamente el núcleo.

## Bitácora de investigación documental

### MT01 · 13 de diciembre de 2026 — Contexto preparado y ontologías coordinadas

**Fuentes:** [MASTER conversacional, §§4–8 y 12](../legacy/docs/auditoria-integral-30-angulos/03-harness-conversacional/00-ARQUITECTURA-COGNITIVA-CONVERSACIONAL-MASTER.md), [propuesta de ontologías V1, §§1–7](../legacy/docs/implementation/cognition-v2/C05/PROPOSAL-ONTOLOGY-V1.md), [aprobación del fundador del 16/11/2026](../legacy/docs/implementation/cognition-v2/C05/APPROVAL-20261116.md), [ADR cromático](../legacy/docs/implementation/cognition-v2/C05/ADR-CHROMATIC-ONTOLOGY.md) y [README de implementación](../legacy/docs/implementation/cognition-v2/README.md). Snapshot de lectura: `0e708f86`.

**Descubrimiento 1 — La conversación consume conocimiento preparado.** El contexto no se reconstruye necesariamente en cada turno. El MASTER describe un ciclo Observe → Normalize → Relate → Attend → Interpret → Present → Publish → Inject → Expire/revoke → Audit. La interpretación Slow es condicional. Las tarjetas conservan procedencia y vigencia; la selección debe aplicar ACL antes del ranking. Recupera una referencia aproximada de 1.000 tokens por tarjeta, pero no una distribución definitiva de presupuestos; no convertir esa cifra histórica en configuración actual ni expandir el término RAC sin fuente.

**Descubrimiento 2 — Taxonomía aprobada, no simple etiquetado.** La decisión `founder-20261116-card-ontology-001` aprueba `agntiapro.cards@1.0.0`, propuesta del commit `83ae5a0`. Separa familias de contenido, referencias empresariales, estado epistémico, orientación cromática, evaluación contextual, sensibilidad y autorización, y estado operativo. Las ocho familias son observation, hypothesis, risk, opportunity, procedure, decision, outcome y knowledge_gap. No son las cinco memorias ni deben multiplicarse por departamento o por orientación.

**Descubrimiento 3 — Polaridad y evaluación son facetas diferentes.** Tres pares: explore/apply, generate/verify, expand/protect. Intensidades independientes en [0,1] o null; no necesariamente complementarias. Ambas pueden ser altas. Diez dimensiones: relevancia, respaldo de evidencia, impacto, urgencia, novedad, preparación para actuar, incertidumbre, conflicto de evidencia, vigencia y coste de resolución. El desconocido no equivale a cero. La confianza en una etiqueta no equivale a probabilidad de verdad. No existe un score universal independiente del contexto.

**Descubrimiento 4 — Semántica sin autoridad.** La propuesta separa hechos reportados, hipótesis, inferencias y hechos verificados de los ciclos de vida del conocimiento, decisiones, ejecuciones y entregas. Un receipt debe verificarse por emisor, alcance y revisión; no acredita toda afirmación asociada. Similitud no demuestra causalidad; contradicción requiere comparar sujeto, predicado, periodo, unidad y alcance. Slow propone, JEV evalúa cuando su puerto lo permite, engine valida y kernel gobierna. La aprobación semántica no certifica rendimiento, integración ni proveedor externo. El README histórico registra implementación parcial y C15 NO-GO en su propio snapshot: no extrapolar ese estado a main.

**Material para capítulos posteriores:** cinco memorias y su relación con las tarjetas; ontología relacional y estados epistémicos; atención contextual y presupuesto; JEV y abstención; mecanismos de composición cognitiva. Pendiente explorar los anexos, las decisiones posteriores y la implementación vigente. El diseño cromático aprobado no debe confundirse con la futura observabilidad polimórfica ni con una física literal: la propia propuesta recomienda evaluar dinámicas adicionales separadamente.

- **Conversaciones largas.** Fast lleva los últimos nueve turnos. Lo anterior lo resume el modelo lento cuando no tiene notas pendientes y hay alguien dentro ([`conversation-summary.ts`](../../apps/server/src/engine/cognition/v2/conversation-summary.ts)), como mucho 20 veces por hora. En un chat nuevo, el profesional lleva lo último que habló con esa persona. Olvidar un mensaje tira el resumen y se rehace sin él.

- **La memoria, a la vista.** En Perfil → Memoria cada persona ve lo que sus agentes recuerdan de ella, lo corrige (queda la versión anterior), lo tiene a mano o lo olvida. Olvidar retira la nota y el mensaje del que salió, y con él lo derivado ([`notes.ts`](../../apps/server/src/engine/cognition/v2/notes.ts)).
- **Plazos.** Una nota con fecha límite o de caducidad la lleva puesta al llegar al agente (`due`, `valid_until`, `horizon`).
- **Una nota mal escrita se pide otra vez.** Si la respuesta de Slow no se puede leer, [`provider.ts`](../../apps/server/src/engine/cognition/v2/provider.ts) se la vuelve a pedir una sola vez, diciendo qué campo falla. Si tampoco vale, la cola la cierra como fallida y guarda el motivo.
- **Leer tarde no cambia el orden.** Slow puede leer un turno con retraso. Solo se le enseñan las notas de lo dicho hasta ese turno, y lo que el agente ya apuntó de esa misma frase no abre una duda ([`context.ts`](../../apps/server/src/engine/cognition/v2/context.ts), `nearest`).
- **Citar de más no tira la nota.** Si la clasificación cita otra frase que se le dio y en la que la nota no se apoya, se quita la cita. Una referencia que nunca se le dio sigue siendo un fallo.
- **Decisiones, riesgos y oportunidades** pasan a la memoria semántica igual que las observaciones, como propuesta y sin autoridad ([`receipt-memory.ts`](../../apps/server/src/engine/cognition/v2/receipt-memory.ts)).

## La empresa en la cabeza

- **Fichas en cada respuesta.** Si se nombra un cliente, una persona de contacto o un sitio («facturas»), [`fichas-contexto.ts`](../../apps/server/src/fichas-contexto.ts) pone delante del agente lo que la ficha dice hoy, sus últimos cambios con el valor de antes y lo que cuelga de ese cliente. Se lee en el momento y con los permisos de quien habla: no hay copia.
- **Quién manda.** La cifra de hoy es la de la ficha; el porqué, el de la conversación. Si no coinciden, el agente lo dice y pregunta.
- **«Ponme al día».** Si preguntan qué ha pasado o qué hay pendiente, llegan los avisos y los cambios de fichas de la última semana.
- **`todo_de`.** «Cuéntame todo de X» junta fichas, notas, documentos y chats, cada cosa con su procedencia.
- **Las mismas herramientas para todos.** LAIA también abre fichas y archivos en su propio chat (`companyTools`).
- **Slow** recibe lo que dicen las fichas de quien se ha nombrado, para comparar; nunca como prueba.

## Examen de memoria

Cuarenta preguntas fijas sobre datos inventados ([preguntas.ts](../../tests/examen/preguntas.ts)): presente, pasado, futuro, correcciones, empresa, otro agente, documentos, «no lo sé» y lo privado de otra persona.

- **Parte simulada, en CI** ([examen.ts](../../tests/examen/examen.ts)): mide qué le llega al agente, con 60 notas de relleno. La nota mínima está en cada parte; un cambio que la baje no entra.
- **Parte real, a mano** ([examen-real.ts](../../scripts/examen-real.ts)): Slow, embeddings y Fast de verdad, en una base desechable y con tope de tokens. Se repite en cada cambio de cognición.

| Fecha | Simulada | Real | Fuente enseñada | Respuesta completa (mediana) | Tokens |
|---|---|---|---|---|---|
| 2026-12-26 (partida) | 39 de 40 | 40 de 40 | 7 de 8 | 1,6 s | 123.000 |

La parte real tiene menos notas que una empresa en marcha: acertar aquí es necesario, no suficiente.

## Trato y limpieza de la memoria

- **Primero, lo que la persona dice** (`TRATO_V1`, `engine/spoken.ts`): la hora, la agenda y las conexiones se consultan; no abren la respuesta si nadie pregunta por ellas.
- **Segundo intento** (`SEGUNDO_INTENTO_V1`, `v2/open-stream.ts`): si el proveedor no ha empezado a los 4 s, se pide otra vez y vale la primera que abra. Ocurre antes de leer nada, así que no repite herramientas. Los tokens de la petición descartada no salen en el recuento de uso.
- **Hueco libre** (`HUECO_LIBRE_V1`, `v2/inference.ts`): una respuesta cortada ocupa uno de los cuatro huecos hasta que termina de verdad, no hasta que caduca.
- **Notas vacías** (`NOTA_VACIA_V1`, `v2/slow.ts`): si Slow marca su nota como `unknown`, con relevancia de 0,3 o menos y novedad de 0,2 o menos, sin cambios ni propuestas, se guarda archivada (`expired`) con su origen. Ningún agente la lee.
- **Estado del worker** (`WORKER_REAL_V1`): sale siempre de su latido, porque corre en otro proceso.
- **Ideas** (`IDEAS_UTILES_V1`): los boletines no generan ideas.

## Capacidades vivas

`CAPACIDADES_VIVAS_V1` (`fichas-capacidades.ts`): del catálogo de los espacios solo se registran para ejecutar las que tienen una pieza real detrás, que son las fichas de la empresa. Las demás describen su espacio y ningún plan las recibe. Un agente no aprueba, paga, firma, archiva ni borra por esta vía. `tests/capacidades-vivas.test.ts` falla si se registra una capacidad que nada ejecuta.
