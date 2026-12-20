# Estado de ejecución

Base de implementación `65e8d748b23c938147676e5b98e1b1fdef03a213`. El paso 001 está implementado; la certificación depende de CI.

| Paso | Estado | Commit o referencia | Evidencia y siguiente paso |
|---|---|---|---|
| 001 | IMPLEMENTADO | ci(termux): matriz PostgreSQL 17/18 | `.github/workflows/b01-rls-fixture.yml`; PG17: NOT_RUN; PG18: NOT_RUN al publicar; consultar Actions para el SHA exacto. Siguiente 002 tras registrar evidencia. |
| 002–005 | PENDIENTE | — | Continuar en orden |
| 006–010 | PENDIENTE | — | Pendiente del corte 005 |
| 011–015 | PENDIENTE | — | Pendiente del corte 010 |
| 016–020 | PENDIENTE | — | Pendiente del corte 015 |

Al completar un paso añade una fila individual con `IMPLEMENTADO`, `VERIFICADO` o `BLOQUEADO`. El commit que contiene la fila puede identificarse con asunto y ruta, sin autorreferenciar su SHA. En la entrega externa registra el SHA exacto y los runs, comandos, resultados `PASS/FAIL/SKIP/NOT_RUN`, bloqueo concreto y siguiente paso. Un fallo previsto de caracterización debe identificarse como tal, incluyendo la prueba y la aserción exactas.
