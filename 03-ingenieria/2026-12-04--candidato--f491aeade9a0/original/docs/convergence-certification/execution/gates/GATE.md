# Gates y autoridad (preservar instrucciones)

Por cada fase, verificar que report tiene fuentes reales, SHA, criterios y evidencia, límites y transiciones. PASS de completitud no equivale a PASS operativo. DESIGN_READY C07 exige patchsets completos, dependencias, paths y consumidores comprobados, pruebas y rollback, diagnóstico resuelto y permisos; no implica permiso de aplicación. Antes de C08 exigir autorización founder sobre revisión exacta y candidato separado. C10 fixes requieren autoridad vigente. Certificación C11 exige nueve gates definidos en C11 y no trasladar resultados entre SHA. Si cualquier gate crítico falla, NO_GO para alcance afectado; puede avanzar auditoría independiente sin ocultarlo.

## Resultados
NOT_STARTED. Registrar ID, criterio, SHA, evidencia, estado, limitaciones, revisor, decisión y autoridad.

## Transición
REVISE → ../simulation/PATCHSETS.md; NEED_EVIDENCE → fase origen en ../STATE.md; BLOCKED → ../STATE.md; PASS → siguiente fase literal indicada en su report. C11 → ../handoff/FINAL.md. No inventar autorizaciones.

## Gates de alcance revisados
C06: READ_ONLY y report informativo, no bloqueo de núcleo. C07: operaciones acotadas sin CODE. C11: nueve gates de alcance CORE definidos en C11. Dogfooding no ejecutado y CODE diferido son exclusiones explícitas, no fallos ocultos. Nunca promover un timeout/skip a PASS.

Separar obligatoriamente REPORT_COMPLETE (inventario y hallazgos suficientemente documentados para planificar), FUNCTIONAL_PASS/FAIL/NOT_RUN (por requisito y SHA), DESIGN_READY (paquete aplicable), AUTHORIZED (aprobación humana exacta). Un FAIL reproducido no impide diseñar su corrección en C07; un hueco de patrimonio desconocido impide DESIGN_READY si afecta al alcance. Un NO_GO puede concluir y reportarse sin falsear PASS. C06 no es dependencia dura. Prohibido autoaprobar.
