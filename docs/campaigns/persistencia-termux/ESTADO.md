# Estado de ejecución

Base de implementación `65e8d748b23c938147676e5b98e1b1fdef03a213`. Pasos 001–002 verificados en CI; pasos 003–004 implementados, caracterización pendiente de CI.

| Paso | Estado | Commit o referencia | Evidencia y siguiente paso |
|---|---|---|---|
| 001 | VERIFICADO | `f40468ca9f1e028302be1a855f2d20db9f42bd37` | PG17 PASS (156254775932), PG18 PASS (156254776157); RLS y Cognition ejecutados con éxito; [run 50639033339](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639033339). |
| 002 | VERIFICADO | `1f52afe300793c7520a0ce2c47aea22202d71bae` | PG17 y PG18: 20/20 cada uno, 0 skips (13 RLS + 5 Cognition + 2 fixture); [run 50639287541](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639287541); typecheck NOT_RUN. |
| 003 | IMPLEMENTADO | test(termux): caracterizar backup nativo | `tests/termux-native-backup.test.ts`; rojo previsto en socket/TCP local, DSN inválido y manifiesto (assert.notEqual(mode, embedded)); CI NOT_RUN al publicar; no cambia producción. | 
| 004 | IMPLEMENTADO | test(termux): caracterizar omisión documentos | `tests/termux-native-backup.test.ts`; dos TODO previstos hasta 009; CI NOT_RUN al publicar; 003 [run 50639510442](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639510442) en curso al consultar. |
| 005 | PENDIENTE | — | Siguiente 005 |
| 006–010 | PENDIENTE | — | Pendiente del corte 005 |
| 011–015 | PENDIENTE | — | Pendiente del corte 010 |
| 016–020 | PENDIENTE | — | Pendiente del corte 015 |

Al completar un paso añade una fila individual con `IMPLEMENTADO`, `VERIFICADO` o `BLOQUEADO`. El commit que contiene la fila puede identificarse con asunto y ruta, sin autorreferenciar su SHA. En la entrega externa registra el SHA exacto y los runs, comandos, resultados `PASS/FAIL/SKIP/NOT_RUN`, bloqueo concreto y siguiente paso. Un fallo previsto de caracterización debe identificarse como tal, incluyendo la prueba y la aserción exactas.

### 003 · Reproducción estricta

`TERMUX_REQUIRE_NATIVE_BACKUP=1 pnpm exec tsx --import ./tests/setup.ts --test tests/termux-native-backup.test.ts`

El Store selecciona pg.Pool con databaseUrl presente; databaseMode clasifica loopback y DSN inválido como embedded. El manifiesto atribuye recuperación a PGlite. La prueba no conecta a ninguna DB ni modifica datos reales. CI ejecuta los casos TODO (fallo previsto hasta 006), además de controles positivos.

### 004 · Reproducción estricta

`TERMUX_REQUIRE_DOCUMENT_BACKUP=1 pnpm exec tsx --import ./tests/setup.ts --test tests/termux-native-backup.test.ts`

Fallos previstos: `global backup preserves each tenant document at its original relative path` (missing debe ser []); `global backup manifest counts both tenant files and legacy file` (manifest.bytes debe sumar los tres archivos). Controles: legacy preservado, raíz ajena excluida y backup por tenant aislado con inventario. No cambia código productivo.
