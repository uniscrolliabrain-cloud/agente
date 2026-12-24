# 03 · Catálogo de descubrimientos

Todos los hallazgos de ayer y de hoy, con ID, evidencia y estado. Los estados posibles:

- `hecho`: cambio ya aplicado y probado en esta rama.
- `andamiaje`: sin uso hoy, previsto para el futuro. **No borrar.**
- `sin-uso-revisar`: sin referencias vivas ni intención localizada. **No borrar sin confirmar.**
- `limpieza`: clave o resto sin consumidores, sin efecto en ejecución. Opcional.
- `retirar` / `simplificar`: candidato del modelo multitenant por instalación.
- `riesgo`: problema comprobado que puede afectar a datos, seguridad o coste.
- `verificar`: necesita datos del servidor, GitHub o ejecución real.
- `decision`: depende del responsable.
- `diseno`: contrato o decisión de diseño, todavía sin implementar.

La versión para máquina está en [`hallazgos.json`](hallazgos.json).

> **Nota de la reauditoría (24 dic, tarde):** las cifras de multitenant y las claves de `package.json` se actualizaron tras integrar `main` en la sección 8 y en [06 · Reauditoría](06-reauditoria-2026-12-24.md). Las 7 claves inertes ya se retiraron (`RA-07`).

## 1. Observabilidad: API, interfaz y verificación

| ID | Descubrimiento | Evidencia | Estado |
| --- | --- | --- | --- |
| OBS-01 | La UX de observabilidad era una demo con lorem ipsum y 18 espacios descritos; no mostraba el informe real. Ahora hay un espacio «Informe» con datos reales y un catálogo de 30 espacios. | `ObservabilityApp.tsx`, `OverviewPanel.tsx`, `RealObservability.tsx`. | `hecho` |
| OBS-02 | No existía una punta única que resumiera el estado. Se creó `GET /api/observation/overview` con ventana `24h\|7d\|30d` y `format=json\|md`; compone censo, alertas y salud de exportadores. No añade reglas de alerta: usa `evaluateAlerts`. | `engine/observation/overview.ts`, `routes.ts:42–66`. | `hecho` |
| OBS-03 | La ruta tiene la misma frontera que el resto de observación: sesión humana, empresa de la sesión y rol administrador. La salud de exportadores exige además operador (`AGENTE_TELEMETRY_OPERATOR_TENANT`/`ACTOR`); si no, estado `forbidden`. | `routes.ts:39–41,55–65`. | `hecho` |
| OBS-04 | Reparto de los 30 espacios: **24 listos, 2 parciales** (`entregas`, `egress`) **y 4 sin fuente** (`rag`, `integraciones`, `rls`, `auditoria`). `contexto` deja de ser «en construcción» porque el dato ya está en la traza. | `overview.ts:45–76`; `workspace-registry.ts`. | `hecho` |
| OBS-05 | El contador lateral estaba escrito a mano («18 / 18») y no coincidía con los espacios reales. Ahora sale de `WORKSPACE_TOTALS` y el menú del registro único. | `ObservabilityApp.tsx`; `workspace-registry.ts`. | `hecho` |
| OBS-06 | El catálogo de espacios del servidor y el de la web podían divergir. La prueba compara los 30 `id`, etiqueta y estado; el registro único es la verdad. | `tests/observacion/overview.test.ts:19–23`. | `hecho` |
| OBS-07 | El buscador muestra «31 workspaces» porque cuenta «Informe» además de los 30 espacios. Se dejó a propósito para no romper la navegación; no es un error de datos. | `ObservabilityApp.tsx` (`SECTIONS`); nota de revisión. | `hecho` |
| OBS-08 | Fallo visual: `.ob-finding-list header` heredaba `justify-content: space-between`, `padding` y `border-bottom` de `.ob-panel header`; la cabecera de cada hallazgo salía partida. Corregido a `flex-start`, sin relleno ni borde. | `observability.css`; comprobado con `getComputedStyle(...).justifyContent === "flow-start"` en el navegador. | `hecho` |
| OBS-09 | Un enlace a herramienta externa podía construirse con una URL no segura. `httpsBase` solo acepta `https`, sin usuario, contraseña, consulta ni fragmento. Sentry valida `SENTRY_ORG` y `SENTRY_PROJECT`. | `overview.ts:87–111`. | `hecho` |
| OBS-10 | La respuesta del informe no incluye tokens, DSN ni variables de secreto. Hay una prueba que mete secretos en el entorno y comprueba que no aparecen. | `overview.test.ts:67–79`. | `hecho` |
| OBS-11 | «Exportador configurado» no significa «proveedor recibió». La interfaz y el contrato dicen que no certifica recepción. | `overview.ts` (`statusDetail`), `OverviewPanel.tsx`. | `hecho` |
| OBS-12 | La UX no validaba el contrato. `inspectOverview` comprueba tipo, versión, `authority: "none"`, fechas, Estados, URLs https y coherencia del tenant; si falla, muestra «Informe no verificable». | `product/observation/evidence.ts`. | `hecho` |
| OBS-13 | Los gates de `observatorio.yml` y `certificar.yml` eran un paso más: un fallo de gate impedía publicar el informe y no dejaba claro el estado final. Ahora los gates no bloquean la publicación, pero un paso final pone el run en rojo si alguno falló; resumen y artefacto se suben siempre. `run-gates.ts` devuelve código 1 si falla un gate. | `.github/workflows/{observatorio,certificar}.yml`; `scripts/observe/run-gates.ts`. | `hecho` |
| OBS-14 | El panel p95 de Grafana usaba `agente_kernel_stage_duration_milliseconds_bucket`; la métrica real es `agente_kernel_stage_duration_ms_bucket`. Corregido. | `infra/observability/grafana/agntia-observabilidad.json`. | `hecho` |
| OBS-15 | Revisión en el navegador: API real local con tenant sintético `acme`; `GET /api/observation/overview?window=7d` 200; 2 hallazgos; conexiones y fuentes; 30 espacios (24/2/4); «Actualizar» 200; sin errores de consola. Solo escritorio (1440 y 1024); no se probaron móvil ni otros espacios. | Capturas no versionadas en `artifacts/obs-check/` (`overview.png`, `overview-bottom.png`, `overview-fixed.png`). | `hecho` (parcial) |
| OBS-16 | Fases de la UX: 1–3 hechas y parte de la 4. Faltan las fuentes de `rag`, `rls` y `auditoria`, el detalle de `entregas`, la lectura interna de Grafana/Sentry y el resumen con modelo opcional. | `docs/observabilidad/2026-12-24-diseno-ux-observabilidad.md`. | `decision` |
| OBS-17 | La demo sigue usando lorem ipsum a propósito; la sesión real usa datos reales. La app exige piloto de conexión o sesión personal/demo para abrir observabilidad. | `apps/server/src/flags`/comprobación de `isPilotMetaapp`; revisión local. | `hecho` |

## 2. Botones de auditoría (diseño)

| ID | Descubrimiento o decisión | Evidencia | Estado |
| --- | --- | --- | --- |
| BUT-01 | Hay que separar tres acciones: «Actualizar» (solo lectura), «Lanzar auditoría» (ejecuta un workflow autorizado) y «Crear campaña» (aprobación humana). No mezclarlas en un botón. | `2026-12-24-diseno-botones-auditoria.md` §2. | `diseno` |
| BUT-02 | La app solo puede lanzar una lista cerrada de workflows del repositorio: `observatorio.yml` (piloto) y un futuro `auditar-observabilidad.yml`. `certificar` no se expone en la fase 1; `deploy.yml` queda excluido para siempre. El servidor traduce un id a repositorio, rama y fichero fijos. | Diseño §4. | `diseno` |
| BUT-03 | El token de GitHub solo vive en el servidor. Variables nuevas: `OBS_GITHUB_ACTIONS_TOKEN`, `OBS_GITHUB_REPOSITORY`, `OBS_GITHUB_REF`. No reutilizar `AGNTIA_CHILDREN_TOKEN` ni el token de despliegue. | Diseño §6.2. | `diseno` |
| BUT-04 | Cada lanzamiento se registra en `system / observation-audit-launch` con estados `requested`, `dispatched`, `failed`, `duplicate`, `not-configured`. Un lanzamiento activo por workflow (10 min), límite 5 min por actor y 3/hora por empresa, `Idempotency-Key`, retención 90 días y rastro de auditoría. | Diseño §6.3. | `diseno` |
| BUT-05 | El paso de IA es opcional y separado del determinista. Solo se activa con `OBS_AI_AUDIT=1` y clave de modelo. No recibe datos de empresa, secretos, informes diarios ni conversaciones; como mucho redacta propuestas etiquetadas «sin autoridad», un intento y tope de coste. Si falla, el informe determinista sigue. | Diseño §5.4. | `diseno` |
| BUT-06 | «Crear campaña» queda para después: se aceptan huecos del `huecos.json` y se usa la maquinaria de campañas existente; abre rama y PR, nunca `main` ni despliegue. | Diseño §8. | `diseno` |
| BUT-07 | El repositorio es público: los informes de auditoría solo llevan rutas, estados, huellas y recuentos técnicos; nada de datos de empresa, secretos ni texto de conversaciones. | Diseño §10; auditorías. | `decision` |
| BUT-08 | Bloqueantes para implementar: confirmar que `main` admite `workflow_dispatch` para los workflows citados, crear el token fino, confirmar presupuesto/clave de IA, confirmar que publicar en `observatorio` sigue autorizado y que el operador tiene sesión de administrador. | Diseño §11. | `verificar` |

## 3. Código sin uso (auditoría del 24 dic)

### Andamiaje · no borrar

| ID | Fichero | Líneas | Qué es / evidencia | Estado |
| --- | --- | ---: | --- | --- |
| A01 | `apps/server/src/engine/events/exporters/kafka.ts` | 9 | `KafkaSink` vacío; comentario «Cuando Kafka entre». | `andamiaje` |
| A02 | `apps/server/src/engine/authority/response-edit-draft.ts` | 31 | `buildResponseEditDraft`; citado en handoffs de operaciones. | `andamiaje` |
| A03 | `apps/server/src/engine/cognition/v2/response-edit-admission.ts` | 38 | `admitResponseEdit`. | `andamiaje` |
| A04 | `apps/server/src/engine/cognition/v2/response-edit-reader.ts` | 41 | `responseEditSourceReader`. | `andamiaje` |
| A05 | `apps/server/src/engine/capabilities/branding-source.ts` | 35 | `createPublishedBrandPort`; citado en informes de operaciones. | `andamiaje` |
| A06 | `apps/server/src/engine/notifications-stream.ts` | 81 | Variante V2 del stream; usa `x-user-id` como autoridad. No montar tal cual. La viva es `apps/server/src/notifications-stream.ts` (V1), en `app.ts:1387`. | `andamiaje` |

Total: **6 ficheros, 235 líneas, 11.885 bytes**. No se borra ninguno.

### Sin uso · revisar con el responsable

| ID | Fichero | Líneas | Qué es / evidencia | Estado |
| --- | --- | ---: | --- | --- |
| R01 | `apps/server/src/engine/authz/with-read.ts` | 55 | `withRead` (PDP + FieldFilter + AuditTrail); sin imports, solo comentarios. | `sin-uso-revisar` |
| R02 | `apps/server/src/middleware/user-header.ts` | 23 | `userHeaderMiddleware`; su propio comentario dice que ya no se monta. | `sin-uso-revisar` |
| R03 | `dev.ps1` | 94 | Arranque Windows antiguo. | `sin-uso-revisar` |
| R04 | `scripts/audits/capture-log-samples.ps1` | 37 | Apoyo manual de logs; no lo llama nada. | `sin-uso-revisar` |
| R05 | `scripts/audits/check-secret-redaction.ps1` | 47 | Revisión manual de redacción. | `sin-uso-revisar` |
| R06 | `scripts/audits/find-hanging-before.ps1` | 38 | Diagnóstico de tests colgados. | `sin-uso-revisar` |
| R07 | `scripts/audits/test-coverage-report.ps1` | 40 | Cobertura manual. | `sin-uso-revisar` |

Total: **7 ficheros, 334 líneas, 14.954 bytes**. No se borra ninguno sin confirmación.

### Limpieza mecánica de `package.json`

| ID | Clave (línea) | Estado |
| --- | --- | --- |
| PKG-01 | `// DEMO_SCRIPTS_V1` (15) | `limpieza` |
| PKG-02 | `// GATE_SINGLE_ENTRYPOINT_V1` (53) | `limpieza` |
| PKG-03 | `// VERTICAL_SLICE_VERIFY_V1` (55) | `limpieza` |
| PKG-04 | `// CONNECTIONS_CLI_V1` (58) | `limpieza` |
| PKG-05 | `// TRANS00_READINESS_V1` (61) | `limpieza` |
| PKG-06 | `// TRANS06_DIAGNOSE_V1` (64) | `limpieza` |
| PKG-07 | `SEED_AGENTS_REMOVED` (76) | `limpieza` |
| PKG-08 | `dev:doppler` (66) | `no-tocar`: lo menciona `.doppler.yaml:7` y `deploy.yml` usa Doppler. |

### Hallazgos de código sin uso aparecidos en la auditoría multitenant

| ID | Hallazgo | Evidencia | Estado |
| --- | --- | --- | --- |
| H-MT-03 | `apps/server/src/acme-owner.ts` (68 líneas) no lo importa ningún fichero vivo; solo una expresión regular de `scripts/observe/arquitectura.ts`. Ata al owner de GitHub con la empresa demo `acme`. | Búsqueda de `acme-owner`, `bindAcmeOwner`, `isAcmeOwnerLogin` sin importadores. | `sin-uso-revisar` |
| H-MT-03b | `apps/server/src/kernel/tenancy/database-resolver.ts` (85 líneas) no lo instancia nadie; es andamiajeSupabase. `DefaultTenantResolver` solo se usa en tests y como constante. | `app.ts:402` usa `ServiceTenantResolver`; búsqueda de `DatabaseTenantResolver`. | `andamiaje` |

## 4. Duplicados e incoherencias (sin web)

| ID | Hallazgo | Evidencia | Estado |
| --- | --- | --- | --- |
| DUP-01 | Existen **5 listas de gates** distintas: `ci.yml:45–52` (7 auditorías a mano), `deploy.yml:39` (`audit:coherence`), `observe-code.yml:38–49` (5 gates locales), `observatorio.yml:53–68` (13 vía `run-gates.ts`), `certificar.yml:60–71` (10 vía `run-gates.ts`). El sistema único (`audit:registry`, `gate-report.ts`, `pnpm gate`) no lo usa ningún workflow. | Workflows citados. | `simplificar` (no borrar `run-gates.ts` antes de migrar) |
| DUP-02 | Serialización canónica + hash duplicada en **7 ficheros (8 funciones)**: `actions.ts:187`, `authority/gate.ts:79`, `branding-source.ts:9`, `cognition/v2/storage.ts:10,15`, `published-card.ts:46`, `security-v2/event-relay.ts:6`, `transversal/thread/index.ts:9`. | No son iguales: unas filtran `undefined` y otras no. Unificar cambia hashes; exige pruebas de equivalencia. | `revisar` |
| DUP-03 | `computeHash` duplicado en `kernel/audit/in-memory-store.ts:14` y `kernel/audit/store-store.ts:47`. | Código. | `revisar` |
| DUP-04 | `normalize` duplicado 3 veces: `engine/business/resolver.ts:13`, `engine/views/resolver.ts:43`, `routes/workspaces.ts:16`. El de negocio quita sufijos societarios y colapsa espacios; los otros no. | Código. | `revisar`; no intercambiables |
| DUP-05 | `pruneOld` idéntico en `backup.ts:59` y `backup-tenant.ts:65`. | Código. | `revisar` |
| DUP-06 | `reconcileCapabilityInventory` con dos implementaciones y contratos distintos: `capabilities/professional-inventory.ts:43` y `execution/capability-inventory.ts:26`. | Código. | `revisar`; no fusionar sin contrato |
| DUP-07 | `ensureSchema` repetido en 5 módulos de `engine/transversal/{authority/decision-store,deliveries/index,errands/storage,humans/index,thread/index}.ts`. | Código. | `revisar` |
| DUP-08 | `CREATE TABLE` disperso: `db.ts:756`, `cognition/v2/storage.ts:35+`, `cognition/v2/longitudinal/memory.ts:77`, `voice-v2/coordinator.ts:20–25`, `security-v2/event-relay.ts:14–15` y los 5 módulos transversal. Más de 80 `CREATE/ALTER` en el servidor y **ningún fichero `.sql` ni carpeta de migraciones**. | Búsqueda en `apps/server/src`. | `decision` |
| DUP-09 | Notificaciones: V1 viva (`apps/server/src/notifications-stream.ts`, montada en `app.ts:1387`, con filtro por principal y tenant) y V2 sin uso (`engine/notifications-stream.ts`). | Ver A06. | `andamiaje` / `no-tocar` V1 |
| DUP-10 | Hay **4 capas con nombre de observabilidad**: `engine/observation` (empresa), `engine/observability` + `metrics/` (proceso), `engine/observer` (diagnóstico con LLM). Son responsabilidades distintas, no duplicados. El registro de métricas es único (`globalMetrics` en `metrics/registry.ts:295`). | Código y montaje en `app.ts`. | `no-tocar`; aclarar nombres si se documenta |
| DUP-11 | Dos prefijos de métricas (`agente_observation_*` y `agente_kernel_*`). `renderAggregate` deja fuera las métricas de observación cuando hay token de métricas. | `metrics-exporter.ts`; ya anotado en el informe de duplicados. | `verificar` con servidor (bloque 2) |
| DUP-12 | Conviven `deploy.yml` (Fly + Doppler) e `infra/servidor/publicar.sh`. No se borra nada sin saber qué está en uso. | Workflow y script. | `verificar` |

## 5. Multitenant: compartido frente a un cliente por instalación

| ID | Descubrimiento | Evidencia | Estado |
| --- | --- | --- | --- |
| MT-01 | `tenantId` aparece **3.790 veces** en `apps/server/src` (540 ficheros `.ts`). El modelo compartido no es una pieza aislada. | Búsqueda en servidor. | `verificar` (tamaño del cambio) |
| MT-02 | La **membership es dependencia de 25 ficheros** del servidor: se usa para rol (`owner/admin/member`) y estado de empresa, no solo para multiempresa. Quitarla entera obliga a tocar los 25. Lo más barato es conservar una membership por usuario en la empresa fija. | Lista en el anexo §2. | `decision` |
| MT-03 | En modo RLS (`MULTI_TENANT_SHARED=true`), **cada lectura o escritura de `records` fuera de transacción abre una transacción y hace `set_config`**: `db-tenant.ts:50–57` → `db.ts:72–90` → `onTransactionConnection` (`db.ts:528–560`). Los recorridos `scanPartitions` consultan una vez por empresa (`db-tenant.ts:297–313`). Es la explicación más clara en el código de la lentitud; falta medirlo en el servidor. | Código citado. | `retirar` en modelo por cliente |
| MT-04 | Cada petición autenticada hace mínimo **3 lecturas de store** de más: `membershipsFor` (lista `user-tenants`), `hasDurableMemberships` (marca y posible `SELECT`) y `tenantState`; `resolveStrict` se cachea 5 min por owner. | `tenant-principal.ts:117–175`; `app.ts:915–920`. | `simplificar` |
| MT-05 | `apps/server/src/admin-tenants.ts` (345 líneas) administra varias empresas (listar, suspender, reanudar, baja, miembros) y **no tiene consumidor en `apps/web/src`**. Es candidato a retirarse cuando no haya multiempresa. | Búsqueda `/api/admin/tenants` en web sin resultados. | `retirar` |
| MT-06 | RLS solo se activa con Postgres y `MULTI_TENANT_SHARED=true` (`db.ts:56,674–681`). El workflow `configure-prod-db.yml:147–150` **escribe `MULTI_TENANT_SHARED=true` al aplicar en Fly**. Si se aplicó, producción tiene RLS y datos de varias empresas. | Workflow y `db.ts`. | `verificar` en servidor |
| MT-07 | No hay script de exportación ni de baja completa de un cliente; en `scripts/` solo hay migración, aprovisionamiento y copias. Migrar exige uno nuevo o `pg_dump` filtrado por empresa. | `ls scripts`; búsqueda de `export-tenant`/`delete-tenant`. | `necesario` |
| MT-08 | Las copias **no incluyen la base de datos**: `backup-tenant.ts` solo copia `files` y `browser-profiles`; `backup.ts:100–132` solo incluye PGlite embebida. | Código. | `riesgo` |
| MT-09 | `databaseMode()` clasifica `localhost`/`127.0.0.1` como «embedded» y busca `DATA_DIR/postgres`. Con Postgres local en el mismo Ubuntu (modelo nuevo), la base no está ahí: la copia puede salir sin base y el manifiesto decir que es PGlite. | `backup.ts:36–47,100–113`. | `riesgo` |
| MT-10 | Las tablas de datos incluyen `records` (clave `(owner, kind, id)`, prefijo `<tenantId>:`) y tablas con columna `tenant`: `cognition_v2_*` (22 tablas más voz, cyber y longitudinal) y 7 `transversal_*`. Migrar un cliente exige copiar todas. | `db.ts:756`; `cognition/v2/storage.ts`, `voice-v2/coordinator.ts`, `transversal/*`. | `necesario` |
| MT-11 | El prefijo `<tenantId>:` se puede quitar de `owner` de forma uno a uno dentro de un cliente. Las claves nuevas usan marcas `t`, `u:`, `c:`, `e:` (`engine/tenant-records.ts`). No hacerlo en caliente. | `db-tenant.ts`, `tenant-records.ts`. | `decision` |
| MT-12 | Ya existe un camino de una sola empresa: `legacyFallbackAllowed` (`app.ts:837–838`) y `AgentService.ensure()` que crea la membership primaria (`service.ts:1056–1063`). | Código. | `decision` |
| MT-13 | Nombres de empresa clavados en servidor: `"default"` 129 veces, `"agntia"` 34, `"maitreya"` 4, `"acme"` 3 (166 en total). `canonical-owner.ts` (61 líneas) ata el correo del fundador a `agntia`; `maitreya-signup.ts` (78) usa `maitreya`. | Búsqueda en servidor. | `simplificar` a configuración por instalación |
| MT-14 | `DatabaseTenantResolver` (85) es andamiaje sin instanciar; `DefaultTenantResolver` solo se usa en tests; el resolver cableado es `ServiceTenantResolver`. | `app.ts:402`; búsqueda de imports. | `andamiaje` |
| MT-15 | `AUTH_PROVIDER=supabase` (JWT con tenant por claim) es opt-in; el valor por defecto de `.env.example` es `session`. Los ficheros JWT suman ~345 líneas. Confirmar si se usa antes de retirarlo. | `.env.example:139–150`; `config.ts:131–138`. | `verificar` |
| MT-16 | Arranque y tareas periódicas recorren empresas en varios puntos: `index.ts:52,71,80,97,198` (auditoría, informes, métricas, backups, kernel), `worker-entry.ts:31` y `AgentService.collectActiveTenants()` usado en `service.ts:449,584,824,881`. | Código. | `simplificar` |
| MT-17 | Tests: **563 ficheros**, **402 mencionan `tenant`**; 16 ficheros dedicados suman 2.235 líneas. No se pueden borrar en bloque. | Recuento de `tests/`. | `decision` |
| MT-18 | Los tests de RLS contra Postgres (`tests/core-02/records-rls.test.ts`, `tests/cognition-v2-rls*.test.ts`, `tests/transversal/rls.test.ts`) se saltan sin fixture (`B01_RLS_FIXTURE_URL` y similares). El workflow `b01-rls-fixture.yml` no incluye `campaign/sops-empresa` en sus ramas de push/PR; solo se puede lanzar a mano (`workflow_dispatch`). | Tests y workflow. | `verificar` |
| MT-19 | Más de 80 sentencias `CREATE/ALTER TABLE` repartidas en el código; no hay migraciones versionadas. Crear la base de un cliente nuevo es, sobre todo, arrancar la app con base vacía; migrar datos exige script propio. | Búsqueda en servidor. | `decision` |
| MT-20 | Peso candidato a retirar del modelo compartido: unas **2.000 líneas** claras de servidor y scripts (hasta ~2.900 con JWT Supabase y scripts de un solo uso), más los tests que haya que adaptar. | Anexo §2 y §6. | `decision` |

## 6. Campaña de SOPs y sprints (ayer)

| ID | Descubrimiento | Evidencia | Estado |
| --- | --- | --- | --- |
| SOP-01 | Catálogo final: **62 recetas en 6 áreas**, asignadas a 7 profesionales; 61/62 ejecutadas enteras con modelo simulado; 1 queda en `waiting_input`; 2 quedan en `waiting_approval`. | `docs/campaigns/sops-empresa/SEGUIMIENTO.md`. | `hecho` |
| SOP-02 | Capacidades hijas: ninguna instalada por defecto; sus pasos se saltan. No responden `sales.quote.calculate`, `webstudio.*` (salvo la inspección de WebStudio conectada en parte 3), `marketing_segment_audience`, `social.*`, `branding.compile-design-tokens`, `motion.behavior.compile`, `video_preview`, `clientes.case.*`, `security.*` y Drive. | `INVENTARIO.md`; `SEGUIMIENTO.md`. | `hecho` (limitación conocida) |
| SOP-03 | `investigar-leads` no se ejecuta hasta el final: necesita fichas aceptadas reales del pipeline. `auditar-web-lead` se probó con navegador simulado. | `SEGUIMIENTO.md`. | `NOT_RUN` |
| SOP-04 | Siete discrepancias entre la campaña y el código, resueltas a favor del código: ubicación de `calcular-presupuesto` y `verificar-base-contacto`; sin instalador de hijos; `llm_generate` no calcula; `company-folders.test.ts` a 7 profesionales; dos recetas solo preparan correo con `email`; `sops-calidad` factorizado. | `SEGUIMIENTO.md`. | `hecho` |
| SOP-05 | Arreglo 1: una capacidad de lectura pura se rechazaba con `CAPABILITY_RESULT_REQUIRES_CLAIM`; ahora va por `readWithResult`, sin claim ni recibo. | `b70b66f6e`. | `hecho` |
| SOP-06 | Arreglos 2–4: si la capacidad llegó a llamarse, se conserva `reconcile`; `capabilityId` rechaza `{{...}}` antes de despachar; 4 recetas pierden el cron. | `81fff80d5`. | `hecho` |
| CON-01 | Conexiones parte 3: WebStudio real instalado desde `vendor/` con pin verificado; `auditar-web-lead` usa la capacidad real. | `abc91a3c4`; `CONEXIONES-PARTE3.md`. | `hecho` |
| CON-02 | Aprobación de capacidades: `requiresApproval` deja la tarea en `waiting_approval`; aprobar continúa por el mismo paso una sola vez con revalidación; denegar falla sin llamar al adaptador. | `abc91a3c4`. | `hecho` |
| CON-03 | Quedan 8 áreas por conectar (ventas, branding, marketing, redes, clientes, vídeo, seguridad, Drive); ninguna se instala sin paquete y puerto de host. | `CONEXIONES-PARTE3.md`. | `decision` |
| SPR-01 | Sprints N1–N6: el runtime hace el sprint y el agente lo recuerda; 6/6 PASS. | `docs/campaigns/informes-sprints/SEGUIMIENTO.md` (incluido por el merge). | `hecho` |
| SPR-02 | Notas abiertas de sprints: `SPRINTS_RUNTIME` vacío por defecto; reloj local debe ser Canarias; no hay efectos externos; si se añade pausa por ausencia debe exceptuar tareas con `state.sprint`. | `SEGUIMIENTO.md`. | `verificar` en servidor |

## 7. Verificación y límites

| ID | Punto | Estado |
| --- | --- | --- |
| VER-01 | `corepack pnpm typecheck` en la rama de entrega: PASS. | `PASS` |
| VER-02 | `corepack pnpm --filter @agente/web exec tsc --noEmit`: PASS. | `PASS` |
| VER-03 | `tests/observacion/overview.test.ts` y `tests/sprints-runtime.test.ts`: 9/9 PASS. | `PASS` |
| VER-04 | Revisión visual en Chrome: informe real, 2 hallazgos, 30 espacios, «Actualizar», sin errores de consola, cabecera corregida. | `PASS` (escritorio) |
| VER-05 | Build web y prueba previa de overview (3/3) ya habían pasado antes del merge. | `PASS` (previo) |
| VER-06 | Workflows en GitHub (`observatorio`, `certificar`, `auditar-observabilidad`), token, deploy: no ejecutados. | `NOT_RUN` |
| VER-07 | Suite completa de tests: no ejecutada en esta rama; solo pruebas focales. | `NOT_RUN` |
| VER-08 | Datos del servidor (RAM, disco, Docker, Postgres, Grafana, Sentry, Doppler real): no disponibles. | `NOT_RUN` |
| VER-09 | Lanzamiento real de auditorías y paso de IA: no implementado. | `NOT_RUN` |
| VER-10 | Latencia de voz (Anam/ElevenLabs): pausada hasta tener línea real `cognition_turn_timing`. | `pendiente` |

## 8. Reauditoría del 24 dic (tarde)

Segunda pasada tras integrar `main` (`54db1324c`) en la rama. El detalle está en [06 · Reauditoría](06-reauditoria-2026-12-24.md).

| ID | Hallazgo | Evidencia | Estado |
| --- | --- | --- | --- |
| RA-01 | Base y `origin/main` de este paquete estaban desactualizados. | `17483b7bf`; `54db1324c`. | `hecho` |
| RA-02 | `/overview` devolvía 422 genérico ante ventana o formato inválidos. | `observation/routes.ts`; ahora 400 `INVALID_QUERY`. | `hecho` |
| RA-03 | Sentry decía `configured` sin salud de exportadores y el detalle decía «no disponible». | `overview.ts`; ahora `unknown` y enlace visible. | `hecho` |
| RA-04 | Validador web no comprobaba ids duplicados, URL con consulta/fragmento ni espacio destino. | `evidence.ts` + `apps/web/tests/observation-evidence.test.ts`. | `hecho` |
| RA-05 | Errata «No escreibas» en prompt de sprints. | `sprint-runtime.ts`. | `hecho` |
| RA-06 | `serverTimes` ignoraba claves con mayúsculas o guiones. | `call-timing.ts` + prueba. | `hecho` |
| RA-07 | 7 claves inertes de `package.json` seguían presentes. | Retiradas; `dev:doppler` intacto. | `hecho` |
| RA-08 | Caché de preparación de llamada revisado (`f305b48bf`). | Cierra antes de despachar; `freshPass` en monitor y recibo; pruebas PASS. | `verificado` (real `NOT_RUN`) |
| RA-09 | Pausa por ausencia revisada (`adb54f462`). | Deniega si falla la lectura; marca en `system/user-presence`; sprints exentos. | `verificado` |
| RA-10 | Tiempos de llamada revisados (`de41fea04`). | Solo ms; tramos suman; caso de `server` tardío documentado. | `verificado` |
| RA-11 | `useCovered.ts` mezcla coordenadas de layout y viewport. | Sin cambio; falta móvil real con scroll. | `verificar` |
| RA-12 | `readSprintContext` lee datos de empresa solo con `TenantScopedStore`. | En la app es `tdb`; con `Store` plano salen vacíos. | `verificar` |
| RA-13 | Cifras actualizadas: `tenantId` 4.960/349 ficheros; `"default"` 126; membership 25; tests 588/402 con tenant. | Búsquedas del 24-dic. | `verificado` |
| RA-14 | Andamiaje y sin-uso siguen presentes y sin referencias vivas. | Recheck en `main` actualizado. | `andamiaje` / `sin-uso-revisar` |
| RA-15 | Siguen 5 listas de gates; el registro único sigue sin usarse. | Workflows. | `simplificar` |
| RA-16 | Conviven `publicar.sh` (documentado en manual 14) y `deploy.yml` por tags. | Manual y workflow. | `verificar` |
| RA-17 | README de ramas puede estar desactualizado tras #178. | `README.md`. | `verificar` |
| RA-18 | PR abiertos #179 y #180 no están en `main`. | GitHub. | `informativo` |
| RA-19 | Prueba del validador web en `apps/web/tests` para no romper `typecheck` raíz (`NodeNext`). | Archivo nuevo; typechecks PASS. | `hecho` |
| RA-20 | `system/user-presence` vive en el store raíz, fuera de la base por cliente. | `user-presence.ts`. | `verificar` (migración) |
