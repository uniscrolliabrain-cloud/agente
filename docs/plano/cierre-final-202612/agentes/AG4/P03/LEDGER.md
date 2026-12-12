# AG4 · Ledger P03 vigente

Base preservada: `5c6e3e1c691a5b545c8b2651ce32f4235415bcbf`. Rama `plano/p03-ag4-canales-code`. [Contexto y criterios](CONTEXTO.md) · [Prompt](PROMPT.md) · [P02 histórico](../P02/LEDGER.md).

| MT | Misión | IDs | Estado | SHA código | Pruebas exactas | Puntos I/C/A/T/Q |
|---|---|---|---|---|---|---|
| MT01 | Computer y VM | VM-01,VM-02,D05 | PARCIAL_BLOQUEADO | 03ac98c3 | NOT_RUN; CI sin run visible | 10/10/10/0/0 |
| MT02 | Plan/Code y cadenas | CODE-02 | PARCIAL_BLOQUEADO | d548e669 | NOT_RUN; CI sin run visible | 10/10/10/0/0 |
| MT03 | Chat universal | CHAT-20,C7-20,D15 | PARCIAL_BLOQUEADO | 90081c34 | NOT_RUN local; CI no certificada | 10/10/10/0/0 |
| MT04 | Voz y avatar | VOICE-01 | PARCIAL_BLOQUEADO | 4a02b11e | NOT_RUN; CI no certificada | 10/10/10/0/0 |
| MT05 | Observer | OBS-01,D16 | PARCIAL_BLOQUEADO | 4fbe75f2 | NOT_RUN; CI no certificada | 10/10/10/0/0 |
| MT06 | Integración canales | CHANNEL-INT | PARCIAL_BLOQUEADO | ad70e38a | NOT_RUN; CI no certificada | 10/10/10/0/0 |
| MT07 | B11 canales | B11-CHANNEL | CIERRE_PARCIAL | ad70e38a | NOT_RUN; CI no certificada | 0/0/0/0/0 |

## Registro por turno
En cada MT crear MTnn.md con objetivos/criterios de CONTEXTO.md, rutas y consumidores, reproducción, patchsets y SHA, comandos/entorno, PASS/FAIL/SKIP/TODO/NOT_RUN o CI_PENDING, resultados verificables, D* REQUEST/DELIVERED/CONSUMED/FAILED, residuales con dueño y siguiente acción. Puntuación I=implementación, C=cableado, A=aislamiento/errores, T=pruebas ejecutadas, Q=integración/QA; 0/10/20 cada criterio con evidencia. No cerrar por informe ni commit; P0 abierto bloquea certificado. Actualizar ledger y bitácora con CAS. P03 cerrada parcialmente; siguiente pasada según founder. No avanzar P02.
