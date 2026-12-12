# Ledger AG4

| MT | Misión | SHA | Estado | Tests/evidencia | Pendientes |
|---|---|---|---|---|---|
| MT01 | Code continuidad e identidad | 308f536bdd946f6b8310c0e9da1d711eacb17d3d | PARCIAL_BLOQUEADO | NOT_RUN; native-session/chat-history-scope | Cambio motor, F3, revocación servidor y QA |
| MT02 | Code interacción y ejecución | 260fe375f8c14c09e3e8d488bdae98767e7ce3dc | PARCIAL_BLOQUEADO | NOT_RUN; code-ui-receipt | Plan/Code, cadenas, pausa/reanudación, adjuntos, cambio motor |
| MT03 | Computer y gateway | — | PENDIENTE | NOT_RUN | — |
| MT04 | Chat universal y persistencia | — | PENDIENTE | NOT_RUN | — |
| MT05 | Voz y avatar | — | PENDIENTE | NOT_RUN | — |
| MT06 | Observer y observabilidad | — | PENDIENTE | NOT_RUN | — |
| MT07 | Equivalencia y certificación de canales | — | PENDIENTE | NOT_RUN | — |


### Complemento MT01 — 2026-12-12 UTC
Base f4318497; código 308f536bdd946f6b8310c0e9da1d711eacb17d3d; test d12d4e09. Preserva entrega anterior. NativeSessionScanner consumido por cli.ts (finish al finalizar proceso): recupera último evento sin salto de línea, evita interpretar sufijos de registros sobredimensionados y no duplica el ID OpenHands al finalizar repetidamente. Tres regresiones escritas; NOT_RUN, sin ejecución local del repo; reproducir pnpm exec tsx --test apps/server/src/code/native-session.test.ts. No se acredita rojo/verde, ni resuelve cambio de motor, F3 o revocación servidor. No se modifican contratos, proveedores, main ni infraestructura. Estado PARCIAL_BLOQUEADO; siguiente MT02.

### Ejecución MT02 — 2026-12-12 UTC
Base 7d3f91f670500761d371931f03cf6972ce8b9937, kernel c80ec7f2, HEAD código 260fe375f8c14c09e3e8d488bdae98767e7ce3dc. Leídos UPDATE-KERNEL, PROMPT, siete MT y bitácora. Conservado MT01. Patchsets 21af9eb9 (tres pruebas), 0f94172f (helpers correlación exacta), 260fe375 (consumidor useCodeLive: recibo, recuperación y cancelación con sesión/generación). Reutiliza transporte existente, no concede autoridad ni confunde accepted con efecto. No altera diseño. Pruebas NOT_RUN (API GitHub sin checkout ejecutable); pnpm exec tsx --test tests/core-07/code-ui-receipt.test.ts; pnpm test:code-pmv; pnpm --filter @agente/web typecheck. No rojo/verde acreditado. Pendientes P1 AG4: Plan sin ejecución efectiva requiere frontera de solo lectura y validación de motor; cadenas programables deben esperar recibo terminal exacto y no reenviar outcome_unknown, pausa/reanudación y adjuntos requieren pruebas consumidor; cambio motor MT01 pendiente. Operación empresarial C4/C5 existente, no conectar code_run directo; extracción base y revisión pendientes de Claude. No main, proveedores, deploy ni kernel. Estado PARCIAL_BLOQUEADO; siguiente MT03.
