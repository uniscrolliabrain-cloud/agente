# Arquitectura

## Separación de responsabilidades

```mermaid
flowchart TD
 H[Personas y superficies] --> F[Fast / interacción]
 H --> K[Kernel / autoridad]
 F --> S[Contexto y Slow]
 S -->|Propuesta| K
 K -->|Admisión autorizada| R[Runtime durable]
 R --> C[Capacidades especializadas]
 C --> R
 R --> E[Resultados y acontecimientos]
 E --> M[Conocimiento y memoria]
 M --> S
 M --> F
```

Diagrama lógico: no certifica que todos los conectores estén montados. La ejecución no puede depender de que una respuesta del modelo sea válida por sí misma. Fast comunica; Slow interpreta y propone; la autoridad se resuelve en la frontera de gobierno. El runtime ejecuta contratos registrados y conserva evidencia.

## Componentes

- `apps/server/src/kernel/`: contexto, grafo, autores, ciclo de vida, snapshots, observadores.
- `apps/server/src/engine/authority/` y `engine/authz/`: admisión, política y decisiones.
- `engine/service.ts`, `worker.ts`, `execution/`: trabajo durable y adaptadores.
- `engine/cognition/v2/`: Fast/Slow, contexto, conocimiento y experiencia.
- `engine/events/`, `db.ts`, `db-rls.ts`: persistencia, causalidad y aislamiento.
- `packages/domain/src/`: esquemas y contratos comunes.
- `apps/web/`, `apps/computer/`, `apps/worker/`: interfaz, ejecución informática y navegador.

Los límites deben mantenerse incluso si los componentes comparten un proceso. Los paquetes hijos proporcionan capacidades, no un kernel alternativo. Los acontecimientos y proyecciones facilitan observación; no conceden autoridad. Persistencia, cancelación, replay y recuperación atraviesan los límites.

## Contratos de evolución

Un cambio debe ser trazable desde el productor hasta el consumidor. Se prefieren versiones explícitas, inputs validados, idempotencia, reconciliación y fallo cerrado. Los módulos históricos se conservan hasta demostrar sustitución; el manual no sustituye a la evidencia del código y las pruebas.
