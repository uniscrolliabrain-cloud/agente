# 02 — Arquitectura objetivo y plan de corrección

## 1. Modelo mental

AgntiaPro debe funcionar como una inteligencia distribuida dentro de un tenant, no como un conjunto de agentes que comparten una base de datos y una interfaz.

La unidad de coherencia no es el componente ni el agente: es el **turno/operación del tenant**, con identidad, contexto, autoridad, causalidad y evidencia.

### Invariantes

1. Un tenant resuelto por el servidor, nunca inferido por el cliente.
2. Un actor humano autenticado y, cuando aplique, una persona/agente representado y un ejecutor delegado, siempre diferenciados.
3. Una instantánea inmutable del contexto admitido para cada turno.
4. Una sola decisión de autoridad para cada efecto, vinculada a la revisión exacta aprobada.
5. Un solo ledger propietario por tipo de efecto; las vistas solo proyectan.
6. Un estado explícito para cada intento: admitted, running, accepted, confirmed, no_effect, failed, unknown, reconciled.
7. Un retry solo es seguro cuando una fuente autoritativa lo acredita.
8. Una cancelación de generación nunca implica rollback de un efecto.
9. Memoria y grafo consumen eventos/recibos con procedencia y vigencia; no se convierten en autoridad.
10. La UI nunca infiere éxito, permiso ni ausencia de efecto a partir del texto del modelo.

## 2. Sobre canónico del turno

Propuesta conceptual (no implementación):

```ts
type TenantExecutionEnvelope = {
  tenantId: string;                 // resuelto por servidor
  actor: { kind: "human"; id: string };
  representedAgent?: { personaId: string; revision: string };
  executor?: { principalId: string; roleId: string; delegationId?: string };
  threadId: string;
  turnId: string;                   // emitido/confirmado por servidor
  correlationId: string;
  context: {
    snapshotId: string;
    digest: string;
    policyRevision: string;
    capabilityBundleVersion: number;
    references: Array<{ kind: string; id: string; revision: string }>;
  };
  mode: { conversation: "legacy" | "cognition_v2" | "remote"; version: string };
};
```

El cliente puede enviar intención, selector y referencias como hints. El servidor resuelve, autoriza, congela y devuelve el envelope. Los modelos no pueden modificar sus campos de autoridad.

## 3. Flujo unificado

```mermaid
flowchart TD
  UI[UI agéntica: intención + referencias] --> ADMIT[Turn Admission]
  ADMIT --> ENV[Envelope tenant/actor/context]
  ENV --> COG[Cognición: Fast / Slow / memoria / RAG]
  COG --> PROP[Propuesta estructurada]
  PROP --> K[Kernel: policy + aprobación]
  K -->|deny| DENY[Denial receipt]
  K -->|allow/review| R[Runtime durable]
  R --> CLAIM[Claim + fence + idempotency]
  CLAIM --> CAP[Capability Runner]
  CAP --> EXT[Efecto / proveedor]
  EXT --> RECEIPT[Receipt canónico]
  RECEIPT --> PROJ[Proyecciones: actividad, memoria, grafo]
  PROJ --> UI2[UI: estado + evidencia + inspector]
  RECEIPT --> REC[Reconciliación si uncertain]
  REC --> PROJ
```

No crear otro EventBus, task engine, action service o ledger. Reutilizar los existentes y construir adaptadores/proyecciones donde falte el puente.

## 4. Contratos que faltan o deben consolidarse

### A. TurnAdmission

- Entrada: texto/adjuntos, threadId, referencias y preferencias de UI.
- Salida: tenant/actor resueltos, turno canónico, modo de conversación, contexto snapshot y presupuesto.
- Rechazo: tenant no resuelto, thread ajeno, persona/rol revocado, referencias no autorizadas.
- Idempotencia: clave de submit ligada a sesión/thread y contenido normalizado; el servidor decide si es replay o nuevo turno.

### B. TurnOutcome

- Estado del stream separado del estado de operación.
- `generationStatus`: streaming/completed/cancelled/failed.
- `effectStatus`: none/started/accepted/confirmed/partial/unknown/reconciled.
- Referencias a claims/receipts y tareas.
- Ningún estado se deriva de la prosa.

### C. ActivityProjection

- Una fila por evento causal, no una por componente.
- `tenantId`, `threadId`, `turnId`, `correlationId`, `operationId`, `eventId`, `sequence`.
- `actor`, `representedAgent`, `executor`, `capability`, `approval`, `effectStage`.
- `sourceRef`, `sourceRevision`, `occurredAt`, `observedAt`, `freshness`.
- Cursor monotónico por stream y filtros autorizados.
- Payload privado minimizado; no prompts ni chain-of-thought.

### D. RetrySafetyReceipt

- Emitido solo por servidor tras consultar journal/claims.
- Valores: `safe_no_effect`, `safe_read_only`, `unsafe_effect_started`, `unknown`.
- Ligado a run/turn/tenant/thread y versión de la prueba.
- Ausencia o timeout = `unknown`, no safe.

## 5. Minimalismo computacional: qué eliminar o evitar

1. No añadir otro orquestador para coordinar la UI y el Runtime.
2. No crear un segundo catálogo de capacidades paralelo al registry.
3. No duplicar receipts en chat; guardar referencias a la fuente propietaria.
4. No mantener un store de actividad por cada panel; un feed y varios selectores.
5. No hacer polling en cada widget; una suscripción compartida y fallback acotado.
6. No pasar el historial completo desde el navegador como política de contexto.
7. No mantener decisiones de tenant en estado React, query params o headers como autoridad.
8. No convertir `ToolCall`, `CognitionCard`, `ChatReceipt` y `OperationReceipt` en equivalentes. Mantener sus tipos y proyectar relaciones.
9. No duplicar lógica de aprobación en el frontend. El cliente muestra DTOs del servidor y envía la decisión humana.
10. No introducir eventos de “éxito” que no tengan receipt/claim o prueba equivalente.

## 6. UI propuesta

La interfaz debería tener solo tres capas:

### Capa 1 — Conversación

- Mensajes y compositor.
- Estado compacto: pensando, trabajando, esperando aprobación, resultado incierto, completado.
- Una tarjeta solo cuando añade valor al trabajo.
- No mostrar fases internas irrelevantes ni chain-of-thought.

### Capa 2 — Actividad

- Línea temporal compacta por turno.
- Solo hitos verificables: contexto admitido, propuesta, aprobación requerida, ejecución iniciada, resultado, reconciliación.
- Agrupar eventos repetidos y mantener orden causal.

### Capa 3 — Inspector

- Actor/tenant/persona/ejecutor.
- Context snapshot y fuentes (solo referencias autorizadas).
- Capability, versión de contrato y riesgo.
- Decisión/aprobación/revisión.
- Task/claim/receipt.
- Estado del efecto y prueba.
- Frescura, revocación y razón de degradación.

La UI no necesita conocer todos los módulos del Runtime; necesita leer un contrato pequeño, estable y fiel.

## 7. Plan de corrección por oleadas

### W0 — Baseline reproducible

1. Fijar SHA de base y artefacto de inventario.
2. Mapear rutas: UI → API → middleware → agente → Kernel → Runtime → proveedor → recibo → UI.
3. Enumerar modos de chat y flags reales de configuración.
4. Ejecutar typecheck, suites focales y browser tests en entorno aislado.
5. No corregir nada hasta que cada hallazgo tenga reproducción o clasificación.

**Gate:** cero hallazgos sin ruta de código, nivel de certeza y test de aceptación.

### W1 — Tenant y autoridad explícitos (P0)

1. Pasar tenantId explícito a orquestador, capability resolver y executor.
2. Hacer que la ausencia de tenant bloquee rutas reales.
3. Exigir configuración de capability mode al arrancar.
4. Comparar local/remote backend y cerrar el modo que no cumpla el contrato.
5. Mantener actor humano, persona representada y ejecutor como identidades separadas.

**Gate:** tests concurrentes de tenant A/B, cero scope ambiental como única fuente de autoridad, sin fallback silencioso.

### W2 — Retry, cancelación y resultados (P0)

1. Añadir RetrySafetyReceipt servidor.
2. No habilitar retry por ausencia de ToolCall local.
3. Separar cancelación de generación, tarea y efecto.
4. Hacer que los efectos ya despachados pasen a estado unknown cuando no se pueda probar el resultado.
5. Reconciliar sin reenvío.

**Gate:** fault injection en cada frontera de claim/dispatch/accept/receipt; cero reejecución ciega.

### W3 — Recibo y actividad canónica (P1)

1. Mapear los ledgers existentes sin fusionarlos.
2. Añadir ActivityProjection por referencias.
3. Unificar el mapper de estados del servidor.
4. Hacer que chat-views y operationEffectView se relacionen por IDs canónicos.
5. Retirar heurísticas textuales de “hecho” como prueba.

**Gate:** una misma operación aparece una vez, con mismo estado y recibo, desde chat, workspace y vista de operaciones.

### W4 — Contexto distribuido coherente (P1)

1. TurnContextSnapshot server-side.
2. Presupuesto de contexto uniforme por modelo/tenant.
3. Referencias de workspace/persona reautorizadas en cada turno.
4. Contexto revocado/obsoleto excluido y marcado.
5. Registrar digest/versiones sin guardar payload sensible.

**Gate:** cambio de rol/persona/tenant, revocación y reload no producen contexto mezclado.

### W5 — Simplificación UI (P1/P2)

1. Un único ActivityFeed hook/store.
2. Un cursor de eventos por thread.
3. SSE o notificación con polling de respaldo compartido.
4. Conversación limpia; inspector bajo demanda.
5. Estado visual basado en DTO canónico.

**Gate:** no hay paneles que se contradigan ni solicitudes periódicas duplicadas.

### W6 — Certificación de replay y aprendizaje (P1)

1. Correlacionar journal, hilo, operaciones y receipts.
2. Reconciliador idempotente para cierres parciales.
3. Registrar todos los intentos del orquestador con mismo esquema.
4. Aprendizaje solo de outcomes acreditados y con política explícita.
5. Verificar que revocación no resucita memoria/contexto.

**Gate:** crash/restart/replay y auditoría reconstruyen la misma historia sin duplicar efectos.

## 8. Matriz de pruebas adversariales

| Caso | Invariante |
|---|---|
| Cambiar tenant durante stream | El turno anterior no escribe ni sirve contexto al tenant nuevo |
| SSE cae tras efecto | Retry bloqueado hasta receipt/reconciliación |
| UI cancela tras aceptación externa | Efecto sigue como accepted/unknown, no cancelled |
| Persona revocada | No se admite nuevo turno con esa identidad |
| Rol cambia durante stream | El turno conserva snapshot o se invalida |
| Bundle cambia entre plan y ejecución | Revalidación/replan; no ejecutar capability retirada |
| Operación desde chat y panel | Mismo receiptId y estado |
| Evento duplicado o perdido | Proyección idempotente; ledger no cambia |
| Hilo supera presupuesto | Contexto acotado por servidor con truncamiento explícito |
| Modelo afirma éxito sin receipt | UI no lo muestra como confirmado |
| Reconciliación de unknown | No se repite el efecto |
| Backend remoto sin evidencia | Degradación explícita, sin claims de paridad |

## 9. Criterios de minimalismo

La arquitectura mejora si reduce:

- fuentes de verdad,
- decisiones de tenant implícitas,
- contratos duplicados,
- caminos alternativos no certificados,
- polling independiente,
- estados derivados del texto,
- datos de contexto repetidos,
- acoplamiento entre UI y modelo.

No se mide por número de archivos ni por tamaño del diff. Se mide por cuántas invariantes se pueden demostrar con menos caminos y menos estados ambiguos.

## 10. Fuera de alcance de esta rama

- No implementar los fixes.
- No modificar contratos ni migraciones.
- No activar flags ni tocar infraestructura.
- No ejecutar pruebas contra servicios externos.
- No fusionar la rama.

La rama es un artefacto de auditoría y propuesta. La siguiente autorización debe ser una campaña de implementación por oleadas, empezando por W0/W1, con cambios pequeños y gates verificables.
