# Primera pasada de arqueología sobre main — MT01

**Commit inspeccionado:** [033e84c6](https://github.com/uniscrolliabrain-cloud/agente/commit/033e84c60d5528ccb3869fcf913d284d85660b8d).

Ya aparecen componentes adicionales que conviene recuperar antes de plantear ningún desarrollo nuevo.

## 1. Existen dos recorridos conversacionales que debemos reconciliar

En `apps/server/src/engine/conversation.ts`, el sistema decide si utiliza Cognition V2 o continúa por el recorrido conversacional anterior.

| Funcionalidad | Recorrido anterior | Cognition V2 |
|---|---|---|
| Delegación de trabajos al worker | Implementada | No directamente desde Fast |
| Recuperación RAG | Implementada | Contexto preparado |
| Contexto profesional | Parcial | Publicación gobernada |
| Historial | Recibido del cliente | Reconstruido desde servidor |
| Registro del prompt exacto | Por investigar | Implementado |
| Tarjetas cognitivas | Implementadas | Ledger durable |
| Ejecución empresarial | Implementada | Migración gobernada pendiente de verificar |

En el código de V2 hay un comentario explícito:

> Business actions remain in runtime V1 until their governed V2 capability migration is certified.

Esto significa que parte de lo que necesitamos **ya está desarrollado en el recorrido anterior**.

No hay que volver a inventarlo. Hay que investigar la migración prevista y conectar las capacidades mediante los mecanismos de admisión existentes.

[Ver código de ConversationAgent](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/conversation.ts#L148)

## 2. La infraestructura de recuperación del pasado es más extensa de lo que parecía

He localizado los siguientes componentes:

| Archivo existente | Responsabilidad |
|---|---|
| `human-turns.ts` | Diario durable de turnos humanos |
| `context.ts` | Selección, autorización y snapshots |
| `attention.ts` | Global Attention Workspace |
| `rag.ts` | Recuperación documental preparada |
| `slow-observation.ts` | Observación cognitiva de turnos completados |
| `prompts.ts` | Registro durable de prompts |
| `workers.ts` | Ejecución independiente de procesos cognitivos |
| `delivery-recovery.ts` | Recuperación de entregas cognitivas |
| `turn-evidence.ts` | Evidencias asociadas al turno |

No son nombres de componentes previstos: son archivos de código existentes.

### Una discontinuidad concreta encontrada

En `human-turns.ts`, la recuperación de historia utiliza un filtro SQL:

```sql
AND r.persona_id IS NOT DISTINCT FROM $5
AND r.persona_digest IS NOT DISTINCT FROM $6
```

Y el límite predeterminado es de nueve turnos completados.

Esto protege la identidad y revisión profesional, pero también significa que **la recuperación reciente de Ana excluye los turnos de LAIA**, incluso dentro del mismo hilo.

No demuestra que toda la información anterior se pierda, porque existen memoria longitudinal y tarjetas de contexto. Debemos comprobar precisamente cómo esos otros mecanismos cubren la transición.

[Ver implementación de recentCompleted](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/cognition/v2/human-turns.ts#L151)

## 3. Las tarjetas de contexto ya tienen un circuito de vida completo en el código

He encontrado implementaciones para:

- Selección por relevancia.
- Verificación de fuentes.
- Control de revisiones.
- Exclusión de información revocada.
- Reserva de tarjetas para un turno.
- Registro de entrega.
- Confirmación mediante recibo.
- Recuperación de entregas interrumpidas.
- Feedback sobre relevancia.
- Observación posterior mediante Slow.

En particular, `CardDeliveryLedger` ya resuelve buena parte de los problemas de entrega que podríamos haber terminado reinventando.

También existen cuatro procesos cognitivos independientes en [`workers.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/cognition/v2/workers.ts):

| Proceso existente | Función |
|---|---|
| `projection` | Actualización de proyecciones cognitivas |
| `slow` | Procesamiento cognitivo y observación |
| `delivery` | Recuperación de entregas |
| `receipts` | Procesamiento de recibos y memorias |

Hay que conservarlos y estudiar sus relaciones con el runtime empresarial.

## 4. El conocimiento profesional tiene más infraestructura de la inicialmente identificada

Existen:

| Archivo | Funcionalidad |
|---|---|
| `actor-knowledge.ts` | Resolución de conocimiento profesional publicado |
| `conversation-profile.ts` | Construcción del perfil conversacional autorizado |
| `professional-prompt.ts` | Composición de prompts profesionales |
| `representation-selection.ts` | Selección de representaciones |
| `representation-receipts.ts` | Recibos de representación |
| `actors/compiler.ts` | Compilación de los componentes del actor |
| `actors/manifest.ts` | Contratos de identidad profesional |
| `rag.ts` | Recuperación documental con versiones verificadas |

Pero he encontrado algo que debemos investigar más detenidamente: `recordProfessionalPrompt()` existe y tiene pruebas, mientras que el recorrido principal de `runtime.ts` compone directamente su propio prompt.

Esto podría ser una duplicidad, una evolución incompleta o una separación deliberada. Todavía no voy a decidir cuál.

Igualmente, el hecho de que Ana tenga un `MASTER-PROMPT.md` en su carpeta no demuestra que dicho documento se esté incorporando al system prompt efectivo. Hay que seguir su compilación, publicación y recuperación.

## 5. Pruebas existentes que debemos aprovechar

He localizado, entre otras, estas suites:

| Prueba | Área examinada |
|---|---|
| `cognition-v2-prompt-runtime.test.ts` | Prompt efectivo y persistencia |
| `cognition-v2-durability.test.ts` | Durabilidad |
| `cognition-v2-delivery-recovery.test.ts` | Recuperación de entregas |
| `cognition-v2-runtime-outcome.test.ts` | Resultados del runtime |
| `trans02-human-journal.test.ts` | Diario humano |
| `trans02-bound-context.test.ts` | Contexto vinculado |
| `trans02-fast-revocation.test.ts` | Revocación durante Fast |
| `core-09/attention-longitudinal.test.ts` | Atención y memoria longitudinal |
| `core-09/feedback-attention.test.ts` | Feedback y selección contextual |
| `core-09/receipt-memory.test.ts` | Memoria derivada de recibos |
| `agntes-professional-prompt.test.ts` | Prompt profesional |
| `agntes-professional-rag.test.ts` | RAG profesional |
| `viva-representation-selection.test.ts` | Representaciones |
| `viva-turn-evidence.test.ts` | Evidencias de turno |

Son pruebas localizadas en el repositorio, no pruebas que haya ejecutado durante esta auditoría.

## 6. Siguientes estratos de arqueología

| Área | Estado de investigación |
|---|---|
| Entrada del chat y enrutamiento V1/V2 | Inspección inicial realizada |
| Composición efectiva de Fast | Inspeccionada |
| Historial autorizado | Inspeccionado |
| Publicación y compilación profesional | Inspección parcial |
| Tarjetas y snapshots | Inspección parcial |
| Memoria longitudinal | Pendiente de profundizar |
| Admisión de propuestas Slow por el kernel | Pendiente de profundizar |
| Capacidades empresariales disponibles en V2 | Pendiente de profundizar |
| Entrega operativa a conversaciones | Pendiente de profundizar |
| Comunicación entre humanos | Pendiente de profundizar |
| Contexto de navegación y workspaces | Inspección parcial |
| Voz y otros canales | Pendiente de profundizar |

**Resultado de esta primera pasada: no he creado componentes, contratos, servicios ni modificado código.** He localizado implementaciones reutilizables y discontinuidades concretas que justifican seguir investigando antes de diseñar absolutamente nada.
