# MT03 — Kernel, autoridad, ejecución y aprobaciones

**Revisión inspeccionada:** `main`, commit [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd).

## 1. Recuperación del contrato operativo existente

En [`packages/domain/src/operation-proposal.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/packages/domain/src/operation-proposal.ts) ya existe el contrato que necesitamos para convertir una intención en una operación empresarial.

`OperationProposal` contempla tres tipos de proponente:

| Proponente | Origen |
|---|---|
| `human` | Un humano desde una interfaz |
| `slow` | Una propuesta cognitiva respaldada por evidencias |
| `system` | Un disparador registrado: cron, webhook o evento |

Y dos tipos de objetivo:

- Una capacidad publicada, identificada por su ID y digest.
- Un SOP publicado, identificado por su ID y versión.

Todos utilizan `authority: "none"`.

La propuesta no concede permisos. Es el kernel quien determina si puede ejecutarse.

Esto cubre tanto una instrucción conversacional como un botón del workspace o una automatización programada. **No necesitamos crear otro contrato operativo para el chat.**

## 2. La identidad profesional y la autoridad ya están separadas

En [`slow-proposals.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/authority/slow-proposals.ts) he encontrado `readSlowExecutorBindings()`.

La asignación del rol ejecutor depende de:

```typescript
{
  tenantId,
  actorId,
  roleId
}
```

No depende de lo que diga el modelo ni del nombre del profesional digital que estás viendo.

Esto encaja con tu concepción de los agntes como representaciones profesionales del sistema.

El rol ejecutor está vinculado mediante configuración autorizada. Slow no puede inventarlo, cambiarlo o atribuirse nuevos permisos.

## 3. Hallazgo: todas las propuestas de Slow requieren actualmente revisión humana

En [`authority/gate.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/authority/gate.ts#L187) aparece esta condición:

```typescript
const review =
  verdict.effect === "review" ||
  target.requiresApproval ||
  proposal.proposer.kind === "slow";
```

Esto significa que cualquier propuesta de origen Slow que atraviese esta puerta requiere revisión humana, aunque la capacidad no declare aprobación obligatoria.

Es una restricción efectiva del código actual.

Habrá que contrastarla con las políticas e invariantes existentes para determinar cómo encaja con operaciones informativas, lecturas de Drive y trabajos previamente autorizados.

No voy a proponer eliminarla sin investigar su origen.

Y he encontrado una discrepancia relevante al consultar [`authority/defaults.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/authority/defaults.ts).

La política declarada establece:

```typescript
rule("slow-read", "allow",
  { proposers: ["slow"] },
  { effects: ["read"] }
)
```

Sin embargo, la puerta de autoridad fuerza la revisión para todas las propuestas Slow. Y `OperationExecutor` vuelve a exigir esa revisión.

Por tanto, no es simplemente un problema de configuración.

Hay que reconciliar la política declarada con las comprobaciones efectivas de admisión y ejecución, investigando las pruebas y decisiones históricas que introdujeron esa restricción.

## 4. Las aprobaciones que necesitamos ya existen

En `AuthorityGate.decide()` he comprobado que están implementadas:

- Identificación del humano autorizado.
- Verificación de pertenencia a la empresa.
- Vinculación de la aprobación con el hash exacto de la propuesta.
- Caducidad de la revisión.
- Revalidación de permisos y política.
- Revalidación de la capacidad y sus inputs.
- Protección contra aprobaciones duplicadas.
- Creación de tareas inicialmente retenidas.
- Liberación idempotente de la tarea aprobada.

El endpoint existente es:

```text
POST /reviews/:reviewId/decide
```

Recibe la revisión exacta y una decisión `approve` o `reject`.

Para tu conversación con Ana, debemos aprovechar esta misma entrada gobernada. El hecho de expresar una aprobación escribiendo «sí, adelante» no justifica construir otro sistema de aprobación ni saltarse la autoridad existente.

[Ver código de aprobación](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/authority/gate.ts#L220).

## 5. La ejecución durable ya contempla prácticamente todas las garantías necesarias

En [`CapabilityRunner`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/execution/capability-runner.ts) y [`OperationExecutor`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/authority/operations.ts) he recuperado las siguientes implementaciones:

| Mecanismo existente | Función |
|---|---|
| `runWithResult()` | Ejecutar una capacidad y devolver un recibo estructurado |
| `readWithResult()` | Lectura gobernada sin efectos |
| `assertDecision()` | Revalidar la autoridad durante la ejecución |
| `assertApprovalBinding()` | Comprobar la aprobación exacta |
| `contractDigest` | Fijar la versión del contrato |
| `bindingDigest` | Vincular la ejecución a su operación |
| `claimId` | Identificar el efecto reclamado |
| `fence` | Proteger contra ejecuciones concurrentes |
| `attemptId` | Identificar cada intento |
| `checkpoint()` | Persistir el progreso |
| `outcome_unknown` | Evitar repetir efectos cuyo resultado es incierto |
| `runProcedure()` | Ejecutar procedimientos compuestos |

El ejecutor comprueba la autoridad antes de cada paso y persiste los resultados parciales.

No necesitamos construir otro sistema de trabajos asíncronos, recuperación de ejecuciones ni recibos.

## 6. He localizado el punto de admisión de Slow

```text
POST /api/cognition-v2/slow/:id/submit
```

La ruta está implementada y existe una prueba de integración que la utiliza.

Sin embargo, tras buscar sus referencias, no he localizado todavía un consumidor automático desde el worker cognitivo ni desde el chat web.

Por ahora, la evidencia apunta a este recorrido:

```text
Turno humano — Implementado
 ↓
Observación por Slow — Conectado
 ↓
Propuesta operativa — Implementado
 ↓
Cierre de deliberación — Implementado
 ↓
Admisión automática — Consumidor no localizado
 ↓
AuthorityGate — Implementado
 ↓
Revisión humana — Implementada
 ↓
OperationExecutor — Implementado
 ↓
CapabilityRunner — Implementado
 ↓
Recibo de ejecución — Implementado
```

La investigación de esta conexión es mucho más concreta ahora. No falta necesariamente un motor: podría faltar conectar un productor con un consumidor utilizando las primitivas ya implementadas.

## 7. Patrimonio de pruebas recuperado

He localizado estas pruebas y documentos para la futura certificación:

| Archivo | Área |
|---|---|
| `tests/kernel/gate.test.ts` | Autoridad |
| `tests/kernel/circuit.test.ts` | Circuito operativo |
| `tests/kernel/slow.test.ts` | Propuestas Slow |
| `tests/viva-c10-positive-slice.test.ts` | Admisión y ejecución integrada |
| `tests/trans01-approval-binding.test.ts` | Vinculación de aprobaciones |
| `tests/viva-sop-fence.test.ts` | Protección de ejecución SOP |
| `tests/cognition-v2-kernel-receipts.test.ts` | Recibos cognitivos |
| `tests/core-09/receipt-memory.test.ts` | Memoria de recibos |
| `docs/operaciones/06-TRAZADO-NUCLEO-MT04.md` | Trazado histórico del núcleo |

---

## Estado de la investigación

**3/9 macroturnos de investigación.**

| MT | Investigación | Estado |
|---|---|---|
| 01 | Arquitectura conversacional | Completado |
| 02 | Conexiones cognitivas y publicación | Completado |
| 03 | Kernel y ejecución | Completado |
| 04 | Memorias, tarjetas, RAG y prompts | Siguiente |
| 05 | Identidades y relaciones | Pendiente |
| 06 | Mensajería y eventos | Pendiente |
| 07 | Interfaces y contexto situacional | Pendiente |
| 08 | Capacidades y conectores | Pendiente |
| 09 | Reconciliación integral | Pendiente |

**MT03 terminado.** Auditoría estática del código, sin modificaciones ni ejecución de pruebas. Los hallazgos sobre consumidores ausentes siguen siendo provisionales hasta finalizar la reconciliación.

Siguiente: MT04, arqueología profunda de las cinco memorias, las tarjetas de contexto, RAG, recuperación del pasado y composición efectiva de prompts.
