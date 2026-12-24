# 06 · Reauditoría (24 de diciembre, tarde)

Segunda pasada sobre **lo que hicimos** y sobre el **código de `main` actualizado** después de que se cerraran muchos pull requests.

Rama: `informe/auditoria-observabilidad-2026-12-24`.
`origin/main` integrado: **`54db1324c`** (antes `7b839fa7f`). Merge en la rama: **`17483b7bf`**.
Mejoras de esta pasada: **`6042093fa`**.

## 1. Qué ha cambiado en GitHub y en `main`

- `main` avanzó **96 commits** desde `abc91a3c4` (468 ficheros, +17.645 / −585). El paquete anterior describía la base `abc91a3c4` y `origin/main` `7b839fa7f`; ahora la referencia es `54db1324c`.
- **PR #178** (`docs(task-planner): completar los ocho expedientes de la campaña`) se fusionó el **2026-12-24 a las 14:39:55 UTC**. Entró el 95ca30c4c como merge.
- El mismo día, sobre las **14:39 UTC**, se cerraron **sin fusionar** muchos PR antiguos (entre otros #19, #20, #23, #24, #28, #32, #34, #47, #53, #56, #62, #63, #68, #70, #71, #73, #74, #76, #77, #82, #83, #85, #88, #89; la lista que devuelve GitHub está paginada y truncada, no se enumeran todos). **Las ramas remotas siguen existiendo**; no hemos borrado ninguna.
- PR abiertos observados: #176, #177, #179 (antesala) y #180 (terminal de Agentia Code). Ninguno está en `main`.
- Trajo `main` además de los sprints N1–N6: vistas del chat V1–V6, arreglos de chat/tarjeta/llamada rápida/hora de LAIA, sprints programados y con datos de empresa (`c25f92fd8`), pausa por ausencia (`adb54f462`), tiempos de llamada (`de41fea04`), preparación de llamada sin lecturas repetidas (`f305b48bf`), Gaming/World Studio, tablero de ideas de agenda, formato del chat y la documentación de `task-planner-20261222`.

> La herramienta de GitHub devolvió el detalle de los PR #178, #19, #20, #23, #24, #28, #32, #34, #47, #53, #56, #62, #63, #68, #70, #71, #73, #74, #76, #77, #82, #83, #85, #88 y #89; el resto de cerrados se deducen por la página truncada, no se inventan números.

## 2. Reauditoría de nuestra entrega

Revisado con `main` ya integrado: el informe seguía siendo correcto en arquitectura, permisos, enlaces y secretos, pero tenía cuatro puntos flojos y una referencia de base antigua. Corregido en `6042093fa`:

| ID | Hallazgo en nuestra entrega | Corrección | Estado |
| --- | --- | --- | --- |
| RA-02 | `GET /api/observation/overview?window=90d` no devolvía un 400 propio: el `.parse()` lanzaba y lo recogía el `onError` global como 422 genérico. | `safeParse` + `400 {"error":"INVALID_QUERY"}` para ventana o formato inválidos. | `hecho` |
| RA-03 | Sin salud de exportadores (no operador), la conexión `sentry` decía `configured` si existía `SENTRY_ORG`, mientras el detalle decía «estado del exportador no disponible». Contradicción. | Estado `unknown` si no hay salud; el enlace se sigue mostrando y el detalle dice «SENTRY_ORG configurado; estado del exportador no disponible para esta sesión». | `hecho` |
| RA-04 | El validador web `inspectOverview` no rechazaba ids duplicados de fuentes/conexiones, ni URLs con consulta o fragmento, ni hallazgos que apuntaran a un espacio inexistente. | Validación estricta + prueba en `apps/web/tests/observation-evidence.test.ts`. | `hecho` |
| RA-05 | Errata en el prompt de sprints: «No escreibas». | «No escribas». | `hecho` |
| RA-06 | `serverTimes` solo leía claves `[a-z]+`; si el servidor o un proxy añadían mayúsculas o guiones, el tramo desaparecía sin aviso. | Regex `[a-z][a-z0-9_-]*` con `/i` y normalización a minúsculas; prueba añadida. | `hecho` |
| RA-07 | Las 7 claves inertes de `package.json` seguían ahí (limpieza pendiente desde la auditoría). | Retiradas las 7 (`// DEMO_SCRIPTS_V1`, `// GATE_SINGLE_ENTRYPOINT_V1`, `// VERTICAL_SLICE_VERIFY_V1`, `// CONNECTIONS_CLI_V1`, `// TRANS00_READINESS_V1`, `// TRANS06_DIAGNOSE_V1`, `SEED_AGENTS_REMOVED`). `dev:doppler` no se toca. JSON validado. | `hecho` |
| RA-01 | El paquete de entrega citaba base y `origin/main` antiguos. | Actualizado con el merge `17483b7bf` y este informe 06. | `hecho` |

Lo que aguanta la revisión sin cambios: la frontera de administrador de la empresa y de operador en `/overview`; el catálogo de 30 espacios y su prueba de paridad; la lista blanca https de enlaces; la omitisión de secretos en la respuesta; los gates no bloqueantes con fallo final; el arreglo CSS de hallazgos; el diseño de botones sigue sin implementar (no se ha tocado).

Limitaciones que siguen: `since` de los hallazgos es siempre `null`; `observedAt` de las fuentes es la hora de la consulta; y cada lectura de `/overview` actualiza los gauges de proceso igual que `/census` y `/alerts`. No se cambia su comportamiento aquí.

## 3. Reauditoría del código nuevo de `main`

Se revisaron los cambios de más riesgo de los PR cerrados/integrados. Resumen:

| ID | Área / hallazgo | Resultado | Estado |
| --- | --- | --- | --- |
| RA-08 | **Preparación de llamada** (`f305b48bf`, `context.ts`, `human-turns.ts`, `runtime.ts`). El caché `onceInCall` solo queda abierto durante la preparación; `preparedAll()` lo cierra antes de despachar; el monitor de revocación y el recibo usan `freshPass`; el prefetch de `recentCompleted` usa `allSettled` pero la validación posterior se repite una a una y un resultado fallido no se cuela. | Revisado; sin hueco encontrado. Pruebas `tests/llamadas/preparacion.test.ts` PASS (incluye pérdida de permiso durante preparación y durante el modelo). No medido con Postgres/proveedor real. | `verificado` (residual `NOT_RUN`) |
| RA-09 | **Pausa por ausencia** (`adb54f462`, `user-presence.ts`, `app.ts`, `service.ts`, `worker.ts`). `active()` devuelve `false` si falla la lectura (no gasta); `mark()` escribe como mucho cada 10 s y lee con caché de 1 s; sprints quedan exentos; solo actúa con `AGENT_PAUSE_AFTER_MINUTES`; el marcado HTTP se hace con actor humano en rutas que piden trabajo. | Revisado; `tenantActive` solo se monta si el servicio tiene `tenantService`; en `createApp` siempre está y las pruebas HTTP lo cubren. El registro vive en `system/user-presence` del store raíz (fuera de RLS por tenant): anotado para la migración multitenant (MT-21). | `verificado` |
| RA-10 | **Tiempos de llamada** (`de41fea04`, `call-timing.ts` servidor y web, `CallTimes.tsx`). Solo viajan milisegundos; el parser del dominio descarta texto y valores no finitos o negativos; los tramos suman el total (prueba). | Corregido RA-06. Queda un caso límite: si un `server` tardío llega cuando ya hay otro turno actual, se aplica al actual; el cliente lo usa solo para diagnóstico. | `verificado` |
| RA-11 | **Gaming / `useCovered.ts`** (`54db1324c`). `coveredBy` resta `sheet.offsetTop` de `getBoundingClientRect().bottom`: mezcla coordenadas de layout y de viewport. La hoja es `position: fixed`; se asume que la app no hace scroll desplazado. No se puede comprobar en móvil real desde aquí. | Sin cambio de código; prueba unitaria de `coveredBy` pasa. Queda `verificar` en móvil con scroll/URL bar. | `verificar` |
| RA-12 | **Sprints con datos de empresa** (`c25f92fd8`). `readSprintContext` lee clientes y Mi Empresa solo si `db instanceof TenantScopedStore`. En la app real recibe `tdb` y la prueba de punta a punta pasa; si alguien construye `AgentService` con un `Store` plano, esas cifras salen vacías sin aviso. | Sin cambio; documentado. | `verificar` en consumidores alternativos |
| RA-13 | **Cifras de multitenant actualizadas** tras integrar `main`. `tenantId`: 4.960 apariciones en 349 ficheros `.ts` de servidor (el informe anterior decía 3.790/540 con otro método). `"default"`: 126 apariciones. Ficheros que usan membership/tenant: 25. Tests: 588 ficheros `.test.ts`, 402 mencionan `tenant`. | Corrige MT-01, MT-13 y MT-17; las conclusiones no cambian. | `verificado` |
| RA-14 | **Código sin uso** recheckado en `main` actualizado: los 6 ficheros de andamiaje y los 7 `sin-uso-revisar` siguen presentes y sin referencias vivas; `acme-owner.ts` y `DatabaseTenantResolver` también. | Nada borrado. | `andamiaje` / `sin-uso-revisar` |
| RA-15 | **Listas de gates**: siguen siendo 5 (`ci.yml`, `deploy.yml`, `observe-code.yml`, `observatorio.yml`, `certificar.yml`). El registro único sigue sin usarse en workflows. | Sin cambio; no se migra sin decisión. | `simplificar` |
| RA-16 | **Despliegue**: `docs/manual/14-OPERACIONES.md` describe ahora el despliegue real con `infra/servidor/publicar.sh` (la rama `produccion` la recoge cada minuto), mientras `deploy.yml` sigue existiendo para tags (`Fly`/Doppler). | Actualiza DUP-12: conviven los dos caminos; confirmar cuál está activo en el servidor. | `verificar` |
| RA-17 | **README de ramas**: `campaign/task-planner-20261222` aparece como trabajo que «no está entero en `main`»; tras #178 sus ocho expedientes ya están en `main` (la rama puede tener más). | Revisar y actualizar la tabla de ramas cuando se decida si la rama se conserva. | `verificar` |
| RA-18 | **PR abiertos nuevos**: #179 (antesala) y #180 (terminal) no están en `main`. | Sin impacto en esta rama; solo informativo. | `informativo` |
| RA-19 | **Prueba del validador web**: se colocó en `apps/web/tests/observation-evidence.test.ts` porque el `typecheck` raíz compila con `NodeNext` y no incluye `apps/web/src`; importar el archivo web desde `tests/` obligaba a añadir extensiones `.ts` en cadena. | Prueba ejecutable con `tsx --test`; el typecheck web y el raíz pasan. | `hecho` |

## 4. Verificación ejecutada en esta pasada

| Comprobación | Resultado |
| --- | --- |
| `JSON.parse(package.json)` | PASS |
| `corepack pnpm typecheck` | **PASS** (exit 0) |
| `corepack pnpm --filter @agente/web exec tsc --noEmit` | **PASS** (exit 0) |
| Pruebas focales antes de editar: `overview.test.ts`, `user-presence.test.ts`, `tests/llamadas/tiempos.test.ts`, `tests/llamadas/preparacion.test.ts`, `sprints-runtime.test.ts` | **23/23 PASS** |
| Pruebas focales después de editar: `overview.test.ts` (5), `tiempos.test.ts` (3), `sprints-runtime.test.ts` (7), `apps/web/tests/observation-evidence.test.ts` (1) | **16/16 PASS** |
| Suite completa / build web / workflows / RLS con Postgres / proveedores reales / navegador móvil | `NOT_RUN` |

Comandos usados:

```bash
corepack pnpm typecheck
corepack pnpm --filter @agente/web exec tsc --noEmit
corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=180000 --test-force-exit \
  tests/observacion/overview.test.ts tests/llamadas/tiempos.test.ts tests/sprints-runtime.test.ts \
  apps/web/tests/observation-evidence.test.ts
```

## 5. Archivos tocados en esta pasada (commit `6042093fa`)

| Archivo | Cambio |
| --- | --- |
| `apps/server/src/engine/observation/routes.ts` | `safeParse` en `/overview`; 400 `INVALID_QUERY`. |
| `apps/server/src/engine/observation/overview.ts` | Estado de Sentry desconocido sin salud de exportadores; detalle coherente. |
| `apps/web/src/product/observation/evidence.ts` | Validador más estricto: ids únicos, URL https sin consulta/fragmento, espacio destino existente. |
| `apps/server/src/engine/agents/personas/sprint-runtime.ts` | Errata «escreibas» → «escribas». |
| `apps/web/src/lib/call-timing.ts` | `serverTimes` tolera mayúsculas y guiones, normaliza a minúsculas. |
| `package.json` | Retiradas 7 claves inertes; `dev:doppler` intacto. |
| `tests/observacion/overview.test.ts` | Pruebas de 400, 403 de miembro no administrador, estados de Sentry sin/con salud. |
| `tests/llamadas/tiempos.test.ts` | Prueba de `Server-Timing` con mayúsculas, guiones y valores inválidos. |
| `apps/web/tests/observation-evidence.test.ts` | Nueva prueba del contrato estricto del validador web. |

## 6. Pendientes actualizados

Los de [05-verificacion-y-pendientes.md](05-verificacion-y-pendientes.md) siguen vigentes, con estos añadidos:

1. **Multitenant (MT-21):** `user-presence` guarda su marca en `system/user-presence` del store raíz; al separar una empresa por cliente hay que llevarla a su base/tenant o asumir que se pierde la pausa.
2. **Llamadas:** medir la preparación y los tiempos con Postgres y proveedor reales; es el único punto donde el commit de rendimiento afirma una mejora (simulada, no medida real).
3. **Gaming móvil:** probar `useCovered` en un móvil real con barra de URL y scroll.
4. **Despliegue:** confirmar cuál de los dos caminos (`deploy.yml` con tags o `publicar.sh` desde `produccion`) está activo.
5. **Gates:** decidir si se migran las 5 listas al registro único; no se hace sin autorización.
6. **Informe:** valorar si `since` y `observedAt` deben reflejar la hora del dato en vez de `null`/hora de consulta.
7. **README de ramas:** actualizar tras el cierre de los PR antiguos y la fusión de `task-planner`.
8. **Resto del checklist:** ejecutar la suite completa y el build web cuando se vaya a integrar; ahora solo hay typechecks y pruebas focales PASS.
