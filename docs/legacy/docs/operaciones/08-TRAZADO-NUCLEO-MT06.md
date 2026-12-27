# MT06 — SOPExecutor, Pattern Factory y composición

Fecha: 2026-12-13. Snapshot analizado: ae3a0d13539fda9dbb7f737b849891c594ab1529. Continuación de [MT05](07-TRAZADO-NUCLEO-MT05.md). Análisis estático, sin cambios funcionales.

## Descubrimientos

| ID | Evidencia |
|---|---|
| D066 | PatternCompiler expande referencias exactas id/version en secuencia; 200 definiciones, profundidad 8, 50 pasos, rechaza ciclos, repetición de definición, pasos duplicados y referencias futuras. No es DAG ni recursión libre. |
| D067 | Resultado SOP inactive, authority none. AgentService monta PatternCatalog y PatternCompiler; POST patterns/compile devuelve propuesta a owner activo. |
| D068 | PatternCatalog deriva sopCompatible y sopGovernedPath del contrato y de sop-fence; compilador rechaza pasos sin ruta gobernada. |
| D069 | Digest del draft vincula definiciones, revisiones y digests de capacidades, bundle y publicación; referencias limitadas a input/state/pasos anteriores. |
| D070 | stageApprovedPattern conserva SOP inactivo, exige aprobación exacta y draft; activateApprovedPattern exige otra aprobación, CAS, dependencias vigentes y evento staged en transacción. reconcilePatternActivation contrasta evento comprometido y registros ante resultado incierto. |
| D071 | SOPExecutor revalida definición, principal, membresía, rol, publicación y fence, antes y durante ejecución. AgentService comprueba role.sops y allowedTools al admitir. |
| D072 | packages/domain/src/sop.ts usa enum cerrado de herramientas. No asumir que IDs arbitrarios C8 sean componibles por este contrato. Procedure V2 del AuthorityGate es otro recorrido existente; distinguir ambos y preservar equivalencia antes de consolidar. |
| D073 | sop-fence.ts permite ruta directa acotada a lecturas/interacción idempotente; adaptadores de efecto gobernados explícitos save_artifact y code_run. No ampliar allowlist para aparentar instalación. |
| D074 | SOPTriggerEvaluator implementa cron UTC y coincidencia de correo, dedupe por bucket/mensaje y createTask; validar principal y política efectiva antes de automatizar. No afirmar catch-up de ventanas perdidas ni ejecución real de triggers. |
| D075 | domain-publication.ts lee publicación, bundle e historia en una consulta MVCC, valida ontología, relaciones, léxico, versiones y digests; relee publicación tras resolver contratos. Publicación no concede permisos. |
| D076 | PatternDraftStore.prepareFromCandidate vincula candidato de aprendizaje design-only y spec explícita humana mediante hashes; no convierte firma aprendida en procedimiento automáticamente. |
| D077 | Wiring pendiente localizado: servicio monta catálogo/compilador y ruta compile, pero búsqueda dirigida de stageApprovedPattern devuelve definición y patrimonio documental; no se localizó consumidor productivo de preparación/staging/activación. Contrastar montaje completo y convención raw Store vs TenantScopedStore antes de conectar, como advertía CORE05. No considerar fallo de ejecución de capacidades individuales. |
| D078 | CRUD exige If-Match, incrementa versión por cambios de definición y protege publicaciones existentes; la ruta usa relectura y put, no demuestra CAS atómico por sí sola. Revisar middleware y store antes de concluir carrera. Catálogo chat solo lectura filtrada, no autoridad. |

## Valoración
La maquinaria compositiva existe. Hay que separar tres niveles: ejecutar una capacidad C8 por OperationExecutor; componer pasos admitidos por SOPExecutor; descubrir/publicar/activar patrones mediante Pattern Factory. Para dogfooding inicial utilizar los recorridos realmente conectados y no esperar automatización completa de la fábrica. El cierre de publicación y equivalencia de capacidades es una etapa posterior explícita, no razón para construir otro runtime.

Tests localizados (no ejecutados): tests/viva-pattern-integrity.test.ts, tests/viva09-pattern-route.test.ts, tests/core-04/sop-governed-path.test.ts. Cubren integridad de digest, referencias/ciclos, staging inactivo, drift y compatibilidad catálogo/ejecutor. No prueban proveedores reales.

## Fuentes
- [PatternCompiler](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/engine/execution/pattern-compiler.ts)
- [PatternCatalog](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/engine/execution/pattern-catalog.ts)
- [PatternDraftStore](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/engine/execution/pattern-drafts.ts)
- [Publicación](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/engine/execution/pattern-publication.ts)
- [SOPExecutor](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/engine/sop-executor.ts)
- [SOP fence](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/engine/execution/sop-fence.ts)
- [SOP routes](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/skills/sop-routes.ts)
- [Domain publication](https://github.com/uniscrolliabrain-cloud/agente/blob/ae3a0d13539fda9dbb7f737b849891c594ab1529/apps/server/src/engine/capabilities/domain-publication.ts)

Siguiente MT07: montaje C8, paquetes hijos, registro, publicación por empresa y adaptadores externos. Pruebas nuevas NOT_RUN.
