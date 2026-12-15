## Segunda pasada: recuperación de infraestructura ya construida — MT02

`main` ha avanzado al commit [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd). He continuado la inspección sobre esa revisión.

### 1. Corrección importante: Slow ya dispone de un circuito de admisión empresarial

He encontrado el cableado en `app.ts`, alrededor de las líneas 481–508 y 929–963.

Existen realmente:

- `slow.operationCatalog`: catálogo de operaciones que puede consultar Slow.
- `readOperationDrafts`: recuperación de propuestas.
- `verifiesPublishedProposal`: comprobación de procedencia.
- `AuthorityGate`: autorización de operaciones.
- `OperationExecutor`: ejecución mediante el runtime.
- `CapabilityRunner`: ejecución gobernada de capacidades.

Esto es más avanzado de lo que habíamos identificado en la primera pasada.

```text
SlowCognitionQueue
        ↓
OperationProposal
        ↓
AuthorityGate
        ↓
OperationExecutor
        ↓
CapabilityRunner
```

Componentes existentes, no una arquitectura nueva.

Fuentes: [app.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/apps/server/src/app.ts#L481), [authority/gate.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/apps/server/src/engine/authority/gate.ts), [authority/operations.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/apps/server/src/engine/authority/operations.ts).

### 2. El pasado longitudinal también está implementado

He localizado `LongitudinalMemory`, que ya incorpora almacenamiento segmentado, recuperación contextual, verificación de fuentes, supresión y retención.

Está conectada a `HumanTurnJournal` y a `ContextServingFacade`.

Sin embargo, su montaje está condicionado a:

```typescript
COGNITION_V2_LONGITUDINAL_ENABLED === "true"
```

Hay que comprobar la configuración efectiva de producción antes de tocar nada. Podría existir una capacidad ya desarrollada que simplemente no esté activada.

[Ver longitudinal/memory.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/apps/server/src/engine/cognition/v2/longitudinal/memory.ts).

### 3. He encontrado por qué el prompt maestro de Ana puede no llegar a Fast

El script de compilación y publicación [`pmv-agentes.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/scripts/pmv-agentes.ts#L111) incorpora estos tres componentes:

```text
actor/identity.json
actor/professional.json
actor/cognition.json
```

No incorpora directamente `MASTER-PROMPT.md` por ese recorrido.

También tiene su propio mecanismo de publicación, aprobación y activación de profesionales.

Por tanto, antes de crear cualquier mecanismo nuevo para los prompts, hay que estudiar cómo introducir las instrucciones profesionales completas mediante ese compilador y sus contratos actuales.

### 4. El circuito Slow → Kernel → Runtime existe, pero falta comprobar su disparador automático

He seguido la implementación concreta, no solamente los nombres de las funciones.

El worker cognitivo observa turnos completados, procesa trabajos Slow y proyecta sus resultados. Además, `readDeliberationClosure()` comprueba si la deliberación ha finalizado y recupera las propuestas operativas resultantes.

El endpoint de admisión recupera esas propuestas, verifica su procedencia y las pasa a `proposeFromSlow()` mediante `AuthorityGate`.

| Operación | Evidencia en código |
|---|---|
| Registrar turno humano | `HumanTurnJournal.admit()` |
| Detectar turno pendiente de observación | `observation_pending` |
| Generar trabajo Slow | `SlowObservationBridge.observeTurn()` |
| Procesar trabajo | `slow.tick()` |
| Comprobar cierre de deliberación | `readDeliberationClosure()` |
| Recuperar propuestas | `readOperationDrafts()` |
| Admitir propuestas | `proposeFromSlow()` |
| Autorizar operación | `AuthorityGate.authorize()` |
| Ejecutar capacidad | `OperationExecutor` y `CapabilityRunner` |
| Capturar resultado | `kernel.captureAsyncResult()` |

**La pieza que estoy buscando ahora es quién consume automáticamente el cierre de la deliberación y solicita la admisión.** No podemos dar por hecho que falta hasta revisar sus consumidores.

Fuentes: [runtime.ts, líneas 168–219](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/apps/server/src/engine/cognition/v2/runtime.ts#L168), [app.ts, líneas 929–963](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/apps/server/src/app.ts#L929).

### 5. Hay un problema potencial en la recuperación de memoria longitudinal

El código de recuperación utiliza esta condición SQL:

```sql
strpos(lower(text), $2::text) > 0
```

Busca una coincidencia textual sobre el segmento almacenado.

Al mismo tiempo, `professionalContextQuery()` amplía la consulta del usuario añadiendo hasta cinco temas del conocimiento profesional.

Esto puede producir una consulta demasiado específica para la recuperación longitudinal. La consulta ampliada podría no coincidir literalmente con ningún segmento anterior.

Hay que probarlo utilizando conversaciones reales antes de modificar el algoritmo. Ya existen otros mecanismos de recuperación y selección que podrían complementar esta búsqueda.

[Ver recuperación longitudinal](https://github.com/uniscrolliabrain-cloud/agente/blob/0ce7b12e993649201ec151008286ae35d038cafd/apps/server/src/engine/cognition/v2/longitudinal/memory.ts#L253).

### 6. El compilador de actores ya admite más componentes de los que estamos utilizando

El compilador existente admite seis componentes:

| Componente | Ana mediante PMV |
|---|---|
| Identity | Incluido |
| Professional | Incluido |
| Cognition | Incluido |
| Relationships | No incluido |
| Representation | No incluido |
| Narrative | No incluido |

`Representation` ya contempla una referencia a un retrato, y `Narrative` contempla documentos cuya integridad se verifica.

Además, `resolvePublishedKnowledgeReferences()` permite resolver referencias de conocimiento contra documentos indexados y verificados.

Es decir, **ya existen mecanismos para incorporar fotografía, relaciones y documentos profesionales sin tener que inventar un sistema nuevo de actores**. Debemos comprobar hasta dónde llegan sus proyecciones efectivas.

### 7. Segunda búsqueda de consumidores: resultados concretos

He buscado las referencias cruzadas de las funciones anteriores en el repositorio.

| Función | Consumidores encontrados |
|---|---|
| `readDeliberationClosure` | Su propia implementación |
| `proposeFromSlow` | `app.ts` y pruebas del kernel |
| `readOperationDrafts` | Runtime cognitivo y admisión HTTP |
| `resolvePublishedKnowledgeReferences` | Su implementación y pruebas |
| `actorProfessionalContext` | Runtime, publicación de actores y representaciones |
| `publishOutcome` | Servicio empresarial y pruebas de mantenimiento |
| `kernel.captureAsyncResult` | Integración en `app.ts` y pruebas cognitivas |

Los primeros resultados apuntan a que tenemos funciones construidas que todavía no tienen todos sus consumidores conectados.

Especialmente relevante es `readDeliberationClosure`: no he localizado otro consumidor en la búsqueda de código. Debe investigarse también por rutas indirectas, antes de concluir definitivamente que está desconectado.

### 8. API y worker ya comparten las instalaciones de capacidades

En `app.ts`, líneas 492–503, he comprobado que se registran las capacidades de los workspaces y se instalan los paquetes hijos mediante:

```typescript
await installation.install({
  registry: agent.capabilities,
  executors: agent.toolExecutors
});
```

El catálogo operativo de Slow también se obtiene mediante el `AuthorityGate`.

Esto refuerza que **no necesitamos otro catálogo de herramientas para Ana, LAIA o los demás profesionales**. Tenemos que utilizar correctamente el catálogo existente, sus autorizaciones y sus instalaciones.

---

## Balance acumulado de arqueología

| Componente recuperado | Situación |
|---|---|
| Compilador de actores | Implementado |
| Publicación y activación | Implementadas |
| Perfil conversacional | Implementado |
| Conocimiento profesional | Implementado parcialmente |
| Referencias documentales | Implementadas, cableado por verificar |
| RAG preparado | Implementado |
| Prompt durable | Implementado |
| Diario humano | Implementado |
| Memoria longitudinal | Implementada, activación por verificar |
| Selección de tarjetas | Implementada |
| Ledger de entrega | Implementado |
| Feedback cognitivo | Implementado |
| Observación Slow | Implementada |
| Catálogo operativo de Slow | Conectado |
| Propuestas operativas | Implementadas |
| Cierre de deliberación | Implementado, consumidor no localizado |
| Admisión de propuestas | Conectada por HTTP |
| AuthorityGate | Implementado |
| OperationExecutor | Implementado |
| CapabilityRunner | Implementado |
| Instalación de capacidades hijas | Implementada |
| Captura de resultados | Conectada |
| Workers cognitivos | Implementados |
| Recuperación tras interrupciones | Implementada |

Todavía no estamos en fase de diseño. Estamos recuperando el patrimonio de código existente y siguiendo sus conexiones.

**No he modificado ningún archivo.** Tampoco he ejecutado pruebas ni verificado las variables de producción. Esta segunda pasada confirma que existe considerablemente más infraestructura reutilizable de la que parecía inicialmente.
