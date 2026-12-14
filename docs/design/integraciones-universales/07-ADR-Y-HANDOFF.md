# MT07 — ADRs candidatos y handoff de implementación
Estado: DESIGN-ONLY, authority:none. No autoriza programación, merge ni despliegue.
Base de diseño: 4b6554ac1f70afbdc3b69dc72490065337731714.
Contraste adicional de main: 02510d9b6d4210931eb4c7828a044026081239bf.

## 1. Dependencia de convergencia
En la última consulta GitHub del MT07, PR #75 abierto, merged=false, mergeable=false, head 1e8f045ebd0460a9e9e91064b2a756f81ce715b1. El montaje capability-installations.ts del main inspeccionado conserva mapa vacío; CapabilityExecutionContext no contiene owner ni role; sop.ts conserva enum cerrado; sop-fence.ts limita ruta runner a save_artifact/code_run bajo condiciones. No afirmar instalación de AG7, compatibilidad de SOP universal ni despliegue. El PR no se modifica en esta campaña. Antes de implementar, volver a resolver main y PRs, revisar cambios concurrentes y recuperar trabajo ya realizado. No asumir que base_sha mostrado por PR representa main actual.

## 2. ADRs candidatos (todos pendientes de aprobación)
| ADR | Propuesta | Alternativa descartada para el piloto | Condición de revisión |
|---|---|---|---|
| I01 | Un solo runtime, C8 como frontera de ejecución | Router externo con autoridad propia | Cambios de arquitectura del fundador |
| I02 | Composio, API directa y MCP como transportes fijados por operación | Tool genérica con slug/URL de usuario | Operación no expresable sin adaptador manual |
| I03 | Identidad semántica interna y binding privado versionado | Alias implícito por nombre de proveedor | Equivalencia contractual probada |
| I04 | Compilador puro con DSL cerrada y factories estáticas | Eval, código LLM en vivo, hot-load | Necesidad de nueva primitiva revisada |
| I05 | Diseño humano primero, Slow diseñador/revisor opcionales después | LLM obligatorio en dispatch | Evaluación de calidad y coste |
| I06 | Tres aprobaciones independientes: release, publicación, operación; conexión aparte | Autoaprobación por modelo u OAuth | Política explícita de responsables |
| I07 | Identidad tenant/actor/owner/role y cuenta resuelta por servidor | Selección de cuenta por modelo | Delegación formal aprobada |
| I08 | Binding de transporte ligado a revisión/digest de contrato y publicación | Cambio invisible de mapping | Revisar todos los productores/consumidores C8 |
| I09 | Efectos inciertos se concilian, nunca fallback automático | Retry ante cualquier error | Evidencia positiva de ausencia de efecto |
| I10 | Ampliación versionada de SOP/Procedure mediante catálogo y runner | Abrir enum a string sin verificación | Contrastar rutas actuales y migración |
| I11 | Rollout coordinado inicial, sin prometer dos versiones mismo ID | Canary por tenant sin aislamiento real | Necesidad de coexistencia demostrada |
| I12 | Auditoría mediante Store, PromptRegistry, EventBus y proyecciones | Ledger y scheduler paralelos | Carencia demostrada de puerto existente |

## 3. Mapa productor-consumidor
| Productor / contrato | Consumidor relevante | Cambio candidato, no aprobado |
|---|---|---|
| Fuente externa -> snapshot/draft | fábrica de diseño | schemas cerrados, source refs, revisión exacta |
| Slow / InferenceLane / PromptRegistry | diseño y revisión | tipo de trabajo separado de OperationDraft; registrar prompt real previo a llamada |
| CapabilityContract / CapabilityPackage | loader, registry, package-tools, runner | binding digest y contexto mínimo; no secretos |
| Instalador común | API, worker y worker cognitivo | mismo pin y factory estático; recuperar AG7 |
| GoogleAuth / vault / tenant scope | adaptadores y WorkspaceService | resolver multicuenta y generación sin duplicar auth |
| domain-publication / lexicon | CapabilityProvider, PatternCatalog, gate | integridad de publicación y bindings |
| OperationProposal C4 / AuthorityGate C5 | OperationExecutor | target publicado, revisión y decisión exactas |
| CapabilityRunner / outcome.ts | adapters, claims, receipts | conservar CAS/fence, clasificación y reconciliación |
| PatternCompiler / PatternDraftStore / publication / sop-fence | SOP executor, chat catalog | ampliar composición solo con compatibilidad demostrada |
| EventBus / schemas / observation | proyecciones autorizadas | evidencia minimizada y correlación; no autoridad nueva |

## 4. Campaña propuesta: 12 sprints incrementales
Cada sprint exige autorización de implementación, base SHA fijada, lista de consumidores, alcance de cambios y evidencia propia. No se asignan horas ficticias ni se presupone que una persona o modelo ejecutará todo. Separar PRs revisables; nunca abrir diez cambios incompatibles en contratos compartidos simultáneamente.

| Sprint | Objetivo | Entregable y gate | Dependencia |
|---|---|---|---|
| S00 | Reconciliar AG7 y convergencia | Inventario de cambios, montaje C8 común, pin verificado, CI y ruta Google autorizada; si no hay acceso real, NOT_RUN | aprobación de campaña |
| S01 | Fijar invariantes de integración | ADRs aprobados y contrato de identidad, scope, binding y evidencia; mapa de consumidores actualizado | S00 |
| S02 | Inventario semántico P0 | Fuente exacta y versiones de acciones; reconciliar workspace/registry/lexicon sin aliases implícitos | S01 |
| S03 | Compilador puro | Snapshot/draft/mapping schemas, determinismo, fixtures y rechazos; sin red ni instalación | S01-S02 |
| S04 | Paquete piloto de lectura | Reutilizar Google read, validar output, instalar y probar vía C8 sin atajos; dos tenants/dos cuentas | S00-S03 |
| S05 | Puerto de conexión | Identidad multicuenta, revisión, revocación y ACL de recursos sobre vault y auth existentes | S01-S04 |
| S06 | Composio piloto | UNA acción read-only con versión, cuenta exacta, catálogo validado y prueba real autorizada | S03-S05 |
| S07 | MCP piloto | UNA herramienta read-only de servidor fijado, resultado estructurado y drift probado | S03-S05 |
| S08 | Efecto externo | Una operación aprobada con claim/receipt, cancelación, confirmación y reconciliación; sin doble envío | S04-S06 |
| S09 | Fábrica cognitiva | Slow diseñador/revisor opcionales, inferencia registrada, output tipado, revisión humana y límites | S03, S04, S06 |
| S10 | SOP y chat | Contrato versionado de paso registrado; Pattern Factory y ruta C5/runner, parámetros validados, pruebas de consumidores | S04, S08 |
| S11 | Operación y retirada | Drift, rollout, rollback, revocación, webhook y conciliación; dogfooding de un recorrido P0 real | S06-S10 |

Sprints de escritura financiera o privilegios críticos quedan fuera del piloto. No programar decenas de proveedores antes de verificar aislamiento y ciclo de vida de una lectura y un efecto. S06 y S07 pueden avanzar paralelamente solo después de contratos compartidos aprobados. S09 no es requisito para ejecutar capacidades ya instaladas. S10 no exige inventar un runtime de pipelines: si la composición nativa no admite el caso, conservar diseño-only hasta decisión.

## 5. Pauta para cada agente de implementación
Lee README, AGENTS, manual de arquitectura/kernel/runtime/empresa/capacidades/integraciones y los documentos 01-07 de esta campaña. Fija SHA main, identifica cambios concurrentes, consulta contratos y consumidores vivos. Ejecuta solo el sprint asignado. Recupera código existente antes de añadir otro mecanismo. Toda propuesta de modificación compartida exige revisión. No tocar secretos, tenants productivos, scopes, despliegues o merges sin autorización. No crear un segundo kernel, store, bus, registro, cola, approval system ni runner. No declarar éxito a partir de HTTP 200, tests con mocks o manifiestos instalables. Al concluir deja informe con SHA, archivos, decisiones, comandos y resultado PASS/FAIL/SKIP/NOT_RUN, riesgos y evidencia verificable. Si hay un blocker, detener el tramo afectado sin fingir completitud.
 
## 6. Gates verificables
G0 diseño: responsable aprueba ADRs relevantes y alcance exacto.
G1 compilación: pnpm install --frozen-lockfile, pnpm typecheck y suites focales existentes contrastadas con package.json; pruebas nuevas negativas y regresión, sin dar por supuesto comandos que no existan.
G2 integración: registro y ejecutor C8, pin, montaje API/worker/cognitivo, entorno aislado con persistencia real, decisión/claim/receipt o lectura tipada, CAS/fence y revalidación.
G3 seguridad: dos tenants/dos cuentas, rol revocado, ACL, conexión cambiada, payload hostil, drift, timeout, replay, cancelación, presupuesto, no fuga de secretos.
G4 proveedor: cuenta sandbox autorizada, evidencia real de identidad, versión, respuesta y confirmación; si no hay credenciales o acceso, NOT_RUN, no simular.
G5 dogfooding: bundle publicado, rol permitido, ejecución real y evidencia autorizada; comprobar reanudación, retirada y recuperación. Sin aprobación de producción.
No-go: gate requerido fallido, autoridad ausente, dependencia no integrada, discrepancia de SHA, credencial ambigua, efecto incierto sin protocolo de conciliación o ruta de ejecución paralela. Revisión humana no sustituye pruebas, ni un test sustituye autorización.

## 7. Decisiones que debe revisar el fundador
1. Aprobar o corregir I01-I12, particularmente alcance del contexto C8, binding de transporte y evolución SOP/Procedure.
2. Elegir acción Composio y servidor MCP de piloto tras verificar disponibilidad y cuenta sandbox.
3. Definir autoridad de aprobación técnica/release y política de publicación por empresa; no confundir con actions.approve.
4. Elegir límites de DSL, presupuestos LLM, frecuencia de drift y retención; valores de documentos previos son propuestas.
5. Autorizar campaña de implementación separada cuando se desee. Esta rama es exclusivamente de diseño.

## 8. Índice de entrega
- [01 Arquitectura](README.md)
- [02 Fábrica cognitiva](02-FABRICA-COGNITIVA-Y-COMPOSICION.md)
- [03 Transportes y conexiones](03-TRANSPORTES-Y-CONEXIONES.md)
- [04 Catálogo y pipelines](04-CATALOGO-SEMANTICO-Y-PIPELINES.md)
- [05 Compilador](05-COMPILADOR-CONTRATOS-Y-ADAPTADORES.md)
- [06 Ciclo de vida y recuperación](06-CICLO-DE-VIDA-Y-RECUPERACION.md)
- 07 ADR y handoff (este documento).

Cierre de primera ronda de diseño, no certificación: inspección estática selectiva, recuento documental, decisiones candidatas y plan. Tests NOT_RUN. No nuevos secretos, conexiones, releases, código ejecutable ni cambios de permisos. No se ha comprobado exhaustivamente la disponibilidad comercial de todas las acciones ni realizado merge. Próximo paso, solo si se pide ampliar diseño: especificaciones de casos de uso P0 y revisión de coherencia cruzada. No comenzar programación por una señal de continuación del diseño.
