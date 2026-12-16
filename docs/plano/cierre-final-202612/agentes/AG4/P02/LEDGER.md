# AG4 · Ledger P02 vigente

Corte inicial cefdbb773fd953c82139dea88f22742ac01c4f46; [ledger P01](../LEDGER.md) preservado. P02-MT01 continúa trabajo activo/equivalente, no reemplaza evidencia previa. Todos pendientes de ejecución P02.

| MT | Misión | Estado | SHA | Pruebas | Residuales IDs |
|---|---|---|---|---|---|
| MT01 | Computer seguro y VM | PARCIAL_BLOQUEADO | 95d5496e | NOT_RUN | VM-01,VM-02 |
| MT02 | Code: Plan/Code y automatización de cadenas | PENDIENTE | — | NOT_RUN | CODE-02 |
| MT03 | Chat universal y equivalencia V1/V2 | PENDIENTE | — | NOT_RUN | CHAT-20 |
| MT04 | Voz y avatar con identidad profesional | PARCIAL_BLOQUEADO | 6343a22a | NOT_RUN | VOICE-01 |
| MT05 | Observer y observabilidad | PARCIAL_BLOQUEADO | 91e89bf4 | NOT_RUN | OBS-01 |
| MT06 | Integración canales y Computer | PARCIAL_BLOQUEADO | 3132aba9 | NOT_RUN | CHANNEL-INT |
| MT07 | Certificación canales | PARCIAL_BLOQUEADO | f62a279f | CI pendiente; NOT_RUN local | B11-CHANNEL |

### Entrega P02-MT01
Base 9682348272ededd02834007dac7713a5c51b9c2e; código 95d5496e4fdbcc015927c2cc552b7555f7a99515; pruebas 65cc55bf. Conserva P01. ComputerService.acquire deniega lease expirado no liberado salvo recuperación explícita Stop; stop usa ID inspeccionado; señal tardía se clasifica interrupted y solicita limpieza. Dos regresiones añadidas. NOT_RUN: no checkout ejecutable; ejecutar pnpm exec tsx --import ./tests/setup.ts --test tests/computer.test.ts y pnpm typecheck. No acreditar rojo/verde. VM-01 sigue abierto: Stop tras lease expirado no demuestra que cliente antiguo no pueda reanudar; sandbox inmutable y verificación real bytes pendientes, no montar D05. VM-02 abierto: IVA, horarios, KPI y Evolution pendientes; AG1 debe actualizar pins al cambiar scripts. No main ni kernel. Siguiente MT02.

### Entrega P02-MT04
Base 985b4c8957970d1a9251110d4e3d849936d93f10; código bac497f47a144781643450bd8f00a1d37f3fa93b y 6343a22a3c10181e174df479850b845c8e7abe97; tests 714f023a y 8b84521d. Media lifecycle verifica binding tenant/actor/session/policy y estabilidad de agente/rol/thread/consent/snapshot/expiry al abrir; cierre tras fallo de interrupt. Coordinador impide confirmar recibo con cancelación tardía y vuelve a comprobar antes de emitir. Cuatro regresiones escritas, NOT_RUN; CI 49012199517 observada queued para primer patch, no certifica el segundo. Reproducir pnpm exec tsx --import ./tests/setup.ts --test tests/voice-v2-media-lifecycle.test.ts tests/cognition-v2-voice.test.ts; pnpm typecheck. VOICE-01 abierto: D10 perfil publicado AG3, composición Fast AG2, teardown durable tras revocación y carrera entre transporte/epoch, latencia y reconexión. F6 no activada. MT02/03 no se cierran por salto solicitado. Sin main, kernel o proveedores. Siguiente MT05.

### Entrega P02-MT05
Código 91e89bf4; regresiones 33ce6f5d. Revalidación de evidencia exacta antes de egress, abort antes/después de lecturas. NOT_RUN; pnpm exec tsx --test tests/viva04-diagnostic-session.test.ts. OBS-01/D16 pendientes: cursor, D03, composición autorizada y prueba de cuotas. No F5.

### Entrega P02-MT06
Código 7d9c15cd y 3132aba9; regresión hook fd19e0e8. Revalidación sesión/generación en permisos, aprobación y controles; bloqueo aprobación ajena; SSE límite 1 MiB por evento y revalidación posterior al callback. NOT_RUN; Node24 --experimental-strip-types tests/core-07/code-live-hook.test.mjs y pnpm typecheck. Pendientes D01/D03/D05/D07/D10/D11, JWT/Chromium/tmux, integración real y QA. No app.ts ni kernel ni main.

### Entrega P02-MT07 — corte de certificación
SHA de código/documentos evaluado: f62a279ffae7fec325be8a7fe307b1c10759d395. Main c80ec7f23141e13dc2391158fa5b9933b86e966b intacto. CI exacta 49012746110 queued; 49012713427 (3132aba9) queued; 49012249877 (6343a22a) in_progress; 49012649460 (91e89bf4) queued. No resultados finales ni certificación; NOT_RUN local por falta checkout ejecutable.

| Residual | Evidencia | Cierre pendiente |
|---|---|---|
| VM-01/02 | 95d5496e; entrega D05 7f0322de en bitácora | Docker real, bytes/pins, fencing lease y parametrización |
| CODE-02 | hook remoto contiene grantChain/resumeChain; MT02 ledger sin entrega | reconciliar SHA, autorización, pause/unknown, adjuntos, browser |
| CHAT-20/C7-20 | SSE 3132aba9 | 20 operaciones V1/V2, D01/D07/D15, persistencia |
| VOICE-01 | bac497f4,6343a22a | D10, revocación media, latencia, reconexión |
| OBS-01 | 91e89bf4 | D03/D16, cursor y cuotas |
| CHANNEL-INT | 7d9c15cd,3132aba9 | D01/D03/D05/D07/D10/D11, JWT, Chromium, tmux |
| B11-CHANNEL | CI exacta pendiente | gates typecheck/build/test:code-pmv/test:computer y suites voz/Observer/chat, QA y convergencia AG1 |

P02 termina como pasada parcial; MT02/03 no se declaran completos. No retirar V1, activar F5/F6, desplegar ni fusionar main. AG1 recibe residuales para P03 y D17. No sumar pruebas históricas. No se modifica código en MT07 de certificación.
