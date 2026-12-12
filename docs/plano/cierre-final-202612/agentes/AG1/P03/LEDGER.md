# AG1 · Ledger P03 vigente

Base preservada: `059f5fc39b99ca5009420c1d8fb300ac26692820`. Rama `plano/p03-ag1-kernel-runtime`. [Contexto y criterios](CONTEXTO.md) · [Prompt](PROMPT.md) · [P02 histórico](../P02/LEDGER.md).

| MT | Misión | IDs | Estado | SHA código | Pruebas exactas | Puntos I/C/A/T/Q |
|---|---|---|---|---|---|---|
| MT01 | C5 y recuperación | K-SEC04,K-REC02,K-REC03,D01 | PENDIENTE | — | NOT_RUN | — |
| MT02 | Revisiones y recibo terminal | K-REV01,K-C6,R-TERM,D02,D03,D04 | PENDIENTE | — | NOT_RUN | — |
| MT03 | Registro y paquetes | K-C8-05,C8-PUB,VM-01,D05,D06 | PENDIENTE | — | NOT_RUN | — |
| MT04 | C7 y equivalencia | C7-35,C7-24,C7-20,D07 | PENDIENTE | — | NOT_RUN | — |
| MT05 | Runtime durable/RLS | R-DUR,R-PG,F2-TRIG,D08 | PENDIENTE | — | NOT_RUN | — |
| MT06 | Pattern Factory | PAT-01,PAT-02,PAT-03,D09 | PENDIENTE | — | NOT_RUN | — |
| MT07 | B11 y convergencia | B11-CORE,D17 | PENDIENTE | — | NOT_RUN | — |

## Registro por turno
En cada MT crear MTnn.md con objetivos/criterios de CONTEXTO.md, rutas y consumidores, reproducción, patchsets y SHA, comandos/entorno, PASS/FAIL/SKIP/TODO/NOT_RUN o CI_PENDING, resultados verificables, D* REQUEST/DELIVERED/CONSUMED/FAILED, residuales con dueño y siguiente acción. Puntuación I=implementación, C=cableado, A=aislamiento/errores, T=pruebas ejecutadas, Q=integración/QA; 0/10/20 cada criterio con evidencia. No cerrar por informe ni commit; P0 abierto bloquea certificado. Actualizar ledger y bitácora con CAS. Próximo: MT01. No avanzar P02.
