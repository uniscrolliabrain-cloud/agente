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
- `engine/service.ts`, `engine/worker.ts`, `engine/execution/`: trabajo durable y adaptadores.
- `engine/cognition/v2/`: Fast/Slow, contexto, conocimiento y experiencia.
- `engine/events/`, `db.ts`, `db-rls.ts`: persistencia, causalidad y aislamiento.
- `packages/domain/src/`: esquemas y contratos comunes.
- `apps/web/`, `apps/computer/`, `apps/worker/`: interfaz, ejecución informática y navegador.

Los límites deben mantenerse incluso si los componentes comparten un proceso. Los paquetes hijos proporcionan capacidades, no un kernel alternativo. Los acontecimientos y proyecciones facilitan observación; no conceden autoridad. Persistencia, cancelación, replay y recuperación atraviesan los límites.

## Composición y procesos

El punto de composición compartido es [createApp](../apps/server/src/app.ts). La API se inicia desde [index.ts](../apps/server/src/index.ts), que crea el store, recupera acciones interrumpidas y compone servicios. El [worker de tareas](../apps/server/src/worker-entry.ts) reutiliza createApp, recupera tareas interrumpidas y arranca AgentService. El [worker cognitivo](../apps/server/src/cognition-worker-entry.ts) reutiliza la composición y ejecuta los consumidores cognitivos con cancelación por señal.

Los dos workers separados requieren DATABASE_URL; PGlite embebido pertenece al proceso API. La ejecución cognitiva embebida es una opción explícita. El worker de navegador de apps/worker es distinto del proceso de tareas del servidor. Compartir la composición no implica que todos los componentes estén activos en todos los perfiles.

## Contratos de evolución

Un cambio debe ser trazable desde el productor hasta el consumidor. Se prefieren versiones explícitas, inputs validados, idempotencia, reconciliación y fallo cerrado. Los módulos históricos se conservan hasta demostrar sustitución; el manual no sustituye a la evidencia del código y las pruebas.

## Fronteras de composición

| Frontera | Entrada | Salida |
|---|---|---|
| Interacción | Solicitud e identidad autenticada | Contexto conversacional |
| Cognición | Contexto, conocimiento y evidencia | Interpretación o propuesta |
| Autoridad | Propuesta y política vigente | Decisión vinculada al contrato |
| Ejecución | Operación admitida | Estado, resultado y evidencia |
| Representación | Datos autorizados y resultados | Vista o respuesta contextual |

Una frontera no debe asumir las garantías de otra. Una vista no sustituye al estado durable, una inferencia no sustituye a la autorización y un adaptador no sustituye al runtime. Las dependencias deben permitir comprobar cada frontera aisladamente y luego el circuito completo.

## Lectura recomendada

[Kernel](07-KERNEL.md) · [Runtime](08-RUNTIME.md) · [Cognición](09-COGNICION.md) · [Empresa](10-EMPRESA.md) · [Capacidades](11-CAPACIDADES.md)

## Estabilidad y composición

La gramática fundamental es delimitada; el universo de información y composiciones es abierto. Una capacidad nueva no implica una nueva autoridad, un nuevo store ni un runtime independiente. La coordinación por acontecimientos y conocimiento tampoco obliga a pasar toda lectura por un modelo: una consulta determinista, un procedimiento programado o el trabajo de una persona pueden producir evidencia por vías autorizadas. La relación entre cognición, autoridad, ejecución y representación es una separación de responsabilidades, no una cadena obligatoria para cualquier interacción.
