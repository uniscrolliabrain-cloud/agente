# Auditoría de completitud productiva de AgntiaPro

21 turnos: preparación y 20 auditorías supervisadas. No otra auditoría arquitectónica ni inventario de bugs.

## Contrato obligatorio de auditoría
Responder con evidencia de código y commits a todas estas preguntas:
1. ¿Qué queremos que haga el repositorio terminado en este aspecto, cómo se haría según la policy del repo y qué faltaría?
2. ¿Qué debería existir según las campañas aprobadas?
3. ¿Qué existe realmente y dónde?
4. ¿Qué está implementado pero desconectado, desactivado o incompleto?
5. ¿Qué está simulado, es provisional o solamente declarativo?
6. ¿Qué sucedería si un cliente utilizara hoy esa funcionalidad?
7. ¿Dónde y por qué fallaría?
8. ¿Qué falta construir, conectar, corregir, simplificar o certificar?
9. ¿En qué archivos y símbolos concretos habría que intervenir?
10. ¿Qué dependencias tiene respecto a los otros 19 aspectos?
11. ¿Cómo demostraríamos que está terminado a nivel de producción?

Fijar SHA y fecha del código auditado; inspeccionar commits recientes y distinguir cambios concurrentes. Aprovechar el conocimiento adquirido de TRANS, VIVA, FRACTAL, AGNTES, CODE y convergencia, sin repetir inmersión documental. Taxonomizar subaspectos con objetivo, archivo/símbolo/líneas, montaje, configuración, consumidor, persistencia, autoridad, pruebas y evidencia productiva. Clasificar existencia, integración y certificación por separado: ausente, declarativo, parcial, implementado sin conectar, conectado no certificado, certificado en entorno identificado o desconocido. No inferir ausencia por búsqueda parcial ni producción por clase, endpoint, pantalla o test unitario. Distinguir defecto comprobado, hipótesis, configuración, decisión deliberada y evidencia insuficiente. Identificar primer fallo, impacto y recuperación; proponer secuencia mínima, dependencias numeradas y pruebas de aceptación. Mantener Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica; humanos hacen trabajo humano, personajes representan, hijos aportan operaciones; rutas convencionales sin LLM obligatorio. No duplicar infraestructura. Solo lectura de código; sin despliegues, secretos ni efectos externos. Registrar pruebas ejecutadas o bloqueo. Un turno por aspecto; guardar informe en el mismo documento conservando prompt y esperar supervisión.

## Las 20 prompts

### 01 — [Kernel, invariantes, autoridad y gobierno](01.md)
Una empresa puede operar por chat, interfaz, webhook o tarea programada sin que ningún canal eluda autoridad, aprobación o trazabilidad. Reconstruir PDP, lifecycle, autores causales, snapshots, replay, auditoría y admission fences; seguir app.ts, kernel/kernel.ts, capability-runner.ts, service.ts y rutas convencionales hasta el efecto. Contrastar denegación condicional, revocación entre aprobación y ejecución, reintento tras efecto y caída de auditoría. Verificar que Slow registra propuestas sin adquirir autoridad y que Fast no ejecuta. Gates: denegación por defecto, aprobación vinculada al contenido, replay sin efecto duplicado y evidencia causal íntegra.

### 02 — [Identidad, multitenancy y aislamiento](02.md)
Una empresa instala empleados humanos y representaciones profesionales sin confundir owner, actor, persona, rol y tenant. Seguir autenticación, membership, contexto, PDP, RLS, repositorios DB, colas, caches, artefactos y conectores; comprobar alta, suspensión, revocación y cambio de empresa. Investigar allowlists estáticas de Cognition V2 y bloqueo shared RLS como decisiones de seguridad, no bugs automáticos. Probar dos tenants con identificadores coincidentes, actor revocado durante streaming o tarea y acceso cruzado por rutas convencionales. Gates con PostgreSQL real y rol restringido.

### 03 — [Runtime determinista y ejecución durable](03.md)
Una operación admitida termina o queda en estado recuperable aunque caiga un worker. Seguir createTask, TaskWorker, claims, leases, heartbeats, checkpoints, intent reconciliation, retries, cancelación, cuotas, dead-letter y publishOutcome. Distinguir efecto externo incierto de fallo previo al efecto; verificar idempotencia del proveedor, fencing y concurrencia. Reconstruir una tarea con aprobación, caída tras efecto y recuperación por otro worker. Gates de crash/restart, dos workers, revocación y outcome durable sin duplicación.

### 04 — [Capacidades, herramientas y registro operativo](04.md)
Una empresa solo descubre y ejecuta operaciones realmente instaladas, publicadas y autorizadas. Contrastar registry legacy/tenant/published, contratos, aliases, dispatch provider, handlers, conexión y generation verifier con inventario FRACTAL y repos hijos. Seguir una capacidad de lectura y una de escritura desde catálogo hasta recibo; comprobar esquema, versiones, permisos, conexión caducada y ausencia de handler. No confundir declaración profesional con grant. Gates de catálogo efectivo, rechazo de contrato inválido y ejecución autorizada con recibo.

### 05 — [SOPs, skills, pipelines y Pattern Factory](05.md)
Una empresa transforma un procedimiento recurrente en borrador, revisión, publicación, activación, programación y ejecución reproducible. Seguir catálogo, PatternCompiler, drafts, revisiones, digest, SOPExecutor, skills y checkpoints; comprobar composición sin introducir otro DAG, límites y separación publicación/activación. Reconstruir SOP con aprobación intermedia, cambio de versión y reanudación; investigar persistencia de outcome y diferencias legacy/governed. Gates de revisión fijada, pasos autorizados, recuperación y evaluación del resultado.

### 06 — [Cognición Slow y razonamiento operativo](06.md)
Slow convierte evidencia y contexto en inferencias y propuestas tipadas útiles para el trabajo sin ejecutar efectos por sí mismo. Seguir human-turns, slow.ts, slow-observation.ts, workers, captureAsyncResult, projector y frontera con admisión operativa. Distinguir propuesta epistémica de propuesta de acción; comprobar disparadores selectivos, evidencia, dependencias, cuotas, proveedor, retries y revocación. Reconstruir consulta que detecta oportunidad y deriva trabajo autorizado, y outcome que alimenta aprendizaje. Gates de evidencia verificable, no bucles, no autoridad implícita y recuperación.

### 07 — [Fast, conversación y experiencia LAIA](07.md)
LAIA y representaciones profesionales comunican hechos, incertidumbre, progreso y resultados reales sin inventar ejecución. Seguir frontend chat, AG-UI, selección agentBackend, CognitionV2ChatAgent, ConversationAgent, snapshots, prompt records, streaming, receipts y estados. Fast sin herramientas es intencional: localizar el circuito de delegación sin convertir Fast en ejecutor. Probar petición operativa, aprobación, desconexión y reconexión, cancelación, contexto revocado y proveedor caído. Gates de atribución fiel, continuidad y resultados correlacionados.

### 08 — [Bus, eventos, grafo y propagación transversal](08.md)
Una operación cambia el estado empresarial y sus consumidores pertinentes reciben evidencia consistente sin duplicar efectos. Seguir bus, productores, outbox, consumidores, projector, graph edges, receipts, replay, dedupe y propagación entre runtime, memoria, cards y vistas. Inventariar eventos sin productor o consumidor y transacciones partidas. Reconstruir outcome de SOP hasta vista y cognición; probar duplicados, desorden, caída y revocación de evidencia. Gates de convergencia, causalidad, aislamiento y recuperación.

### 09 — [Las cinco memorias y aprendizaje longitudinal](09.md)
La empresa conserva y recupera experiencia útil con procedencia, ámbito y caducidad; identificar las cinco memorias por sus contratos reales, no inventar nombres. Seguir escritura, lectura, consolidación, longitudinal, human-turn journal, outcomes, índices y recuperación; distinguir memoria de transcript, card y conocimiento profesional. Reconstruir aprendizaje tras varios trabajos y corrección de un dato falso; probar revocación, borrado y aislamiento. Gates de recuperación relevante, evidencia y no contaminación entre profesionales o empresas.

### 10 — [Cards, ontologías, cromos, JEV y verificación](10.md)
La cognición representa observaciones, hipótesis, riesgos, oportunidades, procedimientos, decisiones, outcomes y lagunas sin confundir clasificación con verdad. Contrastar ocho familias, seis polos, diez dimensiones, estado epistémico y lifecycle con schemas, projector, grafo, UI y JEV. Seguir propuesta, verificación, contradicción, promoción y revocación; comprobar productor de egress policy y dependencias de evidencia. Gates de no promoción ilegítima, invalidación transitiva y representación fiel.

### 11 — [Atención, RAG y ensamblaje contextual](11.md)
Cada inferencia recibe contexto pertinente y autorizado: conocimiento profesional, memoria, cards, evidencia y documentos, sin volcar indiscriminadamente datos. Seguir ingesta, embeddings, retrieval, ranking, filtros tenant/actor, context assembly, snapshot y prompt record; distinguir RAG inicial de expansión futura. Probar consulta con documentos contradictorios, evidencia caducada y acceso revocado durante streaming. Gates de procedencia, presupuesto contextual, recuperación medible y no fuga.

### 12 — [Compilador empresarial, instalación y publicación](12.md)
Un fundador crea una empresa operable desde su identidad humana, estructura, profesionales, catálogo y configuración; la instalación es reproducible y versionada. Seguir compiler, manifest, bootstrap, reconciler, publication, activation, domain composition y migraciones; contrastar Mi Empresa con backend y persistencia. Reconstruir alta, actualización, fallo parcial y rollback; comprobar que no se conceden permisos por mera declaración. Gates de instalación limpia, idempotencia, actualización y activación verificable.

### 13 — [Organización fractal, profesionales y empleados humanos](13.md)
La organización asigna responsabilidades reales a humanos y representa especialidades mediante personajes sin crear runtimes autónomos por persona. Contrastar inventario FRACTAL, relaciones parent/peer, perfiles, conocimiento, roles, asignación, transición y seis espacios profesionales. Seguir instalación de persona, delegación a humano, reasignación y revocación; distinguir 216 IDs declarados de operaciones activas. Gates de responsabilidad humana, identidad causal, jerarquía autorizada y ausencia de grants implícitos.

### 14 — [Objetivos, programación, coordinación y evolución empresarial](14.md)
La empresa convierte objetivos en trabajo coordinado, agenda, tareas humanas y SOPs; observa resultados y propone mejoras. Seguir goals, milestones, scheduling, task assignment, approvals, outcomes, CAS y vistas Hoy/Evolución. Reconstruir objetivo comercial con dependencias, plazo, bloqueo humano y replanificación; comprobar que un milestone no se completa por simple texto generado. Gates de calendario durable, trazabilidad objetivo-resultado y actualización concurrente.

### 15 — [Repositorios hijos y capacidades verticales](15.md)
Los hijos aportan operaciones instalables al sustrato común sin duplicar kernel, runtime o identidad. Inventariar los repos reales y contrastar manifests, contratos, versiones, distribución, aliases, permisos, handlers, receipts y rollback; distinguir catálogo previsto de integración efectiva. Seguir instalación y ejecución de una vertical representativa y actualización incompatible. No exigir todos los hijos para el primer producto si la policy no lo exige. Gates de instalación reproducible y ejecución gobernada.

### 16 — [Integraciones externas, canales y proveedores](16.md)
La empresa recibe y responde por canales reales y utiliza servicios autorizados con conexiones por tenant. Seguir WhatsApp webhook y envío, Google, Composio/direct adapters, OAuth, provider routing, signatures, dedupe, refresh, rate limits, retries y receipts. Reconstruir cita por WhatsApp y operación Calendar; distinguir recepción probada de envío certificado. No acceder a secretos ni ejecutar efectos. Gates de sandbox, revocación, errores proveedor y reconciliación.

### 17 — [Megaapps, workspaces y representación profesional](17.md)
AgntiaPro opera, Mi Empresa configura, Code construye y Observabilidad muestra evidencia; los workspaces y seis espacios profesionales proyectan estado real. Contrastar apps/web, rutas, view contracts, permissions, acciones, estados vacíos y errores; UI Lab es referencia histórica, no producto. Inventariar superficies conectadas, fixtures y placeholders sin exigir todas para PMV. Seguir una operación desde pantalla hasta persistencia y vuelta. Gates de navegación, permisos, datos reales y browser E2E.

### 18 — [Agntia Code y sustrato común](18.md)
Code permite trabajar sobre repositorios mediante chat, sandbox, terminal, herramientas y aprobación, con continuidad y aislamiento. Auditar solo lectura por desarrollo concurrente: sandbox Git/Docker, CAS, checkpoints, budget, journal, IADev graph, modelos, gateway, worker/computer y UI plan/code. Seguir tarea de edición, diff, aprobación, test y recuperación; distinguir PMV de capacidades futuras. Gates de aislamiento, rollback, presupuesto y evidencia de cambios; no modificar ramas Code.

### 19 — [Observer, observabilidad, infraestructura y resiliencia](19.md)
Operadores detectan fallos reales, reconstruyen causalidad y recuperan servicio sin que Observer adquiera autoridad operativa. Seguir binding, history, métricas, traces, health/readiness, workers, DB, migraciones, Fly/Vercel y configuración declarada; contrastar señales reales con dashboards simulados. Probar razonadamente caída DB, proveedor, cola y audit sink; distinguir configuración efectiva desconocida de defecto. Gates de alertas, restauración, SLO medible y runbooks.

### 20 — [Convergencia integral, dogfooding y terminación](20.md)
Integrar los 19 informes con el código y commits vigentes; reconciliar hallazgos duplicados y cambios concurrentes. Reconstruir tres recorridos empresariales completos: cita WhatsApp, recuperación comercial y documento administrativo, desde instalación hasta outcome, aprendizaje y representación. Separar PMV dogfooding de producto completo; contrastar C08/R05 como evidencia histórica, no certificación actual. Construir DAG de dependencias, orden mínimo de intervención, gates por entorno y criterio de salida; no inventar porcentajes ni fechas.

## Resultado
Taxonomía de lo funcional, desconectado, parcial, declarativo, fallos productivos, certificación pendiente y desarrollo faltante; orden de terminación y dependencias.
