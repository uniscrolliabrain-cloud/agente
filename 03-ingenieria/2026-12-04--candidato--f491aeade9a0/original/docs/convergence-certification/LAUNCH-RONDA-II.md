# Mandato de lanzamiento — CONVERGENCE ronda II (C08–C11)

Paquete de referencia: campaign/convergence-certification-r05rev2 @ da2350b2db6d195ee7c674071fea6812e6f102a0. Leer íntegramente [R05 rev2](reports/R05-REV2.md), [C07 rev2](reports/C07-REV2.md), [evidencia](reports/EVIDENCE-R05-REV2.md), [checkpoint](reports/STATE-checkpoint.md), [segunda coreografía](SEGUNDA-COREOGRAFIA.md), [mandato](00-MANDATO.md), [diseño](execution/DESIGN-REVIEW.md), [fronteras](execution/SEAMS.md), [rutas de pruebas](execution/TEST-ROUTES.md), [reporting](execution/REPORTING.md) y SOP_CODE_AGENTS.md de la raíz. Este mandato corrige las instrucciones incompatibles de R05/C07 rev2. Su ejecución requiere que el founder indique expresamente al agente que arranque C08.

No quiero otra ronda general de auditoría. Quiero integración, código, testing, hardening y certificación, con las siguientes correcciones arquitectónicas obligatorias.

## A. Decisiones

D1 aprobada: compilador nativo único basado en el linaje endurecido VIVA/AGNTES. Preserva todas las garantías válidas y el corpus FRACTAL. No borres ramas históricas.

D2 aprobada: generic-finanzas se conserva íntegramente. Su activación es independiente.

D3: PostgreSQL 17 local desechable durante toda la integración. Neon aislado como segundo entorno solo con acceso autorizado, sin tocar producción ni generar gasto no aprobado.

## B. Refinamiento obligatorio de los patchsets

PS-08: corrige la contradicción de exigir un gate verde antes de aplicar los fixes que permiten conseguirlo. Primero establece baseline, candidato, inventario de deltas y reconciliación granular. Después aplica las correcciones y exige el gate correspondiente. No fusionar ramas ciegamente.

PS-01: verificar aislamiento tenant, semántica de prefijos, parametrización y ausencia de efectos cruzados sobre PostgreSQL real.

PS-02: determinar el inventario canónico del crosswalk, su denominador y cobertura antes de implementar la guarda. No construir el denominador para satisfacer artificialmente los tests.

PS-03/04/05: reconciliar fixtures preservando los contratos, casos negativos y aserciones originales. Incluir los fixtures AGNTES G06.02/G07 y la prueba PG del journal.

PS-06: montar LongitudinalMemory no es suficiente. Demuestra el recorrido real fuente autorizada → evento → ingestión → persistencia → recuperación → pack de contexto → consumidor pertinente. Garantiza aislamiento por actor y tenant, procedencia, revocación, retención, idempotencia y presupuestos. No duplicar FiveMemories ni introducir indiscriminadamente información en los prompts.

PS-07: compilador único endurecido. Preservar corpus, cuarentenas, identidades, relaciones, referencias, proyecciones y conocimiento. Los cambios de digest requieren re-staging y reaprobación gobernada.

PS-09: la descripción actual es incorrectamente reducida a guardas de suma. Reconciliar CapabilityRunner por garantías acumulativas de TRANS, VIVA y AGNTES: contrato válido, capability ID, bundles no ambiguos, autoridad, aprobación, operación, attemptId, fencing, CAS, idempotencia y revalidación antes del efecto. Un outcome incierto nunca permite reintento ciego.

PS-10: actualmente mezcla preimágenes de Outcome con SOPExecutor. Separar correctamente ambas fronteras. Outcome debe preservar la semántica de incertidumbre y reconciliación. SOPExecutor debe preservar conjuntamente admission fence, versión, publication digest, respuesta humana y aprobación ligadas al paso exacto, reanudación e idempotencia de propuestas de comunicación.

PS-11: corregir la regex de vídeo y mantener los casos negativos. Aplicar una revisión focalizada de escapes y parametrización en los mecanismos afectados, no una reescritura masiva.

PS-12: cubrir todos los errores reales de compilación del candidato, incluyendo actions.ts, otel, lifecycle, runtime-binding, service, PDP y outcome cuando corresponda. Reconciliar contratos, no silenciar TypeScript mediante casts inseguros.

PS-13: separar configuración, identidad de credenciales, políticas JEV, montaje y certificación externa. OPEN_ROUTER_API_KEY y OPENROUTER_API_KEY son credenciales diferenciadas según el founder. No unificarlas automáticamente.

La política de egress JEV debe proceder de la autoridad nativa y ser deny-by-default. No fabricar un proveedor de políticas permisivo para activar el clasificador.

## C. Recuperación del potencial funcional

Procesar L1–L8 de R05 rev2 como un ledger de capacidades, no como una orden indiscriminada de activación.

Para cada capacidad determinar: IMPLEMENTED, TESTED, MOUNTED, CONNECTED, PROPAGATED, CERTIFIED.

Memoria longitudinal, JEV, Slow, catálogo FRACTAL, profesionales AGNTES, verify:slice, evidencia prompt.rendered y auditoría de idempotencia.

Revisar los consumidores reales de prompt.rendered antes de afirmar que nadie consume esa evidencia. No crear un consumidor redundante.

Las 231 claves duplicadas de audit:idempotency deben clasificarse entre reutilizaciones legítimas, colisiones y defectos reales. No convertirlas automáticamente en 231 correcciones.

Las capacidades profesionales G01–G49 requieren conexión y propagación efectiva, no solamente compilación de drafts.

Lo que exceda materialmente el alcance de los patchsets se documentará como intervención adicional propuesta. Continúa con los trabajos independientes sin detener toda la campaña.

## D. Infraestructura y APIs

Disponemos de JEV, DeepSeek mediante OpenRouter con credencial diferenciada, MetaMuse Contributor, Anam, ElevenLabs, GPT Image, Google y WhatsApp.

GitHub es la fuente prioritaria de secretos y Doppler actúa como espejo según nuestra política. Dispones de Freebuff conectado a Doppler.

Contrasta los entornos y nombres existentes sin imprimir, copiar ni versionar valores de secretos.

No interpretes la ausencia de una clave en una sola configuración Doppler como ausencia global de credenciales.

Antes de declarar inexistente un adaptador, comprueba los repositorios y ramas pertinentes en solo lectura. No desarrolles integraciones nuevas fuera del alcance autorizado.

WhatsApp ya recibe mensajes. Preserva ese recorrido y sus garantías. No envíes mensajes reales ni consumas servicios externos de pago.

## E. Coreografía de ejecución

1. Candidato separado y reconciliación estructural de los linajes.
2. Corrección de defectos y contratos de compilación.
3. Consolidación de CapabilityRunner, Outcome y SOPExecutor.
4. Compilación, publicación y composición profesional gobernada.
5. Conexión de capacidades latentes y configuración existente.
6. Testing focal, transversal, secuencial y hardening.
7. Recertificación integral del SHA final.

Ajusta el orden concreto por dependencias reales. Conserva los 13 IDs de patchsets y registra sus revisiones y operaciones.

No crear un segundo kernel, runtime, bus, grafo, sistema de memoria, compilador u orquestador.

Slow propone, kernel autoriza, runtime ejecuta, Fast comunica y Observer observa.

## F. Pruebas y certificación

Completar las suites pendientes de AGNTES y FRACTAL, usando lotes si hay restricciones de recursos.

Ejecutar instalación frozen, typecheck, build:server, pruebas TRANS, VIVA, Cognition V2, FRACTAL, AGNTES y los consumidores pertinentes.

Ejecutar pnpm gate antes de gate:cognition-v2.

Repetir las pruebas de PostgreSQL, incluida la prueba roja del conjunto 33/34, preservando todos sus invariantes de concurrencia, aislamiento y rollback. No trasladar certificados de un SHA a otro.

Conservar la matriz de 66 intersecciones y los recorridos T00–T07. La certificación debe demostrar composición, no únicamente éxito de suites aisladas.

## G. Inteligencia de ingeniería y publicación

Normaliza las cifras de incidencias y causas desde los logs. Distingue defectos, deuda de pruebas, configuración, falta de montaje y desarrollo inexistente.

Actualiza la segunda coreografía con un diagnóstico vigente y una historia explícita de las conclusiones refutadas.

Publica también los informes C00–C07, R01–R04, SEAM-TESTS y logs sanitizados pendientes en la rama documental de resultados. Mantén los esqueletos originales del diseño y un índice que resuelva la ubicación efectiva de los informes.

No dediques tiempo a corregir diferencias editoriales irrelevantes como «consolida» frente a «consolidan».

Trabaja en commits locales granulares sobre convergence/rondaII. Resuelve la publicación autenticada mediante un mecanismo Git o API autorizado, preservando historia, blobs y trazabilidad. No expongas credenciales ni declares publicado lo que solo existe localmente.

## H. Entregables y límites

Entrega R06 y R07, con:

- Patrimonio preservado y recuperado.
- Causas raíz corregidas.
- Capacidades conectadas y propagadas.
- Complejidad eliminada sin pérdida funcional.
- Garantías verificadas y pruebas pendientes.
- Madurez empresarial y límites reales.
- SHA, commits, patchsets, evidencias y rollback.

Distingue GO_CORE de NO_GO_CORE y de cualquier autorización operativa real.

CODE y sus repositorios hijos continúan estrictamente READ_ONLY. No instalarlos, compilarlos, testearlos ni integrarlos.

No modificar main ni ramas fuente. No desplegar. No iniciar TRAINING ni dogfooding real.

Cuando el founder ordene comenzar C08, tienes autorización para ejecutar las intervenciones delimitadas y corregidas en este mandato. No solicites aprobación para cada corrección mecánica. Escala únicamente contradicciones arquitectónicas, ampliaciones materiales, efectos externos o decisiones irreversibles.

Comienza C08 al recibir la orden de lanzamiento. Trabaja en macroturnos. Queremos ingeniería ejecutada y certificada, no otra campaña de planificación.
