# AG1 · HANDOFF vigente P02

Rama plano/ag1-cierre-final-runtime; base observada 117b4b13fd2f594dbcbdc3cccfe40c8f9fad519b (ref puede avanzar). 7 MT entregados: MT01 focal, MT02–07 parciales. 85/85,115/115,126/126 focales históricas; CI 1729 PASS/0 FAIL/26 SKIP/9 TODO en 58448af5, capacidades 76 PASS/4 TODO, arquitectura 25/25. No sumar recuentos. Cuatro defectos C5 reproducidos en fixtures, K-C8-05 publicación parcial reproducida. 35 SOP caracterizados, no equivalencia de efectos. pattern-publication.ts exige store transaccional compartido; montaje pendiente.

**Ejecuta P02-MT01**: Autoridad C5 y recuperación P0. Reproducir y arreglar replay ajeno, rol revocado, enqueue anterior a decisión y release fallido; revisar K-REC03 binding por política, lectura y omitidos; revalidar principal/rol/trigger al aprobar, CAS y recuperación sin duplicar efectos. Autorizar antes de replay; no introducir segunda puerta. Revisar binding owner ACK con AG2.

Lee [PROMPT](PROMPT.md), [plan](P02/PLAN.md), [ledger](P02/LEDGER.md), contexto y dependencias comunes. P01 queda evidencia histórica, no mandato. Conserva todos los commits e informes; si hay avance posterior al corte, reconciliar y adaptar antes de editar. No reiniciar. Cada «sigue» continúa. Hallazgos en BACKLOG-VIGENTE.md canónico remoto y bitácora; no asignar a Claude/Codex. AG1 toma kernel.
