# CODE — C00/C01 · Baseline y cartografía inicial
Fecha: 2026-11-30. Estado: C00 completado en alineación documental; C01 primera pasada estática, pendiente de auditorías focales de contratos y wiring. Ningún GO de producción. Mandato: convertir Agntia Code en entorno de trabajo profesional real del fundador, incluyendo coding, ciberseguridad, diseño digital integral, vídeo y artifacts. No alterar padre, main, FRACTAL, VIVA ni AGNTES; esta rama sólo prepara investigación, simulación y coreografías hasta la convergencia. Desarrollo independiente de hijos permitido según mandato y sus reglas; webdesign/webstudio sólo lectura por defecto, no tocar su main. No desplegar ni contratar recursos.
 
## Fuentes fijadas
| Repositorio/rama | SHA observado |
|---|---|
| agente/main | cd2eaa1db5e5e11aeb9dc4074dddcd206db36bc2 |
| agente/campaign/actors-fractal-consolidation | b4158e9a0bb85325267cbee5363b792944ca0ba8 |
| agente/integration/viva-codex | 7dbc4233493f2b2cbe963eac4eec7489b3253ae4 |
| agente/campaign/agntes-canonical | 6b681186c5ac2dc9a71f797a61ef35db94bfd20b |
| agente/campaign/agntia-code-sandbox | 18831f709e84793939340af5dc87a2f7662c97ea |
| agntia-iadev/main | 67b6671b0aff8b40e2710535cde0ea6601f337cf |
| agnte-sandbox/main | b2f6d8c0f8c7dd20a20e2e7b45c50a23ded99b0f |
| agntia-iamotion/main | 8ac97471d853785375e2bd94a8a1b0ca4b0a4b0f |
| agntia-ciberseguridad/main | 424c8e23c73fca45a005d1f5b065678d2cda02ca |
| agntia-video/main | 0af2c5bb442e3c9fc55d7fc6d9455b3d571a8ff7 |
| agntia-webstudio/main | 4820fce9566601ff09f3a3039c7acaa934ff523c |

Organización uniscrolliabrain-cloud. Nombre agntia-webdesign no localizado (404); agntia-webstudio sí existe. No inferir identidad de ambos ni escribir en ninguno. Revisiones observadas no son revisiones desplegadas ni evidencia de ejecución.

## Alineación y dependencias
- README.md, readme_actual.md, agntes_readme.md y SOP_CODE_AGENTS.md v1.2 son fuentes rectoras del padre; se han inspeccionado las entradas y apartados relevantes, no todos los archivos enlazados. Slow propone, kernel valida/autoriza, runtime ejecuta, Fast comunica, Observer observa. JEV no concede autoridad. La identidad profesional es rica pero no un ejecutor; no asociar automáticamente permisos a Pedro ni a un rol. Los circuitos convencionales no requieren LLM innecesario.
- FRACTAL: docs/actors/MASTER-INTEGRATION-HANDOFF.md; 217 declaraciones/216 IDs, 106 superficies nominales, 36 SOP candidatos, 96 declaraciones residuales, sin certificación. Leer code-sections.json y reconciliar IDs nativos antes de fijar contratos. No duplicar compiler, publicación, identidad ni ontología.
- VIVA: docs/viva/consolidation/07-EXECUTION-LEDGER.md, C08-H08 IN_PROGRESS/NOT_VERIFIED, 43/53 abordados según ledger; siguiente C09-H01. Nuevo ActorScreenReader y catálogo no significan datos completos ni permisos; seis espacios profesionales y scope/revocación. No importar H08 como contrato de Agntia Code sin identificar si aplica. Reutilizar autoridad, CapabilityRunner, outcomes, bus, evidencia, sesión, views y observabilidad al consolidar. No atribuir pruebas históricas a HEAD.
- AGNTES: docs/agntes/README.md y HANDOFF-FRACTAL-INFORMATIONAL.md; A01–A40 revisables, la ampliación DATA/VIEW/INT se retiró al constatar cobertura de diseño. Consumir sus decisiones, no crear un backlog rival. Cuatro megaapps de 18 workspaces y 34 adicionales, 106 nominales. Apps/web activo; UI Lab histórico como evidencia de diseño, no fuente productiva ni destino de wiring.
- SOP v1.2: cada microprompt define lecturas, entregable, transición y gate. Separar diseño, aplicación y verificación; sincronización humana y ejecución durable no significan que los Markdown sean ejecutores. Conservar evidencia original; cambios de SHA invalidan sólo verificaciones dependientes.

## Motores: preservación, límites y primer criterio de cierre
| Motor | Evidencia actual | Decisión y gate independiente |
|---|---|---|
| IADev | README-KNOWLEDGE-ENGINE.md: src/iadev parser, SQLite FTS5, catálogo, API y provider protocol; typescript/ SDK; HEAD handoff C01 | Leer docs/operations/AGENT-HANDOFF.md y ramas antes de programar; certificar recuperación con procedencia, límites y evaluación; no segundo RAG empresarial. |
| Sandbox | README, src/{contracts,coordinator,docker-spec,index}.ts, tests/foundation.test.ts | DevelopmentCoordinator en memoria, provider fake; dockerLaunchArgs sólo argv, no Docker real. Falta proveedor/worker, CAS, broker Git, ejecución, límites, package limpio y lockfile. No duplicar autoridad ni persistencia durable del padre. |
| IAMotion | README, src/{factory,integration,llm,sdk}, package.json y lockfile | Fase 1 integrada según README, no certificada; respetar main único y fases archivadas. Revisar FreeBuff handoff y pruebas, certificar assets/render/SDK; fase 2 reservada. |
| Ciberseguridad | README y docs/operacion-actual; Python/FastAPI + SDK TS server-only; último fix de tests; padre instala file:vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz | Identificar diferencia paquete/HEAD y consumidores. Certificar vertical de activos autorizados, evidencia, revisión/remediación y rollback. NO_GO según README, corroborar status y suites actuales. |
| Video | README, Python/FFmpeg, typescript/{client,hono,agents,types}.ts, Dockerfile | MVP descrito, paquete @agntia/video sin npm; probar montaje/render/export de fixtures e integración SDK, separar publicación de generación. |
| WebStudio | README, docs 01–13, library; raíz sin código de aplicación, HEAD C15 de planificación | Sólo lectura. Consumir Intent-to-Production, Knowledge Fidelity, instalación y gates P0. No crear implementación alternativa mientras fundador trabaja. |

## Padre: puntos reales de lectura y reutilización
- package.json: dependencia vendor cyber; scripts test:computer, gate, verify:slice, build:server. No evidencia aquí de instalación de los otros cinco motores.
- apps/server/src/{computer.ts,computer-routes.ts,computer-tools.ts,files.ts}; apps/computer/{Dockerfile,files.py,smoke.test.ts}; packages/domain/src/computer.ts representa provider Docker, network disabled, command exit/stdout/stderr. Auditar permisos, persistencia, aislamiento y ciclo de vida antes de elegir proveedor; no montar socket/volumen del API en código no confiable.
- apps/server/src/engine/capabilities/{bootstrap,registry}.ts y execution/{capability-runner,executor,outcome,tool-executors}.ts; packages/domain/src/{capability,execution-context,runtime-outcome,sop,view-envelope,views,workspace-spec}.ts. Son candidatos de integración, no contratos certificados aquí.
- apps/server/src/engine/views/{resolver,workspace-adapter}.ts y routes/{views,workspaces}.ts; verificar reconciliación con VIVA. packages/integrations/src contiene adaptadores Google, Meta, Resend, PDF, vault, otros; no confundir API externa con autoridad.
- Rama antigua sandbox padre (18831f7): packages/domain/src/code-sandbox.ts, tests/code-sandbox-contract.test.ts, workflow y README. Pilot fijo agente/main; no proveedor. Congelado, consultar y reconciliar con hijo sin fusionar. 
- Hallazgo crítico: el contrato padre anterior y el hijo tienen modelos propios; no intentar instalarlos los dos como capas de autoridad. Diseñar traducción después de consolidación; probar hijo sin importar el padre.

## C01 · Cartografía de las 18 secciones activas
Fuente: apps/web/src/config/visual-composition.tsx carga code-v1/CodeApp.tsx (1922 líneas); code-data.ts (855) declara inventario sintético ORG interfaz-demo. CodeApp importa fixtures directamente, RepoCtx toma REPOS[0], acciones muestran avisos simulados; no backend según encabezado. Editor construye lista de archivos y snippets locales; TerminalView simula comandos. LocalStorage agntia_code_repo y agntia_code_env requiere auditar scope al migrar; no es evidencia de fuga actual. No modificar UI, CSS, navegación, split pane ni dock. No usar mock como fallback silencioso en modo real.

| id / función | Fuente futura candidata (no contrato) | Evidencia mínima del circuito |
|---|---|---|
| estudio / Home | sesiones, trabajos, checkpoints | estado verificable con run y corte temporal |
| proyectos / Projects | proyectos/tasks y dependencias | proyecto autorizado y entregables versionados |
| chats / Chats | thread y turn journal | hilo persistente y causalidad |
| agente / Agent | contexto profesional + propuestas/receipts | propuesta no confundida con ejecución |
| editor / Editor | sandbox lectura/CAS/diff | archivo, SHA, revisión, conflicto explícito |
| terminal / TerminalView | Computer o provider aislado | operación, timeout, exit, output acotado |
| repositorios / Repos | GitHub read adapter | repo ID, visibilidad, revisión/frescura |
| ramas / Pulls | Git refs y PR | base/head SHA, estado y revisión |
| revisiones / Review | diff, pruebas, approvals | artefacto exacto, decisión y autor |
| despliegues / Deploys | CI/proveedores | SHA desplegado, entorno, health; no promover |
| infraestructura / Infra | inventario y probes | fuente, estado, instante, scope |
| dominios / Domains | DNS/proveedor | registro verificado, no mutación implícita |
| datos / DataView | recursos/persistencia | estado y métricas autorizadas, sin contenido secreto |
| entornos / Env | vault y readiness | disponibilidad y metadata, nunca valores |
| pruebas / Tests | CI/sandbox test receipts | SHA, comando/perfil, exit, evidencia |
| observabilidad / Logs | telemetría y receipts | correlación, costes medidos, desconocidos explícitos |
| academia / Academy | IADev y conocimiento autorizado | fuente/revisión, evaluación y procedencia |
| bitacora / Journal | commits, checkpoints, decisiones | append-only lógico, autor, revisión |

Los 18 son superficies, no 18 nuevos almacenes, endpoints o SOPs obligatorios. A07/C07 profundizará por componente, interacción, fuente, estado, permisos, latencia, evidencia, fixture y prueba. ObservabilityApp es otra metaapp: no duplicar telemetría. Diseño digital, seguridad y vídeo pueden manifestarse como trabajos y artifacts en las secciones existentes; investigar espacios especializados antes de proponer nuevas interfaces.

## Coreografía y checkpoints
C00 alineación → C01 mapa focal → C02 Sandbox/Computer → C03 IADev → C04 Cyber → C05 diseño digital (IAMotion/video, WebStudio lectura) → C06 Artifacts/vibe coding → C07 proyecciones → C08 coreografías → C09 simulaciones y diagnóstico → C10 rebase de integración sólo tras cierres → C11 certificación/deploy autorizado.
C02-C06 pueden progresar independientemente cuando la base y mandato del hijo lo permitan. C07-C09 diseño/simulación no aplicable. C10 exige SHA consolidado, reconciliación de contratos, conflictos, dependencias, gates y autorización del fundador; no escribir hunks definitivos del padre antes. C11 no depende sólo de compilar: pruebas negativas, restart, replay, aislamiento, revocación, provenance, no duplicación y promoción verificada.
Checkpoint actual: C00 alineado; C01 inventario inicial, no auditoría exhaustiva; pruebas NOT_RUN; ninguna mutación de código, hijos, main o producción.

## Microprompt de transición — C02 (tras validación del fundador)
1. Fijar HEAD de agnte-sandbox y leer README, docs/architecture.md, package.json, .github/workflows, src/* y tests/*; recuperar fuentes y permisos de branch. En agente leer Computer y routes/tools, Dockerfile y smoke, revisar branch sandbox congelada y los contratos nativos de VIVA relevantes (lectura).
2. Entregar comparación operación por operación: prepare/read/replace/diff/test/commit/push/close, estado/durabilidad, sandbox real vs spec, identidad/actor/principal, credenciales, límites, logs, receipts, egress, storage y rollback. Identificar piezas reutilizables; no copiar contratos incompatibles. Revisar fallos de concurrencia y caducidad en coordinator.
3. Diseñar y aplicar en rama propia del hijo un incremento independiente acotado (lockfile y pruebas reproducibles, proveedor si la evidencia lo permite), con mocks y pruebas adversariales defensivas locales. No ejecutar Docker sobre API productiva, ni usar secretos reales. Si no hay runner, marcar NOT_RUN, conservar test y gate, no simular resultados. No habilitar push real ni contratar proveedor.
4. Persistir report con SHA, archivos, pruebas exactas, resultados, límites, próximo checkpoint. Continuar el trabajo autorizado hasta barrera real; revalidar HEAD antes de cada escritura. No modificar el padre excepto documentación CODE.
