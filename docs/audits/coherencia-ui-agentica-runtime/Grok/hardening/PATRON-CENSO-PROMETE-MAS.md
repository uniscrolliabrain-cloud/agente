# Patrón sistémico: el censo y el descubrimiento prometen más de lo que la ruta real permite

## Por qué este patrón importa

La inteligencia distribuida necesita que lo que se descubre (censo, planner) y lo que se puede ejecutar (ruta gobernada) se relacionen. Hoy el censo colapsa varias condiciones en un booleano y el planner puede ver más de lo que Runtime aceptará. Arreglarlo una vez mejora la correlación entre descubrimiento, admisión y ejecución.

## Cómo está hecho hoy

`apps/server/src/engine/observation/capabilities.ts` → `capabilityCensus()`:

```ts
executor: executors.size ? executors.has(c.id) || POR_OTRA_VIA.has(c.id) : null
```

`POR_OTRA_VIA` es un set fijo: `import_pdf`, `inspect_pdf`, `fill_pdf`, `code_await`, `calculate`, `capability`, `run_sop`, `investigar-leads`, `send_email`, `send_whatsapp`, `create_calendar_event`.

Un ID en ese set se marca `executor: true` aunque `governedSopPath` devuelva `null` en el perfil activo. El censo no recibe `capabilityMode`, rol ni el resultado de la ruta gobernada.

`withoutExecutor` solo se calcula si `executors.size` es truthy. Si no se entrega la lista, la lista de huérfanos sale vacía. El estado “desconocido” no existe.

## Qué se pierde

- Un agente, un administrador o la UI pueden leer el censo y concluir que una capacidad es usable. Luego la admisión o el ejecutor la rechazan.
- El planner puede proponer algo que no tiene ruta compatible.
- La prueba de “capacidades vivas” busca el nombre en texto; no certifica que la ruta sea elegible en el perfil activo.

## Consecuencia

La relación entre descubrimiento y ejecución se rompe. La inteligencia no está en el censo: está en la relación entre el censo, la admisión, el ejecutor y la presentación. Hoy esa relación se pierde.

## Cómo lo solucionaría (una vez)

- Sustituir el booleano `executor` por campos separados: `genericExecutorPresent`, `specialRouteDeclared`, `specialRouteResolved`, `supportedInProfile`, `tenantEnabled`, `roleEligible`, `blockedReason`.
- Modelar el estado como `present | absent | unknown`. No convertir ausencia de fuente en lista vacía.
- Resolver las rutas especiales desde la composición/registro explícito, no desde un segundo set de IDs que pueda divergir.
- La UI y los agentes consumen esta proyección como dato descriptivo. La autorización fresca sigue en Kernel/Runtime.
- La prueba de “capacidades vivas” se renombra y se complementa con una matriz ID × superficie × perfil × resultado esperado.

Con esto el descubrimiento deja de prometer más de lo que la ruta real permite, sin convertir el censo en autoridad.
