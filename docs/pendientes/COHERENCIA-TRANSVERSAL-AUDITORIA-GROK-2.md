# Auditoría Grok 2 — Productores, Consumidores, Identidad y Capacidades

**Auditor**: Grok  
**Fecha**: 2026-12-28  
**Base**: `252f7fd`  
**Rama**: `audit/grok-coherencia-transversal`  
**Complementa**: `COHERENCIA-TRANSVERSAL-AUDITORIA-GROK.md`

## 1. Resumen

Esta segunda pasada profundiza en productores/consumidores del Event Bus, manejo de identidad/autoridad, recuperación y estado de capacidades transversales.

## 2. Productores y consumidores de eventos

### Productores observados
- Kernel (turns, thoughts) → audit propio + posible emisión al bus.
- Runtime / SOP executor (`sop-executor.ts`) → eventos de pasos, tareas, outcomes.
- Authority gate → decisiones de autorización (no ejecuta).
- Workspaces / conectores (Gmail, WhatsApp, Calendar, etc.) → eventos tipados (`email.received`, `whatsapp.message.received`, `calendar.event.created`, etc.).
- Cognition V2 → eventos cognitivos, receipts, human turns.

### Consumidores observados
| Consumidor | Archivo | Tipos | Durabilidad | Notas |
|------------|---------|-------|-------------|-------|
| Audit | `events/consumers/audit.ts` | auth, policy, state, system | Proyección a `bus-audit-observations` | Excluye kernel (ya auditado) |
| Notifications | `events/consumers/notifications.ts` | task.failed, waiting_approval, transversal.*, action.outcome_unknown, etc. | Notificaciones | Respeta prefs |
| State changed | `events/consumers/state-changed.ts` | state.changed | Log en store | |
| Metrics, Verification disagreement, State denied | Varios | — | — | Presentes |

**Observación**: Los consumidores usan `globalSubscribers` (registro en vivo). El Event Bus tiene sink durable (`StoreSink`) y sequencing, pero el consumo live no garantiza por sí solo replay automático de todos los eventos históricos si un proceso se reinicia. Existe `DeliveryRecoveryWorker` para entregas cognitivas y dead-letter para tareas.

## 3. Identidad, autoridad y tenant

- **AuthorityGate** (`engine/authority/gate.ts`): puerta única. Decide propuestas, nunca ejecuta. Encola tarea durable. Ids deterministas. Requiere member, roles, executorRole.
- Actor knowledge (`agents/personas/actor-knowledge.ts`): proyecciones descriptivas, `authority: "none"`, `memoryBoundary: "tenant-authorized-only"`, `trust: "untrusted-descriptive"`.
- Kernel y bus fuerzan tenant desde scope/identidad autenticada. Rechazan mismatches.
- ReceiptMemoryProjector consolida operaciones (task.completed/failed) en memoria episódica del actor.

**Alineación**: Fuerte con el principio de que actores no tienen autoridad propia.

## 4. SOPs y capacidades

- Schema de SOP (`packages/domain/src/sop.ts`): pasos tipados, inputs, triggers, allowedTools, fencing.
- Professional SOPs: bindings descriptivos a posiciones; no auto-activan ni ejecutan.
- Capability contract (`packages/domain/src/capability.ts`): risk, sideEffects, costs, kind (tool/skill/sop/composite).
- ~34 workspaces en `packages/workspaces/` + packages de capacidades en `engine/capabilities/` (gestoría, formación, branding, cyber, etc.).

**Estado**: Implementaciones presentes. Integración completa end-to-end (evento externo → propuesta → kernel → ejecución → receipt → memoria recuperable) no verificada en ejecución en esta pasada.

## 5. Recuperación y fallos

- Dead-letter queue para tareas que agotan reintentos.
- DeliveryRecoveryWorker con leases y cursores para reintentos de entregas cognitivas.
- Event Bus: dedupe + publication keys transaccionales.
- Authority: revisión con TTL, release de tareas retenidas.

**Gap**: No se trazaron escenarios completos de “runtime falla antes de receipt”, “evento publicado pero consumidor cae”, “reinicio durante alarma”, etc. Código sugiere mecanismos, pero no se confirmó cobertura de todos los casos del mandato.

## 6. Tests relevantes (no ejecutados)

- 653 archivos `*.test.ts`.
- Cobertura visible: kernel, event-bus, cognition-v2, authority, SOPs, receipts, memory, core-08 events, etc.
- **NOT RUN**.

## 7. Hallazgos adicionales

### H-006: Consumidores live vs sink durable
- **Severidad**: Media
- **Estado**: PARTIAL
- **Evidencia**: StoreSink append-only + sequencing existe. Consumidores observados usan subscribers en vivo. DeliveryRecovery y dead-letter cubren partes, no todos los tipos de evento.
- **Impacto**: Riesgo de pérdida de procesamiento si no hay replay durable para todos los consumidores críticos.
- **Recomendación**: Documentar y verificar estrategia de replay/checkpoint por consumidor importante.

### H-007: Actor knowledge explícitamente sin autoridad
- **Severidad**: Informativo / Positivo
- **Estado**: CONFIRMED
- **Evidencia**: `authority: "none"`, `trust: "untrusted-descriptive"` en proyecciones de actores.
- **Impacto**: Refuerza la separación identidad ≠ autoridad.

### H-008: Inventario amplio de workspaces
- **Severidad**: Informativo
- **Estado**: CONFIRMED (estructura)
- **Evidencia**: 34+ workspaces con eventos declarados. Capacidades especializadas (gestoría, formación, etc.).
- **Impacto**: Base para capacidades transversales. Falta matriz de “conectado / parcial / stub” por workspace.

## 8. Plan de cierre (actualizado)

1. Mapear todos los consumidores y su estrategia de durabilidad/replay.
2. Ejecutar escenarios A–E en entorno de test y registrar evidencias.
3. Construir matriz de capacidades por workspace (conectado / aislado / stub).
4. Verificar recuperación de memoria profesional de actores específicos.
5. Confirmar que dead-letter + recovery cubren los fallos críticos del mandato.

## 9. Criterios de aceptación adicionales

- Todo evento crítico tiene consumidor durable o estrategia de replay documentada y testeada.
- Una operación autorizada produce receipt y es recuperable como experiencia del actor correspondiente.
- Workspaces externos no implican ejecución automática sin autorización del kernel.

---

*Complementa la auditoría 1. Sigue siendo documental; no sustituye ejecución de tests ni trazado completo de escenarios.*
