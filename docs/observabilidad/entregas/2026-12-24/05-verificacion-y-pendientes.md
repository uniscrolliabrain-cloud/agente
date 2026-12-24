# 05 · Verificación, límites y pendientes

Rama: `informe/auditoria-observabilidad-2026-12-24` (después del merge `abeb92554`).

## 1. Pruebas ejecutadas en esta rama (24 dic)

| Comprobación | Comando | Resultado |
| --- | --- | --- |
| Typecheck raíz | `corepack pnpm typecheck` | **PASS** (exit 0) |
| Typecheck web | `corepack pnpm --filter @agente/web exec tsc --noEmit` | **PASS** (exit 0) |
| Pruebas focales | `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=180000 --test-force-exit tests/observacion/overview.test.ts tests/sprints-runtime.test.ts` | **9/9 PASS** (3 de overview + 6 de sprints; exit 0) |
| Revisión en navegador | API local `WORKSPACE_MODE=live` + Vite + Chrome | **PASS en escritorio**: `overview?window=7d` 200, 2 hallazgos, 30 espacios (24/2/4), «Actualizar» 200, sin errores de consola; arreglo CSS comprobado con `getComputedStyle` |
| Build web | `corepack pnpm --filter @agente/web build` | **PASS** en la sesión anterior; no se repitió tras el merge |
| Prueba de overview previa | `tests/observacion/overview.test.ts` | **3/3 PASS** antes del merge; incluida en los 9/9 de ahora |

Notas de la revisión en navegador:

- El tenant `acme` se creó en `artifacts/obs-check` con datos sintéticos; se añadió un recibo `outcome_unknown` para provocar un hallazgo crítico. No son datos de empresa reales.
- La sesión se inyectó en `localStorage` (`agente_auth` y `agente_user`) porque no hacía falta probar el login por interfaz.
- Capturas locales no versionadas: `artifacts/obs-check/overview.png`, `overview-bottom.png`, `overview-fixed.png`.
- La demo sigue mostrando lorem ipsum; el informe real solo aparece en sesión real o piloto de conexión.

## 2. Lo que NO se ha comprobado

| Punto | Estado | Motivo |
| --- | --- | --- |
| Workflows en GitHub (`observatorio`, `certificar`, futuro `auditar-observabilidad`) | `NOT_RUN` | No se ha lanzado nada en GitHub; faltan token y confirmaciones. |
| Despliegue, Fly, Doppler | `NOT_RUN` | Fuera de alcance; no se tocan claves ni configuración productiva. |
| Suite completa de tests | `NOT_RUN` | Solo se ejecutaron las pruebas focales de los cambios de hoy. |
| RLS contra Postgres real | `NOT_RUN` | Los tests se saltan sin `B01_RLS_FIXTURE_URL`; el workflow no corre en esta rama. |
| Datos del servidor (RAM, disco, Docker, Postgres, Grafana, Sentry) | `NOT_RUN` | No hay acceso desde este entorno. |
| Vista móvil de la UX y espacios distintos de Informe/Contexto | `NOT_RUN` | Revisión solo en escritorio (1440 y 1024). |
| Lanzamiento de auditorías desde la app y paso de IA | `NOT_RUN` | Solo existe el diseño. |
| Rendimiento (latencia y coste de RLS/tenant) | `NOT_RUN` | La afirmación de lentitud es lectura de código; falta medirla. |

## 3. Comandos para el servidor (solo lectura; los pega el responsable)

```bash
free -h; df -h /; nproc; docker ps 2>/dev/null; systemctl list-units --type=service --state=running --no-pager; ps -eo rss,comm --sort=-rss | head -15
```

Y, cuando se pueda, confirmar sin revelar valores:

- Si producción usa `MULTI_TENANT_SHARED=true` y `AUTH_PROVIDER=supabase`.
- Si existen en Doppler las variables de observación (`GRAFANA_URL`, `SENTRY_ORG`, `SENTRY_PROJECT`, `AGENTE_OTEL_ENABLED`, `AGENTE_SENTRY_ENABLED`, `OBSERVATION_*`) y las de botones (`OBS_GITHUB_ACTIONS_TOKEN`, `OBS_GITHUB_REPOSITORY`, `OBS_GITHUB_REF`, `OBS_AI_AUDIT`).

No pegar valores de secretos en el chat, en documentos ni en commits.

## 4. Pendientes y siguientes fases

### Observabilidad

1. **Fase 5 de la UX:** endpoints de solo lectura para `rag`, `rls` y `auditoria`, y detalle de `entregas` por tarjeta.
2. **Lectura interna de Grafana/Sentry:** adaptador del servidor con consultas permitidas, caché corta y permisos de administrador; nunca proxy libre.
3. **Resumen con modelo opcional:** Observer existente, separado de los hallazgos, etiqueta «interpretación no verificada · sin autoridad».
4. **Botones de auditoría (fase 1):** `GET/POST /api/observation/audits`, registro `observation-audit-launch`, lanzamiento de `observatorio.yml`, confirmación previa y límites; requiere token y confirmaciones.
5. **Migración de gates:** llevar las 5 listas al registro único y solo después retirar `run-gates.ts`.

### Multitenant

1. Confirmar modo real de producción y datos del servidor (fase 0).
2. Piloto de instalación nueva con tenant fijo, base y usuario propios, sin RLS (fase 1).
3. Migrador por cliente: exportar `records` con prefijo `<tenantId>:` y filas de `cognition_v2_*` / `transversal_*`; importar en base nueva; verificar; cambiar Caddy (fase 2).
4. Retirar rutas, UI de selector, RLS y scripts de un solo uso solo cuando no queden clientes en el modelo compartido; antes, copia de la base (fase 3).
5. Arreglar copias: `pg_dump` diario por base, fuera de Contabo, restauración probada; corregir `databaseMode()` para Postgres local externo.
6. Decidir sobre las 7 claves de `package.json`, los 7 ficheros `sin-uso-revisar` y los 20 hallazgos `MT-*`.

### Otros pendientes ya conocidos

- Capacidades hijas por conectar (ventas, branding, marketing, redes, clientes, vídeo, seguridad, Drive).
- `investigar-leads` hasta el final con fichas reales; `auditar-web-lead` con navegador real.
- Latencia de voz (Anam/ElevenLabs) pausada hasta tener la línea real `cognition_turn_timing`.
- `SPRINTS_RUNTIME` apagado por defecto; activar solo tras revisar los informes de Marcos en el servidor.
- Comprobar el bug pendiente de `renderAggregate` (métricas de observación fuera cuando hay token) en el bloque 2.

## 5. Estado de la rama

- Se ha creado `informe/auditoria-observabilidad-2026-12-24` desde `campaign/sops-empresa`.
- Commits nuevos: `f89320f41` (observabilidad), `91a282e75` (auditorías), `abeb92554` (merge de sprints), `d544126a7` (este paquete), `17483b7bf` (merge de `main` actualizado) y `6042093fa` (reauditoría).
- No se ha modificado `main`, no se ha desplegado y no se ha borrado ningún fichero.

## 6. Reauditoría (24 dic, tarde) · comprobaciones nuevas

- Tras integrar `main` (`54db1324c`, merge `17483b7bf`) y el PR #178:
  - `JSON.parse(package.json)`: PASS.
  - `corepack pnpm typecheck`: **PASS** (exit 0).
  - `corepack pnpm --filter @agente/web exec tsc --noEmit`: **PASS** (exit 0).
  - Antes de editar, pruebas focales `overview`, `user-presence`, `llamadas/tiempos`, `llamadas/preparacion` y `sprints-runtime`: **23/23 PASS**.
  - Después de editar, `overview` (5), `llamadas/tiempos` (3), `sprints-runtime` (7) y `apps/web/tests/observation-evidence.test.ts` (1): **16/16 PASS**.
- Siguen `NOT_RUN`: suite completa, build web, workflows de GitHub, RLS con Postgres, proveedores reales, navegador móvil y despliegue.
- Detalle de hallazgos `RA-01`–`RA-20` en [06 · Reauditoría](06-reauditoria-2026-12-24.md).
