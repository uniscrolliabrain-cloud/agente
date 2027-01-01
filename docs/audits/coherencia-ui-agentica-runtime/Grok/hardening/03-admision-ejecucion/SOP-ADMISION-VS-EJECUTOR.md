# SOP que pasa la admisión y puede fallar después en el ejecutor

## Por dónde pasa

**Admisión (createTask / fence):**
- `sopCapabilityFence` en `sop-fence.ts` comprueba que cada tool del SOP:
  - exista en el snapshot del catálogo,
  - sea `sopCompatible`,
  - esté en `sop.allowedTools`.
- No llama a `governedSopPath`. No exige que haya ruta gobernada (`runner` o `direct`).

**Ejecución (SOPExecutor.execute → assertCurrent):**
- Si el modo es estricto (no legacy o hay publicación de patrón):
  - Busca la entrada en el catálogo vivo.
  - Si `isGovernedSopAdapter(entry)` → usa el runner (si no hay runner, lanza `SOP_GOVERNED_ADAPTER_REQUIRED`).
  - Si no → llama a `assertDirectSopStepSupported`, que solo acepta un conjunto pequeño de lecturas/interacciones (`ask_user`, `read_workspace`, `inspect_pdf`, `recall_memory`, `query_business`, `code_await`, `calculate`).
  - Cualquier otra capacidad lanza `SOP_GOVERNED_ADAPTER_REQUIRED`.

**Compilador de patrones:**
- Sí rechaza antes si `governedSopPath` es `null`.

## Qué está mal hecho

Hay dos puertas con criterios distintos:

| Puerta | Comprueba ruta gobernada |
|--------|---------------------------|
| PatternCompiler | Sí |
| createTask / sopCapabilityFence | No |
| SOPExecutor.assertCurrent | Sí |

Un SOP existente o creado por la ruta normal puede:
1. Pasar la admisión (el ID existe y está en allowlist).
2. Entrar en cola / tarea.
3. Fallar más tarde en el ejecutor con `SOP_GOVERNED_ADAPTER_REQUIRED`.

El fallo es tardío. El modelo o el usuario ya pueden haber visto una respuesta o una promesa. El error tipado existe en el servidor (`AppError`), pero al viajar al cliente se convierte en string libre y acaba en el `<details>` de `ChatErrorNotice`.

## Consecuencia en la inteligencia distribuida

La relación entre “lo que se admite” y “lo que se puede ejecutar” se rompe. Slow o el usuario pueden proponer o ver admitido algo que Runtime no puede cumplir. La superficie no tiene un motivo estructurado para explicar por qué falló.

## Cómo lo solucionaría

- Hacer que `sopCapabilityFence` (o la admisión) llame a `governedSopPath` y rechace antes de crear la tarea si cualquier paso no tiene ruta compatible con el perfil activo.
- No ampliar la allowlist de ejecución como arreglo. La admisión debe ser al menos tan estricta como el ejecutor.
- Propagar el código tipado (`SOP_GOVERNED_ADAPTER_REQUIRED`, `SOP_CAPABILITY_UNAVAILABLE`) hasta la proyección del chat para que la UI pueda mostrar “sin ruta gobernada” en lugar de un mensaje genérico.
- Mantener el cierre de seguridad: no ejecutar por el switch legacy lo que no está explícitamente permitido.

Prueba mínima: crear un SOP con una capacidad existente, en allowlist, pero con `governedSopPath === null`. Debe rechazarse en admisión, no encolarse.
