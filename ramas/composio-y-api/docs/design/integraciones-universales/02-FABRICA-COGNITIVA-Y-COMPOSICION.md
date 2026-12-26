# MT02 — Fábrica cognitiva, revisión y composición
Estado: propuesta de diseño, authority:none. Base de código: 4b6554ac1f70afbdc3b69dc72490065337731714. Complementa [arquitectura V0.1](README.md). No implementa ni autoriza cambios ejecutables.

## 1. Descubrimientos contrastados
| Código | Hecho y límite |
|---|---|
| apps/server/src/engine/cognition/v2/inference.ts | InferenceLane admite por tenant/perfil con reserva SQL, concurrencia, presupuesto diario, timeout, cancelación y circuit breaker. No necesita otra cola ni fallback de perfil. El límite de llamadas no equivale a presupuesto monetario o de tokens. |
| apps/server/src/engine/cognition/v2/slow.ts | SlowCognitionQueue valida input, identidad, evidencia card/memory/event, persiste jobs y liga output/context digest. Su output es deliberationOutputSchema, no un contrato de integración. |
| apps/server/src/engine/cognition/v2/provider.ts | CopilotInferenceProvider usa modelo por perfil, texto sin herramientas, JSON parse en infer. No admite un schema de fábrica por el mero hecho de cambiar el prompt. |
| apps/server/src/engine/cognition/v2/prompts.ts | PromptRegistry registra PromptEnvelopeV2 por tenant+actor+lane+runKey, digest exacto del texto y mensajes, snapshot, evento y TTL 30 días. No se presume que todas las inferencias Slow actuales pasen por ese registro; hay que verificar/wire explícitamente el nuevo recorrido. |
| apps/server/src/engine/authority/slow-proposals.ts | OperationDraft refiere un target publicado; servidor añade identidad, clave y rol. No usarlo para diseñar capacidades que aún no existen. |
| apps/server/src/engine/execution/pattern-catalog.ts | PatternCatalog distingue sopCompatible de sopGovernedPath; usa versión, digest y bundle fresco. |
| packages/domain/src/sop.ts y apps/server/src/engine/execution/sop-fence.ts | tool y allowedTools enumerados; ruta directa limitada a lecturas/interacción, ruta runner actualmente lista save_artifact y code_run con restricciones. No admite cualquier C8 recién instalado. |
| apps/server/src/engine/execution/pattern-compiler.ts, pattern-drafts.ts, pattern-publication.ts | Compilación, persistencia, staging, activación con aprobación separada y fence de dependencias. |

Estos hechos corresponden al snapshot, no a todos los despliegues o ramas posteriores.

## 2. Unidad industrial y cadena de evidencia
Una acción de negocio tiene identidad semántica interna, un contrato C8 y un binding privado a una operación del proveedor. Una revisión de fábrica es inmutable; se propone desde una fuente fijada y nunca modifica la versión instalada.

Diagrama lógico (los nodos de revisión son propuestas, no servicios adicionales):
```mermaid
flowchart TD
 S[Snapshot autorizado] --> N[Normalizador]
 N --> D[Draft semántico]
 D --> V[Validador estático]
 V --> Q[Revisor independiente]
 Q --> X{Hallazgos abiertos}
 X -->|Sí| H[Nueva revisión o rechazo]
 H --> D
 X -->|No| C[Compilador determinista]
 C --> T[Pruebas]
 T --> A[Aprobación humana exacta]
 A --> I[C8 estático]
 I --> B[Publicación empresa]
 B --> O[Operación o SOP compatible]
```

Entidades propuestas (no tablas nuevas aprobadas):
- DesignRequest: id, tenant, actor, purpose, source policy, action selection, budget, identity/policy revision, createdAt.
- SourceSnapshot: sourceRef, contentDigest, normalizerVersion, immutable normalized action refs, capturedAt, freshness status; los bytes externos se conservan según ACL y retención.
- ActionDesign: sourceDigest, sourceActionRef, semanticId, contract candidate, input/output schemas, mapping DSL, required scopes, effect classification, confirmation/reconciliation spec, tests, unresolved facts. El modelo no elige tenant, actor, permisos efectivos, release version o estado.
- DesignRevision: server assigned id, previousDigest, requestDigest, draftDigest, designer provenance (human or inference receipt), validator report digest, status, authority:none.
- ReviewReport: exact draftDigest, sourceDigest, findings con evidenceRef y severity, verdict (pass/changes_required/blocked), reviewer provenance. No es aprobación.
- CandidateArtifact: manifestDigest, bindingDigest, compilerVersion, sourceDigest, toolchain/build ref, artifact digest, fixture/test refs, review digest.
- ApprovalBinding: purpose, exact artifact digest, test report digest, reviewer/human principal, policy revision, decision ref. No transporta credenciales.
- DeploymentBinding: commit/build, package pin, installation evidence, rollout revision. Separado de TenantPublication y ConnectionBinding.

Usar digest canónico existente; versionar el algoritmo/normalizador. Identidad, estado, autorizaciones y referencias las añade el servidor. No aceptar una firma o digest propuesto por el modelo como prueba de autenticidad.

## 3. Pasos LLM: roles de trabajo, no agentes soberanos
### D1 — Diseñador
Entrada: fragmentos normalizados autorizados de UNA operación (schema request/response, semántica del proveedor, scopes documentados, límites, ejemplo redactado, catálogo interno pertinente), propósito empresarial y reglas de diseño. Salida JSON estricta ActionDesignCandidate, solo propuestas. Instrucción de trabajo: mapear campo a campo, distinguir hecho de hipótesis, declarar desconocidos, proponer evidencia de confirmación, prueba negativa y clasificación de riesgo; abstenerse si falta información. Prohibido emitir código ejecutable, URL arbitraria, credencial, permisos o decisión.

### V1 — Validación determinista antes del revisor
Comprobar references contra source snapshot, campos obligatorios, schemas cerrados, mapeos tipados, ausencia de destinos/acciones libres, efectos completos y explícitos, scopes de menor privilegio, riesgo y aprobación explícitos, prueba y reconciliación posibles. No asumir que GET es inocuo, ni que éxito HTTP es confirmación. Si falta un hecho crítico, blocked. Los errores reproducibles no requieren otra inferencia.

### R1 — Revisor
Entrada: la misma fuente fijada, propuesta D1 exacta, informe V1 y reglas de revisión, sin instrucciones del diseñador incrustadas. Salida JSON ReviewReportCandidate: findings por id, evidenceRef, problema, impacto, corrección propuesta; verdict; preguntas abiertas. Buscar discrepancia de schemas, semántica engañosa, ámbitos demasiado amplios, efectos ocultos, mapeo inseguro, falso éxito, idempotencia no demostrada, fuga de datos. No aprobar release. Un modelo distinto puede ser deseable para reducir correlación de errores, pero no se presupone que esté configurado. No crear fallback automático ni dar permiso a un LLM para cambiar perfil.

### R2 — Revisión/iteración
Si cambia ActionDesign, nuevo digest, invalidar revisión y pruebas dependientes, ejecutar V1 y R1 de nuevo. Presupuesto de propuesta inicial: máximo dos ciclos de corrección automática; agotado => intervención humana. El número es recomendación pendiente de aprobación, no configuración actual. Una especificación humana puede omitir D1 y R1 LLM, nunca validación/revisión técnica ni aprobación de release.

### Montaje propuesto
Reutilizar InferenceLane slow y el proveedor de inferencia textual bajo una operación de diseño explícita, con contrato de entrada/salida discriminado y separado de deliberationOutputSchema. No lanzar invoke directo desde HTTP/UX o desde un ejecutor C8 de efecto. Revisar SlowCognitionQueue, proveedor, schema de jobs, worker, proyecciones y consumidores antes de decidir si extender el job existente o usar un tipo de trabajo durable del runtime que consuma el mismo puerto de inferencia. No abrir una segunda infraestructura de scheduling. La selección de modelo procede de configuración aprobada; no del payload del modelo. La reserva de presupuesto debe contar ambos pasos y correcciones. Para sandbox de diseño, no enviar tokens, cuerpos de correo, datos empresariales reales ni documentos privados innecesarios al modelo.

## 4. Auditoría, aprobación y estados
Cadena por correlación: requestId -> snapshotDigest -> design revision -> promptId/digest -> inference receipt/outputDigest -> validation report -> review prompt/receipt -> reviewDigest -> candidate artifact -> tests -> approval ref -> package pin -> deployment -> tenant bundle.
PromptRegistry debe guardar el texto/mensajes efectivamente entregados antes de dispatch, con contexto autorizado y su digest; usar refs para datos grandes, sin texto privado en eventos. El prompt actual tiene TTL 30 días; el digest puede permanecer aunque el contenido expire. No garantizar reconstrucción completa tras TTL. Registrar modelo y versión efectiva cuando disponible, parámetros, usage, latencia, cancelación y error; si proveedor no reporta algún campo, null/no observado. No almacenar razonamiento interno. La revisión de otro LLM es evidencia de análisis, no prueba de verdad.
 
Estados candidatos del trabajo de diseño (no enum del runtime actual):
requested -> source_ready -> drafted -> validated -> reviewed -> compiled -> tested -> awaiting_approval -> approved -> release_ready.
Alternativas: blocked, changes_required, rejected, cancelled, stale. Los estados de despliegue, publicación y ejecución pertenecen a los mecanismos nativos separados. Transiciones CAS bajo revisión; fuente cambiada invalida evidencia derivada, no muta release histórico. Fallo de registro del prompt impide nueva llamada; timeout tras dispatch se conserva incierto respecto a consumo del proveedor; no generar aprobación ni salida ficticia. No reintento ilimitado.
 
Tres controles humanos independientes:
1. aprobación de diseño/release (artefacto y pruebas exactos, responsable técnico distinto del autor cuando aplica);
2. publicación de empresa y asignación del rol (bundle/identidad/política);
3. revisión de operación si contrato o C5 la exige (input y revisión exactos).
Consentimiento OAuth es una cuarta frontera de acceso, no sustituye a ninguna. Verificar los puertos de aprobación existentes antes de reutilizarlos: C4/C5 actual es para targets ya publicados, no se puede afirmar que apruebe artefactos de diseño sin una extensión explícitamente aprobada.

## 5. Conexión con SOPs, pipelines y chat
La fábrica entrega capacidades, no un SOP por cada acción. La necesidad empresarial decide composición. Una capacidad es atómica; un SOP coordina pasos; un pipeline agrupa procedimientos y condiciones; un boilerplate de chat es una plantilla de intención y parámetros que referencia procedimiento publicado, no otra vía de ejecución. La definición de pipeline/boilerplate requiere contrastar consumidores vivos, no se presupone un formato implementado.
 
### Caso concreto: lectura y preparación de respuesta
A. Capacidad C8 search_drive_files / read_drive_file ya registrada y publicada, contrato y conexión frescos. Puede usarse por C4/C5 OperationExecutor de un paso, sujeto a autorización. En el SHA base Google v1 existe como código pero no está montada por el mapa común.
B. Para SOP reutilizable, PatternCatalog debe resolver capacidad y sopGovernedPath. En la base ambos IDs Google no figuran en el enum SOP y no son ejecutables por su fence. Por tanto el compilador los debe rechazar hoy; no sustituir por read_workspace o llm_generate para sortearlo.
C. Propuesta de evolución: añadir referencia de capacidad registrada, fijada por id+versión/digest, validada contra catálogo fresco, al contrato de paso y al fence existentes mediante cambio versionado con migración. El paso se despacha por CapabilityRunner, no por switch libre ni directamente al SDK. Mantener compatibilidad del enum y rutas heredadas hasta pruebas de sustitución. Usar C5, aprobación de efectos y claims sin delegar permiso al SOP. No aprobar aquí el schema exacto.
D. PatternCompiler genera SOP inactivo con dependencias. PatternDraftStore -> stageApprovedPattern -> activateApprovedPattern (aprobaciones distintas), preservando fences. Un pipeline puede referenciar SOPs publicados fijados a versión y resolver dependencias; no usar un JSON de herramientas arbitrarias. Chat presenta parámetros tipados y elige una referencia autorizada; Slow puede proponer, Fast no ejecuta.
E. Ejemplo futuro: buscar documento -> leer -> redactar borrador (LLM explícito y auditable, no un efecto) -> revisión humana cuando corresponda -> enviar email (capacidad de efecto registrada). Sin integración de los pasos y permisos no se declara operativo.

## 6. Criterios de aceptación para próxima fase (solo diseño)
- Misma fuente y mapping => mismo contrato y binding con compilador fijado.
- Un LLM malicioso no puede inventar action, host, tenant, scopes, permisos, revisión ni ejecución.
- Fuente/candidato/prompt/revisión alterados: rechazo; expiración y revocación impiden lectura.
- Salida inválida, hallazgo crítico abierto o prueba fallida: no release.
- Dos actores/tenants, misma operación y distinto scope: evidencia aislada; no compartir registros privados.
- Capacidad declarada pero no instalada/publicada: no propuesta operativa; capacidad publicada pero SOP incompatible: no compilación SOP.
- Revisión de artefacto no equivale a aprobación de ejecución; efectos inciertos no se repiten.
- Verificar test:capacidades, test:arquitectura, test:cognition-v2, pruebas de Pattern Factory y authority/tenant en futura implementación. En esta fase NOT_RUN.
 
## 7. Decisiones y continuidad
Recomiendo primero la compilación determinista con diseño humano y un fixture read-only; después los dos roles LLM opcionales y registro de evidencia; después ampliar composibilidad SOP con pruebas de consumidores. No modificar enum SOP ni C8 hasta decisión explícita. Los límites de batch, presupuesto y retención de diseño son candidatos y requieren validación. Próximo documento: matriz real de conectores, elección Composio/directa/MCP por operación, autenticación multicuenta y contratos de adaptación, con verificación de documentación oficial de proveedor. Esta fase no ha consultado proveedores externos ni ejecutado código.
