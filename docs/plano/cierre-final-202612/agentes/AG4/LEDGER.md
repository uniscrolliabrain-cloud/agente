# Ledger AG4

| MT | Misión | SHA | Estado | Tests/evidencia | Pendientes |
|---|---|---|---|---|---|
| MT01 | Code continuidad e identidad | 308f536bdd946f6b8310c0e9da1d711eacb17d3d | PARCIAL_BLOQUEADO | NOT_RUN; native-session/chat-history-scope | Cambio motor, F3, revocación servidor y QA |
| MT02 | Code interacción y ejecución | — | PENDIENTE | NOT_RUN | — |
| MT03 | Computer y gateway | — | PENDIENTE | NOT_RUN | — |
| MT04 | Chat universal y persistencia | — | PENDIENTE | NOT_RUN | — |
| MT05 | Voz y avatar | — | PENDIENTE | NOT_RUN | — |
| MT06 | Observer y observabilidad | — | PENDIENTE | NOT_RUN | — |
| MT07 | Equivalencia y certificación de canales | — | PENDIENTE | NOT_RUN | — |


### Complemento MT01 — 2026-12-12 UTC
Base f4318497; código 308f536bdd946f6b8310c0e9da1d711eacb17d3d; test d12d4e09. Preserva entrega anterior. NativeSessionScanner consumido por cli.ts (finish al finalizar proceso): recupera último evento sin salto de línea, evita interpretar sufijos de registros sobredimensionados y no duplica el ID OpenHands al finalizar repetidamente. Tres regresiones escritas; NOT_RUN, sin ejecución local del repo; reproducir pnpm exec tsx --test apps/server/src/code/native-session.test.ts. No se acredita rojo/verde, ni resuelve cambio de motor, F3 o revocación servidor. No se modifican contratos, proveedores, main ni infraestructura. Estado PARCIAL_BLOQUEADO; siguiente MT02.
