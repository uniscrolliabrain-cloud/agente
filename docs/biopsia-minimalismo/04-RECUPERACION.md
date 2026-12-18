# Campaña propuesta de recuperación

Borrador previo a MT05. Sin autorización de ejecución. Cada futuro MT partirá de main actualizado, delimitará allowlist, recibo antes/después, tests y rollback. No fusionar hasta comprobar garantías.

| MT | Trabajo | Allowlist orientativa | Gate y rollback |
|---|---|---|---|
| R00 | Certificar SHA web/API, región DB, estado Fly, trazas existentes y baseline | scripts/tests profiling, docs; instrumentación mínima tras aprobación | evidencias por entorno sin secretos; revertir instrumentación |
| R01 | Separar fases arranque, migraciones idempotentes/readiness; investigar timeout Fly | index.ts, app.ts, db.ts, storage/runtime cognitivo, tests | Postgres real, readiness fail-closed, reinicio/replay; revertir fases |
| R02 | Consolidar lecturas autoridad y membresías preservando revocación | tenant-principal, human-authority, auth routes, tenant service, tests authz | revocación concurrente, RLS, cross-tenant, sesión válida/inválida, conteo SQL; revertir consulta |
| R03 | Eliminar recorrido global /api/company, agregados acotados, miembros indexados | company-routes.ts, tenant service, índices/migración revisada, tests | tenants sintéticos, permisos y semántica de muestra, p95 por tenant; revertir ruta sin borrar datos |
| R04 | Single-flight, backoff, visibilidad, prioridad, cancelación sondeos; diferir historial/revisiones | App.tsx, useTasks, useNotifications, useThreads, useChat | no solapamiento, cambio tenant, historial y edición fail-closed; revertir hooks |
| R05 | Separar landing/demo/legacy, CSS por ruta y chunks voz/Code; fuentes esenciales | main.tsx, App.tsx, api/client.ts, demo, visual-composition, vite.config.ts, estilos afectados | manifest y bytes, browser gate real, móvil/desktop/tema/funciones; revertir composición |
| R06 | Certificación integral y gates Observatorio | tests, scripts, docs, CI/observatorio autorizados | mejora reproducible, sin regresión funcional, seguridad/rendimiento; rollback individual |

## Protocolo experimental
Desktop y Android (webview si existe), sin/con sesión, cache fría/caliente, API fría/caliente, centro mando/chat, 1/10/100/1000 tenants sintéticos. Separar HTML, assets, auth/me, shell visible, primera interacción válida, carga vista, primer chat utilizable y TTFT primer turno (no es arranque). Registrar DNS/TCP/TLS/TTFB, bytes, parseo/ejecución, long tasks, consultas SQL lógicas/físicas, RTT, espera pool, CPU/RAM, status HTTP. 10–30 repeticiones por escenario aislado, baseline idéntico; p50/p95, p99 solo con muestra suficiente, errores/dispersión. No forzar cold starts ni carga en producción. No usar mocks como prueba de velocidad real. Comparar SHA históricos y actuales con config equivalente; una variable cada vez. Si no se puede medir, NO_DATA.

## Cierre
No pérdida de capacidades, datos, auditoría, idempotencia, autoridad, aislamiento, replay ni revocación. Ningún aumento de coste por tenants ajenos en rutas normales salvo contención medida y explicada. Cada H01–33 resuelto, mitigado, descartado con evidencia o aceptado con razón explícita; no cerrar hipótesis solo con tests funcionales. Recibo por MT: SHA base/final, archivos, métricas crudas, entorno, tests, riesgos, rollback, resultados y enlace. Observatorio: presupuesto por ruta, tendencia, alerta y NO_DATA explícito.

Orden: P0 disponibilidad/medición, autoridad/arranque y escalabilidad H25; P1 sondeos/payload y bundle/CSS; P2 ajustes menores. Mantener código operativo sin introducir lógica empresarial nueva.