Ha pensado durante 3m 10s

### AgntiaPro — Inventario de pendientes del 10 y 11 de diciembre de 2026

He recuperado las 229 ramas remotas del repositorio `agente` y localizado 254 commits correspondientes a estos dos días.

La referencia de partida es el nuevo main, `0ae5bcff`, donde hemos integrado las cinco campañas.

Voy a distinguir tres tipos de pendientes: funcionalidades por terminar, mecanismos existentes por conectar y trabajo de certificación o limpieza. No todos requieren construir código nuevo.

### 1\. Kernel, autoridad y Runtime — prioridad máxima

Además de las entregas incorporadas, he encontrado una rama nueva, `plano/diseno-nucleo-autoridad`, con dos documentos de diseño publicados hoy que todavía no están en main. Son especialmente relevantes para nuestra siguiente etapa.

### 1.1. Kernel y residuales históricos

* Terminar la matriz de residuales B01 de CORE01–10.

* Verificar recuperación de tareas programadas tras fallo de persistencia.

* Verificar recuperación de tareas pendientes de aprobación.

* Resolver carreras concurrentes sobre el estado JSONB.

* Garantizar liberación correcta de leases y slots.

* Completar pruebas de cancelación durante efectos externos.

* Comprobar recuperación tras reinicio abrupto.

* Verificar fencing de escritores obsoletos.

* Revisar transacciones y atomicidad de los checkpoints.

* Revisar límites de snapshots y cachés.

* Completar recuperación de dead-letter.

* Verificar cuotas y equidad de ejecución entre empresas.

* Revisar reintentos, backoff y operaciones con resultado incierto.

* Certificar los residuales con persistencia real.

### 1.2. Propuestas operativas — C4

* Implementar el registro durable de propuestas.

* Validar referencias de evidencia autorizadas.

* Comprobar identidad real del proponente.

* Validar SOP y versión publicada.

* Validar capacidad y digest del contrato.

* Conectar Slow como productor de propuestas.

* Conectar las acciones de usuarios como productores.

* Diseñar la versión C4 v2 con proponente de sistema.

* Incorporar propuestas originadas por cron.

* Incorporar propuestas originadas por webhooks.

* Incorporar propuestas originadas por eventos internos.

* Registrar eventos causales de propuesta.

* Resolver idempotencia y replay de propuestas.

### 1.3. Puerta de autoridad — C5

* Implementar `AuthorityPort`.

* Crear la fachada de admisión gobernada.

* Conectar con el PDP existente.

* Resolver el principal autorizado.

* Verificar pertenencia vigente a la empresa.

* Resolver delegación y rol profesional.

* Validar publicación efectiva de capacidades.

* Resolver conexiones requeridas por cada operación.

* Persistir decisiones y recibos.

* Implementar denegaciones auditadas.

* Montar rutas de operaciones gobernadas.

* Conectar la creación de tareas con la puerta.

* Revalidar permisos antes de cada efecto.

* Impedir accesos alternativos al runtime desde superficies o modelos.

### 1.4. Aprobaciones y efectos — C6

* Generalizar ActionService, actualmente orientado a Google.

* Incorporar `capabilityId`, `contractDigest` y referencia C4.

* Vincular aprobación al payload exacto.

* Vincular aprobación a tarea, actor, empresa y conexión.

* Verificar caducidad y revocación.

* Implementar revisión humana de capacidades no Google.

* Resolver compatibilidad de claves históricas sin `requestDigest`.

* Unificar la bandeja de aprobaciones.

* Resolver revisiones adicionales exigidas por repos hijos.

* Completar recibos canónicos.

* Distinguir resultados aceptados, confirmados e inciertos.

* Resolver trabajos asíncronos mediante el mismo claim.

* Implementar conciliación de resultados externos pendientes.

Fuentes: [Cierre AG1](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/AG1-CIERRE-01.md?utm_source=chatgpt.com), [diseño del núcleo](https://github.com/uniscrolliabrain-cloud/agente/blob/e94a6099147d3f9f1c42853666c63198e36f095e/docs/plano/convergencia-5-agentes/DISENO-NUCLEO-AUTORIDAD.md?utm_source=chatgpt.com) y [diseño de orígenes y disparadores](https://github.com/uniscrolliabrain-cloud/agente/blob/e94a6099147d3f9f1c42853666c63198e36f095e/docs/plano/convergencia-5-agentes/DISENO-ORIGENES-Y-DISPARADORES.md?utm_source=chatgpt.com).

### 2\. SOPs, capacidades, skills y pipelines

### 2.1. Ejecución gobernada — C7

* Extender el esquema de pasos de SOP para capacidades registradas.

* Mantener compatibilidad con las 17 herramientas históricas.

* Conectar los pasos al `CapabilityRunner`.

* Conectar `llm_generate` con presupuesto y trazabilidad.

* Conectar `prepare_email`.

* Conectar `prepare_event`.

* Conectar `read_web`.

* Conectar `import_pdf`.

* Conectar `fill_pdf`.

* Conectar `transition_entity`.

* Conectar `computer_command`.

* Revisar y consolidar adaptadores de lectura.

* Estandarizar resultados tipados.

* Vincular outputs entre pasos.

* Persistir checkpoints con recibos.

* Resolver espera humana y reanudación.

* Conservar las vallas de seguridad en todos los adaptadores.

### 2.2. Registro y paquetes — C1/C8

* Completar arqueología del inventario de 103 entradas de AG3.

* Deduplicar capacidades lógicas y efectos equivalentes.

* Implementar `packageExecutorTool`.

* Montar el cargador C8 en el servicio principal.

* Verificar integridad de manifiestos y artefactos.

* Fijar versiones y pins confiables.

* Resolver colisiones entre paquetes.

* Validar esquemas reales de entrada y salida.

* Resolver instalación por empresa.

* Separar instalación de autorización de ejecución.

* Publicar inventarios efectivos por empresa.

* Certificar las capacidades de lectura de ciberseguridad.

* Certificar las capacidades de Google Drive recuperadas.

* Resolver adaptación de cancelación y resultados inciertos.

### 2.3. Skills y Computer

* Montar los ocho adaptadores VM preparados.

* Resolver identidad del sandbox.

* Garantizar integridad de los scripts ejecutados.

* Impedir modificación de scripts entre validación y ejecución.

* Recuperar o completar `business-intel/kpis.py`.

* Revisar parametrización fiscal de la skill de facturación.

* Eliminar horarios fijos de las skills WhatsApp.

* Revisar dependencias históricas de Evolution.

* Certificar aislamiento entre sandboxes.

* Conectar skills con el runtime gobernado.

### 2.4. Cobertura funcional

* Completar la cobertura individual de los 24 SOPs residuales.

* Revisar las 20 operaciones pendientes de Chat V1.

* Certificar equivalencia entre operaciones V1 y V2.

* Probar reacciones positivas evento → SOP con principal autorizado.

* Ejecutar los 35 SOPs empresariales en modo gobernado.

* Certificar los circuitos completos de las tres empresas.

Fuente: [ledger y handoff AG3](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/LEDGER-AG3.md?utm_source=chatgpt.com).

### 3\. Arquitectura cognitiva y conocimiento

AG2 ha entregado un inventario de 46 mecanismos cognitivos. Una parte importante está implementada, pero todavía faltan conexiones, profundidad funcional y certificación.

### 3.1. Fast y Slow

* Completar el circuito de observación durable de Slow.

* Validar presupuestos de inferencia.

* Conectar Slow con las propuestas operativas C4.

* Recuperar los mecanismos históricos de observación de resultados empresariales.

* Unificar la admisión de observaciones sin duplicar colas.

* Verificar cancelaciones y revocaciones.

* Completar evaluación de JEV.

* Verificar residencia y salida de datos de los proveedores.

* Medir latencia Fast con contextos fríos y calientes.

* Verificar latencia con perfiles profesionales.

* Verificar latencia con memoria longitudinal activa.

### 3.2. Memorias y aprendizaje

* Certificar memoria episódica.

* Certificar memoria procedimental.

* Certificar memoria semántica.

* Certificar memoria autobiográfica.

* Certificar memoria working y expiración.

* Completar integración de memoria longitudinal.

* Revisar anchors y deltas longitudinales.

* Vincular memorias a recibos operativos confirmados.

* Evitar promoción de resultados meramente reportados a hechos.

* Reconciliar aprendizaje histórico con LearningObserver.

* Certificar deduplicación de observaciones concurrentes.

* Revisar contadores históricos contaminados por repeticiones.

* Completar integración de `MetaHintsStore`.

* Implementar confirmación durable de consumo de sugerencias Meta.

* Profundizar ranking y recuperación por similitud Jaccard.

* Validar procedencia del feedback.

* Completar aprendizaje desde errores con evidencia.

* Separar hipótesis, inferencias y hechos confirmados.

### 3.3. Las trece habilidades cognitivas

Validar individualmente su profundidad, composición y resultados:

* Primeros principios.

* Perspectivas.

* Abstracción.

* Concretización.

* Contradicción.

* Deriva.

* Causalidad.

* Contrafactuales.

* Síntesis.

* Estrategia.

* Metarrevisión.

* Feedback.

* Six Frame.

El selector existente no demuestra todavía la ejecución completa de trece procedimientos cognitivos complejos.

### 3.4. Atención y RAG

* Completar Global Attention Workspace.

* Integrar ponderación de vectores de atención.

* Certificar reconstrucción de snapshots.

* Validar replay de atención.

* Certificar presupuestos de contexto.

* Verificar segmentación narrativa.

* Certificar búsqueda vectorial con PostgreSQL 17 y pgvector.

* Verificar aislamiento físico de índices.

* Garantizar reindexación concurrente y atómica.

* Validar fuentes Drive y Files.

* Respetar ACL de documentos externos.

* Verificar revocación de fuentes.

* Validar embeddings no finitos y límites.

* Certificar selección de fuentes profesionales antes del ranking.

* Completar pruebas de ingesta y extracción documental.

### 3.5. Grafo y conocimiento profesional — C10

* Completar grafo polimórfico.

* Conectar pulsos informativos con consumidores reales.

* Validar propagación de tarjetas.

* Integrar relaciones profesionales provenientes de C9.

* Conectar perfiles publicados con conocimiento autorizado.

* Completar selección contextual de fragmentos de conversación.

* Implementar memoria compartida por rol.

* Implementar memoria compartida por empresa.

* Aplicar políticas explícitas mediante PDP.

* Validar aislamiento, revocación y cambios de rol.

* Conectar representaciones con la evidencia autorizada.

* Evitar que propagación cognitiva implique propagación de permisos.

Fuente: [handoff de los 46 mecanismos de AG2](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/HANDOFF-AG2-CONVERGENCIA.md?utm_source=chatgpt.com).

### 4\. Pattern Factory y aprendizaje convertido en procedimientos

* Montar `PatternDraftStore`.

* Conectar patrones verificados con borradores procedimentales.

* Completar la interfaz de revisión de patrones.

* Integrar PatternCatalog y PatternCompiler.

* Conectar `stageApprovedPattern`.

* Conectar `activateApprovedPattern`.

* Exigir dos aprobaciones independientes.

* Validar revisiones de capacidades utilizadas.

* Validar digest de procedimiento.

* Invalidar borradores ante cambios de dependencias.

* Certificar aislamiento entre empresas.

* Completar rollback transaccional.

* Probar activación y ejecución posterior de un SOP aprendido.

* Impedir que el aprendizaje conceda autoridad automáticamente.

Fuente: [cierre 2 de AG1](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/AG1-CIERRE-02.md?utm_source=chatgpt.com).

### 5\. Empresa, profesionales y organización

### 5.1. Definición empresarial — C9

* Montar consumidores productivos del esquema C9.

* Resolver referencias nativas con catálogo autorizado.

* Validar revisiones y digests de componentes.

* Conectar definición empresarial con capacidades C1/C8.

* Convertir las tres empresas existentes al modelo C9.

* Revisar las 15 entradas profesionales identificadas.

* Revisar las 36 asignaciones declaradas.

* Resolver referencias históricas sin inventar revisiones.

* Certificar compilación determinista.

* Completar preview de empresa.

### 5.2. Esquemas y persistencia empresarial

* Certificar la nueva clave canónica empresarial.

* Verificar graph, formularios, workspaces y rutas administrativas.

* Probar bootstrap empresarial con PostgreSQL real.

* Detectar registros históricos asociados a owners.

* Detectar registros antiguos con tenant plano.

* Resolver colisiones entre esquemas.

* Normalizar formatos V1/V2.

* Diseñar adopción controlada de datos históricos.

* Verificar compatibilidad con demo/default.

* Certificar aislamiento de dos empresas y dos actores.

### 5.3. Compilador y publicación de empresas

* Completar BuildApplier.

* Vincular publicación a aprobación durable.

* Validar digest exacto del plan.

* Validar payload de cada tipo de artefacto.

* Implementar transacciones y CAS.

* Emitir recibos de publicación.

* Integrar publicación con el bus.

* Implementar materialización efectiva de empresas.

* Resolver recuperación y compensación ante fallos.

* Probar creación de empresas sin conceder permisos implícitos.

### 5.4. Arquitectura FRACTAL y AGNTES

* Consolidar identidades profesionales.

* Resolver catálogo FRACTAL mediante IDs exactos.

* Conectar instancias organizativas.

* Consolidar perfiles humanos.

* Consolidar perfiles de agentes.

* Revisar roles, posiciones y responsabilidades.

* Publicar perfiles revisados y versionados.

* Conectar perfiles con system prompts contextuales.

* Resolver identidad profesional entre chat y voz.

* Completar transiciones nativas de asignaciones.

* Certificar revocación y reasignación.

* Evitar colisiones de identidad y atribución.

Fuente: [handoff final de AG4](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/AG4-MT07-HANDOFF.md?utm_source=chatgpt.com).

### 6\. Objetivos, programación y coordinación empresarial

Este bloque corresponde principalmente al audit 14, B05, que no llegamos a implementar completamente.

* Unificar el contrato de objetivos empresariales.

* Incorporar criterios verificables de éxito.

* Incorporar restricciones y presupuestos.

* Incorporar prioridades y fechas límite.

* Versionar objetivos y planes.

* Validar dependencias entre operaciones.

* Impedir planes vacíos considerados exitosos.

* Conectar planificación con admisión durable.

* Retirar progresivamente el orquestador LLM ejecutor.

* Vincular tareas con objetivos e hitos.

* Vincular recibos con criterios de éxito.

* Separar cierre manual de logro verificado.

* Resolver ediciones concurrentes de hitos.

* Implementar pausa efectiva de objetivos.

* Impedir nuevas admisiones en objetivos pausados.

* Implementar replanificación de operaciones pendientes.

* Impedir repetición de efectos confirmados o inciertos.

* Resolver aceptación transaccional de ideas.

* Resolver consistencia entre monitores y tareas.

* Consolidar indicadores de evolución empresarial.

* Conectar métricas de negocio con aprendizaje.

### Agenda y scheduler

* Resolver horarios publicados en C9.

* Conectar agenda de profesionales con sus SOPs.

* Montar rutas autorizadas de agenda.

* Implementar principal de disparadores automáticos.

* Resolver recurrencias y zonas horarias.

* Verificar cambios de hora estacionales.

* Resolver intervalos irregulares en cron.

* Persistir ocurrencias futuras.

* Implementar recuperación de ocurrencias perdidas.

* Evitar starvation de SOPs fuera de la primera página.

* Garantizar idempotencia entre workers.

* Completar agenda con disponibilidad de recursos.

* Resolver exclusión de reservas concurrentes.

* Vincular eventos de Calendar con tareas y objetivos.

* Conciliar cancelaciones externas.

* Conectar programación con Hoy y Evolución.

### 7\. Agntia Code

El trabajo de AG5 protege parte de la continuidad y del aislamiento, pero todavía no termina todos los mecanismos que habíamos diseñado para Code.

* Certificar recuperación de conversaciones por actor y empresa.

* Revisar recuperación de borradores históricos.

* Resolver migración de sesiones antiguas.

* Completar continuidad al cambiar de motor LLM.

* Verificar contexto transferido entre motores.

* Completar Plan/Code.

* Completar automatización de cadenas de prompts.

* Certificar envío pendiente y reintentos.

* Garantizar idempotencia de mensajes.

* Completar funcionamiento de adjuntos.

* Verificar gateway de herramientas.

* Certificar conexión con Computer.

* Resolver identidad del sandbox.

* Verificar reconexión del entorno remoto.

* Certificar interrupción y reanudación de ejecuciones largas.

* Validar recibos de trabajo de programación.

* Verificar selección de motores y modelos.

* Proteger la fluidez de la interfaz.

* Ejecutar certificación independiente Code PMV.

* Identificar dependencias V1 que Code todavía necesita.

* Evitar retirada prematura de esas dependencias.

### 8\. Chat, voz y avatar

### Chat universal

* Completar la equivalencia funcional entre Chat V1 y V2.

* Conectar operaciones empresariales con C4/C5.

* Certificar persistencia multiempresa.

* Migrar conversaciones globales históricas con procedencia acreditada.

* Migrar punteros de conversación asociados.

* Migrar proyectos históricos vinculados.

* Mantener aisladas las filas de origen ambiguo.

* Certificar secuencia SSE completa.

* Probar cancelación durante streaming.

* Probar reconexión y recuperación.

* Completar experiencia de adjuntos.

* Certificar presentación de resultados operativos.

* Revisar retención y borrado de conversaciones.

* Medir presupuesto de latencia C11.

### Voz y avatar

* Montar los mecanismos recuperados de `media-transport.ts`.

* Montar `media-lifecycle.ts` en una composición real.

* Validar apertura y cierre de sesiones multimedia.

* Certificar cancelación durante emisión de texto y audio.

* Verificar autorización justo antes de iniciar transporte.

* Completar correspondencia entre `agentId`, `roleId` y persona publicada.

* Garantizar misma identidad profesional en chat y voz.

* Integrar ElevenLabs.

* Revisar avatar configurado en Anam.

* Verificar compatibilidad ElevenLabs–Anam.

* Verificar residencia europea.

* Certificar transporte real sin simular audio.

* Medir latencia del circuito conversacional multimedia.

### 9\. Observer y observabilidad

* Montar Observer con Cognition V2 completo en entorno aislado.

* Verificar configuración efectiva del worker.

* Completar diagnóstico de Observer en la interfaz.

* Certificar consentimiento del usuario.

* Certificar cuotas y límites.

* Validar cancelación durante lecturas de historial.

* Validar revocación durante inferencia.

* Revisar retención de datos.

* Completar supervisión de eventos y consumidores.

* Revisar orden de locks.

* Resolver notificaciones ante commit incierto.

* Certificar timeline y causalidad.

* Validar relay y cursores.

* Certificar agregados empresariales.

* Verificar apagado efectivo mediante feature flags.

* Decidir activación productiva de Observer.

Fuentes de los bloques 7–9: [ledger AG5](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/LEDGER-AG5.md?utm_source=chatgpt.com), [estado de convergencia](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/convergencia-5-agentes/ESTADO-AG5.md?utm_source=chatgpt.com), [informe A19](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/A19.md?utm_source=chatgpt.com) e [informe A21](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/A21.md?utm_source=chatgpt.com).

### 10\. Representación, interfaces y espacios de trabajo

Este bloque quedó deliberadamente aplazado hasta disponer de mecanismos funcionales en el núcleo.

* Montar el puerto de selección de representación.

* Instanciar RepresentationSelection con PDP.

* Conectar RepresentationReceipts con HumanTurnJournal.

* Completar descubrimiento autorizado de representaciones.

* Conectar representaciones con capacidades instaladas.

* Implementar selección de interfaces por intención.

* Conectar acciones de espacios con C4/C5/C6.

* Completar el mapa de comandos gobernados.

* Conectar botones con operaciones aprobadas.

* Completar bandeja unificada de revisiones.

* Presentar recibos y resultados reales.

* Conectar panel contextual con perfiles profesionales.

* Certificar frescura de datos y permisos.

* Completar vista Equipo.

* Completar vista Hoy.

* Completar Programación.

* Completar Evolución.

* Conectar las vistas empresariales con C9.

* Conectar documentos y conocimiento con C10.

* Diferenciar espera humana, aprobación, conciliación y fallo.

* Eliminar indicadores ficticios en sesiones reales.

* Resolver paginación y agregación de empresas grandes.

* Completar pantallas de conexiones externas.

* Ejecutar QA canónica de las superficies.

Fuentes: [auditoría de cableado diferido](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/AG5-MT04-AUDITORIA-CABLEADO-DIFERIDO.md?utm_source=chatgpt.com) y [escrituras diferidas](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/AG5-MT05-ESCRITURAS-DIFERIDAS.md?utm_source=chatgpt.com).

### 11\. Infraestructura, integraciones y proveedores externos

La campaña de Codex está en una rama independiente. Su inventario documenta 123 integraciones, y pudo inspeccionar 75 nombres de variables de una de las cinco configuraciones solicitadas.

No significa que tengamos 123 integraciones funcionando.

### 11.1. Sistema general de conexiones

* Generalizar conexiones por empresa.

* Reutilizar el vault existente.

* Implementar ConnectionResolver.

* Resolver credenciales mínimas por capacidad.

* Incorporar scopes a contratos de capacidades.

* Revalidar generación de conexiones.

* Implementar revocación.

* Resolver conexiones OAuth por usuario y empresa.

* Completar bindings para repos hijos.

* Certificar webhooks firmados.

* Vincular eventos externos al bus.

* Conciliar trabajos asíncronos.

* Evitar exposición de credenciales a modelos.

### 11.2. Proveedores prioritarios

| Proveedor     | Pendiente observado en la campaña                                            |
| ------------- | ---------------------------------------------------------------------------- |
| Resend        | Remitente, DMARC y prueba de envío autorizada.                               |
| WhatsApp Meta | Bloqueos WABA/BUSINESS, número expirado según diagnóstico, binding y envío.  |
| Composio      | Token 401, proyecto, cuenta, acciones y residencia de datos.                 |
| OpenRouter    | Resolver 401.                                                                |
| OpenAI        | Resolver límite 429 observado.                                               |
| Anthropic     | Resolver 400 de la prueba funcional.                                         |
| Groq          | Resolver streaming SSE sin texto final.                                      |
| Gemini        | Certificar perfiles de inferencia; embeddings ya verificados en diagnóstico. |
| ElevenLabs    | Integración funcional de voz.                                                |
| Anam          | Corregir o verificar avatar configurado.                                     |
| Vapi          | Evaluar integración del catálogo disponible.                                 |
| Gmail         | Binding por empresa y efectos autorizados.                                   |
| Google Drive  | Permisos por recurso, ingesta y conexión.                                    |
| Calendar      | Reserva, efectos, recibos y conciliación.                                    |
| Meet          | Integración funcional.                                                       |
| People        | Integración funcional.                                                       |
| Docs          | Fixtures y operaciones certificadas.                                         |
| Sheets        | Fixtures y operaciones certificadas.                                         |
| Slides        | Fixtures y operaciones certificadas.                                         |

Los códigos de error corresponden a las sondas del 10 de diciembre, no a una nueva comprobación de disponibilidad actual.

### 11.3. Cartera de integraciones por explorar o completar

* HubSpot.

* GoHighLevel.

* Airtable.

* Google Search Console.

* Google Analytics.

* Google Business Profile.

* Notion.

* Slack.

* Linear.

* Trello.

* Stripe en test mode.

* Shopify.

* WordPress.

* LinkedIn.

* YouTube.

* TikTok.

* DeepSeek.

* Qwen.

* NVIDIA.

* Amazon Bedrock.

* Vertex AI.

* Runway.

* fal.ai.

* Document AI.

* Coinbase.

* Binance.

* eToro.

* Sego Finance.

No necesitamos integrar todos estos proveedores para cerrar el núcleo. Constituyen una cartera posterior de capacidades y conectores.

Fuentes: [handoff de infraestructura](https://github.com/uniscrolliabrain-cloud/agente/blob/99aaa76fbb1ee0defd40ef9285cbdf7c9bd7c24f/docs/campaigns/external-infrastructure-readiness/16-HANDOFF-AGENTES.md?utm_source=chatgpt.com) y [proveedores pendientes](https://github.com/uniscrolliabrain-cloud/agente/blob/99aaa76fbb1ee0defd40ef9285cbdf7c9bd7c24f/docs/campaigns/external-infrastructure-readiness/14-PROVEEDORES-PENDIENTES.md?utm_source=chatgpt.com).

### 12\. Supabase, persistencia y multitenancy real

El trabajo de ayer dejó RLS cableado y probado en PostgreSQL desechable. Falta certificarlo con las condiciones efectivas de producción.

* Verificar rol efectivo de Supabase.

* Comprobar privilegios `BYPASSRLS`.

* Verificar políticas instaladas sobre `records`.

* Comprobar DSN efectivo de API y worker.

* Separar conexión administrativa y conexión runtime.

* Preparar rol de aplicación restringido.

* Inventariar claves históricas planas.

* Detectar empresas sin ficha de catálogo.

* Reconciliar identidades y membresías históricas.

* Revisar auditoría y jobs de plataforma.

* Preparar backup y restauración verificables.

* Ensayar migración sobre una copia.

* Certificar poolers de sesión y transacción.

* Probar concurrencia entre workers reales.

* Certificar Cognition V2 compartida.

* Aprobar migración definitiva.

* Activar modo multitenant compartido cuando corresponda.

Fuente: [informe MT02](https://github.com/uniscrolliabrain-cloud/agente/blob/main/docs/plano/informes/MT-02.md?utm_source=chatgpt.com).

### 13\. Campaña de las 100 automatizaciones empresariales

Esta campaña está terminada documentalmente, pero sigue fuera de main y no constituye una implementación funcional de las 100 automatizaciones.

### 100

Automatizaciones catalogadas

### 20

Contratos atómicos diseñados

### 4

Pilotos detallados

### 139

Escenarios de aceptación propuestos

Grado de reutilización identificado

9 SOPs relacionados

43 primitivas parciales

48 casos sin verificar

### Pendientes de implementación

* Incorporar documentación de la campaña cuando convenga.

* Contrastar los 100 casos con el registro actualizado.

* Resolver las ocho brechas de capacidades atómicas.

* Implementar FAQ empresarial.

* Implementar primera respuesta comercial.

* Implementar propuesta de cita.

* Implementar seguimiento comercial.

* Adaptar LeadsService a WhatsApp.

* Resolver extracción segura de ZIP.

* Integrar OCR.

* Implementar guardias tipadas.

* Completar handoff revisable hacia Code.

* Certificar agenda y reservas.

* Implementar progresivamente los restantes 96 casos.

* Materializar los escenarios de aceptación que sigan siendo necesarios.

* Instalar automatizaciones selectivamente por empresa.

Familias empresariales pendientes: CRM, ventas, comunicaciones, citas, documentos, finanzas, comercio electrónico, logística, RRHH y verticales especializadas.

Fuente: [cierre de la campaña BA](https://github.com/uniscrolliabrain-cloud/agente/blob/07f1d4ddad731eb91647a5c354d6907cade6d50a/docs/campaigns/business-automation-contracts/MT10-CIERRE-Y-HANDOFF.md?utm_source=chatgpt.com).

### 14\. AutoWeb y WebStudio

La rama `campaign/autoweb-ux` contiene cinco commits adicionales de ayer y diez archivos modificados respecto a su base.

* Revisar UX con Claude Code.

* Revisar estética, scroll, móvil y accesibilidad.

* Certificar aislamiento respecto a Agntia Code.

* Integrar la superficie AutoWeb con el backend.

* Conectar catálogo real de plantillas.

* Conectar selección de perfiles.

* Habilitar conversación gobernada.

* Implementar adjuntos.

* Conectar captura y análisis de páginas.

* Conectar generación y construcción web.

* Resolver autorización del proxy.

* Preparar configuración de staging.

* Completar configuración DNS y despliegue de `autoweb.agntiapro.com`.

* Certificar recorrido completo.

Actualmente la superficie entregada permite exploración y borradores locales, no construcción web real de extremo a extremo.

Fuente: [rama AutoWeb UX](https://github.com/uniscrolliabrain-cloud/agente/tree/26cce7663a799db6326f9d764358ee8395029c7a?utm_source=chatgpt.com).

### 15\. Carla, branding y redes sociales

La campaña de Carla ha seguido avanzando hoy independientemente del núcleo.

* Consolidar identidad y voz editorial de Carla.

* Diferenciar voz personal y voz de marca empresarial.

* Completar corpus editorial del founder.

* Completar system prompts contextuales por marca y canal.

* Aprovechar el catálogo de 300 diferenciales técnicos.

* Aprovechar el catálogo de 100 problemas comerciales PAS.

* Revisar los 40 guiones recuperados.

* Completar textos nativos de cada plataforma.

* Preparar primeros lotes de publicaciones.

* Completar calendario editorial de lanzamiento.

* Preparar hashtags y llamadas a la acción.

* Organizar entregas para publicación manual.

* Verificar cuentas y canales.

* Conectar Carla con capacidades de marketing cuando estén disponibles.

* Aprobar nueva dirección visual antes de generar imágenes.

* Preparar producción audiovisual cuando esté aprobada.

* Implementar automatización progresiva de publicaciones.

La propuesta visual rechazada queda excluida. No debe recuperarse ni ejecutarse como si estuviese aprobada.

Fuente: [campaña Carla](https://github.com/uniscrolliabrain-cloud/agente/tree/20e36b647b8a11215ac55ba0926eb99476a67321?utm_source=chatgpt.com).

### 16\. Dogfooding de nuestras tres empresas

* Materializar AgntiaPro mediante C9.

* Materializar Agntia IA Dev mediante C9.

* Materializar Agntia SeVende mediante C9.

* Certificar profesionales y responsabilidades.

* Instalar capacidades correspondientes.

* Instalar SOPs por empresa.

* Configurar conexiones por empresa.

* Certificar captación de leads.

* Certificar atención comercial.

* Certificar reactivación de contactos.

* Certificar gestión de citas.

* Certificar borradores sin envío no autorizado.

* Certificar aislamiento entre empresas.

* Completar los cinco escenarios LAIA marcados como TODO.

* Ejecutar circuitos empresariales completos con evidencia.

* Verificar evolución y aprendizaje desde operaciones reales.

### 17\. Certificación integral — B11

### Estado actual de main

Acabo de consultar las ejecuciones de GitHub Actions correspondientes al commit de integración `0ae5bcff`.

Vercel canonical web

Completado correctamente

PASS

UI Lab — Build y QA artifacts

Completado correctamente

PASS

UI Lab — Full app demo

Completado correctamente

PASS

CI integral

En ejecución al consultar

Pendiente

[Consultar CI del nuevo main](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48794273433?utm_source=chatgpt.com)

### Gates restantes

* Typecheck raíz.

* Typecheck explícito del servidor.

* Typecheck worker.

* Typecheck web.

* Suite general.

* Suite de capacidades.

* Suite de arquitectura.

* Auditoría de capas.

* Auditoría de bridges.

* Auditoría de anchors.

* Auditoría de console.

* Auditoría tenant-default.

* Auditoría de idempotencia.

* Auditoría de contratos.

* Auditoría de coherencia.

* Vertical slice smoke.

* Build integral del servidor.

* PostgreSQL 17 real.

* pgvector real.

* Concurrencia multiworker.

* Code PMV.

* Computer.

* QA de navegador.

* Latencia cognitiva.

* Pruebas de voz.

* Pruebas de Observer.

* Pruebas de recuperación.

* Pruebas de revocación.

* Pruebas de aislamiento.

* Pruebas de resultados inciertos.

* Certificación de las tres empresas.

* Informe final B11.

### 18\. Jardinería posterior

No debemos empezar este bloque hasta demostrar que los mecanismos nuevos sustituyen correctamente a los históricos.

* Revisar todos los aspectos J00–J19.

* Identificar código muerto mediante consumidores reales.

* Identificar capacidades huérfanas.

* Identificar rutas duplicadas.

* Identificar contratos obsoletos.

* Retirar ejecutores redundantes.

* Retirar el orquestador LLM histórico cuando exista equivalencia.

* Retirar Chat V1 cuando exista equivalencia.

* Consolidar stores y repositorios redundantes.

* Revisar feature flags.

* Revisar configuración histórica.

* Simplificar composición de `app.ts`.

* Actualizar documentación normativa.

* Archivar informes históricos.

* Revisar PRs antiguos.

* Revisar ramas históricas.

* Consolidar tests redundantes sin perder cobertura.

* Ejecutar A22.

* Certificar nuevamente tras la limpieza.

### 19\. Decisiones pendientes tuyas

| ID  | Decisión                                                 | Estado                |
| --- | -------------------------------------------------------- | --------------------- |
| F2  | Principal autorizado de cron, email, webhooks y eventos. | Pendiente             |
| F3  | Migración y adopción de datos históricos.                | Pendiente             |
| F4  | Activación RLS y multitenancy compartido.                | Pendiente             |
| F5  | Activación productiva de Observer.                       | Pendiente             |
| F6  | ElevenLabs, Anam y residencia europea.                   | Parcialmente aprobado |
| F7  | Cierre de PRs históricos.                                | Pendiente             |
| F8  | Definición empresarial C9 v1.                            | Aprobado              |
| F9  | Verificación de Supabase productivo.                     | Pendiente             |
| F10 | Grado de autonomía operativa de Slow.                    | Propuesta nueva       |
| F11 | Composio y residencia de datos.                          | Propuesta nueva       |
| F12 | Capacidades de repos hijos que activaremos primero.      | Propuesta nueva       |

### 20\. Cómo organizaría todo este trabajo

No convertiría cada elemento anterior en un macroturno independiente. Muchos son verificaciones, dependencias cruzadas o distintas facetas del mismo mecanismo.

Lo agruparía en doce campañas secuenciales de construcción:

| Campaña | Alcance                                | Prioridad |
| ------- | -------------------------------------- | --------- |
| 01      | Kernel, autoridad y admisión C4/C5/C6  | P0        |
| 02      | Runtime, SOPs, capacidades C1/C7/C8    | P0        |
| 03      | Persistencia, RLS y recuperación       | P0        |
| 04      | Cognición, memoria, RAG y aprendizaje  | P1        |
| 05      | Empresa, organización y C9/C10         | P1        |
| 06      | Objetivos, agenda y Pattern Factory    | P1        |
| 07      | Conectores y repos hijos               | P1        |
| 08      | Chat, voz, Code y Observer             | P1        |
| 09      | Interfaces y representación            | P1        |
| 10      | Dogfooding y primeras automatizaciones | P1        |
| 11      | Certificación global B11               | P0        |
| 12      | Jardinería y simplificación            | Posterior |

Mi conclusión: tenemos mucho patrimonio construido. El mayor volumen de trabajo inmediato no consiste en inventar más componentes, sino en conectar, completar y probar los que ya tenemos.

La lista cubre los principales pendientes identificados en los commits, handoffs y ledgers del 10 y 11 de diciembre del repositorio padre. No constituye todavía una auditoría individual de cada hunk de los 254 commits ni de los repositorios hijos. Tampoco todos los puntos son defectos confirmados: algunos son pruebas pendientes, propuestas de diseño o mecanismos cuya equivalencia aún debemos verificar.

No he modificado el repositorio durante esta revisión.
