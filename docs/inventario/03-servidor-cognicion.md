# 03 · Servidor: cognición (V2, contexto V1, memoria, RAG, aprendizaje)

> 2026-12-09 · `main` `de7378c3` · 62 ficheros, 7.673 líneas.
> Profundidad: ficha e importadores de los 62; lectura completa de
> `cognition/v2/runtime.ts`; lectura detallada de `memory.ts` (V2),
> `workers.ts`, `kernel-receipts.ts`, `provider.ts`, `context.ts`
> (`prepared`), rutas de `cognition-v2-routes.ts`; configuración real de
> producción en `fly.toml`. **No leído línea a línea**: `slow.ts` completo,
> `storage.ts`, `graph.ts`, `attention.ts`, `jev-*`, `representation-*`,
> `longitudinal/*`, `engine/memory.ts`, `engine/rag.ts`, `engine/context/*`.

## 1. Cómo funciona hoy en producción (según `fly.toml`)

- `COGNITION_V2_PERSONA_TENANTS = agntia, agntia-sevende, agntia-iadev`: el
  **chat normal de las tres empresas va por V1**; solo la conversación con uno
  de los 5 profesionales gobernados de cada empresa va por V2.
- `COGNITION_V2_EMBEDDED_WORKER = true`: los workers de V2 corren dentro de la
  app.
- `COGNITION_V2_LONGITUDINAL_ENABLED` no está: **memoria longitudinal apagada**.
- `VIVA_DOMAIN_PUBLICATION_REQUIRED` y `TENANT_CAPABILITY_BUNDLES` no están:
  salvo que vivan en los secretos, capacidades y SOPs en **modo legacy**.
- JEV: `createApp` solo lo monta si recibe `jevEgressPolicies`; **nadie se las
  pasa** → clasificación por reglas.

## 2. El turno de chat V2 (lo mejor construido del repo)

`CognitionV2Runtime.chat` (`runtime.ts`): identidad fresca (membresía, tenant
activo, usuario activo) → registro del turno humano y de la ejecución en una
transacción → contexto preparado (`context.prepared`) → reserva de entrega de
cards → prompt registrado con digest antes de llamar al modelo → stream con
revalidación de persona cada ≤1 s y monitor de revocación cada 500 ms →
recibo atómico (respuesta + ACK de entregas). Sin herramientas, sin
ejecución, sin fallback a Slow. El propio código dice que las acciones de
negocio siguen en V1 "hasta certificar su migración".

## 3. Lo que alimenta (y no alimenta) a V2

| Fuente de conocimiento V2 | Existe | Quién la llama en producción |
| --- | --- | --- |
| Slow (cards con evidencia y ontología) | `slow.ts`, worker `slow` | **Nadie**: solo `POST /api/cognition-v2/slow`, sin cliente; `SlowObservationBridge` sin instanciar |
| Memoria de trabajo | `memories.working` | `POST /api/cognition-v2/working`, **sin cliente** |
| Memoria episódica/procedimental desde eventos del runtime | `memories.fromEvent` | **Nadie** |
| Memoria semántica desde cards | `memories.semanticFromCard` | **Nadie** |
| Memoria autobiográfica | `memories.autobiographical` | **Nadie** |
| Migración de cards V1 | `legacyBackfill` | rutas manuales, sin cliente |
| Recibos del runtime | `kernelReceipts` | se proyectan a **auditoría y notificaciones**, no a conocimiento |
| Memoria longitudinal de los turnos | `longitudinal/*` | montada, pero **apagada** por configuración |
| Contexto profesional de la persona | `readPublishedActorProfessionalContext` | sí, en cada turno con persona |
| RAG preparado | `rag.ts` (V2) + `engine/rag.ts` | sí, si hay fuentes preparadas |

Consecuencia: en producción, Fast-V2 responde con el perfil de la persona,
su contexto profesional publicado, RAG si lo hay y los últimos 20 mensajes;
**no acumula memoria** de lo que pasa en la empresa.

Política de lectura V2: **privada por actor** (`scope: private`,
`ownerActorId`). No existe conocimiento compartido de empresa entre personas;
compartir requiere una política del PDP que no existe.

## 4. Las tres "cogniciones" que conviven

| Sistema | Piezas | Uso real |
| --- | --- | --- |
| V1 | `kernel/` (bloque 01), `engine/memory.ts` (memorias V1), `engine/context/*` (ensamblado de contexto, cards V1, presupuesto), `engine/feedback/*`, `engine/learning*` | chat normal de las tres empresas, tareas LLM, orquestador |
| V2 | `engine/cognition/v2/*` | conversación con profesionales gobernados |
| Ontología de cards | `engine/cognition/chromatic/*` (ontología aprobada, polos) | requerida por V2 para cards con ontología |

## 5. Inventario por área

| Área | Estado |
| --- | --- |
| `v2/runtime.ts`, `context.ts`, `storage.ts`, `projector.ts`, `workers.ts`, `prompts.ts`, `provider.ts`, `inference.ts`, `human-turns.ts`, `delivery-recovery.ts`, `public-text-event.ts`, `chat-agent.ts` | vivos |
| `v2/slow.ts` | vivo como cola, **sin productor** |
| `v2/slow-observation.ts`, `business-read.ts`, `professional-prompt.ts`, `rls.ts`, `longitudinal/selector.ts`, `narrative-extraction.ts`, `proposal.ts` | **muertos** en producción (solo tests) |
| `v2/jev-*` | vivos en código, **sin montar** en producción |
| `v2/longitudinal/memory.ts`, `pack.ts`, `segments.ts` | montados, apagados por configuración |
| `v2/representation-*`, `turn-evidence.ts`, `business-receipts.ts`, `code-work.ts`, `kernel-receipts.ts`, `runtime-outcome.ts`, `legacy-*` | vivos |
| `v2/memory.ts` | vivo; 4 de 5 memorias sin llamador |
| `engine/context/*` (V1) | vivos (V1 y orquestador); `entity-reference.ts`, `meta-hints-prompt.ts` muertos |
| `engine/memory.ts`, `engine/rag.ts`, `embeddings.ts`, `rag-routes.ts` | vivos (V1 + RAG compartido) |
| `engine/feedback/*`, `engine/learning*` | vivos en V1; `feedback/scoring.ts` muerto |
| `cognition-routes.ts` (V1), `cognition-v2-routes.ts` | vivos |
| `cognition-worker-entry.ts` | punto de entrada de un worker separado; en Fly no se usa (embebido) |

## 6. Fallos y desviaciones

| ID | Nivel | Dónde | Qué pasa | Arreglo propuesto |
| --- | --- | --- | --- | --- |
| A-03-00 | A | `slow-observation.ts`, `runtime.ts` | **Slow no se ejecuta**: ningún turno ni evento se encola para Slow | Encolar por política: turno humano cerrado con recibo → `SlowObservationBridge` |
| A-03-01 | A | `slow.ts`, `slowOutputSchema` | Slow solo produce cards; no hay propuesta operativa (bloque 01/02) | Contrato de propuesta → puerta de autoridad → SOP/capacidad |
| A-03-02 | A | `memory.ts` V2, `kernel-receipts.ts` | Los resultados del runtime no se convierten en memoria (episódica/procedimental) | Proyectar recibos de SOP/acción a `memories.fromEvent` |
| A-03-03 | A | `runtime.ts` (`authorize`) | Conocimiento solo privado por actor; no hay conocimiento de empresa | Política PDP de lectura compartida por empresa y rol |
| A-03-04 | A | `fly.toml`, `agent.ts` | El chat normal de las tres empresas sigue en V1 | Tras A-03-00/01: todo el chat por V2 y borrar V1 |
| D-03-05 | D | `app.ts` (`jevEgressPolicies`) | JEV implementado pero no montado | Montarlo o retirarlo |
| D-03-06 | D | `fly.toml` | Memoria longitudinal implementada y apagada | Decidir activación (revisar coste y privacidad) |
| D-03-07 | D | 9 ficheros | Código muerto en cognición | Borrar o cablear (`slow-observation.ts` se cablea) |
| A-03-08 | A | `engine/context/*`, `engine/memory.ts`, `kernel/` | Contexto y memorias V1 paralelos a V2 | Retirar con V1 |

## 7. Qué falta para tu concepto (desde este bloque)

1. **Cerrar el bucle cognitivo**: turno → Slow (observación) → card →
   memorias → atención → Fast. Las piezas existen; falta el productor.
2. **Slow que propone operaciones** (contrato tipado) además de cards.
3. **Resultados del runtime como memoria** (lo que la empresa hizo de verdad,
   con recibo, como memoria episódica/procedimental).
4. **Conocimiento de empresa compartido** con política explícita.
5. Todo el chat por V2 y borrado de V1 (cuando 1–2 estén).
