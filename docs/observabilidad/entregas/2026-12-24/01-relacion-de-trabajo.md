# 01 · Relación de trabajo (23 y 24 de diciembre de 2026)

Rama de entrega: `informe/auditoria-observabilidad-2026-12-24`.
Base de ayer: `campaign/sops-empresa` (`abc91a3c4`). Sprints N1–N6 estaban en `campaign/informes-sprints` y se han juntado en la rama de entrega.
Al cierre de la tarde del 24-dic, la rama integró `main` actualizado (`54db1324c`, merge `17483b7bf`) con el PR #178 y 96 commits nuevos; ver [06 · Reauditoría](06-reauditoria-2026-12-24.md).

## A · Ayer, 23 de diciembre

### A1 · Catálogo de recetas de una empresa completa (N1–N10, rama `campaign/sops-empresa`)

| Commit | Nodo | Resultado |
| --- | --- | --- |
| `608284e8d` | N1 · Comprobar | Inventario de capacidades hijas en el padre: ninguna está instalada por defecto; todas las recetas funcionan sin ellas. |
| `faf32b630` | N2 · Pasos nuevos | `calculate` y `capability` en el motor v1, con allowlist, fence y vistas. |
| `c11359e90` | N3 · Las 12 de siempre | Mismos IDs; conciliación con `calculate`; textos completos. |
| `4121e07fc` | N4 · Cadena principal | 9 recetas nuevas; cadena propuesta → factura probada con modelo simulado (100000 − 10 % = 90000; 90000 + 21 % = 108900 en céntimos). |
| `184054869` | N5 · Captar | 13 recetas nuevas (15 en el área); capacidades hijas opcionales se saltan si faltan. |
| `10711420c` | N6 · Vender y legal | 5 de vender y 6 de legal; negociación y reclamaciones con `calculate` y propuesta. |
| `658f2de73` | N7 · Entregar y dinero | 6 de entregar y 5 de dinero; cifras verificadas (caja 270000, gastos 23000, rentabilidad 90000/60000, precios −20000/−22,2 %). |
| `12ce8016c` | N8 · Cuidar y dirigir | 6 recetas nuevas; catálogo completo: **62 recetas en 6 áreas**. |
| `2df94123a` | N9 · Que se puedan usar | Asignación a 7 profesionales; carga segura con `--ensayo`; no pisa recetas existentes. |
| `43fd15cca` | N10 · Cierre | Prueba general del catálogo; manuales de runtime y capacidades; seguimiento. |

Resultados de N10 (de `docs/campaigns/sops-empresa/SEGUIMIENTO.md`):

- **PASS:** 62/62 recetas bien formadas y asignadas; 61/62 ejecutadas de principio a fin con modelo simulado; 1 queda en `waiting_input`. Las dos que preparan correo o cita quedan en `waiting_approval`.
- **SKIP:** capacidades hijas opcionales. Ninguna instalada; sus pasos se saltan.
- **NOT_RUN:** `investigar-leads` hasta el final (necesita fichas aceptadas reales del pipeline); `auditar-web-lead` con navegador simulado.
- **Discrepancias campaña vs código:** `calcular-presupuesto` quedó archivada en `dinero.ts`; `verificar-base-contacto` vive en `legal.ts`; los repos hijos no tienen instalador conectado; `llm_generate` no tiene cálculo verificable por prueba estática (por eso se exige `calculate` en recetas con cuentas); `tests/company-folders.test.ts` se ajustó a 7 profesionales; `recordar-pago-vencido` y `resumen-negocio` solo preparan correo si se aporta `email`; `sops-calidad.test.ts` se factorizó en `sops-reglas.ts`.

### A2 · Arreglo 1 de SOPs (`b70b66f6e`)

- El paso `capability` usaba siempre `runWithResult`; el runner rechaza capacidades sin efectos (`CAPABILITY_RESULT_REQUIRES_CLAIM`). Las lecturas puras pasan a `readWithResult`, sin claim ni recibo. Las capacidades con efecto o con aprobación siguen por `runWithResult`. El reclamo posterior conserva `reconcile`.
- Archivos: `engine/sop-executor.ts`, `tests/capacidades/sop-nuevos-pasos.test.ts`.

### A3 · Arreglos 2–4 de SOPs (`81fff80d5`)

- `runCapabilityStep` ya no clasifica reintentos por el texto del error: si se llegó a llamar a la capacidad, conserva `reconcile`. Solo un rechazo previo al despacho declarado por el runner permite `retry_safe`.
- `capabilityId` rechaza `{{...}}` antes de despachar.
- `follow-up-3-dias`, `recordar-pago-vencido`, `conciliacion-mensual` y `resumen-negocio` quedan sin disparador cron.
- Pruebas con `CapabilityRunner` real y con adaptador que falla después de hacer efecto.
- Archivos: `capability-runner.ts`, `sop-executor.ts`, `clientes/agntia/sops/{dinero,dirigir,vender}.ts`, tests de capacidades.

### A4 · Conexiones parte 3 (`abc91a3c4`)

- **WebStudio real:** `webstudio.artifact.inspect` desde `vendor/agntia-webstudio-capabilities-0.3.0.tgz` con pin verificado (`scripts/webstudio-pin.ts`); la receta `auditar-web-lead` ejecuta su paso real.
- **Aprobación de capacidades:** si un paso exige aprobación, la tarea queda en `waiting_approval`, la propuesta aparece en `/api/actions/pending` y no se despacha nada. Al aprobar, continúa por el mismo paso una sola vez con `state.approvalId`, revalidando capacidad, tarea, tenant, principal, revisión, datos y caducidad. Al denegar, falla sin llamar al adaptador.
- **Pendientes listados:** ventas, branding, marketing, redes, clientes, vídeo, seguridad y Drive. Ninguna instalada porque necesitan paquete verificado y puerto de host.
- Archivos: `.env.example`, `actions.ts`, `engine/service.ts`, `engine/sop-executor.ts`, `engine/worker.ts`, `docs/campaigns/sops-empresa/CONEXIONES-PARTE3.md`, manuales, `package.json`, `tests/capacidades/conexiones-parte3.test.ts`.

### A5 · Sprints N1–N6 (`8613992cd` y `e29b70995`, rama `campaign/informes-sprints`, ahora juntos)

Los sprints los hace el runtime y el agente los recuerda:

- **N1:** procedimiento nativo `hacer-sprint` (reunir, preparar, comprobar, revisar y guardar), esquema estricto y rechazo de acciones externas. Modelos propios de sprint: gratis 45 s; después DeepSeek; tope diario.
- **N2:** `evaluateSprints` crea la tarea a su hora, solo la jornada de hoy, con clave de idempotencia por empresa/sprint/fecha, `state.sprint`, respeto a `SPRINTS_RUNTIME` y orden de dependencias. CLI `pnpm sprints:hacer` con vista previa sin modelo.
- **N3:** `professional-memories` con ámbito actor; guardado idempotente; `origin: sprint | vivido` detectado por código; filtrado por profesional; resúmenes de equipo solo para LAIA.
- **N4:** recuerdos en la ficha y en `WORK_KINDS`; el agente cuenta lo hecho en primera persona.
- **N5:** apartado «Informes» en la ficha del profesional; texto completo bajo petición.
- **N6:** `SPRINTS_RUNTIME` documentado; flujo en manuales; seguimiento.
- **Resultado:** N1–N6 PASS según `docs/campaigns/informes-sprints/SEGUIMIENTO.md`.
- **Notas:** `SPRINTS_RUNTIME` vacío por defecto; la zona horaria del proceso debe coincidir con la del fundador (Canarias); no hay efectos externos; si se añade pausa por ausencia, debe exceptuar tareas con `state.sprint`.
- Archivos: 30 archivos del merge `abeb92554`, entre ellos `sprint-model.ts`, `sprint-report.ts`, `sprint-runtime.ts`, `sprint-schedule.ts`, `sprint-sop.ts`, `professional-memories.ts`, `professional-routes.ts`, `ProfessionalSheet.tsx`, `scripts/sprints-hacer.ts`, `tests/sprints-runtime.test.ts`.

## B · Hoy, 24 de diciembre

### B1 · Observabilidad real: código, UX y diseños (`f89320f41`)

Comprobado en navegador (sesión local, tenant `acme` con datos sintéticos; ver [05](05-verificacion-y-pendientes.md)):

- **`GET /api/observation/overview`** (`overview.ts` + `routes.ts`): ventana `24h|7d|30d`, formato `json|md`. Compone censo, alertas (`evaluateAlerts`, sin reglas nuevas) y salud de exportadores. La salud exige la misma frontera de operador que `/telemetry-health`; si no, devuelve `forbidden`. Solo administradores de la empresa de la sesión. Enlaces a Grafana, Sentry y Actions validados como https públicos, sin usuario, consulta ni fragmento; los secretos no se leen ni aparecen en la respuesta.
- **Informe en la UX:** nuevo espacio inicial «Informe» (grupo «Hoy»). Pinta estado, cabecera, periodo, hallazgos con severidad/evidencia/botón al espacio, conexiones (Grafana, Sentry, OTLP, Actions), fuentes y los 30 espacios agrupados (24 listos, 2 parciales, 4 sin fuente).
- **Contexto y snapshots:** deja de ser «en construcción»; lee los metadatos de contexto de la traza del turno (carril, bytes, mensajes, segmentos, contexto transversal, omitidos). Nunca texto de conversación.
- **Vistas parciales:** `entregas` (recibos y tarjetas desde el censo; falta detalle por tarjeta) y `egress` (salidas a proveedor del JEV; faltan permisos/cuotas/caducidad). `rag`, `rls` y `auditoria` siguen sin fuente y se declaran así.
- **Registro único de espacios:** `workspace-registry.ts` (30 espacios y totales) y `OVERVIEW_WORKSPACES` del servidor; la prueba comprueba que coinciden. El contador de la barra lateral deja de estar escrito a mano (era «18 / 18»).
- **Validador estricto:** `inspectOverview` en `product/observation/evidence.ts`; si el contrato no cuadra, se muestra «Informe no verificable».
- **Fallo visual corregido:** `.ob-finding-list header` heredaba `justify-content: space-between`, `padding` y `border-bottom` de `.ob-panel header`. Se fijó `justify-content: flex-start; padding: 0; border-bottom: 0;`; comprobado en el navegador con `getComputedStyle`.
- **Gates:** `observatorio.yml` y `certificar.yml` ejecutan los gates sin bloquear la publicación del informe, pero el paso final marca fallo si alguno falló; `run-gates.ts` devuelve código 1 si falla cualquier gate. El resumen y el artefacto se suben siempre.
- **Dashboard Grafana:** corregido el nombre de la métrica del panel p95: `agente_kernel_stage_duration_milliseconds_bucket` → `agente_kernel_stage_duration_ms_bucket`.
- **Documentación:** diseños de UX y de botones; README de observabilidad e infraestructura actualizados.
- **Estado de la UX en vivo:** API 200, 2 hallazgos, 30 espacios (24/2/4), botón «Actualizar» operativo, sin errores de consola. Detalle en [05](05-verificacion-y-pendientes.md).

### B2 · Auditorías transversales (`91a282e75`)

- **Código sin uso:** 6 ficheros de andamiaje (235 líneas, no borrar), 7 ficheros sin uso a revisar (334 líneas, no borrar sin confirmar), 7 claves de `package.json` sin consumidores (limpieza opcional) y `dev:doppler` que no se toca. Evidencia y huellas SHA-256 en el informe y su JSON.
- **Duplicados e incoherencias sin web:** 5 listas de gates distintas; helpers repetidos; notificaciones V1 viva y V2 sin uso; 4 capas de observabilidad con responsabilidades distintas; despliegue Fly/Doppler conviviendo con el servidor propio.
- **Multitenant por instalación:** inventario del modelo compartido, qué puede salir (unas 2.000 líneas candidatas), qué se conserva, modelo ligero propuesto y orden seguro.
- **Anexo técnico:** coste por petición, RLS con transacción por operación, dependencia de membership en 25 ficheros, tablas a migrar, fallos de backups y tests de RLS que no corren solos en esta rama.

### B3 · Revisión en el navegador y pruebas

- Se levantó la API real local con `WORKSPACE_MODE=live` y un tenant sintético `acme` en `artifacts/obs-check`; Vite con `VITE_CONNECTION_PILOT=true`; sesión inyectada en `localStorage` porque el login por interfaz no era necesario.
- Visto en Chrome: `GET /api/observation/overview?window=7d` 200; 2 hallazgos; conexiones, fuentes y 30 espacios; «Actualizar» recarga 200; sin errores de consola. La cabecera de hallazgos queda alineada a la izquierda tras el arreglo CSS.
- Capturas locales (no versionadas): `artifacts/obs-check/overview.png`, `overview-bottom.png`, `overview-fixed.png`.
- Pruebas de hoy en la rama: typecheck raíz PASS; typecheck web PASS; `overview.test.ts` y `sprints-runtime.test.ts` 9/9 PASS. Ver [05](05-verificacion-y-pendientes.md).

### D · Reauditoría de la tarde (24 dic, tras cerrar PR)

- `main` pasó de `7b839fa7f` a `54db1324c` (96 commits). Se fusionó en la rama con `17483b7bf`. Se fusionó el PR #178 (documentación de `task-planner`) y se cerraron sin fusionar muchos PR antiguos alrededor de las 14:39 UTC; sus ramas siguen existiendo.
- Commit `6042093fa`: `/overview` devuelve 400 ante consulta inválida; Sentry queda `unknown` sin salud de exportadores; validador web más estricto; corregida errata del prompt de sprints; `serverTimes` tolera mayúsculas y guiones; retiradas 7 claves inertes de `package.json`; pruebas nuevas de 400, 403 de miembro y contrato estricto.
- Revisados los cambios de riesgo de `main` (caché de preparación de llamada, pausa por ausencia, tiempos de llamada, sprints con datos de empresa, `useCovered` y doble despliegue). Detalle, evidencia y límites en [06 · Reauditoría](06-reauditoria-2026-12-24.md).
- Verificación de la tarde: `typecheck` raíz PASS, `typecheck` web PASS, 23/23 pruebas focales antes de editar y 16/16 después. Suite completa, build web, workflows, Postgres/RLS y proveedores reales: `NOT_RUN`.

## C · Lo que queda fuera y no se ha tocado

- No se ha hecho merge a `main`, no se ha desplegado y no se han tocado claves ni repos hijos.
- No se ha tocado el lexicón (`origin/campaign/maduracion-25`).
- `apps/web` solo se tocó en `observability-v1` y su cliente/validador, que estaba autorizado; el resto de la web no.
- No se ha borrado ningún fichero de andamiaje ni sin uso.
- No se ha implementado el lanzamiento de auditorías desde la app (solo su diseño).
- No se ha cambiado el código de multitenant; solo se ha auditado.
