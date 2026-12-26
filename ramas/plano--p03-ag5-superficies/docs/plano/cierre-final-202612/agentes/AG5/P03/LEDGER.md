# AG5 · Ledger P03 vigente

Base preservada: `47c190c3d45835f2382729e3cba13c8db705b760`. Rama `plano/p03-ag5-superficies`. [Contexto y criterios](CONTEXTO.md) · [Prompt](PROMPT.md) · [P02 histórico](../P02/LEDGER.md).

| MT | Misión | IDs | Estado | SHA código | Pruebas exactas | Puntos I/C/A/T/Q |
|---|---|---|---|---|---|---|
| MT01 | Documentos/conocimiento | UI-DOC | PARCIAL_BLOQUEADO | bae7d7d2, ad68db3a, acc5a872 | NOT_RUN | 10/10/10/0/0 |
| MT02 | Representación | A17-REP,UI-READ | PARCIAL_BLOQUEADO | c5ccf1b4, da742c1b | NOT_RUN | 10/10/10/0/0 |
| MT03 | Equipo y organización | UI-TEAM | PARCIAL_BLOQUEADO | aad8d38e | NOT_RUN | 10/10/10/0/0 |
| MT04 | Hoy/Programación/Evolución | UI-TASK | PARCIAL_BLOQUEADO | 27af8f36, 93cd7bdc | NOT_RUN | 10/10/10/0/0 |
| MT05 | Operaciones/revisiones | UI-OPS,K-REV01 | PARCIAL_BLOQUEADO | 5fb1f96f, ae105913 | NOT_RUN | 10/0/10/0/0 |
| MT06 | Circuitos y Mi Empresa | DOG-01,UI-MIEMP | PARCIAL_BLOQUEADO | ce27f92a | NOT_RUN | 10/10/10/0/0 |
| MT07 | B11 UI | B11-UI | PARCIAL_BLOQUEADO | ae105913 | NOT_RUN | 0/0/0/0/0 |

## Registro por turno
En cada MT crear MTnn.md con objetivos/criterios de CONTEXTO.md, rutas y consumidores, reproducción, patchsets y SHA, comandos/entorno, PASS/FAIL/SKIP/TODO/NOT_RUN o CI_PENDING, resultados verificables, D* REQUEST/DELIVERED/CONSUMED/FAILED, residuales con dueño y siguiente acción. Puntuación I=implementación, C=cableado, A=aislamiento/errores, T=pruebas ejecutadas, Q=integración/QA; 0/10/20 cada criterio con evidencia. No cerrar por informe ni commit; P0 abierto bloquea certificado. Actualizar ledger y bitácora con CAS. Pasada P03 cerrada parcialmente; pendientes en MT07.md. P04 según activación founder. No avanzar P02.
