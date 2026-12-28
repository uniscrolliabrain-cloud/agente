# Auditoría Independiente Muse — Coherencia Transversal de AgntiaPro

**Auditor**: Muse (auditor técnico independiente)  
**Fecha**: 2026-12-28  
**Repositorio**: uniscrolliabrain-cloud/agente  
**Commit base auditado**: `252f7fd` (Merge pull request #282 from uniscrolliabrain-cloud/feat/estudio-creativo)  
**Rama de auditoría**: `audit/muse-coherencia-transversal`  
**Worktree**: `/tmp/agente-worktree-muse-coherencia`  
**Modo**: Solo lectura + documento de auditoría. Sin modificaciones de código, configuraciones, secretos ni servicios.

## 1. Resumen ejecutivo

AgntiaPro presenta una arquitectura deliberadamente diseñada para separar propuesta cognitiva, autoridad del kernel y ejecución del runtime. El código y la documentación de `docs/manual/` (especialmente 07-KERNEL.md y 09-COGNICION.md) reflejan consistentemente el principio de que actores (Laia, Juan, Marcos, etc.) son identidades, roles y perspectivas conversacionales, no runtimes independientes con autoridad propia.

**Hallazgos principales**:
- Existe un Event Bus durable (StoreSink append-only con secuenciación y deduplicación).
- Cognition V2 implementa FiveMemories, LongitudinalMemory con procedencia, projectores de receipts y atención.
- Kernel mantiene aislamiento por tenant y turnos/thoughts.
- SOPs tipados existen y se vinculan a posiciones, pero se declaran como descriptivos (no auto-ejecutables por identidad de actor).
- Numerosos tests cubren kernel, eventos, cognición y contratos.

**Limitaciones de esta auditoría**:
- Revisión basada en estructura de código, lectura selectiva de implementaciones clave y documentación. No se ejecutaron tests ni se trazaron todos los escenarios end-to-end en runtime.
- No se verificó conectividad completa de todos los productores/consumidores en todos los flujos.
- Documentos específicos `docs/pendientes/COHERENCIA-TRANSVERSAL.md` y `COHERENCIA-TRANSVERSAL-AUDITORIA-2.md` no existen en el commit auditado.

**Conclusión provisional**: La infraestructura de verdad operativa compartida, autoridad del kernel y memoria profesional está presente y alineada con la visión. La coherencia transversal completa (recuperación fiable de experiencias profesionales a través de capacidades) requiere validación end-to-end adicional y cierre de posibles puntos de desconexión.

## 2. Método y límites

- Clonado shallow del repositorio público.
- Creación de worktree aislado y rama `audit/muse-coherencia-transversal` desde `main` @ `252f7fd`.
- Exploración de estructura monorepo (`apps/server/src/kernel`, `engine/`, `engine/cognition/v2`, `engine/events`).
- Lectura de implementaciones clave: Kernel, EventBus, StoreSink, FiveMemories, LongitudinalMemory, SOP executor, manuals de arquitectura.
- Búsqueda de consumidores de eventos, tests relacionados.
- No se modificó código de aplicación. Solo este documento.

## 3. Inventario de arquitectura (evidencia)

| Componente | Ubicación principal | Estado observado | Notas |
|------------|---------------------|------------------|-------|
| Kernel | `apps/server/src/kernel/kernel.ts` | Presente | Tenant isolation, turns, thoughts, atomicity opcional |
| Event Bus | `apps/server/src/engine/events/bus.ts` + `sinks/store.ts` | Durable | Append-only, sequencing, dedupe, schemas, tenant resolution |
| Cognition V2 | `apps/server/src/engine/cognition/v2/` | Extenso (57 archivos) | Runtime, memories, longitudinal, receipts, graph, attention, JEV |
| SOPs | `packages/domain/src/sop.ts` + `engine/capabilities/professional-sops.ts` + `sop-executor.ts` | Tipados y vinculados | Descriptivos; fencing de capacidades |
| Memorias | `engine/cognition/v2/memory.ts` + `longitudinal/` | Implementadas | FiveMemories + Longitudinal con provenance y tenant from identity |
| Documentación | `docs/manual/07-KERNEL.md`, `09-COGNICION.md` | Alineada | Describe invariantes de autoridad y fronteras |

## 4. Circuito operativo (trazado parcial)

El circuito esperado (conversación → propuesta → kernel → runtime → receipt → bus → memoria → recuperación) tiene componentes presentes:

1. Fast / conversación: módulos de chat y runtime cognitivo.
2. Cognition/Slow: `engine/cognition/v2/runtime.ts`, slow paths, JEV classifier.
3. Kernel: validación de tenant, turns, thoughts, authority gates (ver manuals y `engine/authority`).
4. Runtime / SOPs: `sop-executor.ts` con fencing y capability checks.
5. Receipts: projectores (`kernel-receipts.ts`, `business-receipts.ts`, `receipt-memory.ts`).
6. Event Bus: emisión durable + subscribers/consumers (`engine/events/consumers/`).
7. Memoria: FiveMemories + LongitudinalMemory con evidencia y revocación.
8. Recuperación: ContextServingFacade, RAG, attention, professional projections.

**Puntos que requieren verificación adicional** (PARTIAL / NOT TESTED en esta revisión):
- Propagación completa de actorId/tenantId a través de todos los productores y consumidores.
- Idempotencia y recuperación tras fallos en todos los workers.
- Recuperación efectiva de experiencias profesionales específicas (ej. “¿qué hizo Juan ayer?”) sin re-explicación.

## 5. Hallazgos

### H-001: Event Bus durable implementado
- **Severidad**: Informativo / Positivo
- **Estado**: CONFIRMED
- **Evidencia**: `StoreSink` usa `insertIfAbsent` append-only + `nextSequence` por tenant. Bus valida tenant, schemas y soporta publication keys transaccionales.
- **Impacto**: Base sólida para verdad operativa y replay.

### H-002: Aislamiento de tenant en Kernel y memorias
- **Severidad**: Informativo / Positivo
- **Estado**: CONFIRMED (parcial)
- **Evidencia**: Kernel `tenantOf` rechaza mismatch de scope. FiveMemories y LongitudinalIdentity fuerzan tenant desde identidad autenticada. Eventos rechazan tenant mismatch.
- **Impacto**: Reduce riesgo de contaminación cruzada.

### H-003: SOPs vinculados a posiciones pero no auto-ejecutables por identidad
- **Severidad**: Informativo / Positivo (alineado con principio)
- **Estado**: CONFIRMED
- **Evidencia**: Comentario en `professional-sops.ts`: “Descriptive only: never activate, schedule, delegate or execute a SOP.”
- **Impacto**: Evita que actores tengan autoridad implícita.

### H-004: Documentos de coherencia transversal específicos ausentes
- **Severidad**: Baja
- **Estado**: NOT FOUND
- **Evidencia**: `docs/pendientes/` contiene CIERRE.md, MAPA-CAPACIDADES.md, etc., pero no los archivos `COHERENCIA-TRANSVERSAL*.md` mencionados en el mandato.
- **Impacto**: Esta auditoría no pudo contrastar contra informes previos de coherencia.

### H-005: Circuitos end-to-end no validados en ejecución
- **Severidad**: Media (para cierre)
- **Estado**: NOT TESTED
- **Evidencia**: No se ejecutaron tests ni escenarios A–E en runtime. Existen tests unitarios/integración extensos (`tests/cognition-v2-*.test.ts`, `kernel-*.test.ts`, `event-bus-*.test.ts`).
- **Recomendación**: Ejecutar suite relevante en entorno aislado y trazar escenarios obligatorios.

## 6. Estado de memoria y vida profesional

FiveMemories y LongitudinalMemory están implementados con:
- Evidencia vinculada (refs a eventos).
- Revocación.
- Tenant desde identidad.
- Segmentación con provenance y digest.
- Proyección de receipts.

**Pregunta abierta**: ¿La recuperación conversacional por Fast/Slow de experiencias de actores específicos (Juan, Marcos) está cableada y testeada end-to-end? Código sugiere que sí a nivel de proyecciones, pero no se confirmó con ejecución.

## 7. Estado de identidad, permisos y multitenancy

Enfoque fuerte en tenant isolation y deny-by-default (manuals + código de kernel/bus/memorias). Authority gates y policy evaluation descritos. No se encontraron en esta revisión rutas obvias que otorguen autoridad por avatar/identidad narrativa.

## 8. Capacidades transversales

- Workspaces en `packages/workspaces/` (Gmail, WhatsApp, Calendar, etc.) con eventos declarados.
- Conectores y capacidades en `engine/capabilities/`.
- Agntia Code y computer en `apps/computer/`.
- Estado de integración real (conectado vs stub vs legacy) requiere inventario más fino por workspace.

## 9. Tests existentes

Abundantes tests en `tests/`:
- Cognition V2 (workers, migration, HTTP, backfill).
- Kernel (consolidate, regressions, presenter).
- Event bus (dedupe, stress, scope, filters).
- Actores y personas.

**Resultado**: NOT RUN en esta auditoría. Recomendado ejecutar subset seguro.

## 10. Plan de cierre recomendado (orden técnico)

1. Validar propagación de identidad/tenant en productores y consumidores clave (evidencia en logs/traces).
2. Ejecutar y documentar escenarios end-to-end A–E en entorno de test.
3. Confirmar que receipts llegan a memoria profesional recuperable.
4. Inventariar capacidades (workspaces) por estado: conectada / parcial / stub.
5. Completar observabilidad de fallos de consumo y recovery.
6. Documentar criterios de aceptación por flujo transversal.

## 11. Criterios de aceptación para cierre de coherencia

- Un evento de ejecución produce receipt durable y evento de bus.
- El evento es consumible de forma idempotente.
- La memoria profesional del actor puede recuperar el hecho sin re-explicación del usuario.
- Tenant y actorId se preservan en toda la cadena.
- Fallos parciales no dejan estados inconsistentes no recuperables.
- No hay autoridad implícita por identidad de actor.

## Anexos

- Commit: `252f7fd`
- Rama: `audit/muse-coherencia-transversal`
- Worktree: `/tmp/agente-worktree-muse-coherencia`
- Archivos clave leídos: `kernel/kernel.ts`, `engine/events/bus.ts`, `engine/events/sinks/store.ts`, `engine/cognition/v2/memory.ts`, `engine/cognition/v2/longitudinal/memory.ts`, `engine/capabilities/professional-sops.ts`, `docs/manual/07-KERNEL.md`, `docs/manual/09-COGNICION.md`.

---

*Esta auditoría es documental y basada en evidencia de código y estructura. No sustituye validación en ejecución ni revisiones posteriores de conectividad completa.*
