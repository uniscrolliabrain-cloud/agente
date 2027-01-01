# 03 — Trazado de rutas, publicación y pruebas

## Alcance de esta ampliación

Lectura estática adicional de la rama auditada. Se siguieron los consumidores de observabilidad, el montaje HTTP, la factoría de patrones y las pruebas relacionadas. No se ejecutó código, no se instalaron dependencias y no se cambió ningún archivo productivo.

## 1. Publicación de patrones aprendidos: frontera exacta

### Camino que sí aparece conectado

1. `apps/server/src/app.ts` monta `/api/sops/learning` únicamente si `AGNTIA_LEARNING_REVIEW === "true"`.
2. `apps/server/src/skills/learning-review-routes.ts` restringe la revisión al owner del tenant.
3. En decisión `approve`, la ruta llama a `PatternDraftStore.prepareFromCandidate(tenantId, owner, id, specification)`.
4. `apps/server/src/engine/execution/pattern-drafts.ts` comprueba el candidato design-only, exige especificación explícita, compila, guarda draft inactivo y vincula digest del candidato y draft.
5. La ruta registra la decisión approved y devuelve draftId/sopId. La lectura del draft permite revisarlo.

### Camino que no se ha demostrado conectado

- `stageApprovedPattern`, `activateApprovedPattern` y `reconcilePatternActivation` están definidos en `engine/execution/pattern-publication.ts`.
- El código de montaje de `app.ts` inspeccionado no importa ni invoca esas funciones.
- La búsqueda dirigida de consumidores localiza sus usos en la definición y en `tests/viva-pattern-integrity.test.ts`; no se ha localizado servicio HTTP, comando de owner ni consumidor productivo que lleve el draft aprobado a staged/active.
- La prueba de integridad ejercita el ciclo directamente con fixtures. Demuestra que las funciones pueden funcionar en ese test; no demuestra que la aplicación las ofrezca a un owner.

### Conclusión calibrada

CAP-04 se mantiene como brecha de administración P1, confianza alta sobre la falta de wiring encontrado en esta composición. No es correcto decir que el compilador o la lógica de activación no existen: existen y tienen pruebas unitarias. El corte está entre la revisión humana que produce un draft y una interfaz/servicio productivo que orquesta las aprobaciones separadas, staging, activación y reconciliación.

### Implicación operativa adicional

La ruta de revisión es opcional por flag. Con flag apagado no se monta esa superficie. Con flag encendido, la aprobación sigue terminando en draft. El panel/agente debe mostrar estados distintos: propuesta, draft revisable, staged, active, uncertain. No debe mostrar «aprobado» como sinónimo de «SOP publicado y ejecutable».

## 2. Censo de capacidades: consumidor y semántica

- `observation/routes.ts` usa `capabilityCensus()` al crear snapshots para guardar únicamente el total de capacidades. El endpoint de overview/census se construye a través de `cognitiveCensus`; el censo de capacidades no se presenta como autorización en la ruta inspeccionada.
- La función devuelve campos con semántica ambigua: `executors` es el tamaño del mapa genérico, mientras `list[].executor` también considera `POR_OTRA_VIA`. Esos dos valores no miden lo mismo.
- Cuando no hay ejecutores, `withoutExecutor` se vuelve vacío por el guard `executors.size && ...`; vacío significa «no calculado», no «no hay huérfanos».
- Cuando un ID está en `POR_OTRA_VIA`, `list[].executor` es true por pertenencia a la lista, sin demostrar la ruta para el perfil, tenant o superficie concreta.
- La prueba `capacidades-vivas.test.ts` repite la misma regla de excepción y usa regex para detectar presencia textual en SOPExecutor. No elimina la ambigüedad.

Conclusión: CAP-09 es un defecto semántico de observabilidad. No se ha encontrado que el endpoint use ese booleano para autorizar, así que no se clasifica como bypass.

## 3. Bridge de workspaces y contrato de capacidades

La declaración de workspace acepta `inputs` y `outputs`, pero el bridge registra ambos como objetos vacíos. Además:
- Los efectos se proyectan a un único `write` cuando `c.sideEffects` existe; no se conserva su detalle.
- La idempotencia se reduce a `at-most-once` para ese caso y `idempotent` si no hay sideEffects.
- El binding de comando gobernado es un mapa cerrado y el puerto exige binding exacto antes de delegar al Runtime.

No se debe “arreglar” rellenando automáticamente el mapa ni infiriendo un schema de inputs. El problema CAP-02 es pérdida de contrato; CAP-03 es disponibilidad cerrada por diseño. Son dos fronteras diferentes y requieren cambios/test independientes.

## 4. SOP: admisión frente a ejecución

La inspección de `sop-fence.ts` confirma dos criterios:
- La admisión comprueba existencia de contrato, `sopCompatible` y `allowedTools`.
- El resolver `governedSopPath` distingue runner/direct/null; el executor aplica esa decisión de forma efectiva mediante adaptador gobernado o switch directo limitado.

La discrepancia descrita en CAP-07 es una oportunidad de rechazo tardío: un paso puede pasar el fence inicial y no tener ruta efectiva al ejecutarse. La prueba correcta debe demostrar rechazo antes de persistir/encolar, no solo que el worker termina en error.

## 5. Qué evidencia existe sobre claims y receipts

El `CapabilityRunner` es una frontera real de autoridad y no debe ser sustituida por un dispatcher paralelo. La implementación declara perfiles `legacy_v1` y `governed_v2`, claims durables, fences, attempt IDs, fases reserved/dispatching y resultados estructurados. Los adaptadores de `tool-executors.ts` incluyen validación Zod en algunos inputs, deduplicación y clasificación de resultado.

Esta evidencia impide describir el Runtime como «sin gobernanza» o «sin receipts». La auditoría pendiente es granular: por cada capacidad con efecto, comprobar si el camino real pasa por ese runner, si el adaptador devuelve outcome confirmado/accepted/unknown, si existe reconciliación y si la superficie que lo llama respeta el contrato. No se concluye una garantía exactly-once.

## 6. Matriz de lo que falta verificar dinámicamente

| Área | Evidencia estática actual | Verificación pendiente |
|---|---|---|
| Planner | Proyección limitada de contratos en el camino BusinessOS inspeccionado | Inputs reales, schemas, rechazo previo al despacho |
| Workspace bridge | Inputs/outputs se pierden; side effects se simplifican | Round-trip y comportamiento de adaptadores por comando |
| Workspace commands | Mapa vacío y puerto gobernado cerrado | Estado visible y rechazo tipado; no habilitar bindings en esta auditoría |
| Pattern Factory | Owner review crea draft; no se encontró wiring de stage/activate | Test de composición real con doble aprobación y reconciliación |
| SOP admission | Fence no llama a governedSopPath | Rechazo antes de persist/enqueue en cada modo |
| Capability census | Excepciones nominales y unknown representado como vacío | Test de estados present/absent/unknown y perfil |
| CapabilityRunner | Claim/fence/settlement implementados | Auditoría adaptador por adaptador y fallos en ventanas crash |
| Package installation | Evidencia de instalación es opcional en fuente | Cruce de pin, host-port, estado, bundle y ruta ejecutora |

## 7. No hacer durante la auditoría

- No cambiar `POR_OTRA_VIA` para ocultar el síntoma.
- No ampliar `directReadOnly`, `governedAdapters` ni allowlists para conseguir que pasen pruebas.
- No llamar a un draft «activo» ni añadir una ruta de activación sin doble aprobación y reconciliación.
- No convertir schemas ausentes en schemas vacíos válidos.
- No introducir una segunda autoridad paralela al Kernel/CapabilityRunner.
- No ejecutar pruebas contra proveedores reales ni cambiar flags del despliegue.



## 8. Capacidad compuesta investigar-leads: ruta especial y límite de perfil

El registro bootstrap incluye `investigar-leads` como composite. El worker existe y produce un artefacto tipado a partir de fichas ya aceptadas del pipeline; la procedencia de los campos se conserva y el flujo no inventa contacto ausente. Sin embargo, `AgentService` lo despacha desde la rama de tareas SOP mediante `isLeadInvestigation(task)`, antes del SOPExecutor genérico.

La misma rama aplica un guard explícito: cuando `capabilityMode !== "legacy"`, lanza `LEAD_GOVERNED_ADAPTER_REQUIRED`. En consecuencia, el worker no se ejecuta en modos tenant/published. Es un cierre preventivo correcto mientras no exista adaptador equivalente; no debe eliminarse para hacer pasar el test. Se registra como CAP-11.

El worker además no realiza búsqueda de Places: consume fichas ya aceptadas. El stub `UNAVAILABLE_MAPS` falla si se intenta invocar búsqueda. La descripción de capacidad y el catálogo no deben prometer descubrimiento de leads nuevo en este camino.

## 9. OperationExecutor: evidencia positiva de gobernanza para operaciones

`engine/authority/operations.ts` ofrece un camino diferente para tareas `operation`:
- requiere roleId, actorId y tenantId;
- vuelve a leer la decisión aceptada y comprueba su vínculo con tarea, tenant, owner, rol y revisión;
- antes de cada dispatch revalida guard y decisión;
- las lecturas usan `readWithResult`; los efectos usan `runWithResult` del CapabilityRunner;
- valida digest de contrato y claimId en resultados de efectos antes de cerrar la revisión.

Esto demuestra que existe un camino gobernado para operaciones/procedimientos de un paso. No demuestra automáticamente que cada uno de los composites bootstrap `send_email`, `send_whatsapp` o `create_calendar_event` se encuentre conectado a ese camino. El vínculo entre esos IDs y las operaciones debe probarse explícitamente antes de contar sus rutas como disponibles.
