# Regla de campaña — el repositorio no pierde patrimonio, solo gana

Dictada por Alfonso, 2026-12-28. Aplica a diagnóstico, ejecución y migraciones de esta campaña.

## Principio

No borrar, acortar, sustituir ni degradar una capacidad existente para hacer pasar un gate. La primera opción es terminar lo incompleto y recablear. Una intervención grande, una migración destructiva o una nueva fuente de verdad requiere diagnóstico y auditoría cruzada antes de ejecutarse.

“Solo gana” no significa acumular duplicados: significa preservar comportamiento, datos, contratos y posibilidades mientras se conecta correctamente lo que hoy está separado.

## Reglas operativas

1. **Código:** no eliminar fallbacks, rutas legacy, APIs ni implementaciones antiguas durante esta campaña. Primero demostrar que quedan inalcanzables por el camino canónico, con métricas y tests; su retirada requiere autorización posterior.
2. **Datos:** no borrar ni reasignar registros ambiguos. Exportar inventario, clasificar, mantener origen y registrar toda migración reversible. Si no se puede atribuir, marcar unknown/orphaned; nunca inventar propietario.
3. **Contratos:** ampliar con compatibilidad explícita y versionado. No cambiar el significado de un campo existente ni reutilizar IDs de decisión como IDs de receipt.
4. **Memoria:** no elevar epistemic ni effectConfirmation de históricos sin evidencia. No mezclar scopes privados y compartidos. Revocación debe impedir resurrección por replay/caché.
5. **Eventos:** no borrar fuentes para “unificar” memorias. El evento/receipt durable conserva procedencia conforme a retención; las memorias son proyecciones.
6. **Autorización:** no rebajar permisos ni convertir una propuesta de LLM en autorización. El Kernel vuelve a validar el estado vigente.
7. **Efectos externos:** no reintentar unknown sin idempotencia o reconciliación. No afirmar exactly-once si la frontera no lo demuestra.
8. **Observabilidad:** un fallback solo se declara inalcanzable cuando hay test negativo, métrica de cero usos en ventana suficiente y cobertura de todas las entradas.
9. **Privacidad/legal:** “no perder” no anula derechos de supresión ni políticas de retención. Usar tombstones mínimos cuando sean necesarios, no conservar payload personal por comodidad.
10. **Rollback:** cada gate incluye plan de reversión y prueba de restauración antes de migrar datos.

## Clasificación obligatoria de cada cambio

- **A — Completar/recablear:** compatible y reversible; se puede proponer para ejecución.
- **B — Adaptar contrato:** requiere versionado, compatibilidad y pruebas de consumidores.
- **C — Intervención grande:** rediseño, cambio de store, migración irreversible, cambio de política de autorización/privacidad. Diagnóstico únicamente; auditoría cruzada y aprobación de Alfonso.

## Evidencia para cerrar un gate

Cada gate aporta diff, tests ejecutados (no solo escritos), resultados, métricas, datos preservados, riesgos residuales y rollback. “Implementado” no equivale a “montado”; “montado” no equivale a “probado”; “test verde” no sustituye una prueba de caída cuando el contrato exige recuperación.

## Aplicación específica

- Los fallbacks de identidad y rutas de aprobación legacy pueden quedar en el repo, pero el camino canónico debe rechazarlos y probar que no se invocan.
- El event store y los proyectores existentes se reutilizan antes de crear nuevos.
- Memorias privadas, profesionales, empresariales, Elia, Code y Gonzo conservan sus límites.
- No se cambia el modelo de producto/tenant por anticipación. Las ampliaciones de multiempresa, billing y comercialización se tratan como alcance separado y explícitamente aprobado.

Esta regla prevalece sobre cualquier instrucción de campaña que sugiera “borrar”, “fusionar”, “retirar” o “migrar” sin el procedimiento anterior.
