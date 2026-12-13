# Entregas al founder — ledger precreado
Conservar instrucciones. Agregar una revisión por entrega, no borrar anteriores. Usar cabecera de ../REPORTING.md y enlaces a reports de fase, SHA, logs y evidencia. Estados iniciales NOT_STARTED.
| ID | Disparador | Estado | Acción humana |
|---|---|---|---|
| R01 | C00–C01 | NOT_STARTED | información, salvo bloqueo real |
| R02 | C02–C03 | NOT_STARTED | información |
| R03 | C04–C05 | NOT_STARTED | información |
| R04 | C06 (informativo) | NOT_STARTED | información, no bloquea |
| R05 | C07 | NOT_STARTED | validar paquete exacto y autorización C08 |
| R06 | C08–C10 | NOT_STARTED | decisiones sobre fixes materiales |
| R07 | C11 | NOT_STARTED | dictamen y decisión de siguiente campaña |
## Resultados
Sin entregas ejecutadas. Cada revisión: ID, revisión, run, scope, cutoff, HEAD fuente/candidato, gates funcionales y de completitud, test counts/exit/NOT_RUN, P0/P1, patrimonio, riesgos, decisiones, next_node, evidence_refs. R05 requiere paquete y hash de revisión, allowlist, rollback; si bloqueado, registrar causa y recuperación. R07 explicita CODE_DEFERRED y DOGFOODING_NOT_RUN_OUT_OF_SCOPE.