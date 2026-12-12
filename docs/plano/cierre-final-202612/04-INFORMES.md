# Política de informes

35 documentos MT01–07 por carril contienen la misión inicial; cada agente añade al final de ese mismo documento una sección INFORME (no sustituir la prompt). Actualizar su LEDGER.md. Un informe útil, máximo recomendado 600 palabras (evidencia y matrices pueden extenderse); chat <=150 palabras con enlace. Código y tests tienen prioridad. Estados: PENDIENTE, EN_CURSO, IMPLEMENTADO_NO_PROBADO, PROBADO_FOCAL, CERTIFICADO_SHA, PARCIAL_BLOQUEADO, NO_APLICA_CON_EVIDENCIA. No llamar «hecho» a una exportación sin consumidor.

Plantilla obligatoria:
- Base y HEAD exactos; fecha UTC; commits por patchset y rutas/símbolos.
- Objetivo y alcance del MT; evidencia de reutilización (SHA/ruta histórica); qué cambió y por qué.
- Tests: comando exacto, SHA, entorno, rojo antes, verde después; recuentos pass/fail/skip/todo. Evidencia CI run URL o log sanitizado; NOT_RUN con motivo y comando. No sumar ejecuciones duplicadas.
- Aceptación: cada criterio cumplido/no cumplido con enlace y evidencia; productor→consumidor, aislamiento y autoridad.
- Pendientes: ID, prioridad P0/P1/P2/P3, fichero, propietario, dependencia, criterio de cierre. Distinguir defecto confirmado, gap, histórico y prueba pendiente.
- Reservas liberadas, peticiones cruzadas, sin secretos, sin deploy, sin merge main. Estado final y siguiente MT.

Ledger: una fila por MT, SHA, estado, tests, enlaces, pendientes; append de cambios de estado con fecha para no perder historial. Si no se puede terminar, publicar lo válido, dejar bloqueos explícitos y pasar al siguiente MT. Nunca afirmar certificación de main por tests en otra rama.

## Revisión 2 — 2026-12-12
Leer [UPDATE-KERNEL.md](UPDATE-KERNEL.md), vinculante. C4/C5, procedure v2, task operation, package-tools y puente Slow presentes. No reconstruir. Conservar 35 MT, ledgers y reservas. K-REV01 listado pendiente, Claude dueño. Distinguir admisión de efecto confirmado; riesgos K-REC02/03/K-SEC04/K-C8-05 requieren pruebas. No activar producción.
