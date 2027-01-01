# 04 — Observabilidad y censo: lo que se presenta como ejecutable y lo que realmente lo es

## Por dónde pasa

`apps/server/src/engine/observation/capabilities.ts` → `capabilityCensus()`.

Se registra una vez al componer la app. La observación solo lee. Devuelve un censo con `list[].executor` calculado como:

```ts
executor: executors.size ? executors.has(c.id) || POR_OTRA_VIA.has(c.id) : null
```

`POR_OTRA_VIA` es un set fijo: `import_pdf`, `inspect_pdf`, `fill_pdf`, `code_await`, `calculate`, `capability`, `run_sop`, `investigar-leads`, `send_email`, `send_whatsapp`, `create_calendar_event`.

## Qué está mal hecho

1. **El booleano `executor` mezcla tres cosas distintas.**  
   “Hay un adaptador genérico en toolExecutors”, “está en la allowlist nominal POR_OTRA_VIA” y “se puede ejecutar en este perfil/tenant/rol ahora” se colapsan en un solo `true`.  
   Un ID en `POR_OTRA_VIA` puede no tener ruta SOP gobernada en el perfil activo (`governedSopPath` devuelve `null` en `sop-fence.ts` para la mayoría de ellos). El censo lo marca ejecutable igualmente.

2. **Ausencia de información se convierte en “sin huérfanos”.**  
   `withoutExecutor` solo se calcula si `executors.size` es truthy. Si no se entrega la lista de ejecutores, la lista sale vacía. El estado “desconocido” no existe.

3. **No proyecta perfil, rol ni ruta.**  
   El censo no recibe `capabilityMode`, rol ni el resultado de `governedSopPath`. No distingue “ruta especial nominal” de “ruta soportada en este perfil”.

4. **La prueba de capacidades vivas no certifica la ruta.**  
   `tests/capacidades-vivas.test.ts` para los IDs de `POR_OTRA_VIA` solo busca el nombre en el texto de `sop-executor.ts`. Una coincidencia textual no prueba que la ruta sea elegible, que las dependencias estén montadas ni que el perfil activo la acepte.

## Consecuencia en la inteligencia distribuida

Un agente, un administrador o la UI pueden leer el censo y concluir que una capacidad es usable. Luego la admisión o el ejecutor la rechazan. La inteligencia no está en el censo: está en la relación entre el censo, la admisión, el ejecutor y la presentación. Hoy esa relación se pierde.

## Cómo lo solucionaría (sin romper coherencia)

No eliminar `POR_OTRA_VIA`. No convertir el censo en autorización.

- Sustituir el booleano por campos separados: `genericExecutorPresent`, `specialRouteDeclared`, `specialRouteResolved`, `supportedInProfile`, `tenantEnabled`, `roleEligible`, `blockedReason`.
- Modelar el estado como `present | absent | unknown`. Nunca convertir ausencia de fuente en lista vacía.
- Resolver las rutas especiales desde la composición/registro explícito, no desde un segundo set de IDs que pueda divergir.
- La UI y los agentes consumen esta proyección como dato descriptivo. La autorización fresca sigue en Kernel/Runtime.
- La prueba de “capacidades vivas” se renombra y se complementa con una matriz ID × superficie × perfil × resultado esperado (invocación o rechazo tipado).
