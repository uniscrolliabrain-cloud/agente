# AG2 · Ledger P03 vigente

Base preservada: `9da24f6052b214cef921c7858dd384886cc97d8e`. Rama `plano/p03-ag2-cognicion`. [Contexto y criterios](CONTEXTO.md) · [Prompt](PROMPT.md) · [P02 histórico](../P02/LEDGER.md).

| MT | Misión | IDs | Estado | SHA código | Pruebas exactas | Puntos I/C/A/T/Q |
|---|---|---|---|---|---|---|
| MT01 | Atención y snapshots | C2-ATT,C11 | IMPLEMENTADO_NO_PROBADO | 6cf0c7625d8b847d77f14c65247909bdaa495227 | NOT_RUN; CI sin run observado | 10/10/10/0/0 |
| MT02 | Cinco memorias y recibos | MEM-01,MEM-02,R-TERM | IMPLEMENTADO_NO_PROBADO | 67c46d2d758fe393a8b443e55768e2bad7bb14c7 | NOT_RUN; diferido founder | 10/10/10/0/0 |
| MT03 | Meta, 13 skills, A02 | META-01,SKILL-01,OBS-LEARN | IMPLEMENTADO_NO_PROBADO | 753a978c4d430cc36a6a12302aff57ecb2e1581b | NOT_RUN; diferido founder | 10/10/10/0/0 |
| MT04 | RAG PG17/pgvector | RAG-01 | IMPLEMENTADO_NO_PROBADO | afcf0321828aec591314621630e8f8ddd2a5e9d7 | NOT_RUN; diferido founder | 10/10/10/0/0 |
| MT05 | C10 profesional | C10-01,D11 | PENDIENTE | — | NOT_RUN | — |
| MT06 | Slow C4 y representación | C4-SLOW,A17-REP,D12 | PENDIENTE | — | NOT_RUN | — |
| MT07 | B11 cognitiva | B11-COG | PENDIENTE | — | NOT_RUN | — |

## Registro por turno
En cada MT crear MTnn.md con objetivos/criterios de CONTEXTO.md, rutas y consumidores, reproducción, patchsets y SHA, comandos/entorno, PASS/FAIL/SKIP/TODO/NOT_RUN o CI_PENDING, resultados verificables, D* REQUEST/DELIVERED/CONSUMED/FAILED, residuales con dueño y siguiente acción. Puntuación I=implementación, C=cableado, A=aislamiento/errores, T=pruebas ejecutadas, Q=integración/QA; 0/10/20 cada criterio con evidencia. No cerrar por informe ni commit; P0 abierto bloquea certificado. Actualizar ledger y bitácora con CAS. Próximo: MT05; gates MT01–04 diferidos por founder. No avanzar P02.
