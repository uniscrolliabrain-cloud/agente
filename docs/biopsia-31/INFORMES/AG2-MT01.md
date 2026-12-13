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

## Ampliación MT01 — commits adicionales
- dce775c20dde6ac7ef23861997b6d8cfbcee6c13: rules.ts excluye confirmation/correction de regla genérica y aplica descarte explícito antes de heurísticas si incumplen su regla específica.
- e23106089017423f8402502a5af207cd612f231d: store-store.ts admite hijos tardíos sin reabrir padre, comprueba owner y límite de hijos, usa lock del padre cuando disponible.
- 75309d97385dc98fdcc896040d62025c4c0dbec0: in-memory-store.ts alinea owner y límite de hijos.
- a32b0fcded5b8daab439285368ab66baddc6c0f4: kernel.ts alinea predicado de reserva con identidad exacta de persona, owner, tenant y estado abierto.
Contraste focal BIO-01; BIO-02/12/30 recuperados con salida truncada, no completada lectura de los treinta. Se preserva implementación previa, sin recuperación histórica adicional. Solo API, pruebas/typecheck no ejecutados. writeReady sigue diagnóstico; falta política por tenant y coordinación AG5/6. Revisar concurrencia cierre/hijos, herencia persona, hooks y semántica de fases cognitivas (no acreditan efectos). MT02: snapshot, referencias inversas, reserva y grafo. Sin merge ni archivos ajenos.

## Refuerzo adicional MT01
- ba754d028b2dcde68e774675f68a30c97e1126c4: lifecycle consulta directamente el puerto store.listTurns en vez de la fachada que podía devolver [] sin I/O. No equivale a certificar escritura durable.
- affb43fd99ba42ea672ca6b167b045a1b1fc0e47: kernel filtra resultados de búsqueda/listado de turnos abiertos por tenant, owner y estado, incluso si el adaptador devuelve filas incorrectas. Conserva semántica previa de trigger/persona.
Cambios focales sobre rama existente, sin duplicar commits anteriores. Lectura de los 30 informes no completada en esta ampliación. Sin pruebas/typecheck ejecutados; pendiente certificación y verificación de concurrencia y primitiva 1-2-3. Sin merge ni cambios fuera de propiedad.
