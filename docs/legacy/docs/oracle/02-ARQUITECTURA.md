# 02 — Composición sobre el sustrato nativo

El README canónico define la separación de responsabilidades y la arquitectura objetivo, no una certificación. Cognition V2 documenta PARTIAL_IMPLEMENTED / C15 NO-GO. La tabla siguiente es una correspondencia para investigar, no un inventario de wiring operativo de ORACLE. Rutas relativas a la raíz del repo.

| Primitiva existente | Aplicación futura de ORACLE | Referencia comprobada |
|---|---|---|
| Kernel, identidad, políticas | Decidir propósito, ámbito, egress, consulta y publicación | docs/03-arquitectura/KERNEL_SPEC.md; docs/03-arquitectura/SECURITY.md |
| Contratos | Tipar propuestas, evidencias, clasificaciones, productos y estados | packages/domain/src/cognition-v2.ts (mapa C01) |
| Runtime durable | Ejecutar abstracción, verificaciones, ingestión, agregación, cómputo y publicación | README; mapas VIVA a reconciliar |
| Journal / bus | Receipts, causalidad, reintentos, revocaciones, publicación | apps/server/src/engine/events/bus.ts; mapa C02 |
| Grafo | Conectar cards, conceptos, métodos, observaciones y fuentes permitidas | engine/cognition/v2/projector.ts, graph.ts (C03) |
| Cinco memorias / RAG | Recuperación autorizada, referencias y preparación | engine/cognition/v2/memory.ts, rag.ts (C04) |
| Ontología cromática | Reutilizar semántica aprobada, no inventar colores o significados | engine/cognition/chromatic/ontology-registry.ts (C05) |
| Atención | Selección de temas, contexto y anticipación presupuestada | engine/cognition/v2/attention.ts (C06) |
| Slow / Thought / Turn | Análisis y propuestas persistentes con causalidad | engine/cognition/v2/slow.ts, provider.ts, workers.ts (C07) |
| JEV / clasificador | Evaluación semántica y detección de contradicción, no autoridad | C08; no suponer cliente activo |
| CardStore / ledger | Revisiones y entrega controlada | engine/cognition/v2/storage.ts, context.ts (C09) |
| ContextServing | Auth-first, snapshots/deltas, validación transitiva | engine/cognition/v2/context.ts, rag.ts (C10) |
| Inferencia / conversación | Carriles Fast y Slow, cuotas, timeout y cancelación | C11, mapa de implementación |
| Presenter / voz | Representación factual, accesibilidad, interacción | C12–C13 |
| Observabilidad | Medir coste, cola, freshness, calidad y privacidad | readme_actual.md; VIVA |
| Personas / FRACTAL | Identidad editorial del Oráculo | agntes_readme.md; TRAINING; FRACTAL por reconciliar |
| SOP Factory / compilación | Candidatos declarativos; validación y pruebas antes de habilitar | README; VIVA/AGNTES a reconciliar |

## Circuitos lógicos
```mermaid
flowchart TD
  T[Operación tenant autorizada] --> E[Evidence y receipts privados]
  E --> A[Abstracción dentro de frontera privada]
  A --> G{Gate de transferencia}
  G -->|denegado| P[Permanece privado]
  G -->|aprobado| X[Artefacto generalizado]
  W[Fuentes externas autorizadas] --> I[Ingestión y evidencia]
  X --> C[Cards y conocimiento autorizado]
  I --> C
  C --> H[Relaciones y atención]
  Q[Consulta autenticada] --> H
  H --> S[Slow: análisis y propuestas]
  S --> K[Kernel: validación]
  K --> R[Runtime: trabajo autorizado]
  R --> C
  H --> F[Fast: contexto preparado]
  F --> V[Presenter: Oráculo]
  R --> V
```
Flujo conceptual no secuencial obligatorio. Eventos y proyecciones nativas conservan causalidad. Las ramas privadas y transversales no comparten una consulta omnisciente. El kernel autoriza antes de recuperar o transferir; el runtime ejecuta operaciones. Los resultados del runtime vuelven como receipts. Fast no solicita herramientas ni interpreta un prompt como autorización.

## Límites de componentes
No crear un cluster cognitivo por cada empresa. No añadir una API global con acceso a todos los owners. Separar lógicamente y, cuando amenaza/operación lo exija, físicamente, el catálogo transversal aprobado del almacenamiento privado. Una cuenta de servicio de publicación con permiso mínimo no tiene lectura general de tenants. No inventar esquema de scope global: inspeccionar semántica y consumidores de scope en código; un valor global de attention no es permiso.

Motores hijos aportan operaciones de software con contratos de entradas, salidas, riesgo y efecto. Utilizar matemáticas, investigación, branding, generación o análisis según la capacidad real instalada, no por el nombre del repositorio. Sus resultados atraviesan la misma política. No convertir hijos en SOP engines. Proponer cambios a contratos únicamente tras prueba de insuficiencia y aprobación.

