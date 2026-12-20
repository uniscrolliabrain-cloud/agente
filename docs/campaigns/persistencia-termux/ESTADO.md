# Estado de ejecución

Base de implementación `65e8d748b23c938147676e5b98e1b1fdef03a213`. Pasos 001–003 verificados en CI; 004 pendiente de evidencia completa; 005 implementado, corte Codex pendiente.

| Paso | Estado | Commit o referencia | Evidencia y siguiente paso |
|---|---|---|---|
| 001 | VERIFICADO | `f40468ca9f1e028302be1a855f2d20db9f42bd37` | PG17 PASS (156254775932), PG18 PASS (156254776157); RLS y Cognition ejecutados con éxito; [run 50639033339](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639033339). |
| 002 | VERIFICADO | `1f52afe300793c7520a0ce2c47aea22202d71bae` | PG17 y PG18: 20/20 cada uno, 0 skips (13 RLS + 5 Cognition + 2 fixture); [run 50639287541](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639287541); typecheck NOT_RUN. |
| 003 | VERIFICADO | `7d2078e0ca09107275afbdc957ca6a4484fa69cc` | PG17/18: 2 controles PASS, 4 TODO fallidos previstos (socket, TCP local, DSN inválido, manifiesto); [run 50639510442](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639510442). |
| 004 | IMPLEMENTADO | test(termux): caracterizar omisión documentos | `tests/termux-native-backup.test.ts`; dos TODO previstos hasta 009; CI NOT_RUN al publicar; 003 [run 50639510442](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50639510442) en curso al consultar. |
| 005 | IMPLEMENTADO | feat(termux): diagnóstico PostgreSQL de lectura | `scripts/termux-db-status.ts`, tests de rol restringido y esquema; CI y typecheck NOT_RUN al publicar; corte Codex antes de 006. |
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

### 005 · Diagnóstico

`pnpm exec tsx scripts/termux-db-status.ts` usa readConfig y createPool, BEGIN READ ONLY, límites de sentencia/bloqueo, ROLLBACK y cierre. No inicializa esquema ni consulta contenidos. La salida no incluye DSN, usuario, host o ruta. CI comprueba TCP con rol restringido; socket real queda pendiente del móvil.
