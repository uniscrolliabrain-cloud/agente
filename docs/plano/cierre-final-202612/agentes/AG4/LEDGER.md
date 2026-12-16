# Ledger AG4

| MT | Misión | SHA | Estado | Tests/evidencia | Pendientes |
|---|---|---|---|---|---|
| MT01 | Code continuidad e identidad | b983136a7d523ef59abb25232b7cd2138d6b4c48 | PROBADO_FOCAL | [89 pass, typechecks y build](MT01.md) | QA navegador, JWT real, F3 solo dry-run |
| MT02 | Code interacción y ejecución | 333a0519bbb6d33b064de079e4226f6ee362fb26 | PARCIAL_BLOQUEADO | 10 PASS previos backend; UI posterior NOT_RUN | Automatización consecutiva, QA, adjuntos, reconciliación rechazo definitivo |
| MT03 | Computer y gateway | — | EN_CURSO | NOT_RUN | AG1-VM-01/02; identidad, cancelación, integridad |
| MT04 | Chat universal y persistencia | — | PENDIENTE | NOT_RUN | — |
| MT05 | Voz y avatar | — | PENDIENTE | NOT_RUN | — |
| MT06 | Observer y observabilidad | — | PENDIENTE | NOT_RUN | — |
| MT07 | Equivalencia y certificación de canales | — | PENDIENTE | NOT_RUN | — |


### Complemento MT01 — 2026-12-12 UTC
Base f4318497; código 308f536bdd946f6b8310c0e9da1d711eacb17d3d; test d12d4e09. Preserva entrega anterior. NativeSessionScanner consumido por cli.ts (finish al finalizar proceso): recupera último evento sin salto de línea, evita interpretar sufijos de registros sobredimensionados y no duplica el ID OpenHands al finalizar repetidamente. Tres regresiones escritas; NOT_RUN, sin ejecución local del repo; reproducir pnpm exec tsx --test apps/server/src/code/native-session.test.ts. No se acredita rojo/verde, ni resuelve cambio de motor, F3 o revocación servidor. No se modifican contratos, proveedores, main ni infraestructura. Estado PARCIAL_BLOQUEADO; siguiente MT02.

### Ejecución MT02 — 2026-12-12 UTC
Base 7d3f91f670500761d371931f03cf6972ce8b9937, kernel c80ec7f2, HEAD código 260fe375f8c14c09e3e8d488bdae98767e7ce3dc. Leídos UPDATE-KERNEL, PROMPT, siete MT y bitácora. Conservado MT01. Patchsets 21af9eb9 (tres pruebas), 0f94172f (helpers correlación exacta), 260fe375 (consumidor useCodeLive: recibo, recuperación y cancelación con sesión/generación). Reutiliza transporte existente, no concede autoridad ni confunde accepted con efecto. No altera diseño. Pruebas NOT_RUN (API GitHub sin checkout ejecutable); pnpm exec tsx --test tests/core-07/code-ui-receipt.test.ts; pnpm test:code-pmv; pnpm --filter @agente/web typecheck. No rojo/verde acreditado. Pendientes P1 AG4: Plan sin ejecución efectiva requiere frontera de solo lectura y validación de motor; cadenas programables deben esperar recibo terminal exacto y no reenviar outcome_unknown, pausa/reanudación y adjuntos requieren pruebas consumidor; cambio motor MT01 pendiente. Operación empresarial C4/C5 existente, no conectar code_run directo; extracción base y revisión pendientes de Claude. No main, proveedores, deploy ni kernel. Estado PARCIAL_BLOQUEADO; siguiente MT03.

### Reapertura MT01 · 2026-12-12 UTC

Por petición del founder, desde e332a10a sin perder MT02. Antes PARCIAL_BLOQUEADO en 308f536b. Ahora PROBADO_FOCAL en b983136a, con 3bc07c4f y 9a71bc19. [Informe acumulado y comandos](MT01.md). Sesión estricta, revalidación servidor, historial y cambio explícito de motor con borrador revisable. Suite terminal omitida sin tmux. Siguiente MT02, rehacer en profundidad desde 260fe375 conservando estos cambios.

### Cierre parcial MT02 y reanudación MT03
Código 333a0519; detalle en MT02.md. Plan textual y cadena manual persistida integrados; no certificar UI posterior. Reservas Computer conservadas; siguiente MT03.
