# AG2 — MT01 — Kernel axiomático

Estado: implementación parcial, no certificada.

Commit de código: [7be4e34e](https://github.com/uniscrolliabrain-cloud/agente/commit/7be4e34eb493a9a1055f330564183c5a6db1dc32), rama biopsia-31-ag2.

## Cambios
- kernel.ts: comprobación de tenant y owner del turno antes de abrir hijo, anexar pensamiento y cerrar turno; lectura de pensamientos devuelve vacío para turno ajeno. Las comprobaciones de escritura se ejecutan dentro del bloque atomically existente. No convierte registro cognitivo en autorización operativa.
- Lifecycle: YA_PRESENTE la cobertura explícita de auditoría y writeReady falso cuando health no es healthy; no reimportado.
- CORE01–10: mapa indica ancestros; no se hizo merge ni cherry-pick. Recuperación específica adicional NO_EVALUADA.

## Límites
Leídos README, ADDENDUM, ARQUEOLOGIA, PROMPT, MT01, PROPIEDAD, CONTEXTO, PROTOCOLO, DESBLOQUEO y CONVERGENCIA. No completada lectura de los 30 informes; BIO-22 figura pendiente en adenda, sin verificación independiente. Pruebas y typecheck no ejecutados (API GitHub). Pendiente verificar compatibilidad de callers privilegiados, propiedad recursiva en store, concurrencia, precedencia de reglas, contrato de hijos tardíos, primitiva 1-2-3 y falsos positivos de disponibilidad del store. No se afirma cierre MT01. No se tocaron archivos ajenos ni main.

## Siguiente paso
Contrastar informes BIO-01/02/12/30 y fuentes de reglas y stores, completar residuales y pruebas focales antes de certificar.